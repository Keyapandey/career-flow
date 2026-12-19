const mongoose = require("mongoose");
const Application = require("../models/Application");
const Job = require("../models/Job");
const {
    STATUSES,
    validateApplicationFields,
    validateBody,
    validateId,
    validateOptionalDate,
    validateStatus
} = require("../middleware/validate");

// Apply to a listed job (jobId) or add an external one (company + role)
exports.createApplication = async (req, res, next) => {
    try {
        validateBody(req.body);
        const { jobId, company, role, type, location, status = "Applied", notes, nextStepDate } = req.body;
        let data;

        if (jobId) validateId(jobId);
        else validateApplicationFields({ company, role });
        validateStatus(status);
        validateOptionalDate(nextStepDate, "Next step date");

        if (jobId) {
            const job = await Job.findById(jobId);
            if (!job) return res.status(404).json({ message: "Job not found" });
            if (job.deadline < new Date()) {
                return res.status(400).json({ message: "The last date to apply has passed" });
            }

            data = { job: job._id, company: job.company, role: job.role, type: job.type, location: job.location };
        } else {
            data = { company, role, type, location };
        }

        const application = await Application.create({
            ...data,
            user: req.userId,
            status,
            notes,
            nextStepDate: nextStepDate || undefined,
            history: [{ status, note: "Application created" }]
        });

        res.status(201).json(application);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: "You have already applied to this job" });
        }
        next(error);
    }
};

exports.getApplications = async (req, res, next) => {
    try {
        const filter = { user: req.userId };
        if (req.query.status) filter.status = req.query.status;

        const applications = await Application.find(filter).sort({ updatedAt: -1 });
        res.json(applications);
    } catch (error) {
        next(error);
    }
};

exports.getApplication = async (req, res, next) => {
    try {
        validateId(req.params.id);

        const application = await Application.findOne({ _id: req.params.id, user: req.userId });
        if (!application) return res.status(404).json({ message: "Application not found" });

        res.json(application);
    } catch (error) {
        next(error);
    }
};

// Change status (adds to history) and/or edit next step and notes
exports.updateApplication = async (req, res, next) => {
    try {
        validateBody(req.body);
        validateId(req.params.id);

        const application = await Application.findOne({ _id: req.params.id, user: req.userId });
        if (!application) return res.status(404).json({ message: "Application not found" });

        const { status, note, nextStep, nextStepDate, notes } = req.body;

        if (status !== undefined) validateStatus(status);
        validateOptionalDate(nextStepDate, "Next step date");
        if (status && status !== application.status) {
            application.status = status;
            application.history.push({ status, note });
        }

        if (nextStep !== undefined) application.nextStep = nextStep;
        if (nextStepDate !== undefined) application.nextStepDate = nextStepDate || undefined;
        if (notes !== undefined) application.notes = notes;

        await application.save();
        res.json(application);
    } catch (error) {
        next(error);
    }
};

exports.deleteApplication = async (req, res, next) => {
    try {
        validateId(req.params.id);

        const deleted = await Application.findOneAndDelete({ _id: req.params.id, user: req.userId });
        if (!deleted) return res.status(404).json({ message: "Application not found" });

        res.json({ message: "Application deleted" });
    } catch (error) {
        next(error);
    }
};

// Counts for the dashboard
exports.getStats = async (req, res, next) => {
    try {
        const rows = await Application.aggregate([
            { $match: { user: new mongoose.Types.ObjectId(req.userId) } },
            { $group: { _id: "$status", count: { $sum: 1 } } }
        ]);

        const stats = Object.fromEntries(STATUSES.map((s) => [s, 0]));
        rows.forEach((row) => { stats[row._id] = row.count; });

        res.json(stats);
    } catch (error) {
        next(error);
    }
};