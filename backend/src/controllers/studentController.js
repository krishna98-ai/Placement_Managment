import StudentProfile from "../models/StudentProfile.js";

import {
  getAllStudents,
  getStudentById,
  updateStudentAcademics,
  updateVerificationStatus,
  updateStudentAccountStatus,
  updateMyProfile,
} from "../services/studentService.js";

// Get logged-in student's own profile
export const getMyProfile = async (req, res) => {
  try {
    const student = await StudentProfile.findOne({
      user: req.user.id,
    }).populate("user", "name email");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      student,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch profile",
    });
  }
};

// Get all students
export const getStudents = async (req, res) => {
  try {
    const result = await getAllStudents(req.query);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("Get students error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch students",
    });
  }
};

// Get student by ID
export const getStudent = async (req, res) => {
  try {
    const student = await getStudentById(req.params.studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    return res.status(200).json({
      success: true,
      student,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Update academic records
export const updateAcademics = async (req, res) => {
  try {
    const student = await updateStudentAcademics(
      req.params.studentId,
      req.body,
    );

    return res.status(200).json({
      success: true,
      message: "Academic records updated. Verification is pending.",
      student,
    });
  } catch (error) {
    console.error("Update academics error:", error.message);

    const status = error.message === "Student not found" ? 404 : 400;

    return res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};

// Verify or reject academic records
export const updateVerification = async (req, res) => {
  try {
    const student = await updateVerificationStatus(
      req.params.studentId,
      req.body.status,
    );

    return res.status(200).json({
      success: true,
      message: "Verification status updated",
      student,
    });
  } catch (error) {
    const status = error.message === "Student not found" ? 404 : 400;

    return res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};

// Activate or deactivate student account
export const updateAccountStatus = async (req, res) => {
  try {
    const user = await updateStudentAccountStatus(
      req.params.studentId,
      req.body.isActive,
    );

    return res.status(200).json({
      success: true,
      message: "Student account status updated",
      user,
    });
  } catch (error) {
    const status = error.message.includes("not found") ? 404 : 400;

    return res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};


export const editMyProfile = async (req, res) => {
  try {
    const student = await updateMyProfile(req.user.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: student,
    });
  } catch (error) {
    console.error("Profile update error:", error.message);

    const statusCode =
      error.message === "Student profile not found" ? 404 : 400;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Profile update failed",
    });
  }
};
