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
import { useState } from "react";
import { FileText, Building2, Search, Award } from "lucide-react";

const categories = [
    { name: "Software Development", icon: Code },
    { name: "UI/UX Design", icon: Palette },
    { name: "Data Science", icon: ChartNoAxesCombined },
    { name: "Marketing", icon: Megaphone },
    { name: "Business", icon: BriefcaseBusiness },
    { name: "Data Analytics", icon: Database },
    { name: "Mobile Development", icon: Smartphone },
    { name: "Internships", icon: GraduationCap }
];

const Home = () => {
    const [active, setActive] = useState("jobs");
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
                       <button
                           className={active === "jobs" ? "primary-btn" : "secondary-btn"}
                           onClick={() => setActive("jobs")}>
                         Explore Jobs <ArrowRight size={18} />
                       </button>

                       <button
                           className={active === "internships" ? "primary-btn" : "secondary-btn"}
                           onClick={() => setActive("internships")} >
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

                    <button className="view-all-btn">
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
                            <div className="category-card" key={index}>
                                <div className="category-icon">
                                    <Icon size={23} />
                                </div>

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