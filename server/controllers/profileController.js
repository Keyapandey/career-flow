const User = require("../models/User");
const Skill = require("../models/Skill");

const shape = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    college: user.college || "",
    skills: user.skills || []
});

exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        res.json(shape(user));
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const { name, college = "", skills = [] } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({ message: "Name is required" });
        }
        if (college.length > 100) {
            return res.status(400).json({ message: "College name is too long" });
        }
        if (!Array.isArray(skills) || skills.length > 20) {
            return res.status(400).json({ message: "You can add up to 20 skills" });
        }

        // Clean the list: trim, drop empty ones and duplicates (ignoring case)
        const clean = [];
        for (const item of skills) {
            const skill = String(item).trim();
            if (skill.length > 30) {
                return res.status(400).json({ message: "A skill can be at most 30 characters" });
            }
            if (skill && !clean.some((s) => s.toLowerCase() === skill.toLowerCase())) clean.push(skill);
        }

        const user = await User.findByIdAndUpdate(
            req.userId,
            { name: name.trim(), college: college.trim(), skills: clean },
            { new: true, runValidators: true }
        );
        if (!user) return res.status(404).json({ message: "User not found" });

        res.json(shape(user));
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// The ready-made skill list that users pick from
exports.getSkills = async (req, res) => {
    try {
        const skills = await Skill.find().sort({ name: 1 });
        res.json(skills.map((skill) => skill.name));
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};