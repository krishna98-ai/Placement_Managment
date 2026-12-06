import express from "express";

import {
  addDrive,
  getDrives,
  getDrive,
  editDrive,
  finishDrive,
} from "../controllers/driveController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getDrives);
router.get("/:driveId", getDrive);

router.use(authorize("admin"));

router.post("/", addDrive);
router.patch("/:driveId", editDrive);
router.patch("/:driveId/close", finishDrive);

export default router;
