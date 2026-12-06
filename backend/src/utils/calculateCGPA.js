const calculateCGPA = (semesters = []) => {
  if (!Array.isArray(semesters)) {
    throw new Error("Semesters must be an array");
  }

  if (semesters.length === 0) {
    return 0;
  }

  let totalGradePoints = 0;
  let totalCredits = 0;

  for (const semester of semesters) {
    const { sgpa, totalCredits: credits } = semester;

    if (
      typeof sgpa !== "number" ||
      sgpa < 0 ||
      sgpa > 10 ||
      typeof credits !== "number" ||
      credits <= 0
    ) {
      throw new Error("Invalid semester SGPA or credits");
    }

    totalGradePoints += sgpa * credits;
    totalCredits += credits;
  }

  return Number((totalGradePoints / totalCredits).toFixed(2));
};

export default calculateCGPA;
