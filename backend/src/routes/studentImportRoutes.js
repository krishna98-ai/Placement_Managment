import express from "express";
import uploadExcel from "../middleware/uploadMiddleware.js";
import { importStudents } from "../controllers/studentImportController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, authorize("admin"));

router.post("/students", uploadExcel.single("file"), importStudents);

export default router;
