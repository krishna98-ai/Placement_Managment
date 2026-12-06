import express from "express";

import {
  getMyEligibleDrives,
  getDriveEligibility,
} from "../controllers/eligibilityController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

// Student: own eligible drives
router.get("/my-drives", authorize("student"), getMyEligibleDrives);

// TPO: eligible students for a drive
router.get("/drive/:driveId/students", authorize("admin"), getDriveEligibility);

export default router;
