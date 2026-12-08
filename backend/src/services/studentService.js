import mongoose from "mongoose";
import StudentProfile from "../models/StudentProfile.js";
import User from "../models/User.js";
import calculateCGPA from "../utils/calculateCGPA.js";

// Get all students with pagination and filters
export const getAllStudents = async ({
  page = 1,
  limit = 10,
  search = "",
  course = "",
  batch = "",
  verificationStatus = "",
} = {}) => {
  page = Math.max(1, Number(page) || 1);
  limit = Math.min(100, Math.max(1, Number(limit) || 10));

  const filter = {};

  if (course) {
    filter.course = course.trim().toUpperCase();
  }

  if (batch && Number.isFinite(Number(batch))) {
    filter.batch = Number(batch);
  }

  if (["pending", "verified", "rejected"].includes(verificationStatus)) {
    filter.verificationStatus = verificationStatus;
  }

  if (search.trim()) {
    const regex = new RegExp(
      search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i",
    );

    const matchingUsers = await User.find({
      $or: [{ name: regex }, { email: regex }],
    }).select("_id");

    filter.$or = [
      { enrollmentNumber: regex },
      { rollNumber: regex },
      { user: { $in: matchingUsers.map((user) => user._id) } },
    ];
  }

  const [students, total] = await Promise.all([
    StudentProfile.find(filter)
      .populate("user", "name email isActive")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    StudentProfile.countDocuments(filter),
  ]);

  return {
    students,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Get student by profile ID
export const getStudentById = async (studentId) => {
  if (!mongoose.isValidObjectId(studentId)) {
    throw new Error("Invalid student ID");
  }

  return StudentProfile.findById(studentId).populate(
    "user",
    "name email isActive",
  );
};

// Update academic records by TPO
export const updateStudentAcademics = async (studentId, academicData) => {
  if (!mongoose.isValidObjectId(studentId)) {
    throw new Error("Invalid student ID");
  }

  const student = await StudentProfile.findById(studentId);

  if (!student) {
    throw new Error("Student not found");
  }

  const { tenthPercentage, twelfthPercentage, semesters, activeBacklogs } =
    academicData;

  if (tenthPercentage !== undefined) {
    student.academic.tenthPercentage = tenthPercentage;
  }

  if (twelfthPercentage !== undefined) {
    student.academic.twelfthPercentage = twelfthPercentage;
  }

  if (activeBacklogs !== undefined) {
    student.academic.activeBacklogs = activeBacklogs;
  }

  if (semesters !== undefined) {
    if (!Array.isArray(semesters)) {
      throw new Error("Semesters must be an array");
    }

    student.academic.semesters = semesters;

    // Provisional weighted CGPA calculation.
    // Confirm official university formula before production use.
    student.academic.cumulativeCGPA = calculateCGPA(semesters);
  }

  student.verificationStatus = "pending";

  await student.save();

  return student;
};

// Verify or reject student academic records
export const updateVerificationStatus = async (studentId, status) => {
  if (!mongoose.isValidObjectId(studentId)) {
    throw new Error("Invalid student ID");
  }

  if (!["verified", "rejected", "pending"].includes(status)) {
    throw new Error("Invalid verification status");
  }

  const student = await StudentProfile.findByIdAndUpdate(
    studentId,
    { verificationStatus: status },
    { new: true, runValidators: true },
  ).populate("user", "name email");

  if (!student) {
    throw new Error("Student not found");
  }

  return student;
};

// Activate or deactivate student account
export const updateStudentAccountStatus = async (studentId, isActive) => {
  if (!mongoose.isValidObjectId(studentId)) {
    throw new Error("Invalid student ID");
  }

  if (typeof isActive !== "boolean") {
    throw new Error("isActive must be true or false");
  }

  const student = await StudentProfile.findById(studentId);

  if (!student) {
    throw new Error("Student not found");
  }

  const user = await User.findByIdAndUpdate(
    student.user,
    { isActive },
    { new: true, runValidators: true },
  ).select("name email role isActive");

  if (!user) {
    throw new Error("Student account not found");
  }

  return user;
};


// Update Student Profile
export const updateMyProfile = async (userId, profileData) => {
  const allowedFields = ["phone", "address", "gender"];

  const updates = {};

  for (const field of allowedFields) {
    if (profileData[field] !== undefined) {
      updates[field] = profileData[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new Error("No valid profile fields provided");
  }

  const student = await StudentProfile.findOneAndUpdate(
    { user: userId },
    { $set: updates },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!student) {
    throw new Error("Student profile not found");
  }

  return student;
};
