import { useState, useEffect, useRef } from "react";
import LessonPlayer from "./LessonPlayer";
import CourseCurriculum from "./CourseCurriculum";
import CircularProgress from "./CircularProgress";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiAward, FiDownload, FiLock, FiSidebar } from "react-icons/fi";
// import DictionaryWidget from "./DictionaryWidget";
import StudentNotificationBell from "../student/StudentNotificationBell";
import axios from "axios";
import CertificateModal from "./CertificateModal";
import { toast } from "react-toastify";

const LearningLayout = ({
    training,
    selectedLesson,
    setSelectedLesson,
    allLessons,
    currentIndex,
    completedLessons,
    markLessonCompleted,
    resourceData
}) => {
    const navigate = useNavigate();
    const learningLayoutRef = useRef(null);
    const [isSecureHidden, setIsSecureHidden] = useState(false);

    const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
        if (typeof window === "undefined") return true;
        const isPhone = window.matchMedia(
            "(pointer: coarse) and (max-width: 767px)"
        ).matches;
        return !isPhone;
    });

    const [isCertModalOpen, setIsCertModalOpen] = useState(false);
    const [certData, setCertData] = useState(null);

    const [showCertTooltip, setShowCertTooltip] = useState(false);

    useEffect(() => {
        const container = learningLayoutRef.current;
        if (!container) return;

        // Disable Right-Click Context Menu
        const handleContextMenu = (e) => {
            e.preventDefault();
        };

        //  Block common browser
        const handleKeyDown = (e) => {
            const key = e.key.toLowerCase();

            // hide content instant 
            if (
                e.key === "PrintScreen" ||
                key === "printscreen" ||
                key === "print" ||
                e.code === "PrintScreen" ||
                e.keyCode === 44 ||
                e.key === "Meta" ||
                e.key === "Win" ||
                (e.ctrlKey && (key === "p" || key === "s" || key === "c"))
            ) {
                setIsSecureHidden(true);
                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();

                try {
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText("Protected Content - Screen Capture Blocked!");
                    }
                } catch (err) {
                    console.log("Clipboard error", err);
                }
                return false;
            }

            // Inspect shortcuts block
            if (
                e.key === "F12" ||
                (e.ctrlKey && e.shiftKey && ["i", "j", "c", "s", "r"].includes(key)) ||
                (e.ctrlKey && key === "u")
            ) {
                e.preventDefault();
                e.stopPropagation();
                return false;
            }
        };




        const handleBlur = () => setIsSecureHidden(true);

        const handleVisibilityChange = () => {
            if (document.hidden || document.visibilityState === "hidden") {
                setIsSecureHidden(true);
            }
        };

        container.addEventListener("contextmenu", handleContextMenu);
        window.addEventListener("keydown", handleKeyDown, true);
        window.addEventListener("keyup", handleKeyDown, true);
        window.addEventListener("blur", handleBlur);
        document.addEventListener("visibilitychange", handleVisibilityChange);

        return () => {
            container.removeEventListener("contextmenu", handleContextMenu);
            window.removeEventListener("keydown", handleKeyDown, true);
            window.removeEventListener("keyup", handleKeyDown, true);
            window.removeEventListener("blur", handleBlur);
            document.removeEventListener("visibilitychange", handleVisibilityChange);
        };
    }, []);

    const progressLessons = allLessons.filter(
        lesson => lesson.lesson_content_type !== "live"
    );

    const completedCount = progressLessons.filter(
        lesson => completedLessons[lesson.lesson_id]
    ).length;

    const progressPercentage =
        progressLessons.length > 0
            ? Math.round((completedCount / progressLessons.length) * 100)
            : 0;

    // Certificate checks
    const isCertificateEnabled =
        Number(training?.certificate_enabled) === 1 || training?.certificate_enabled === true;

    const isCourseCompleted =
        progressLessons.length > 0 && completedCount === progressLessons.length;

    // Both conditions must be met for certificate to unlock
    const isCertificateUnlocked = isCertificateEnabled && isCourseCompleted;

    const handleCertificateClick = async () => {
        if (!isCertificateEnabled) {
            toast.info("Certificate is locked: The instructor has not yet finalized course certificates.");
            return;
        }
        if (!isCourseCompleted) {
            toast.info(`Certificate is locked: Complete 100% of the course (${completedCount}/${progressLessons.length} lessons) to unlock.`);
            return;
        }

        try {
            const token = sessionStorage.getItem("token");
            const res = await axios.get(
                `${import.meta.env.VITE_API_BASE_URL}/api/trainings/${training?.training_id}/certificate-details`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.data.success) {
                setCertData(res.data.certificate);
                setIsCertModalOpen(true);
            }
        } catch (err) {
            console.error("Failed to load certificate:", err);
            toast.error(err.response?.data?.message || "Failed to load certificate details.");
        }
    };

    const isLessonLocked = (lesson) => {
        if (!lesson) return true;
        const lessonIndex = allLessons.findIndex(l => l.lesson_id === lesson.lesson_id);
        if (lessonIndex === 0) return false;
        const previousLesson = allLessons[lessonIndex - 1];
        return !completedLessons[previousLesson.lesson_id];
    };

    const handleLessonSelect = (lesson) => {
        if (!lesson) return;
        if (isLessonLocked(lesson)) return;
        setSelectedLesson(lesson);
    };



    return (
        <div
            ref={learningLayoutRef}
            className="h-[100dvh] flex flex-col bg-slate-900 overflow-hidden font-sans relative select-none"
            style={{
                WebkitUserSelect: "none",
                MozUserSelect: "none",
                msUserSelect: "none",
                userSelect: "none"
            }}
        >
            {/* Absolute Instant Blank */}
            {isSecureHidden && (
                <div
                    onClick={() => setIsSecureHidden(false)}
                    className="absolute inset-0 z-[999999] bg-black flex items-center justify-center select-none cursor-pointer"
                    title="Click anywhere to resume learning"
                >
                    <div className="text-white bg-slate-950 border border-red-500/50 px-10 py-6 rounded-2xl shadow-2xl font-bold text-center flex flex-col items-center gap-3">
                        <span className="text-3xl"></span>
                        <span className="text-lg text-red-400">Screen Capture Blocked</span>
                        <span className="text-xs text-slate-400 font-normal max-w-xs">
                            <br />
                            <span className="text-purple-400 underline mt-1 block">Click anywhere to resume</span>
                        </span>
                    </div>
                </div>
            )}

            {/* Header */}
            <header className="h-16 bg-[#120F1D] text-white flex items-center justify-between px-5 border-b border-white/10 shadow-md shrink-0 z-30">
                <div className="flex items-center gap-4 min-w-0">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 text-slate-300 text-sm font-medium border border-white/10 cursor-pointer"
                    >
                        <FiArrowLeft className="text-base" />
                        <span className="hidden sm:inline">Back</span>
                    </button>

                    <div className="w-px h-6 bg-white/15" />

                    <div className="flex items-center gap-2 cursor-pointer group" onClick={() => navigate("/")}>
                        <div className="w-7 h-7 sm:w-8 sm:h-8 relative transition-transform duration-200 group-hover:scale-105">
                            {/* <img
                                src="/lms_logo.png"
                                alt="AFJ Logo"
                                className="relative z-10 w-full h-auto object-contain object-center select-none pointer-events-none block origin-bottom-right"
                            /> */}

                            <svg
                                viewBox="0 0 40 40"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                                className="
                                            w-full
                                            h-full
                                            drop-shadow-xs
                                        "
                            >
                                <path
                                    d="M6 16L20 6L17 32L6 16Z"
                                    fill="#0b2341"
                                />

                                <path
                                    d="M20 6L34 12L22 23L20 6Z"
                                    fill="#c52d3f"
                                />

                                <path
                                    d="M34 12L36 21L22 23L34 12Z"
                                    fill="#e63946"
                                />

                                <path
                                    d="M17 32L22 23L27 34L17 32Z"
                                    fill="#7a1f44"
                                />
                            </svg>
                        </div>
                        <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-rose-400 bg-clip-text text-transparent hidden xl:block">
                            TrainSphere
                        </h1>
                    </div>

                    <div className="w-px h-6 bg-white/15 hidden xl:block" />

                    <div className="flex items-center gap-2.5 truncate min-w-0">
                        <h2 className="font-semibold text-base text-slate-100 truncate max-w-[280px] xl:max-w-[400px]">
                            {training?.training_title || "Course Details"}
                        </h2>
                        <span className="hidden 2xl:inline-block px-2.5 py-0.5 text-xs font-semibold rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                            {training?.course_code}
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">

                    {/* Certificate Status Button */}
                    {/* <div
                        className="relative"
                        onMouseEnter={() => setShowCertTooltip(true)}
                        onMouseLeave={() => setShowCertTooltip(false)}
                    >
                        <button
                            type="button"
                            onClick={handleCertificateClick}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all duration-200 select-none ${isCertificateUnlocked
                                ? "bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 shadow-lg shadow-amber-500/20 cursor-pointer animate-pulse"
                                : "bg-white/5 border-white/10 text-slate-400 cursor-pointer hover:bg-white/10"
                                }`}
                        >
                            <div className="relative flex items-center justify-center">
                                <FiAward className={`text-base ${isCertificateUnlocked ? "text-slate-950" : "text-slate-400"}`} />
                                {!isCertificateUnlocked && (
                                    <FiLock className="absolute -bottom-1 -right-1 text-[10px] text-amber-400 bg-slate-900 rounded-full" />
                                )}
                            </div>

                            <span className="hidden sm:inline">
                                {isCertificateUnlocked ? "Get Certificate" : "Certificate"}
                            </span>

                            {isCertificateUnlocked ? (
                                <FiDownload className="text-sm hidden sm:inline" />
                            ) : (
                                <span className="text-[10px] px-1.5 py-0.2 rounded bg-white/10 text-slate-400">
                                    Locked
                                </span>
                            )}
                        </button>

                        {showCertTooltip && (
                            <div className="hidden md:block absolute top-full right-0 mt-2 px-3 py-1.5 rounded-md bg-white text-slate-800 text-xs shadow-lg border border-gray-100 whitespace-nowrap z-50
        ">
                                {isCertificateUnlocked
                                    ? <>
                                        🎓 Congratulations! Click to download your Certificate.
                                        <br />
                                        (Make sure you have filled all your personal details. If not update your profile.)
                                    </>
                                    : !isCertificateEnabled
                                        ? "🔒 Certificate Locked: Course content is not yet finalized."
                                        : `🔒 Certificate Locked: Complete 100% of lessons to unlock (${completedCount}/${progressLessons.length}).`}
                            </div>
                        )}
                    </div> */}

                    {isCertificateEnabled && (
                        <div
                            className="relative"
                            onMouseEnter={() => setShowCertTooltip(true)}
                            onMouseLeave={() => setShowCertTooltip(false)}
                        >
                            <button
                                type="button"
                                onClick={handleCertificateClick}
                                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all duration-200 select-none ${isCertificateUnlocked
                                    ? "bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 shadow-lg shadow-amber-500/20 cursor-pointer animate-pulse"
                                    : "bg-white/5 border-white/10 text-slate-400 cursor-pointer hover:bg-white/10"
                                    }`}
                            >
                                <div className="relative flex items-center justify-center">
                                    <FiAward className={`text-base ${isCertificateUnlocked ? "text-slate-950" : "text-slate-400"}`} />
                                    {!isCertificateUnlocked && (
                                        <FiLock className="absolute -bottom-1 -right-1 text-[10px] text-amber-400 bg-slate-900 rounded-full" />
                                    )}
                                </div>

                                <span className="hidden sm:inline">
                                    {isCertificateUnlocked ? "Get Certificate" : "Certificate"}
                                </span>

                                {isCertificateUnlocked ? (
                                    <FiDownload className="text-sm hidden sm:inline" />
                                ) : (
                                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-white/10 text-slate-400">
                                        Locked
                                    </span>
                                )}
                            </button>

                            {showCertTooltip && (
                                <div className="hidden md:block absolute top-full right-0 mt-2 px-3 py-1.5 rounded-md bg-white text-slate-800 text-xs shadow-lg border border-gray-100 whitespace-nowrap z-50
                            ">
                                    {isCertificateUnlocked
                                        ? <>
                                            🎓 Congratulations! Click to download your Certificate.
                                            <br />
                                            (Make sure you have filled all your personal details. If not update your profile.)
                                        </>
                                        : `🔒 Certificate Locked: Complete 100% of lessons to unlock (${completedCount}/${progressLessons.length}).`}
                                </div>
                            )}
                        </div>
                    )}


                    <StudentNotificationBell variant="learning" />
                    <div className="flex items-center gap-3">
                        <CircularProgress percentage={progressPercentage} />
                        <div className="hidden sm:block text-right">
                            <p className="text-xs font-semibold text-slate-200">Your Progress</p>
                            <p className="text-[11px] text-slate-400 font-medium">
                                {completedCount} of {progressLessons.length} completed
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={() => setIsSidebarOpen(prev => !prev)}
                        className={`p-2.5 rounded-xl border transition cursor-pointer flex items-center gap-2 text-xs font-medium ${isSidebarOpen
                            ? "bg-purple-600/20 border-purple-500/40 text-purple-300 hover:bg-purple-600/30"
                            : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white"
                            }`}
                        title={isSidebarOpen ? "Collapse sidebar (Cinema Mode)" : "Expand sidebar"}
                    >
                        <FiSidebar className="text-lg" />
                        <span className="hidden 2xl:inline">
                            {isSidebarOpen ? "Cinema Mode" : "Show Content"}
                        </span>
                    </button>
                </div>
            </header>

            {/* Main Content Workspace */}
            <div className="flex flex-1 overflow-hidden relative">
                <div className="relative flex-1 min-w-0 flex">
                    <LessonPlayer
                        training={training}
                        selectedLesson={selectedLesson}
                        onLessonSelect={handleLessonSelect}
                        allLessons={allLessons}
                        currentIndex={currentIndex}
                        completedLessons={completedLessons}
                        toggleLessonCompletion={markLessonCompleted}
                        resourceData={resourceData}
                    />
                    {/* <DictionaryWidget /> */}
                </div>

                <CourseCurriculum
                    topics={training?.topics}
                    selectedLesson={selectedLesson}
                    onLessonSelect={handleLessonSelect}
                    allLessons={allLessons}
                    currentIndex={currentIndex}
                    completedLessons={completedLessons}
                    isSidebarOpen={isSidebarOpen}
                    setIsSidebarOpen={setIsSidebarOpen}
                    trainingId={training?.training_id}
                    courseId={training?.course_id}
                />
            </div>

            <CertificateModal
                isOpen={isCertModalOpen}
                onClose={() => setIsCertModalOpen(false)}
                data={certData}
            />
        </div>
    );
};

export default LearningLayout;