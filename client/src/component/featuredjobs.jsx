import { useState } from "react";
import { MapPin } from "lucide-react";

const jobs = [
    { id: 1, company: "Nimbus Labs", role: "Frontend Intern", pay: "₹10K/Month", location: "Work from Home", lastDate: "28 Dec" },
    { id: 2, company: "PixelCraft", role: "UI/UX Design Intern", pay: "₹8K/Month", location: "Bengaluru", lastDate: "30 Dec" },
    { id: 3, company: "DataNest", role: "Data Analyst Intern", pay: "₹7K/Month", location: "Kolkata", lastDate: "5 Jan" },
    { id: 4, company: "CloudPeak", role: "Software Developer", pay: "₹25K/Month", location: "Remote", lastDate: "10 Jan" },
    { id: 5, company: "Brightly", role: "Marketing Intern", pay: "₹6K/Month", location: "Pune", lastDate: "15 Jan" }
];

const FeaturedJobs = () => {
    const [applied, setApplied] = useState([]);

    return (
        <div className="job-ticker">
            <div className="job-track">
                {[0, 1].map((copy) => (
                    <div className="job-list" key={copy}>
                        {jobs.map((job) => (
                            <div className="job-row" key={job.id}>
                                <div className="job-top">
                                    <div className="company-logo">{job.company[0]}</div>
                                    <div>
                                        <h3>{job.role}</h3>
                                        <p>{job.company}</p>
                                    </div>
                                </div>

                                <p className="job-pay">💵 {job.pay}</p>
                                <p className="job-location"><MapPin size={16} /> {job.location}</p>

                                <div className="job-bottom">
                                    <span>Apply by {job.lastDate}</span>
                                    <button
                                        className="apply-btn"
                                        disabled={applied.includes(job.id)}
                                        onClick={() => setApplied([...applied, job.id])}
                                    >
                                        {applied.includes(job.id) ? "Applied" : "Apply"}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default FeaturedJobs;