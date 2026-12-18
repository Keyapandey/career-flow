import { MapPin } from "lucide-react";
import useJobs from "../useJobs.js";
import useApply from "../useApply.js";

const formatDate = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

const FeaturedJobs = () => {
    const { jobs, loading, error } = useJobs();
    const { appliedIds, apply, message } = useApply();

    const today = new Date().toLocaleDateString("en-CA");

    // Jobs still open, closing soonest first
    const open = jobs
        .filter((job) => job.deadline >= today)
        .sort((a, b) => a.deadline.localeCompare(b.deadline))
        .slice(0, 6);

    if (loading) return <p className="note">Loading opportunities...</p>;
    if (error) return <p className="note">{error}</p>;
    if (open.length === 0) return <p className="note">No open opportunities right now.</p>;

    return (
        <div className="job-ticker">
            <div className="job-track">
                {[0, 1].map((copy) => (
                    <div className="job-list" key={copy}>
                        {open.map((job) => (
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
                                    <span>Apply by {formatDate(job.deadline)}</span>
                                    <button
                                        className="apply-btn"
                                        disabled={appliedIds.includes(job.id)}
                                        onClick={() => apply(job.id)}
                                    >
                                        {appliedIds.includes(job.id) ? "Applied" : "Apply"}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ))}
            </div>

            {message && <p className="toast">{message}</p>}
        </div>
    );
};

export default FeaturedJobs;