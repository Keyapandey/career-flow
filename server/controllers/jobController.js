const Job = require("../models/Job");

exports.getJobs = async (req, res) => {
    try {
        const { type, category, search } = req.query;
        const filter = {};

        if (type) filter.type = type;
        if (category) filter.category = category;
        if (search) {
            const pattern = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
            filter.$or = [{ role: pattern }, { company: pattern }];
        }

        const jobs = await Job.find(filter).sort({ posted: -1 });
        res.json(jobs);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};