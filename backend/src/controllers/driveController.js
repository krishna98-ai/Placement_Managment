import {
  createDrive,
  getAllDrives,
  getDriveById,
  updateDrive,
  closeDrive,
} from "../services/driveService.js";

export const addDrive = async (req, res) => {
  try {
    const drive = await createDrive(req.body, req.user.id);

    return res.status(201).json({
      success: true,
      message: "Placement drive created successfully",
      drive,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const getDrives = async (req, res) => {
  try {
    const result = await getAllDrives(req.query);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch placement drives",
    });
  }
};

export const getDrive = async (req, res) => {
  try {
    const drive = await getDriveById(req.params.driveId);

    if (!drive) {
      return res.status(404).json({
        success: false,
        message: "Placement drive not found",
      });
    }

    return res.status(200).json({
      success: true,
      drive,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const editDrive = async (req, res) => {
  try {
    const drive = await updateDrive(req.params.driveId, req.body);

    return res.status(200).json({
      success: true,
      message: "Placement drive updated successfully",
      drive,
    });
  } catch (error) {
    const status = error.message === "Placement drive not found" ? 404 : 400;

    return res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};

export const finishDrive = async (req, res) => {
  try {
    const drive = await closeDrive(req.params.driveId);

    return res.status(200).json({
      success: true,
      message: "Placement drive closed successfully",
      drive,
    });
  } catch (error) {
    const status = error.message === "Placement drive not found" ? 404 : 400;

    return res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};
