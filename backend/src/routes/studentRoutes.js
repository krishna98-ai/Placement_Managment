import express from "express";

import {
  getMyProfile,
  getStudents,
  getStudent,
  updateAcademics,
  updateVerification,
  updateAccountStatus,
  editMyProfile,
} from "../controllers/studentController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes require login
router.use(protect);

// Student can access only their own profile
router.get("/me", getMyProfile);
router.patch("/me", authorize("student"), editMyProfile);
// All routes below require admin role
router.use(authorize("admin"));

router.get("/", getStudents);

router.get("/:studentId", getStudent);

router.patch("/:studentId/academics", updateAcademics);

router.patch("/:studentId/verification", updateVerification);

router.patch("/:studentId/account-status", updateAccountStatus);

export default router;
