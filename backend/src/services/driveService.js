import mongoose from "mongoose";
import PlacementDrive from "../models/PlacementDrive.js";
import Company from "../models/Company.js";

export const createDrive = async (data, adminId) => {
  const {
    company,
    jobRole,
    jobDescription,
    jobType,
    workLocation,
    package: salaryPackage,
    eligibility,
    applicationDeadline,
    driveDate,
    status,
  } = data;

  if (!mongoose.isValidObjectId(company)) {
    throw new Error("Valid company is required");
  }

  const companyExists = await Company.findOne({
    _id: company,
    isActive: true,
  });

  if (!companyExists) {
    throw new Error("Active company not found");
  }

  if (!jobRole?.trim()) {
    throw new Error("Job role is required");
  }

  if (!applicationDeadline || new Date(applicationDeadline) <= new Date()) {
    throw new Error("Application deadline must be in the future");
  }

  if (
    !eligibility ||
    !Array.isArray(eligibility.allowedCourses) ||
    eligibility.allowedCourses.length === 0
  ) {
    throw new Error("At least one eligible course is required");
  }

  if (
    !Array.isArray(eligibility.allowedBatches) ||
    eligibility.allowedBatches.length === 0
  ) {
    throw new Error("At least one eligible batch is required");
  }

  const drive = await PlacementDrive.create({
    company,
    jobRole: jobRole.trim(),
    jobDescription,
    jobType,
    workLocation,
    package: salaryPackage,
    eligibility: {
      ...eligibility,
      allowedCourses: eligibility.allowedCourses.map((course) =>
        course.trim().toUpperCase(),
      ),
    },
    applicationDeadline,
    driveDate,
    status: status || "draft",
    createdBy: adminId,
  });

  return drive;
};

export const getAllDrives = async ({
  page = 1,
  limit = 10,
  status,
  company,
} = {}) => {
  page = Math.max(1, Number(page) || 1);
  limit = Math.min(100, Math.max(1, Number(limit) || 10));

  const filter = {};

  if (status) {
    filter.status = status;
  }

  if (company && mongoose.isValidObjectId(company)) {
    filter.company = company;
  }

  const [drives, total] = await Promise.all([
    PlacementDrive.find(filter)
      .populate("company", "name industry location")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    PlacementDrive.countDocuments(filter),
  ]);

  return {
    drives,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getDriveById = async (driveId) => {
  if (!mongoose.isValidObjectId(driveId)) {
    throw new Error("Invalid drive ID");
  }

  return PlacementDrive.findById(driveId)
    .populate("company", "name industry location website")
    .populate("createdBy", "name email");
};

export const updateDrive = async (driveId, data) => {
  if (!mongoose.isValidObjectId(driveId)) {
    throw new Error("Invalid drive ID");
  }

  const drive = await PlacementDrive.findById(driveId);

  if (!drive) {
    throw new Error("Placement drive not found");
  }

  const allowedFields = [
    "jobRole",
    "jobDescription",
    "jobType",
    "workLocation",
    "package",
    "eligibility",
    "applicationDeadline",
    "driveDate",
    "status",
  ];

  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      drive[field] = data[field];
    }
  }

  if (data.company !== undefined) {
    if (!mongoose.isValidObjectId(data.company)) {
      throw new Error("Invalid company ID");
    }

    const companyExists = await Company.findOne({
      _id: data.company,
      isActive: true,
    });

    if (!companyExists) {
      throw new Error("Active company not found");
    }

    drive.company = data.company;
  }

  if (drive.eligibility?.allowedCourses) {
    drive.eligibility.allowedCourses = drive.eligibility.allowedCourses.map(
      (course) => course.trim().toUpperCase(),
    );
  }

  await drive.save();

  return drive;
};

export const closeDrive = async (driveId) => {
  if (!mongoose.isValidObjectId(driveId)) {
    throw new Error("Invalid drive ID");
  }

  const drive = await PlacementDrive.findByIdAndUpdate(
    driveId,
    { status: "closed" },
    { new: true, runValidators: true },
  );

  if (!drive) {
    throw new Error("Placement drive not found");
  }

  return drive;
};
