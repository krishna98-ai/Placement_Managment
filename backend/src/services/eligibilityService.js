import mongoose from "mongoose";
import StudentProfile from "../models/StudentProfile.js";
import PlacementDrive from "../models/PlacementDrive.js";

// Check one student's eligibility for one drive
export const evaluateEligibility = (student, drive) => {
  const reasons = [];

  const criteria = drive.eligibility;
  const academic = student.academic;

  // 1. Verification check
  if (student.verificationStatus !== "verified") {
    reasons.push("Academic records are not verified by TPO");
  }

  // 2. Placement status
  if (student.placementStatus === "placed") {
    reasons.push("Student is already placed");
  }

  // 3. Course check
  const studentCourse = student.course?.trim().toUpperCase();

  const allowedCourses = criteria.allowedCourses.map((course) =>
    course.trim().toUpperCase(),
  );

  if (!allowedCourses.includes(studentCourse)) {
    reasons.push("Course does not match drive criteria");
  }

  // 4. Batch check
  if (!criteria.allowedBatches.includes(Number(student.batch))) {
    reasons.push("Batch is not eligible");
  }

  // 5. Specialization check
  if (
    criteria.allowedSpecializations?.length > 0 &&
    !criteria.allowedSpecializations.some(
      (specialization) =>
        specialization.trim().toLowerCase() ===
        (student.specialization || "").trim().toLowerCase(),
    )
  ) {
    reasons.push("Specialization does not match");
  }

  // 6. CGPA check
  if (
    academic.cumulativeCGPA === undefined ||
    academic.cumulativeCGPA < criteria.minimumCGPA
  ) {
    reasons.push(`Minimum CGPA required: ${criteria.minimumCGPA}`);
  }

  // 7. Active backlogs check
  if (academic.activeBacklogs > criteria.maximumBacklogs) {
    reasons.push(
      `Maximum allowed active backlogs: ${criteria.maximumBacklogs}`,
    );
  }

  // 8. 10th percentage check
  if (criteria.minimumTenthPercentage !== undefined) {
    if (
      academic.tenthPercentage === undefined ||
      academic.tenthPercentage < criteria.minimumTenthPercentage
    ) {
      reasons.push(
        `Minimum 10th percentage required: ${criteria.minimumTenthPercentage}%`,
      );
    }
  }

  // 9. 12th percentage check
  if (criteria.minimumTwelfthPercentage !== undefined) {
    if (
      academic.twelfthPercentage === undefined ||
      academic.twelfthPercentage < criteria.minimumTwelfthPercentage
    ) {
      reasons.push(
        `Minimum 12th percentage required: ${criteria.minimumTwelfthPercentage}%`,
      );
    }
  }

  // 10. Drive status and deadline
  if (drive.status !== "open") {
    reasons.push("Placement drive is not open");
  }

  if (new Date(drive.applicationDeadline) <= new Date()) {
    reasons.push("Application deadline has passed");
  }

  return {
    isEligible: reasons.length === 0,
    reasons,
  };
};

// Get eligible drives for logged-in student
export const getEligibleDrivesForStudent = async (userId) => {
  const student = await StudentProfile.findOne({
    user: userId,
  });

  if (!student) {
    throw new Error("Student profile not found");
  }

  const drives = await PlacementDrive.find({
    status: "open",
    applicationDeadline: { $gt: new Date() },
  })
    .populate("company", "name industry location website")
    .sort({ applicationDeadline: 1 });

  const eligibleDrives = [];

  for (const drive of drives) {
    const result = evaluateEligibility(student, drive);

    if (result.isEligible) {
      eligibleDrives.push({
        drive,
        eligibility: result,
      });
    }
  }

  return eligibleDrives;
};

// TPO: Check eligible students for a particular drive
export const getEligibleStudentsForDrive = async (driveId) => {
  if (!mongoose.isValidObjectId(driveId)) {
    throw new Error("Invalid drive ID");
  }

  const drive = await PlacementDrive.findById(driveId).populate(
    "company",
    "name",
  );

  if (!drive) {
    throw new Error("Placement drive not found");
  }

  const students = await StudentProfile.find({
    verificationStatus: "verified",
    placementStatus: "not_placed",
  }).populate("user", "name email");

  const eligibleStudents = [];
  const ineligibleStudents = [];

  for (const student of students) {
    const result = evaluateEligibility(student, drive);

    const record = {
      student,
      eligibility: result,
    };

    if (result.isEligible) {
      eligibleStudents.push(record);
    } else {
      ineligibleStudents.push(record);
    }
  }

  return {
    drive,
    eligibleStudents,
    ineligibleStudents,
    totalEligible: eligibleStudents.length,
    totalIneligible: ineligibleStudents.length,
  };
};
