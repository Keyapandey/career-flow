import { useState } from "react";
import {
    BriefcaseBusiness,
    CalendarDays,
    Clock,
    Trophy,
    Plus,
    Bell
} from "lucide-react";

import "./Applications.css";

const Applications = () => {
    const [activeFilter, setActiveFilter] = useState("All");

    const filters = [
        "All",
        "Applied",
        "Shortlisted",
        "Interview",
        "Selected",
        "Rejected"
    ];

    const applications = [
        {
            id: 1,
            company: "Amazon",
            role: "Software Development Intern",
            appliedDate: "12 Dec 2026",
            status: "Interview",
            followUp: "20 Dec 2026"
        },
        {
            id: 2,
            company: "Flipkart",
            role: "Frontend Developer Intern",
            appliedDate: "10 Dec 2026",
            status: "Applied",
            followUp: "18 Dec 2026"
        },
        {
            id: 3,
            company: "Microsoft",
            role: "Software Engineer Intern",
            appliedDate: "08 Dec 2026",
            status: "Shortlisted",
            followUp: null
        },
        {
            id: 4,
            company: "Google",
            role: "STEP Intern",
            appliedDate: "05 Dec 2026",
            status: "Selected",
            followUp: null
        }
    ];

    const filteredApplications =
        activeFilter === "All"
            ? applications
            : applications.filter(app => app.status === activeFilter);

    const stats = [
        {
            label: "Total Applications",
            value: applications.length,
            icon: <BriefcaseBusiness />
        },
        {
            label: "In Progress",
            value: applications.filter(app =>
                ["Applied", "Shortlisted"].includes(app.status)
            ).length,
            icon: <Clock />
        },
        {
            label: "Interviews",
            value: applications.filter(app =>
                app.status === "Interview"
            ).length,
            icon: <CalendarDays />
        },
        {
            label: "Offers Received",
            value: applications.filter(app =>
                app.status === "Selected"
            ).length,
            icon: <Trophy />
        }
    ];

return (
    <div className="applications-page">

        <div className="applications-heading">
            <div>
                <h1>My Applications</h1>
                <p>Track your applications and never miss a follow-up.</p>
            </div>

            
        </div>

        {/* HORIZONTAL STATUS FILTERS */}

        <div className="application-filter-bar">
            <span className="filter-heading">Status:</span>

            {filters.map((filter, index) => (
                <div className="filter-item" key={filter}>
                    <button
                        className={activeFilter === filter ? "filter-btn active" : "filter-btn"}
                        onClick={() => setActiveFilter(filter)}
                    >
                        {filter}
                    </button>

                    {index !== filters.length - 1 && (
                        <span className="filter-divider"></span>
                    )}
                </div>
            ))}
        </div>

        {/* MAIN CONTENT */}

        <div className="applications-layout">

            {/* APPLICATION LIST */}

            <div className="applications-left">

                <div className="application-list-heading">
                    <h2>Your Applications</h2>
                    <span>{filteredApplications.length} applications</span>
                </div>

                <div className="application-list">

                    {filteredApplications.length > 0 ? (
                        filteredApplications.map(application => (
                            <div className="application-card" key={application.id}>

                                <div className="application-card-top">

                                    <div className="application-company-logo">
                                        {application.company[0]}
                                    </div>

                                    <div className="application-info">
                                        <h3>{application.company}</h3>
                                        <p>{application.role}</p>
                                    </div>

                                    <button className="followup-btn">
                                        <Bell size={15} />
                                        Follow Up
                                    </button>

                                </div>

                                <div className="application-card-bottom">
                                    <span className="applied-date">
                                        Applied on {application.appliedDate}
                                    </span>

                                    <span className={`application-status ${application.status.toLowerCase()}`}>
                                        {application.status}
                                    </span>
                                </div>

                            </div>
                        ))
                    ) : (
                        <div className="empty-applications">
                            <BriefcaseBusiness size={32} />
                            <h3>No applications found</h3>
                            <p>Try selecting another status.</p>
                        </div>
                    )}

                </div>
            </div>

            {/* RIGHT APPLICATION OVERVIEW */}

            <div className="application-overview">

                <h3>Application Overview</h3>

                {stats.map((stat, index) => (
                    <div className="overview-box" key={index}>
                        <div className="overview-icon">
                            {stat.icon}
                        </div>

                        <div>
                            <p>{stat.label}</p>
                            <h2>{stat.value}</h2>
                        </div>
                    </div>
                ))}

            </div>

        </div>

    </div>
);
};

export default Applications;