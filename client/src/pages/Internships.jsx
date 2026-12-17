import { useState } from "react";
import InternshipCard from "../component/internshipcard.jsx";
import "./Internships.css";

const categories = [
    "All", "Developer", "Marketing", "Content",
    "Design", "Data", "Business", "Sales", "HR"
];

const internships = [
    {
        id: 1,
        category: "Developer",
        company: "TechNova",
        role: "Software Developer Intern",
        location: "Remote",
        pay: "₹12K/month",
        skills: ["JavaScript", "React", "Node.js"],
        posted: "2026-12-15",
        deadline: "2027-01-10"
    },
    {
        id: 2,
        category: "Developer",
        company: "CodeSphere",
        role: "Frontend Developer Intern",
        location: "Work from Home",
        pay: "₹10K/month",
        skills: ["HTML", "CSS", "React"],
        posted: "2026-12-16",
        deadline: "2027-01-05"
    },
    {
        id: 3,
        category: "Marketing",
        company: "BrandBloom",
        role: "Digital Marketing Intern",
        location: "Pune",
        pay: "₹8K/month",
        skills: ["SEO", "Social Media", "Analytics"],
        posted: "2026-12-14",
        deadline: "2027-01-08"
    },
    {
        id: 4,
        category: "Content",
        company: "WordCraft",
        role: "Content Writing Intern",
        location: "Remote",
        pay: "₹7K/month",
        skills: ["Writing", "Blogging", "Editing"],
        posted: "2026-12-13",
        deadline: "2027-01-02"
    },
    {
        id: 5,
        category: "Design",
        company: "Pixel Studio",
        role: "UI/UX Design Intern",
        location: "Bengaluru",
        pay: "₹10K/month",
        skills: ["Figma", "Wireframing", "Prototyping"],
        posted: "2026-12-12",
        deadline: "2027-01-12"
    },
    {
        id: 6,
        category: "Data",
        company: "DataWorks",
        role: "Data Analyst Intern",
        location: "Kolkata",
        pay: "₹9K/month",
        skills: ["SQL", "Excel", "Python"],
        posted: "2026-12-16",
        deadline: "2027-01-07"
    }
];

const Internships = () => {
    const [category, setCategory] = useState("All");

    const visible = category === "All"
        ? internships
        : internships.filter((internship) => internship.category === category);

    return (
        <div className="internships-page">

            <div className="internship-tabs">
                {categories.map((name) => (
                    <button
                        key={name}
                        className={`internship-tab ${category === name ? "active" : ""}`}
                        onClick={() => setCategory(name)}
                    >
                        {name}
                    </button>
                ))}
            </div>

            <div className="internship-cards">
                {visible.map((internship) => (
                    <InternshipCard
                        key={internship.id}
                        internship={internship}
                    />
                ))}

                {visible.length === 0 && (
                    <p className="no-internships">
                        No {category} internships yet.
                    </p>
                )}
            </div>

        </div>
    );
};

export default Internships;