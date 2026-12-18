import {
    ArrowRight,
    BriefcaseBusiness,
    Code,
    Palette,
    ChartNoAxesCombined,
    Megaphone,
    Database,
    Smartphone,
    GraduationCap
} from "lucide-react";
import FeaturedJobs from "../component/featuredjobs.jsx";
import { FileText, Building2, Search, Award } from "lucide-react";
import { useNavigate } from "react-router-dom";

const categories = [
    { name: "Software Development", icon: Code, to: "/jobs?category=Developer" },
    { name: "UI/UX Design", icon: Palette, to: "/jobs?category=Design" },
    { name: "Data Science", icon: ChartNoAxesCombined, to: "/jobs?category=Data" },
    { name: "Marketing", icon: Megaphone, to: "/jobs?category=Marketing" },
    { name: "Business", icon: BriefcaseBusiness, to: "/jobs?category=Business" },
    { name: "Data Analytics", icon: Database, to: "/jobs?category=Data" },
    { name: "Mobile Development", icon: Smartphone, to: "/jobs?category=Developer" },
    { name: "Internships", icon: GraduationCap, to: "/internships" }
];

const Home = () => {
        const navigate = useNavigate();
    return (
        <div className="home-page">

            {/* HERO SECTION */}
            <section className="hero-section">
                <div className="hero-icons" aria-hidden="true">
                    <GraduationCap />
                    <BriefcaseBusiness />
                    <FileText />
                    <Building2 />
                    <Search />
                    <Award />
                </div>

                <div className="hero-content">
                    <span className="hero-tag">
                        YOUR CAREER JOURNEY STARTS HERE
                    </span>

                    <h1>
                        Your next big <br />
                        opportunity <span>starts here.</span>
                    </h1>

                    <p>
                        Discover exciting jobs, explore internships and take
                        the next step towards building the career you've always
                        dreamed of.
                    </p>

                        <div className="hero-buttons">
                        <button className="primary-btn" onClick={() => navigate("/jobs")}>
                            Explore Jobs <ArrowRight size={18} />
                        </button>

                        <button className="secondary-btn" onClick={() => navigate("/internships")}>
                            Find Internships <ArrowRight size={18} />
                        </button>
                    </div>
                </div>

            </section>

            {/* FEATURED OPPORTUNITIES */}
            <section className="featured-section">

                <div className="section-heading">
                    <div>
                        <span className="section-tag">HANDPICKED FOR YOU</span>
                        <h2>Opportunities worth exploring</h2>
                        <p>Find something exciting for your next career move.</p>
                    </div>

                    <button className="view-all-btn" onClick={() => navigate("/jobs")}>
                        View all <ArrowRight size={16} />
                    </button>
                </div>

                <FeaturedJobs />

            </section>

            {/* EXPLORE CATEGORIES */}
            <section className="category-section">

                <div className="section-heading">
                    <div>
                        <span className="section-tag">FIND YOUR INTEREST</span>
                        <h2>Explore by category</h2>
                        <p>Discover opportunities in the fields you love.</p>
                    </div>
                </div>

                <div className="category-grid">
                    {categories.map((category, index) => {
                        const Icon = category.icon;

                        return (
                            <div
                                className="category-card"
                                key={index}
                                role="link"
                                tabIndex={0}
                                onClick={() => navigate(category.to)}
                                onKeyDown={(e) => e.key === "Enter" && navigate(category.to)}
                            >

                                <h3>{category.name}</h3>
                                <ArrowRight size={17} className="category-arrow" />
                            </div>
                        );
                    })}
                </div>

            </section>

        </div>
    );
};

export default Home;