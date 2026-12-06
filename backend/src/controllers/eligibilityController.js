import {
  getEligibleDrivesForStudent,
  getEligibleStudentsForDrive,
} from "../services/eligibilityService.js";

// Student: Get eligible placement drives
export const getMyEligibleDrives = async (req, res) => {
  try {
    const drives = await getEligibleDrivesForStudent(req.user.id);

    return res.status(200).json({
      success: true,
      total: drives.length,
      drives,
    });
  } catch (error) {
    const status = error.message === "Student profile not found" ? 404 : 500;

    return res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};

// TPO: Get eligible and ineligible students for a drive
export const getDriveEligibility = async (req, res) => {
  try {
    const result = await getEligibleStudentsForDrive(req.params.driveId);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    const status = error.message === "Placement drive not found" ? 404 : 400;

    return res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};
