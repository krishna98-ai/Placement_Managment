import {
  applyToDrive,
  getMyApplications,
  withdrawApplication,
  getDriveApplications,
  updateApplicationStatus,
} from "../services/applicationService.js";

export const apply = async (req, res) => {
  try {
    const application = await applyToDrive(req.user.id, req.params.driveId);

    return res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      application,
    });
  } catch (error) {
    const status =
      error.message === "Student profile not found" ||
      error.message === "Placement drive not found"
        ? 404
        : error.message.includes("already applied")
          ? 409
          : error.message.includes("Invalid")
            ? 400
            : 400;

    return res.status(status).json({
      success: false,
      message: error.message,
      reasons: error.reasons || [],
    });
  }
};

export const getMyApplicationsList = async (req, res) => {
  try {
    const applications = await getMyApplications(req.user.id);

    return res.status(200).json({
      success: true,
      total: applications.length,
      applications,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

export const withdraw = async (req, res) => {
  try {
    const application = await withdrawApplication(
      req.user.id,
      req.params.applicationId,
    );

    return res.status(200).json({
      success: true,
      message: "Application withdrawn successfully",
      application,
    });
  } catch (error) {
    const status = error.message === "Application not found" ? 404 : 400;

    return res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};

export const getApplicationsForDrive = async (req, res) => {
  try {
    const result = await getDriveApplications(req.params.driveId, req.query);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    const status = error.message.includes("not found") ? 404 : 400;

    return res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};

export const changeApplicationStatus = async (req, res) => {
  try {
    const { status, remarks } = req.body;

    const application = await updateApplicationStatus(
      req.params.applicationId,
      status,
      remarks,
    );

    return res.status(200).json({
      success: true,
      message: "Application status updated successfully",
      application,
    });
  } catch (error) {
    const statusCode =
      error.message === "Application not found" ||
      error.message === "Student profile not found"
        ? 404
        : 400;

    return res.status(statusCode).json({
      success: false,
      message: error.message,
    });
  }
};
