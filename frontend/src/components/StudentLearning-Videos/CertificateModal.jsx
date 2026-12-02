import React, { useRef } from "react";
import { FiDownload, FiPrinter, FiX } from "react-icons/fi";

export default function CertificateModal({ isOpen, onClose, data }) {
  const printRef = useRef(null);

  if (!isOpen || !data) return null;

  const handlePrint = () => {
    window.print();
  };

  const formattedDate = data.issued_at
    ? new Date(data.issued_at).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
    : "–";

  return (
    <div className="fixed inset-0 z-[99999] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      {/* Container */}
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-4xl w-full my-auto overflow-hidden">

        {/* Top Control Bar (Hidden when printing) */}
        <div className="flex items-center justify-between px-6 py-3 bg-slate-900 text-white print:hidden">
          <span className="font-semibold text-sm">Course Completion Certificate</span>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs transition cursor-pointer"
            >
              <FiPrinter size={15} /> Print / Save as PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-white/10 rounded-lg text-slate-300 hover:text-white transition cursor-pointer"
            >
              <FiX size={18} />
            </button>
          </div>
        </div>

        {/* PRINTABLE CERTIFICATE CANVAS */}
        <div
          ref={printRef}
          id="certificate-print-area"
          className="p-8 sm:p-12 bg-[#FCFCFC] text-slate-800 text-center relative select-none"
          style={{ minHeight: "560px" }}
        >
          {/* Double Ornamental Border */}
          <div className="border-[6px] border-[#1B357F] p-6 relative rounded-sm">
            <div className="border-[2px] border-amber-500 p-8 relative flex flex-col items-center justify-between min-h-[460px]">

              {/* Corner Accents */}
              <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-amber-600" />
              <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-amber-600" />
              <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-amber-600" />
              <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-amber-600" />

              {/* Header */}
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-amber-700 font-bold mb-1">
                  Certificate of Completion
                </p>
                <h1 className="text-3xl sm:text-4xl font-serif font-extrabold text-[#1B357F] tracking-wide">
                  TRAINSPHERE ACADEMY
                </h1>
                <div className="w-24 h-1 bg-amber-500 mx-auto mt-2 mb-4" />
                <p className="text-xs text-slate-500 italic">This is proudly awarded to</p>
              </div>

              {/* Dynamic Enrolled Person Name */}
              <div className="my-3">
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 border-b-2 border-slate-300 pb-1 px-8 inline-block">
                  {data.user_full_name || "Student Name"}
                </h2>
                {/* {data.address && (
                  <p className="text-[11px] text-slate-500 mt-1 max-w-md mx-auto">
                    {data.address}
                  </p>
                )} */}
                {data.company_name && (
                  <p className="text-[11px] text-slate-500 mt-1 max-w-md mx-auto">
                    {data.company_name}
                  </p>
                )}

              </div>

              {/* Dynamic Course & Training Text */}
              <div className="max-w-xl text-xs sm:text-sm text-slate-600 leading-relaxed">
                For successfully fulfilling all curriculum requirements and completing:
                <p className="text-base sm:text-lg font-bold text-[#1B357F] mt-1">
                  {data.training_title}
                </p>
                <p className="text-xs font-semibold text-amber-800">
                  {data.course_name} ({data.course_code})
                </p>
              </div>

              {/* Footer: Date, Seal, ID */}
              <div className="w-full flex items-end justify-between mt-8 pt-4 border-t border-slate-200 text-left text-xs">
                <div>
                  <p className="text-[10px] uppercase text-slate-400 font-semibold tracking-wider">Date of Issue</p>
                  <p className="font-semibold text-slate-700">{formattedDate}</p>
                </div>

                {/* Seal */}
                <div className="w-16 h-16 rounded-full border-2 border-amber-500 bg-amber-50 flex flex-col items-center justify-center shadow-inner">
                  <span className="text-[9px] font-bold text-amber-800 tracking-tighter">OFFICIAL</span>
                  <span className="text-sm">★</span>
                  <span className="text-[8px] font-bold text-amber-800">SEAL</span>
                </div>

                <div className="text-right">
                  <p className="text-[10px] uppercase text-slate-400 font-semibold tracking-wider">Certificate ID</p>
                  <p className="font-mono text-[11px] font-bold text-slate-700">
                    {data.certificate_number}
                  </p>
                </div>
              </div>

            </div>
          </div>
        </div>

      </div>

      {/* Print CSS to isolate certificate in landscape mode */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #certificate-print-area, #certificate-print-area * {
            visibility: visible;
          }
          #certificate-print-area {
            position: fixed;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            margin: 0;
            padding: 20px;
            background: white !important;
          }
          @page {
            size: landscape;
            margin: 0;
          }
        }
      `}</style>
    </div>
  );
}