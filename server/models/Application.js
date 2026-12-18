const mongoose = require("mongoose");

const STATUSES = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];

const applicationSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        job: { type: mongoose.Schema.Types.ObjectId, ref: "Job" },
        company: { type: String, required: true, trim: true },
        role: { type: String, required: true, trim: true },
        type: { type: String, enum: ["Job", "Internship"], default: "Job" },
        location: String,
        status: { type: String, enum: STATUSES, default: "Applied" },
        history: [
            {
                status: String,
                note: String,
                date: { type: Date, default: Date.now }
            }
        ],
        nextStep: String,
        nextStepDate: Date,
        notes: String
    },
    { timestamps: true }
);

// A user can apply to the same job only once
applicationSchema.index(
    { user: 1, job: 1 },
    { unique: true, partialFilterExpression: { job: { $type: "objectId" } } }
);

module.exports = mongoose.model("Application", applicationSchema);
module.exports.STATUSES = STATUSES;