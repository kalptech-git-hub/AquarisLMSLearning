const express = require("express");
const router = express.Router();

const {
    createTraining,
    getTrainingById,
    updateTraining,
    updateTrainingStatus,
    getAllTrainingsForTrainingTable,
    publishTraining,
    unpublishTraining,
    startEnrollment,
    stopEnrollment,
    getTrainingsDropdown,
    enableCourseCertificate,
    getEmployeeCertificateStatus,
    getCertificateData
} = require("../controllers/training.controller");

const authMiddleware = require("../middlewares/auth.moddleware");
const adminMiddleware = require("../middlewares/admin.middleware");
const adminOrInstructorMiddleware = require("../middlewares/adminOrInstructor.middleware");
const upload = require("../middlewares/upload.middleware");


// Get active and published trainings for dropdown
router.get("/dropdown",
    authMiddleware,
    adminMiddleware,
    getTrainingsDropdown
);

// New for getTrainingById - for edit- preload data
router.get("/:trainingId", authMiddleware, adminOrInstructorMiddleware, getTrainingById);


// New for create training 
router.post(
    "/",
    authMiddleware,
    adminMiddleware,
    upload.single("training_thumbnail"),
    createTraining
);

/* This is route is to fetch all the trainings, 
only on the training table, training details which is on admin dashboard */
router.get("/", authMiddleware, adminMiddleware, getAllTrainingsForTrainingTable);

// GET /api/trainings/:trainingId/certificate-status
router.get("/:trainingId/certificate-status", authMiddleware, getEmployeeCertificateStatus);

router.get("/:trainingId/certificate-details", authMiddleware, getCertificateData);

// New for update training
router.put("/:trainingId", authMiddleware, adminMiddleware, upload.single("training_thumbnail"), updateTraining);

router.patch(
    "/:trainingId/status",
    authMiddleware,
    adminMiddleware,
    updateTrainingStatus
);

router.put(
    "/:trainingId/publish",
    authMiddleware,
    adminOrInstructorMiddleware,
    publishTraining
);

router.put(
    "/:trainingId/unpublish",
    authMiddleware,
    adminOrInstructorMiddleware,
    unpublishTraining
);

router.put("/:trainingId/start-enrollment", authMiddleware, adminOrInstructorMiddleware, startEnrollment);

router.put("/:trainingId/stop-enrollment", authMiddleware, adminOrInstructorMiddleware, stopEnrollment);

// POST /api/trainings/:trainingId/enable-certificate

router.post("/:trainingId/enable-certificate", authMiddleware, adminMiddleware, enableCourseCertificate);

module.exports = router;