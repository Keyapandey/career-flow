import { useState } from "react";
import JobCard from "../component/jobcard.jsx";
import "./Jobs.css";

const categories = ["All", "Developer", "Marketing", "Content", "Design", "Data", "Business", "Sales", "HR"];

// Sample data. This will come from your Express API later.
const jobs = [
    { id: 1, category: "Developer", company: "CloudPeak", role: "Software Developer", location: "Remote", pay: "₹25K/month", experience: "0-1 years", skills: ["JavaScript", "React", "Node.js", "MongoDB"], posted: "2026-12-14", deadline: "2027-01-10" },
    { id: 2, category: "Developer", company: "Nimbus Labs", role: "Frontend Developer", location: "Work from Home", pay: "₹18K/month", experience: "Fresher", skills: ["HTML", "CSS", "React"], posted: "2026-12-16", deadline: "2026-12-28" },
    { id: 3, category: "Marketing", company: "Brightly", role: "Marketing Associate", location: "Pune", pay: "₹20K/month", experience: "0-1 years", skills: ["SEO", "Social Media", "Google Analytics"], posted: "2026-12-10", deadline: "2027-01-15" },
    { id: 4, category: "Content", company: "InkWorks", role: "Content Writer", location: "Work from Home", pay: "₹15K/month", experience: "Fresher", skills: ["Copywriting", "Blogging", "Editing"], posted: "2026-12-12", deadline: "2027-01-02" },
    { id: 5, category: "Design", company: "PixelCraft", role: "UI/UX Designer", location: "Bengaluru", pay: "₹22K/month", experience: "1 year", skills: ["Figma", "Wireframing", "Prototyping"], posted: "2026-12-09", deadline: "2026-12-30" },
    { id: 6, category: "Data", company: "DataNest", role: "Data Analyst", location: "Kolkata", pay: "₹24K/month", experience: "0-2 years", skills: ["SQL", "Excel", "Python", "Power BI"], posted: "2026-12-15", deadline: "2027-01-05" },
];

const Jobs = () => {
    const [category, setCategory] = useState("All");
    const visible = category === "All" ? jobs : jobs.filter((job) => job.category === category);

    return (
        <div className="jobs-page">
            <div className="job-tabs">
                {categories.map((name) => (
                    <button
                        key={name}
                        className={`job-tab ${category === name ? "active" : ""}`}
                        aria-pressed={category === name}
                        onClick={() => setCategory(name)}
                    >
                        {name}
                    </button>
                ))}
            </div>

            <div className="job-cards">
                {visible.map((job) => (
                    <JobCard key={job.id} job={job} />
                ))}
                {visible.length === 0 && <p className="no-jobs">No {category} jobs yet.</p>}
            </div>
        </div>
    );
};

export default Jobs;