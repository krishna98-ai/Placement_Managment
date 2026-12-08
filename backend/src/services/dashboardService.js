import StudentProfile from "../models/StudentProfile.js";
import Company from "../models/Company.js";
import PlacementDrive from "../models/PlacementDrive.js";
import Application from "../models/Application.js";

export const getDashboardStats = async () => {
  const [
    totalStudents,
    verifiedStudents,
    pendingStudents,
    placedStudents,
    activeCompanies,
    activeDrives,
    totalApplications,
    selectedApplications,
    shortlistedApplications,
    courseDistribution,
    batchDistribution,
    recentApplications,
  ] = await Promise.all([
    StudentProfile.countDocuments(),

    StudentProfile.countDocuments({
      verificationStatus: "verified",
    }),

    StudentProfile.countDocuments({
      verificationStatus: "pending",
    }),

    StudentProfile.countDocuments({
      placementStatus: "placed",
    }),

    Company.countDocuments({
      isActive: true,
    }),

    PlacementDrive.countDocuments({
      status: "open",
      applicationDeadline: { $gte: new Date() },
    }),

    Application.countDocuments(),

    Application.countDocuments({
      status: "selected",
    }),

    Application.countDocuments({
      status: "shortlisted",
    }),

    StudentProfile.aggregate([
      {
        $group: {
          _id: "$course",
          total: { $sum: 1 },
        },
      },
      {
        $sort: { total: -1 },
      },
    ]),

    StudentProfile.aggregate([
      {
        $group: {
          _id: "$batch",
          total: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]),

    Application.find()
      .sort({ appliedAt: -1 })
      .limit(5)
      .populate({
        path: "student",
        populate: {
          path: "user",
          select: "name email",
        },
      })
      .populate({
        path: "drive",
        select: "jobRole company",
        populate: {
          path: "company",
          select: "name",
        },
      })
      .lean(),
  ]);

  const notPlacedStudents = totalStudents - placedStudents;

  const placementPercentage =
    totalStudents === 0
      ? 0
      : Number(((placedStudents / totalStudents) * 100).toFixed(2));

  return {
    overview: {
      totalStudents,
      verifiedStudents,
      pendingStudents,
      placedStudents,
      notPlacedStudents,
      activeCompanies,
      activeDrives,
      totalApplications,
      selectedApplications,
      shortlistedApplications,
      placementPercentage,
    },

    courseDistribution,
    batchDistribution,
    recentApplications,
  };
};
