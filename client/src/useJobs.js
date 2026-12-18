import { useEffect, useState } from "react";
import { api } from "./api.js";

// The cards expect dates like 2027-01-10
const dateOnly = (date) => new Date(date).toLocaleDateString("en-CA");

const prepare = (job) => ({
    ...job,
    id: job._id,
    skills: job.skills || [],
    experience: job.experience || "",
    posted: dateOnly(job.posted),
    deadline: dateOnly(job.deadline)
});

// type is "Job", "Internship", or nothing for both
export default function useJobs(type) {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let ignore = false;

        api(type ? `/jobs?type=${type}` : "/jobs")
            .then((data) => {
                if (!ignore) setJobs(data.map(prepare));
            })
            .catch((err) => {
                if (!ignore) setError(err.message);
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });

        return () => { ignore = true; };
    }, [type]);

    return { jobs, loading, error };
}