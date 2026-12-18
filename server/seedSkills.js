require("dotenv").config();
const mongoose = require("mongoose");
const Skill = require("./models/Skill");

const skills = [
    "JavaScript", "TypeScript", "React", "Node.js", "Express.js", "MongoDB", "HTML", "CSS",
    "Python", "Java", "C++", "SQL", "Git", "REST APIs", "Figma", "Canva", "Excel", "Power BI",
    "Data Analysis", "Machine Learning", "SEO", "Social Media", "Content Writing", "Copywriting",
    "Communication", "Public Speaking", "Sales", "Project Management"
];

(async () => {
    await mongoose.connect(process.env.MONGO_URI);
    await Skill.deleteMany({});
    await Skill.insertMany(skills.map((name) => ({ name })));
    console.log(`${skills.length} skills added`);
    await mongoose.disconnect();
})();