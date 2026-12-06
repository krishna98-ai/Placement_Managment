import mongoose from "mongoose";

const semesterSchema = new mongoose.Schema(
  {
    semester: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },

    sgpa: {
      type: Number,
      required: true,
      min: 0,
      max: 10,
    },

    totalCredits: {
      type: Number,
      required: true,
      min: 0,
    },

    earnedCredits: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  { _id: false },
);

const studentProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    enrollmentNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },

    rollNumber: {
      type: String,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
    },

    dateOfBirth: {
      type: Date,
    },

    gender: {
      type: String,
      enum: ["male", "female", "other", "prefer_not_to_say"],
    },

    address: {
      type: String,
      trim: true,
    },

    course: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    specialization: {
      type: String,
      trim: true,
    },

    batch: {
      type: Number,
      required: true,
    },

    academic: {
      tenthPercentage: {
        type: Number,
        min: 0,
        max: 100,
      },

      twelfthPercentage: {
        type: Number,
        min: 0,
        max: 100,
      },

      semesters: {
        type: [semesterSchema],
        default: [],
      },

      cumulativeCGPA: {
        type: Number,
        min: 0,
        max: 10,
        default: 0,
      },

      activeBacklogs: {
        type: Number,
        default: 0,
        min: 0,
      },
    },

    verificationStatus: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
    },

    placementStatus: {
      type: String,
      enum: ["not_placed", "placed"],
      default: "not_placed",
    },

    resumeUrl: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);


studentProfileSchema.pre("validate", function () {
  const semesterNumbers = this.academic.semesters.map((item) => item.semester);

  if (new Set(semesterNumbers).size !== semesterNumbers.length) {
    this.invalidate(
      "academic.semesters",
      "Duplicate semester entries are not allowed",
    );
  }

  for (const semester of this.academic.semesters) {
    if (semester.earnedCredits > semester.totalCredits) {
      this.invalidate(
        "academic.semesters",
        "Earned credits cannot exceed total credits",
      );
    }
  }
});

studentProfileSchema.index({ course: 1, batch: 1 });
studentProfileSchema.index({ "academic.cumulativeCGPA": -1 });

const StudentProfile = mongoose.model("StudentProfile", studentProfileSchema);

export default StudentProfile;
