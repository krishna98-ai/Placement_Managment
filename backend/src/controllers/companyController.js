import {
  createCompany,
  getAllCompanies,
  getCompanyById,
  updateCompany,
  deactivateCompany,
} from "../services/companyService.js";

export const addCompany = async (req, res) => {
  try {
    const company = await createCompany(req.body);

    return res.status(201).json({
      success: true,
      message: "Company created successfully",
      company,
    });
  } catch (error) {
    const status = error.code === 11000 ? 409 : 400;

    return res.status(status).json({
      success: false,
      message: error.code === 11000 ? "Company already exists" : error.message,
    });
  }
};

export const getCompanies = async (req, res) => {
  try {
    const result = await getAllCompanies(req.query);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch companies",
    });
  }
};

export const getCompany = async (req, res) => {
  try {
    const company = await getCompanyById(req.params.companyId);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }

    return res.status(200).json({
      success: true,
      company,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const editCompany = async (req, res) => {
  try {
    const company = await updateCompany(req.params.companyId, req.body);

    return res.status(200).json({
      success: true,
      message: "Company updated successfully",
      company,
    });
  } catch (error) {
    const status =
      error.code === 11000
        ? 409
        : error.message === "Company not found"
          ? 404
          : 400;

    return res.status(status).json({
      success: false,
      message:
        error.code === 11000 ? "Company name already exists" : error.message,
    });
  }
};

export const removeCompany = async (req, res) => {
  try {
    const company = await deactivateCompany(req.params.companyId);

    return res.status(200).json({
      success: true,
      message: "Company deactivated successfully",
      company,
    });
  } catch (error) {
    const status = error.message === "Company not found" ? 404 : 400;

    return res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};
