require("dotenv").config();
const mongoose = require("mongoose");
const Job = require("./models/Job");

const make = (type, category, company, role, location, pay, skills, posted, deadline, experience) => ({
    type,
    category,
    company,
    role,
    location,
    pay,
    experience,
    skills,
    posted: new Date(`${posted}T09:00:00`),
    deadline: new Date(`${deadline}T23:59:59`)
});

const jobs = [
    make("Job", "Developer", "CloudPeak", "Software Developer", "Remote", "₹25K/month", ["JavaScript", "React", "Node.js", "MongoDB"], "2026-12-14", "2027-01-10", "0-1 years"),
    make("Job", "Developer", "Nimbus Labs", "Frontend Developer", "Work from Home", "₹18K/month", ["HTML", "CSS", "React"], "2026-12-16", "2026-12-28", "Fresher"),
    make("Job", "Marketing", "Brightly", "Marketing Associate", "Pune", "₹20K/month", ["SEO", "Social Media", "Google Analytics"], "2026-12-10", "2027-01-15", "0-1 years"),
    make("Job", "Content", "InkWorks", "Content Writer", "Work from Home", "₹15K/month", ["Copywriting", "Blogging", "Editing"], "2026-12-12", "2027-01-02", "Fresher"),
    make("Job", "Design", "PixelCraft", "UI/UX Designer", "Bengaluru", "₹22K/month", ["Figma", "Wireframing", "Prototyping"], "2026-12-09", "2026-12-30", "1 year"),
    make("Job", "Data", "DataNest", "Data Analyst", "Kolkata", "₹24K/month", ["SQL", "Excel", "Python", "Power BI"], "2026-12-15", "2027-01-05", "0-2 years"),

    make("Internship", "Developer", "TechNova", "Software Developer Intern", "Remote", "₹12K/month", ["JavaScript", "React", "Node.js"], "2026-12-15", "2027-01-10"),
    make("Internship", "Developer", "CodeSphere", "Frontend Developer Intern", "Work from Home", "₹10K/month", ["HTML", "CSS", "React"], "2026-12-16", "2027-01-05"),
    make("Internship", "Marketing", "BrandBloom", "Digital Marketing Intern", "Pune", "₹8K/month", ["SEO", "Social Media", "Analytics"], "2026-12-14", "2027-01-08"),
    make("Internship", "Content", "WordCraft", "Content Writing Intern", "Remote", "₹7K/month", ["Writing", "Blogging", "Editing"], "2026-12-13", "2027-01-02"),
    make("Internship", "Design", "Pixel Studio", "UI/UX Design Intern", "Bengaluru", "₹10K/month", ["Figma", "Wireframing", "Prototyping"], "2026-12-12", "2027-01-12"),
    make("Internship", "Data", "DataWorks", "Data Analyst Intern", "Kolkata", "₹9K/month", ["SQL", "Excel", "Python"], "2026-12-16", "2027-01-07")
];

(async () => {
    await mongoose.connect(process.env.MONGO_URI);
    await Job.deleteMany({});
    await Job.insertMany(jobs);
    console.log(`${jobs.length} sample jobs and internships added`);
    await mongoose.disconnect();
})();