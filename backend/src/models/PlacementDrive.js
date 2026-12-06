import mongoose from "mongoose";

const placementDriveSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },

    jobRole: {
      type: String,
      required: true,
      trim: true,
    },

    jobDescription: {
      type: String,
      trim: true,
    },

    jobType: {
      type: String,
      enum: ["full_time", "internship", "internship_to_ppo"],
      default: "full_time",
    },

    workLocation: {
      type: String,
      trim: true,
    },

    package: {
      minimumCTC: {
        type: Number,
        min: 0,
      },

      maximumCTC: {
        type: Number,
        min: 0,
      },

      stipend: {
        type: Number,
        min: 0,
      },
    },

    eligibility: {
      allowedCourses: {
        type: [String],
        required: true,
        validate: {
          validator: (value) => value.length > 0,
          message: "At least one course must be allowed",
        },
      },

      allowedSpecializations: {
        type: [String],
        default: [],
      },

      allowedBatches: {
        type: [Number],
        required: true,
      },

      minimumCGPA: {
        type: Number,
        default: 0,
        min: 0,
        max: 10,
      },

      maximumBacklogs: {
        type: Number,
        default: 0,
        min: 0,
      },

      minimumTenthPercentage: {
        type: Number,
        min: 0,
        max: 100,
      },

      minimumTwelfthPercentage: {
        type: Number,
        min: 0,
        max: 100,
      },
    },

    applicationDeadline: {
      type: Date,
      required: true,
    },

    driveDate: {
      type: Date,
    },

    status: {
      type: String,
      enum: ["draft", "open", "closed", "completed", "cancelled"],
      default: "draft",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

placementDriveSchema.index({ status: 1, applicationDeadline: 1 });
placementDriveSchema.index({ company: 1 });

const PlacementDrive = mongoose.model("PlacementDrive", placementDriveSchema);

export default PlacementDrive;
