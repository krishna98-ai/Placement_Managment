import { importStudentsFromExcel } from "../services/studentImportService.js";

export const importStudents = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload an Excel file",
      });
    }

    const result = await importStudentsFromExcel(req.file.buffer);

    return res.status(200).json({
      success: true,
      message: "Excel import processing completed",
      summary: {
        totalRows: result.totalRows,
        successful: result.successful,
        failed: result.failed,
      },
      results: result.results,
    });
  } catch (error) {
    console.error("Student import error:", error.message);

    return res.status(400).json({
      success: false,
      message: error.message || "Excel import failed",
    });
  }
};
