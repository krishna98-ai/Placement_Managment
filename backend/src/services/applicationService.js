import mongoose from "mongoose";
import Application from "../models/Application.js";
import StudentProfile from "../models/StudentProfile.js";
import PlacementDrive from "../models/PlacementDrive.js";
import { evaluateEligibility } from "./eligibilityService.js";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

export const applyToDrive = async (userId, driveId) => {
  if (!isValidId(driveId)) {
    throw new Error("Invalid placement drive ID");
  }

  const student = await StudentProfile.findOne({ user: userId });

  if (!student) {
    throw new Error("Student profile not found");
  }

  const drive = await PlacementDrive.findById(driveId);

  if (!drive) {
    throw new Error("Placement drive not found");
  }

  const eligibility = evaluateEligibility(student, drive);

  if (!eligibility.isEligible) {
    const error = new Error("You are not eligible for this drive");
    error.reasons = eligibility.reasons;
    throw error;
  }

  try {
    const application = await Application.create({
      student: student._id,
      drive: drive._id,
      status: "applied",
      eligibilitySnapshot: {
        isEligible: eligibility.isEligible,
        reasons: eligibility.reasons,
        evaluatedAt: new Date(),
      },
      resumeUrl: student.resumeUrl || "",
    });

    return application;
  } catch (error) {
    if (error.code === 11000) {
      throw new Error("You have already applied to this drive");
    }
    throw error;
  }
};

export const getMyApplications = async (userId) => {
  const student = await StudentProfile.findOne({ user: userId });

  if (!student) {
    throw new Error("Student profile not found");
  }

  return Application.find({ student: student._id })
    .populate({
      path: "drive",
      populate: { path: "company", select: "name logo website" },
    })
    .sort({ appliedAt: -1 });
};

export const withdrawApplication = async (userId, applicationId) => {
  if (!isValidId(applicationId)) {
    throw new Error("Invalid application ID");
  }

  const student = await StudentProfile.findOne({ user: userId });

  if (!student) {
    throw new Error("Student profile not found");
  }

  const application = await Application.findOne({
    _id: applicationId,
    student: student._id,
  });

  if (!application) {
    throw new Error("Application not found");
  }

  if (["selected", "rejected", "withdrawn"].includes(application.status)) {
    throw new Error(
      `You cannot withdraw an application with status: ${application.status}`,
    );
  }

  application.status = "withdrawn";
  await application.save();

  return application;
};

export const getDriveApplications = async (driveId, filters = {}) => {
  if (!isValidId(driveId)) {
    throw new Error("Invalid placement drive ID");
  }

  const drive = await PlacementDrive.findById(driveId);

  if (!drive) {
    throw new Error("Placement drive not found");
  }

  const query = { drive: driveId };

  if (filters.status) {
    query.status = filters.status;
  }

  const applications = await Application.find(query)
    .populate({
      path: "student",
      populate: {
        path: "user",
        select: "name email isActive",
      },
    })
    .sort({ appliedAt: -1 });

  return {
    total: applications.length,
    applications,
  };
};

export const updateApplicationStatus = async (
  applicationId,
  newStatus,
  remarks = "",
) => {
  const allowedStatuses = ["shortlisted", "rejected", "selected", "waitlisted"];

  if (!allowedStatuses.includes(newStatus)) {
    throw new Error("Invalid application status");
  }

  if (!isValidId(applicationId)) {
    throw new Error("Invalid application ID");
  }

  const application = await Application.findById(applicationId);

  if (!application) {
    throw new Error("Application not found");
  }

  const student = await StudentProfile.findById(application.student);

  if (!student) {
    throw new Error("Student profile not found");
  }

  if (newStatus === "selected") {
    const anotherSelection = await Application.findOne({
      student: student._id,
      status: "selected",
      _id: { $ne: application._id },
    });

    if (anotherSelection) {
      throw new Error(
        "This student is already selected for another placement drive",
      );
    }
  }

  application.status = newStatus;
  application.remarks = remarks;
  await application.save();

  if (newStatus === "selected") {
    student.placementStatus = "placed";
  } else {
    const otherSelectedApplication = await Application.findOne({
      student: student._id,
      status: "selected",
      _id: { $ne: application._id },
    });

    if (!otherSelectedApplication) {
      student.placementStatus = "not_placed";
    }
  }

  await student.save();

  return application;
};
