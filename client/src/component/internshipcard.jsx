import { MapPin, Wallet, Clock, ArrowUpRight } from "lucide-react";

const daysLeft = (deadline) => {
const today = new Date();
today.setHours(0, 0, 0, 0);

    return Math.round(
        (new Date(`${deadline}T00:00:00`) - today) / 86400000
    );
};

const formatDate = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short"
    });

const InternshipCard = ({ internship, applied, onApply }) => {
    const left = daysLeft(internship.deadline);
    const isAvailable = left >= 0;

    return (
        <article className="job-card">

            <div className="job-card-header">
                <div className="company-logo">
                    {internship.company[0]}
                </div>

                <div className="job-card-title">
                    <h3>{internship.role}</h3>
                    <p>{internship.company}</p>
                </div>

                <div className="job-header-right">
                    <span className={`job-status ${isAvailable ? "available" : "closed"}`}>
                        {isAvailable ? "Available" : "Closed"}
                    </span>

                    <span className="job-posted">
                        Posted {formatDate(internship.posted)}
                    </span>
                </div>
            </div>

            <div className="job-card-details">
                <span>
                    <MapPin size={16} />
                    {internship.location}
                </span>

                <span>
                    <Wallet size={16} />
                    {internship.pay}
                </span>
            </div>

            <ul className="job-skills">
                {internship.skills.map((skill) => (
                    <li key={skill}>{skill}</li>
                ))}
            </ul>

            <div className="job-card-footer">
                <div className="job-deadline">
                    <Clock size={15} />

                    {left < 0
                        ? "Deadline passed"
                        : left === 0
                        ? "Last day to apply"
                        : `${left} ${left === 1 ? "day" : "days"} left`}
                </div>

                <button
                    className="apply-btn"
                    disabled={!isAvailable || applied}
                    type="button"
                    onClick={onApply}
                 >
                {applied ? "Applied" : "Apply Now"} <ArrowUpRight size={16} />
                </button>
            </div>

        </article>
    );
};

export default InternshipCard;