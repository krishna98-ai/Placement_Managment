import express from "express";
import {
  apply,
  getMyApplicationsList,
  withdraw,
  getApplicationsForDrive,
  changeApplicationStatus,
} from "../controllers/applicationController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

// Student routes
router.get("/my-applications", authorize("student"), getMyApplicationsList);
router.post("/apply/:driveId", authorize("student"), apply);
router.patch("/:applicationId/withdraw", authorize("student"), withdraw);

// TPO/Admin routes
router.get("/drive/:driveId", authorize("admin"), getApplicationsForDrive);

router.patch(
  "/:applicationId/status",
  authorize("admin"),
  changeApplicationStatus,
);

export default router;
