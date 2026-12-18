const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
    {
        role: { type: String, required: true, trim: true },
        company: { type: String, required: true, trim: true },
        type: { type: String, enum: ["Job", "Internship"], required: true },
        category: { type: String, required: true },
        location: { type: String, required: true },
        pay: String,
        experience: String,
        skills: [String],
        posted: { type: Date, default: Date.now },
        deadline: { type: Date, required: true }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Job", jobSchema);