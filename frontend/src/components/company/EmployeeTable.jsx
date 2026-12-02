import { useMemo, useState } from "react";
import { ArrowLeft, Search, BookOpen, X } from "lucide-react";
import { FiBookOpen, FiEdit, FiEdit2, FiEye, FiInfo, FiSave, FiTrash2, FiUser } from "react-icons/fi";
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  flexRender,
} from "@tanstack/react-table";
import { selectStyles } from "../../utils/selectStyles.js";
import { useNavigate, useLocation } from "react-router-dom";
import Select from "react-select";
import { MdHowToReg } from "react-icons/md";
import { FaUserPlus } from "react-icons/fa";

// Columns pinned on the left on phone widths while the rest scroll horizontally
const STICKY_COLUMN_IDS = ["index", "user_full_name"];

const EmployeeTable = ({ employees = [], loading, handleView, handleEdit, companyCourses = [], enrolledCourses = [], coursesLoading,
  handleEnrollEmployee, fetchCompanyCourses }) => {

  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [selectedTrainings, setSelectedTrainings] = useState([]);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [enrolling, setEnrolling] = useState(false);

  const [globalFilter, setGlobalFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 20,
  });

  const navigate = useNavigate();
  const location = useLocation();

  const filteredData = useMemo(() => {
    return employees.filter((emp) => {
      const search = searchTerm.toLowerCase();
      const name = (emp.user_full_name || emp.name || "").toLowerCase();
      const email = (emp.user_email || emp.email || "").toLowerCase();
      const code = (emp.emp_code || emp.employee_code || "").toLowerCase();


      const matchesSearch =
        name.includes(search) || email.includes(search) || code.includes(search);

      const matchesStatus =
        statusFilter === "all" || String(emp.is_active) === String(statusFilter);

      return matchesSearch && matchesStatus;
    });
  }, [employees, searchTerm, statusFilter]);

  const [currentPageSize, setCurrentPageSize] = useState(20); // Default to 20 rows per page
  const [currentPage, setCurrentPage] = useState(1); // Current page number

  // Handler for page size change
  const handlePageSizeChange = (newSize) => {
    setCurrentPageSize(newSize);
    setCurrentPage(1);
    setPagination((prev) => ({
      ...prev,
      pageSize: newSize,
      pageIndex: 0,
    }));
  };

  const openEnrollModal = async (employee) => {
    setSelectedEmployee(employee);
    setSelectedTrainings([]);
    setShowEnrollModal(true);

    await fetchCompanyCourses(employee.user_id);

  };

  const closeEnrollModal = () => {
    setShowEnrollModal(false);
    setSelectedEmployee(null);
    setSelectedTrainings([]);
  };

  const submitEnrollment = async () => {
    if (!selectedTrainings.length || !selectedEmployee) return;

    try {
      setEnrolling(true);

      await handleEnrollEmployee({
        user_id: selectedEmployee.user_id,
        training_ids: selectedTrainings.map(
          training => training.value
        )
      });

      closeEnrollModal();

    } catch (error) {
      console.error("Enrollment failed:", error);
    } finally {
      setEnrolling(false);
    }
  };

  const statusOptions = [
    { value: "all", label: "All Statuses" },
    { value: 1, label: "Active" },
    { value: 0, label: "Inactive" },
  ];

  const columns = useMemo(
    () => [
      {
        // header: "Sr. No",
        header: () => (
          <div className="w-8 text-center">
            Sr. No.
          </div>
        ),
        accessorKey: "index",
        // cell: (info) => info.row.index + 1,
        cell: (info) => (
          <div className="w-8 text-center">
            {info.row.index + 1}
          </div>
        ),
        size: 50,
        enableSorting: false,
      },

      {
        header: "Name",
        accessorKey: "user_full_name",
      },

      {
        header: "Email",
        accessorKey: "user_email",
        cell: ({ getValue }) => (
          <div className="min-w-[260px] whitespace-nowrap">
            {getValue()}
          </div>
        ),
      },
      {
        header: "Mobile",
        accessorKey: "user_mobile_no",
        size: 140,
      },

      {
        header: "Status",
        accessorKey: "is_active",

        cell: ({ getValue }) => {

          const value = getValue();
          // console.log(value, typeof value);
          return (
            <span
              className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${value === 1
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
                }`}
            >
              {value === 1
                ? "Active"
                : "Inactive"}
            </span>
          );

        },
      },

      {
        header: "Actions",
        size: 80,

        cell: ({ row }) => (

          <div className="flex items-center justify-center gap-2">

            <button
              onClick={() =>
                handleView(row.original)
              }
              className="text-blue-600 hover:text-blue-800 cursor-pointer"
              title="View Trainee"
            >
              <FiEye className="text-lg" />
            </button>

            {/* <button
              onClick={() =>
                handleEdit(row.original)
              }
              className="text-amber-600 hover:text-amber-900 cursor-pointer"
              title="Edit Trainee"
            >
              <FiEdit className="text-lg" />
            </button> */}

            <button
              onClick={() => openEnrollModal(row.original)}
              className="flex items-center gap-1 text-emerald-600
               hover:text-emerald-800 cursor-pointer"
              title="Enroll Trainee"
            >
              {/* <BookOpen size={18} /> */}
              <MdHowToReg className="text-lg" />
              {/* <FaUserPlus size={20} /> */}
            </button>

          </div>

        ),

        enableSorting: false,
      },

    ],
    [handleEdit, handleView]
  );

  const table = useReactTable({
    data: filteredData,
    columns,
    state: {
      globalFilter,
      pagination,
    },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });


  if (loading) {
    return (
      // <div className="flex justify-center py-10">
      //     Loading...
      // </div>

      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600"></div>
        <span className="ml-3 text-gray-600 font-medium">Loading trainees table...</span>
      </div>
    );
  }

  // Helper: is this column one of the ones pinned on phone widths
  const isStickyCol = (colId) => STICKY_COLUMN_IDS.includes(colId);

  // Left offset for the second sticky column (Name) = width of the Sr. No column (56px, set via min-w below)
  const stickyLeftOffset = (colId) => (colId === "user_full_name" ? "56px" : "0px");
  const removeSelectedTraining = (trainingId) => {
    setSelectedTrainings(previous =>
      previous.filter(
        training => Number(training.value) !== Number(trainingId)
      )
    );
  };

  return (
    <div className="space-y-4">

      <button
        onClick={() => navigate("/company/dashboard")}
        // was: className="flex items-center gap-2 text-emerald-600 cursor-pointer hover:underline"
        className="flex items-center gap-2 text-emerald-600 cursor-pointer hover:underline mt-4"
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </button>


      {/* Top Filters */}
      <div className="flex flex-col lg:flex-row justify-between gap-4 mb-6 bg-white p-4 rounded-xl shadow-sm">
        <div className="relative flex items-center w-full lg:w-1/2">
          <Search size={16} className="absolute left-3.5 text-slate-400 pointer-events-none" />

          <input
            type="text"
            placeholder="Search"
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            // className="border rounded-lg px-4 py-2 w-full lg:w-1/2 focus:outline-none focus:ring-1 focus:ring-slate-500"
            className="border rounded-lg pl-10 py-2 w-full placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-500"
          />
        </div>


        <div className="flex items-center gap-2 px-4 py-2 rounded-lg shadow-sm border border-slate-200 bg-white">
          <span className="text-sm font-semibold text-slate-600">
            Total Trainees:
          </span>

          <span className="text-base font-bold text-red-600 bg-red-50 px-3 py-1 rounded-full">
            {employees.length}
            {/* 2 */}
          </span>
        </div>

        {/* <select className="border rounded-lg px-4 py-2">
                    <option>All Statuses</option>
                    <option>Active</option>
                    <option>Inactive</option>
                </select> */}

        <Select
          value={statusOptions.find((option) => option.value === statusFilter)}
          onChange={(selectedOption) => setStatusFilter(selectedOption.value)}
          options={statusOptions}
          // was: className="react-select-container w-38"
          className="react-select-container w-full lg:w-38"
          classNamePrefix="react-select"
          // was: styles={selectStyles}
          styles={{ ...selectStyles, menuPortal: (base) => ({ ...base, zIndex: 9999 }) }}
          menuPortalTarget={document.body}
          menuPosition="fixed"
        />


      </div>


      {/* Table */}
      {/* was: <div className="w-full max-w-full overflow-x-auto"> */}
      <div className="w-full max-w-full overflow-x-auto rounded-xl shadow-md">

        {/* <table className="min-w-full bg-white rounded-xl shadow-md"> */}
        <table className="min-w-full bg-white">

          <thead className="bg-slate-900 text-white">
            {table.getHeaderGroups().map((headerGroup) => (

              <tr key={headerGroup.id}>

                {headerGroup.headers.map((header) => {

                  const sticky = isStickyCol(header.column.id);

                  return (

                    <th
                      key={header.id}
                      onClick={
                        header.column.getCanSort()
                          ? header.column.getToggleSortingHandler()
                          : undefined
                      }
                      style={
                        sticky
                          ? { left: stickyLeftOffset(header.column.id) }
                          : undefined
                      }
                      // was: className={`px-6 py-3 text-left text-sm font-semibold tracking-wide
                      //     ${header.column.getCanSort()
                      //         ? "cursor-pointer hover:bg-slate-800"
                      //         : ""
                      //     }
                      //     ${header.column.getIsSorted()
                      //         ? "bg-slate-900 text-yellow-300"
                      //         : ""
                      //     }`}
                      className={`px-4 sm:px-6 py-3 text-left text-sm font-semibold tracking-wide whitespace-nowrap
                                                ${header.column.getCanSort()
                          ? "cursor-pointer hover:bg-slate-800"
                          : ""
                        }
                                                ${header.column.getIsSorted()
                          ? "bg-slate-900 text-yellow-300"
                          : ""
                        }
                                                ${sticky
                          ? "sticky z-20 bg-slate-900"
                          : ""
                        }
                                                ${header.column.id === "index"
                          ? "min-w-[56px]"
                          : ""
                        }
                                                ${header.column.id === "user_full_name"
                          ? "min-w-[150px] shadow-[2px_0_4px_rgba(0,0,0,0.15)]"
                          : ""
                        }
                                            `}
                    >

                      <div className="flex items-center gap-1">

                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}

                        {header.column.getCanSort() && (
                          <span className="text-xs">

                            {header.column.getIsSorted() === "asc" && "▲"}

                            {header.column.getIsSorted() === "desc" && "▼"}

                            {header.column.getIsSorted() === false && (
                              <span className="opacity-40">⇅</span>
                            )}

                          </span>
                        )}

                      </div>

                    </th>

                  );

                })}

              </tr>

            ))}
          </thead>


          <tbody className="divide-y divide-gray-200">

            {table.getRowModel().rows.length > 0 ? (

              table.getRowModel().rows.map((row) => (

                <tr
                  key={row.id}
                  id={`instructor-${row.original.instructor_id}`}
                  // was: className="hover:bg-gray-50"
                  className={`group hover:bg-gray-50"`}
                >

                  {row.getVisibleCells().map((cell) => {

                    const sticky = isStickyCol(cell.column.id);

                    return (

                      <td
                        key={cell.id}
                        style={
                          sticky
                            ? { left: stickyLeftOffset(cell.column.id) }
                            : undefined
                        }
                        // was: className="px-6 py-4 text-sm"
                        className={`px-4 sm:px-6 py-4 text-sm
                               ${sticky
                            ? "sticky z-10 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.15)] bg-white group-hover:bg-gray-50"
                            : ""

                          }
                                                    ${cell.column.id === "index"
                            ? "min-w-[56px]"
                            : ""
                          }
                                                    ${cell.column.id === "user_full_name"
                            ? "min-w-[150px] font-medium shadow-[2px_0_4px_rgba(0,0,0,0.06)]"
                            : ""
                          }
                                                `}
                      >

                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}

                      </td>

                    );

                  })}

                </tr>

              ))

            ) : (

              <tr>

                <td
                  colSpan={columns.length}
                  className="text-center py-6 text-gray-500"
                >
                  No trainees found.
                </td>

              </tr>

            )}

          </tbody>

        </table>

      </div>


      {/* Swipe hint — only shown on phone widths where columns actually overflow */}
      <div className="flex sm:hidden items-center gap-1.5 text-xs text-slate-400 -mt-2">
        <ArrowLeft size={12} className="rotate-180" />
        <span>Swipe to see Email, Mobile, Status, Actions</span>
      </div>


      <div className="flex flex-col sm:flex-row justify-between items-center mt-4 text-sm gap-4">

        {/* For paging entries */}
        <div>
          {(() => {
            const pageIndex = table.getState().pagination.pageIndex;
            const pageSize = table.getState().pagination.pageSize;
            const totalRows = table.getFilteredRowModel().rows.length; // filtered or full data
            const startRow = pageIndex * pageSize + 1;
            const endRow = Math.min((pageIndex + 1) * pageSize, totalRows);

            return (
              // <>
              // Showing {startRow} to {endRow} of {totalRows} entries
              // </>
              <div className="text-gray-600">
                Showing
                <span className="font-semibold text-gray-900"> {startRow}</span>
                {" "}to{" "}
                <span className="font-semibold text-gray-900">{endRow}</span>
                {" "}of{" "}
                <span className="font-semibold text-red-600">{totalRows}</span>
                {" "}entries
              </div>
            );
          })()}
        </div>


        <div className="flex items-center gap-3">
          {/* <span>Rows per page:</span> */}
          <span className="text-gray-600 font-medium">
            Rows per page
          </span>

          <Select
            options={[5, 10, 20, 50].map((size) => ({
              value: size,
              label: size.toString(),
            }))}
            value={{
              value: currentPageSize,
              label: currentPageSize.toString(),
            }}
            onChange={(selectedOption) =>
              handlePageSizeChange(selectedOption.value)
            }
            // was: styles={selectStyles}
            styles={{ ...selectStyles, menuPortal: (base) => ({ ...base, zIndex: 9999 }) }}
            menuPlacement="auto"
            menuPosition="fixed"
            // was: (menuPortalTarget was missing — this is the actual fix for the overlap seen in the screenshot)
            menuPortalTarget={document.body}
            className="react-select-container"
            classNamePrefix="react-select"
            // className="w-20" // Add a fixed width if needed
            isSearchable={false} // Disable search for this simple selector
          />
        </div>


        {/* was: className="flex items-center gap-1 flex-wrap" — same off-screen
                    button clipping bug as StudentEnrollmentTable.jsx (see that file's
                    comment for the full explanation); same fix applied here. */}
        <div className="flex items-center gap-1 flex-wrap w-full sm:w-auto justify-center sm:justify-start">

          <button
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
            // className="px-2 py-1 border rounded disabled:opacity-50 cursor-pointer"
            className="px-3 py-1.5 border border-slate-300 rounded-md
                                bg-white hover:bg-slate-100 hover:border-red-500 transition-all
                                    duration-200 cursor-pointer disabled:opacity-40"
          >
            {"<<"}
          </button>

          <button
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            // className="px-2 py-1 border rounded disabled:opacity-50 cursor-pointer"
            className="px-3 py-1.5 border border-slate-300 rounded-md bg-white
                                hover:bg-slate-100 hover:border-red-500 transition-all
                                duration-200 cursor-pointer disabled:opacity-40"
          >
            {"<"}
          </button>


          {Array.from({ length: table.getPageCount() }, (_, i) => i)
            .filter((i) => {
              const current = table.getState().pagination.pageIndex;
              return (
                i === 0 ||
                i === table.getPageCount() - 1 ||
                Math.abs(current - i) <= 2
              );
            })
            .reduce((acc, page, i, arr) => {
              if (i > 0 && page - arr[i - 1] > 1) acc.push("...");
              acc.push(page);
              return acc;
            }, [])
            .map((p, i) =>
              p === "..." ? (
                <span key={`ellipsis-${i}`} className="px-2 py-1 text-gray-500">
                  ...
                </span>
              ) : (
                <button
                  key={p}
                  onClick={() => table.setPageIndex(p)}
                  // className={`px-3 py-1.5 rounded-md bg-red-600 text-white font-semibold shadow-sm
                  //     ${table.getState().pagination.pageIndex === p
                  //         ? "bg-red-600 text-white"
                  //         : "bg-white"
                  //     }`}
                  className={`px-3 py-1.5 rounded-md font-semibold shadow-sm transition-all duration-200 cursor-pointer
                                    ${table.getState().pagination.pageIndex === p
                      ? "bg-red-600 text-white"
                      : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-100 hover:border-red-500"
                    }`}
                >
                  {p + 1}
                </button>
              )
            )}


          <button
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            // className="px-2 py-1 border rounded disabled:opacity-50 cursor-pointer"
            className="px-3 py-1.5 border border-slate-300 rounded-md bg-white hover:bg-slate-100
                                hover:border-red-500 transition-all duration-200 cursor-pointer disabled:opacity-40"
          >
            {">"}
          </button>

          <button
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
            disabled={!table.getCanNextPage()}
            // className="px-2 py-1 border rounded disabled:opacity-50 cursor-pointer"
            className="px-3 py-1.5 border border-slate-300 rounded-md bg-white hover:bg-slate-100
                                hover:border-red-500 transition-all duration-200 cursor-pointer disabled:opacity-40"
          >
            {">>"}
          </button>

        </div>

      </div>

      {/* Enroll Trainee Modal */}
      {/* {showEnrollModal && (
        <div className="fixed inset-0 z-[1000] flex items-center
                    justify-center bg-black/50 p-4">

          <div className="bg-white rounded-2xl shadow-2xl
                        w-full max-w-xl overflow-hidden">

            <div className="flex items-center justify-between
                            px-6 py-5 bg-slate-900 text-white">

              <div>
                <h2 className="text-xl font-semibold">
                  Enroll Trainee
                </h2>

                <p className="text-sm text-slate-300 mt-1">
                  Select courses for this trainee.
                </p>
              </div>

              <button
                onClick={closeEnrollModal}
                className="text-slate-300 hover:text-white cursor-pointer"
              >
                <X size={22} />
              </button>

            </div>

            <div className="p-6 space-y-5">

              <div className="bg-slate-50 border border-slate-200
                                rounded-lg p-4">

                <p className="text-xs text-slate-500 font-medium">
                  TRAINEE
                </p>

                <p className="font-semibold text-slate-800 mt-1">
                  {selectedEmployee?.user_full_name}
                </p>

                <p className="text-sm text-slate-500">
                  {selectedEmployee?.user_email}
                </p>

              </div>

              <div>

                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Select courses
                </label>

                <Select
                  isMulti
                  isLoading={coursesLoading}
                  isDisabled={coursesLoading || companyCourses.length === 0}
                  options={companyCourses.map(course => ({
                    value: course.training_id,
                    label: course.training_title,
                    ...course
                  }))}
                  value={selectedTrainings}
                  onChange={(selected) => setSelectedTrainings(selected || [])}
                  placeholder={
                    coursesLoading
                      ? "Loading available courses..."
                      : "Search and select courses..."
                  }
                  noOptionsMessage={() =>
                    coursesLoading
                      ? "Loading courses..."
                      : "This trainee is already enrolled in all available courses."
                  }
                  styles={{
                    ...selectStyles,
                    menuPortal: (base) => ({
                      ...base,
                      zIndex: 1100
                    })
                  }}
                  menuPortalTarget={document.body}
                  menuPosition="fixed"
                />

                <p className="text-xs text-slate-500 mt-2">
                  {selectedTrainings.length} course(s) selected
                </p>

              </div>

            </div>

            <div className="flex justify-end gap-3 px-6 py-4
                            bg-slate-50 border-t border-slate-200">

              <button
                onClick={closeEnrollModal}
                className="px-5 py-2 rounded-lg border
                               border-slate-300 text-slate-700
                               hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>

              <button
                onClick={submitEnrollment}
                disabled={
                  selectedTrainings.length === 0 || enrolling
                }
                className="px-5 py-2 rounded-lg bg-red-600
                               text-white font-medium
                               hover:bg-red-700
                               disabled:opacity-50
                               disabled:cursor-not-allowed
                               cursor-pointer"
              >
                {enrolling ? "Enrolling..." : "Enroll Selected"}
              </button>

            </div>

          </div>

        </div>
      )} */}


      {/* Enroll Trainee Modal */}
      {showEnrollModal && (
        <div
          className="fixed inset-0 z-[1000] bg-black/50 flex items-center justify-center p-3 sm:p-5"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !enrolling) {
              closeEnrollModal();
            }
          }}
        >
          <div className="bg-white w-full max-w-2xl max-h-[92vh] rounded-xl shadow-2xl flex flex-col overflow-hidden">

            <div className="bg-slate-50 border-b border-gray-200 px-5 sm:px-6 py-4 flex items-center justify-between">

              <div>
                <div className="flex items-center gap-2">
                  <FiBookOpen className="text-[#0E182B]" size={19} />

                  <h2 className="text-lg font-bold text-slate-800">
                    Enroll Trainee
                  </h2>
                </div>

                <div className="text-sm text-gray-500 mt-1 flex items-baseline gap-2">
                  <span>Trainee:</span>
                  <span className="font-semibold text-gray-700">
                    {selectedEmployee?.user_full_name}
                  </span>
                
                </div>

              </div>

              <button
                type="button"
                onClick={closeEnrollModal}
                disabled={enrolling}
                className="p-2 rounded-full hover:bg-gray-200 text-gray-500 cursor-pointer disabled:opacity-50"
              >
                <X size={21} />
              </button>
            </div>

            <div className="overflow-y-auto p-5 sm:p-6 space-y-5">

              <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex gap-3">

                <FiInfo className="text-blue-600 shrink-0 mt-0.5" />

                <div className="text-xs text-blue-800 leading-relaxed">
                  <p className="font-semibold">
                    Course enrollment information
                  </p>

                  <p className="mt-1">
                    Select courses assigned to your company.
                    Courses in which this trainee is already pending
                    approval or approved are automatically excluded.
                  </p>
                </div>

              </div>


              {enrolledCourses.length > 0 && (
                <div className="border border-gray-200 rounded-lg overflow-hidden">

                  <div className="bg-slate-50 px-4 py-3 border-b border-gray-200 flex items-center justify-between">

                    <div>
                      <h3 className="text-sm font-semibold text-slate-800">
                        Already Enrolled Courses
                      </h3>

                      <p className="text-xs text-gray-500 mt-0.5">
                        Courses this trainee is already enrolled in
                      </p>
                    </div>

                    <span className="px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold">
                      {enrolledCourses.length} Enrolled
                    </span>

                  </div>

                  <div className="divide-y divide-gray-100">

                    {enrolledCourses.map((training) => {

                      const isApproved = training.enroll_status === "A";

                      return (
                        <div
                          key={training.enroll_id}
                          className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >

                          <div className="flex items-start gap-2 min-w-0">

                            <div className="w-9 h-9 shrink-0 rounded-lg bg-slate-100 flex items-center justify-center">
                              <FiBookOpen
                                className="text-slate-600"
                                size={17}
                              />
                            </div>

                            <div className="min-w-0">

                              <p className="text-sm font-semibold text-gray-800 break-words">
                                {training.training_title}
                              </p>

                              {training.course_name && (
                                <p className="text-xs text-gray-500 mt-0.5">
                                  {training.course_name}
                                </p>
                              )}

                            </div>

                          </div>

                          <span
                            className={`text-xs font-medium rounded-full px-3 py-1 self-start sm:self-center whitespace-nowrap border ${isApproved
                              ? "text-green-700 bg-green-50 border-green-100"
                              : "text-amber-700 bg-amber-50 border-amber-100"
                              }`}
                          >
                            {training.enrollment_status_label}
                          </span>

                        </div>
                      );
                    })}

                  </div>
                </div>
              )}


              <div>

                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Courses
                  <span className="text-red-500"> *</span>
                </label>

                <Select
                  isMulti
                  isLoading={coursesLoading}
                  isDisabled={coursesLoading || companyCourses.length === 0 || enrolling}
                  options={companyCourses.map(course => ({
                    value: Number(course.training_id),
                    label: course.training_title,
                    ...course,
                  }))}
                  value={selectedTrainings}
                  onChange={(selected) =>
                    setSelectedTrainings(selected || [])
                  }
                  placeholder={
                    coursesLoading
                      ? "Loading available courses..."
                      : "Search and select courses..."
                  }
                  noOptionsMessage={() =>
                    coursesLoading
                      ? "Loading courses..."
                      : "This trainee is already enrolled in all available courses."
                  }
                  closeMenuOnSelect={false}
                  styles={{
                    ...selectStyles,
                    menuPortal: base => ({
                      ...base,
                      zIndex: 1100,
                    }),
                  }}
                  menuPortalTarget={document.body}
                  menuPosition="fixed"
                />

                <p className="text-xs text-gray-500 mt-2">
                  {selectedTrainings.length} course(s) selected
                </p>

              </div>

              {selectedTrainings.length > 0 ? (

                <div className="space-y-3">

                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-800">
                        Selected Courses
                      </h3>

                      <p className="text-xs text-gray-500 mt-0.5">
                        Review the courses before enrolling this trainee.
                      </p>
                    </div>

                    <span className="px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold">
                      {selectedTrainings.length} Selected
                    </span>
                  </div>

                  <div className="border border-gray-200 rounded-lg divide-y divide-gray-100 overflow-hidden">

                    {selectedTrainings.map((training, index) => (

                      <div
                        key={training.value}
                        className="p-4 flex items-center justify-between gap-3"
                      >

                        <div className="flex items-center gap-3 min-w-0">

                          <div className="w-9 h-9 shrink-0 rounded-lg bg-slate-100 flex items-center justify-center">
                            <FiBookOpen
                              className="text-slate-600"
                              size={17}
                            />
                          </div>

                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-800 break-words">
                              {training.label}
                            </p>

                            <p className="text-[11px] text-gray-500 mt-0.5">
                              Course {index + 1}
                            </p>
                          </div>

                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            removeSelectedTraining(training.value)
                          }
                          disabled={enrolling}
                          className="shrink-0 flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 font-medium cursor-pointer disabled:opacity-50"
                        >
                          <FiTrash2 size={14} />
                          Remove
                        </button>

                      </div>

                    ))}

                  </div>

                </div>

              ) : (

                <div className="border-2 border-dashed border-gray-200 rounded-lg py-10 px-4 flex flex-col items-center text-center">

                  <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
                    <FiBookOpen className="text-slate-500" size={22} />
                  </div>

                  <p className="text-sm font-medium text-gray-700">
                    No Courses Selected
                  </p>

                  <p className="text-xs text-gray-400 mt-1 max-w-sm">
                    Select one or more available courses from the dropdown above.
                  </p>

                </div>

              )}

              {!coursesLoading && companyCourses.length === 0 && (

                <div className="bg-amber-50 border border-amber-100 rounded-lg p-3">

                  <p className="text-xs text-amber-800">
                    <span className="font-semibold">
                      No available courses.
                    </span>{" "}
                    This trainee may already be enrolled in all courses assigned
                    to your company, or there are currently no active courses available.
                  </p>

                </div>

              )}

            </div>

            <div className="border-t border-gray-100 p-4 sm:px-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-3 bg-white">

              <button
                type="button"
                onClick={closeEnrollModal}
                disabled={enrolling}
                className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 font-medium cursor-pointer min-h-[44px] disabled:opacity-50"
              >
                <X size={17} />
                Cancel
              </button>

              <button
                type="button"
                onClick={submitEnrollment}
                disabled={
                  selectedTrainings.length === 0 ||
                  enrolling ||
                  coursesLoading
                }
                className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg flex items-center justify-center gap-2 font-medium shadow disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer min-h-[44px]"
              >
                {enrolling ? (
                  <>
                    <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <FiSave size={17} />
                    Submit
                  </>
                )}
              </button>

            </div>

          </div>
        </div>
      )}


    </div>

  );
};

export default EmployeeTable;