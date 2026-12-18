import { useSearchParams } from "react-router-dom";
import JobCard from "../component/jobcard.jsx";
import useJobs from "../useJobs.js";
import useApply from "../useApply.js";
import "./Jobs.css";

const categories = ["All", "Developer", "Marketing", "Content", "Design", "Data", "Business", "Sales", "HR"];

const Jobs = () => {
    const { jobs, loading, error } = useJobs("Job");
    const { appliedIds, apply, message } = useApply();
    const [params, setParams] = useSearchParams();
    const category = params.get("category") || "All";
    const setCategory = (name) => setParams(name === "All" ? {} : { category: name });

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

            {loading && <p className="no-jobs">Loading jobs...</p>}
            {error && <p className="no-jobs">{error}</p>}

            <div className="job-cards">
                {visible.map((job) => (
                    <JobCard
                        key={job.id}
                        job={job}
                        applied={appliedIds.includes(job.id)}
                        onApply={() => apply(job.id)}
                    />
                ))}
                {!loading && !error && visible.length === 0 && <p className="no-jobs">No {category} jobs yet.</p>}
            </div>

            {message && <p className="toast">{message}</p>}
        </div>
    );
};

export default Jobs;