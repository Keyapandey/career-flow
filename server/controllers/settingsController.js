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
    status: ["Applied", "Saved", "Interview"],
    jobType: ["Internship", "Full-time", "Remote"],
    weekStart: ["Monday", "Sunday"],
    dateFormat: ["DD/MM/YYYY", "MM/DD/YYYY"],
    reminder: ["1 day before", "1 hour before"]
};

exports.getSettings = async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        res.json({ ...DEFAULTS, ...(user.settings || {}) });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

exports.updateSettings = async (req, res) => {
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
        res.status(500).json({ message: "Server error" });
    }
};