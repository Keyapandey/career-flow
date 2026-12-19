const User = require("../models/User");

const DEFAULTS = {
    updates: true,
    interviews: true,
    followups: true,
    status: "Applied",
    jobType: "Internship",
    weekStart: "Monday",
    dateFormat: "DD/MM/YYYY",
    reminder: "1 day before"
};

const CHOICES = {
    status: ["Applied", "Shortlisted", "Interview"],
    jobType: ["Job", "Internship"],
    weekStart: ["Monday", "Sunday"],
    dateFormat: ["DD/MM/YYYY", "MM/DD/YYYY"],
    reminder: ["1 day before", "1 hour before"]
};

exports.getSettings = async (req, res, next) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        const settings = { ...DEFAULTS, ...(user.settings || {}) };
        for (const key of ["status", "jobType"]) {
            if (!CHOICES[key].includes(settings[key])) settings[key] = DEFAULTS[key];
        }

        res.json(settings);
    } catch (error) {
        next(error);
    }
};

exports.updateSettings = async (req, res, next) => {
    try {
        const clean = {};

        for (const key of Object.keys(DEFAULTS)) {
            const value = req.body[key];
            if (value === undefined) continue;

            const valid = typeof DEFAULTS[key] === "boolean"
                ? typeof value === "boolean"
                : CHOICES[key].includes(value);

            if (!valid) return res.status(400).json({ message: `Invalid value for ${key}` });
            clean[key] = value;
        }

        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        user.settings = { ...DEFAULTS, ...(user.settings || {}), ...clean };
        await user.save();

        res.json(user.settings);
    } catch (error) {
        next(error);
    }
};