import express from "express";

import {
  addCompany,
  getCompanies,
  getCompany,
  editCompany,
  removeCompany,
} from "../controllers/companyController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, authorize("admin"));

router.route("/").post(addCompany).get(getCompanies);

router
  .route("/:companyId")
  .get(getCompany)
  .patch(editCompany)
  .delete(removeCompany);

export default router;
