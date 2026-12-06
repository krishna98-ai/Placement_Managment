import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProfile",
      required: true,
    },

    drive: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PlacementDrive",
      required: true,
    },

    status: {
      type: String,
      enum: [
        "applied",
        "shortlisted",
        "rejected",
        "selected",
        "waitlisted",
        "withdrawn",
      ],
      default: "applied",
    },

    eligibilitySnapshot: {
      isEligible: {
        type: Boolean,
        required: true,
      },

      reasons: {
        type: [String],
        default: [],
      },

      evaluatedAt: {
        type: Date,
        default: Date.now,
      },
    },

    resumeUrl: {
      type: String,
      trim: true,
    },

    remarks: {
      type: String,
      trim: true,
    },

    appliedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

// A student can apply only once to a particular drive
applicationSchema.index({ student: 1, drive: 1 }, { unique: true });

applicationSchema.index({ drive: 1, status: 1 });
applicationSchema.index({ student: 1, status: 1 });

const Application = mongoose.model("Application", applicationSchema);

export default Application;
