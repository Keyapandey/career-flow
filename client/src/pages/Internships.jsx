import { useSearchParams } from "react-router-dom";
import InternshipCard from "../component/internshipcard.jsx";
import useJobs from "../useJobs.js";
import useApply from "../useApply.js";
import "./Internships.css";

const categories = [
    "All", "Developer", "Marketing", "Content",
    "Design", "Data", "Business", "Sales", "HR"
];

const Internships = () => {
    const { jobs: internships, loading, error } = useJobs("Internship");
    const { appliedIds, apply, message } = useApply();
        const [params, setParams] = useSearchParams();
    const category = params.get("category") || "All";
    const setCategory = (name) => setParams(name === "All" ? {} : { category: name });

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

            {loading && <p className="no-internships">Loading internships...</p>}
            {error && <p className="no-internships">{error}</p>}

            <div className="internship-cards">
                {visible.map((internship) => (
                    <InternshipCard
                        key={internship.id}
                        internship={internship}
                        applied={appliedIds.includes(internship.id)}
                        onApply={() => apply(internship.id)}
                    />
                ))}

                {!loading && !error && visible.length === 0 && (
                    <p className="no-internships">
                        No {category} internships yet.
                    </p>
                )}
            </div>

            {message && <p className="toast">{message}</p>}

        </div>
    );
};

export default Internships;