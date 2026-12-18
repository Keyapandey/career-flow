import { useSearchParams } from "react-router-dom";
import JobCard from "../component/jobcard.jsx";
import InternshipCard from "../component/internshipcard.jsx";
import useJobs from "../useJobs.js";
import useApply from "../useApply.js";
import "./Jobs.css";
import "./Internships.css";

const Search = () => {
    const [params] = useSearchParams();
    const query = (params.get("q") || "").trim().toLowerCase();

    const { jobs, loading, error } = useJobs();
    const { appliedIds, apply, message } = useApply();

    const words = query.split(/\s+/).filter(Boolean);

    // Every word typed must match somewhere in the job
    const results = jobs.filter((job) => {
        const text = [
            job.role,
            job.company,
            job.category,
            job.location,
            job.type,
            `${job.type}s`,
            ...job.skills
        ].join(" ").toLowerCase();

        return words.every((word) => text.includes(word));
    });

    return (
        <div className="jobs-page">
            <h2 style={{ marginBottom: 18 }}>
                {query ? `Results for "${params.get("q")}"` : "Search"}
            </h2>

            {loading && <p className="no-jobs">Searching...</p>}
            {error && <p className="no-jobs">{error}</p>}

            <div className="job-cards">
                {results.map((job) =>
                    job.type === "Internship" ? (
                        <InternshipCard
                            key={job.id}
                            internship={job}
                            applied={appliedIds.includes(job.id)}
                            onApply={() => apply(job.id)}
                        />
                    ) : (
                        <JobCard
                            key={job.id}
                            job={job}
                            applied={appliedIds.includes(job.id)}
                            onApply={() => apply(job.id)}
                        />
                    )
                )}

                {!loading && !error && results.length === 0 && (
                    <p className="no-jobs">
                        {query ? "Nothing matched your search. Try another word." : "Type something in the search bar."}
                    </p>
                )}
            </div>

            {message && <p className="toast">{message}</p>}
        </div>
    );
};

export default Search;