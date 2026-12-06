import ExcelJS from "exceljs";
import User from "../models/User.js";
import StudentProfile from "../models/StudentProfile.js";
import calculateCGPA from "../utils/calculateCGPA.js";

const getValue = (row, headers, column) => {
  const index = headers.get(column.toLowerCase());

  if (!index) return null;

  const value = row.getCell(index).value;

  if (value && typeof value === "object") {
    if ("text" in value) return value.text;
    if ("result" in value) return value.result;
  }

  return value;
};

const getText = (value) => {
  if (value === null || value === undefined) return "";
  return String(value).trim();
};

const getNumber = (value, fieldName, min, max) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const number = Number(String(value).replace("%", "").trim());

  if (!Number.isFinite(number) || number < min || number > max) {
    throw new Error(`${fieldName} must be between ${min} and ${max}`);
  }

  return number;
};

const processStudentRow = async (row, headers) => {
  const name = getText(getValue(row, headers, "name"));
  const email = getText(getValue(row, headers, "email")).toLowerCase();
  const enrollmentNumber = getText(getValue(row, headers, "enrollmentNumber"));

  const course = getText(getValue(row, headers, "course")).toUpperCase();
  const batch = getText(getValue(row, headers, "batch"));

  if (!name || !email || !enrollmentNumber || !course || !batch) {
    throw new Error(
      "Name, email, enrollmentNumber, course and batch are required",
    );
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    throw new Error("Invalid email address");
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new Error("Email already exists");
  }

  const existingStudent = await StudentProfile.findOne({
    enrollmentNumber,
  });

  if (existingStudent) {
    throw new Error("Enrollment number already exists");
  }

  const semesters = [];

  for (let semester = 1; semester <= 12; semester++) {
    const sgpaValue = getValue(row, headers, `sem${semester}SGPA`);

    if (sgpaValue === null || sgpaValue === undefined || sgpaValue === "") {
      continue;
    }

    const sgpa = getNumber(sgpaValue, `Semester ${semester} SGPA`, 0, 10);

    const totalCredits = getNumber(
      getValue(row, headers, `sem${semester}TotalCredits`),
      `Semester ${semester} total credits`,
      0.01,
      1000,
    );

    const earnedCreditsValue = getValue(
      row,
      headers,
      `sem${semester}EarnedCredits`,
    );

    const earnedCredits =
      earnedCreditsValue === null ||
      earnedCreditsValue === undefined ||
      earnedCreditsValue === ""
        ? 0
        : getNumber(
            earnedCreditsValue,
            `Semester ${semester} earned credits`,
            0,
            1000,
          );

    if (totalCredits === null) {
      throw new Error(`Total credits missing for semester ${semester}`);
    }

    if (earnedCredits > totalCredits) {
      throw new Error(
        `Earned credits cannot exceed total credits in semester ${semester}`,
      );
    }

    semesters.push({
      semester,
      sgpa,
      totalCredits,
      earnedCredits,
    });
  }

  const tenthPercentage = getNumber(
    getValue(row, headers, "tenthPercentage"),
    "10th percentage",
    0,
    100,
  );

  const twelfthPercentage = getNumber(
    getValue(row, headers, "twelfthPercentage"),
    "12th percentage",
    0,
    100,
  );

  const activeBacklogs =
    getNumber(
      getValue(row, headers, "activeBacklogs"),
      "Active backlogs",
      0,
      100,
    ) ?? 0;

  if (!Number.isInteger(activeBacklogs)) {
    throw new Error("Active backlogs must be a whole number");
  }

  const temporaryPassword = process.env.TEMP_STUDENT_PASSWORD;

  if (!temporaryPassword || temporaryPassword.length < 8) {
    throw new Error(
      "TEMP_STUDENT_PASSWORD is missing or invalid in environment",
    );
  }

  const cumulativeCGPA = calculateCGPA(semesters);

  let user;

  try {
    user = await User.create({
      name,
      email,
      password: temporaryPassword,
      role: "student",
      isActive: true,
      mustChangePassword: true,
    });

    const student = await StudentProfile.create({
      user: user._id,
      enrollmentNumber,
      rollNumber: getText(getValue(row, headers, "rollNumber")),
      phone: getText(getValue(row, headers, "phone")),
      course,
      specialization: getText(getValue(row, headers, "specialization")),
      batch,
      resumeUrl: getText(getValue(row, headers, "resumeUrl")),
      academic: {
        tenthPercentage,
        twelfthPercentage,
        semesters,
        cumulativeCGPA,
        activeBacklogs,
      },
      verificationStatus: "pending",
      placementStatus: "not_placed",
    });

    return {
      enrollmentNumber,
      name,
      status: "success",
      message: "Student imported successfully",
      studentId: student._id,
    };
  } catch (error) {
    // Remove the User if StudentProfile creation fails.
    if (user) {
      await User.findByIdAndDelete(user._id);
    }

    if (error.code === 11000) {
      throw new Error("Duplicate email or enrollment number");
    }

    throw error;
  }
};

export const importStudentsFromExcel = async (fileBuffer) => {
  const workbook = new ExcelJS.Workbook();

  await workbook.xlsx.load(fileBuffer);

  const worksheet = workbook.worksheets[0];

  if (!worksheet || worksheet.rowCount < 2) {
    throw new Error("Excel file is empty or has no student records");
  }

  const headers = new Map();

  worksheet.getRow(1).eachCell((cell, columnNumber) => {
    const header = getText(cell.value).toLowerCase();

    if (header) {
      if (headers.has(header)) {
        throw new Error(`Duplicate Excel column: ${header}`);
      }

      headers.set(header, columnNumber);
    }
  });

  const requiredColumns = [
    "name",
    "email",
    "enrollmentnumber",
    "course",
    "batch",
  ];

  for (const column of requiredColumns) {
    if (!headers.has(column)) {
      throw new Error(`Required Excel column missing: ${column}`);
    }
  }

  const results = [];

  for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber++) {
    const row = worksheet.getRow(rowNumber);

    if (
      row.values.every(
        (value) => value === null || value === undefined || value === "",
      )
    ) {
      continue;
    }

    try {
      const result = await processStudentRow(row, headers);

      results.push({
        row: rowNumber,
        ...result,
      });
    } catch (error) {
      results.push({
        row: rowNumber,
        status: "failed",
        message: error.message,
      });
    }
  }

  const successful = results.filter((item) => item.status === "success").length;

  const failed = results.filter((item) => item.status === "failed").length;

  return {
    totalRows: results.length,
    successful,
    failed,
    results,
  };
};
