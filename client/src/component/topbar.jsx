import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Search, Bell, ChevronDown, User } from "lucide-react";
import { useAuth } from "../AuthContext.jsx";
import useSaved from "../useSaved.js";
import "../pages/Account.css";

const Topbar = () => {
    const { user, openAuth } = useAuth();
    const [open, setOpen] = useState(false);
    const [showNotes, setShowNotes] = useState(false);
    const [theme, setTheme] = useSaved("theme", "light");
    const navigate = useNavigate();
    const location = useLocation();
    const [params] = useSearchParams();
    const [query, setQuery] = useState("");

    // Keep the box in sync: show the search on the results page, clear it elsewhere
    useEffect(() => {
        setQuery(location.pathname === "/search" ? params.get("q") || "" : "");
    }, [location.pathname, params]);

    const search = (e) => {
        e.preventDefault();
        const text = query.trim();
        if (text) navigate(`/search?q=${encodeURIComponent(text)}`);
    };

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
    }, [theme]);

    const choose = (mode) => {
        setOpen(false);
        openAuth({ mode });
    };

    return (
        <header className="topbar">
                <form className="search-container" onSubmit={search}>
                <Search size={19} />
                <input
                    type="text"
                    placeholder="Search jobs, companies, internships..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
            </form>

            <div className="topbar-right">
                <div className="notification-wrap">
                    <button
                        className="notification-btn"
                        onClick={() => { setShowNotes(!showNotes); setOpen(false); }}
                    >
                        <Bell size={21} />
                        <span className="notification-dot"></span>
                    </button>

                    {showNotes && (
                        <div className="notification-box">
                            <h4>Notifications</h4>
                            <p>No new notifications.</p>
                        </div>
                    )}
                </div>

                <div className="profile-wrap">
                    <div className="profile" onClick={() => { setOpen(!open); setShowNotes(false); }}>
                        <div className="profile-avatar">
                            {user ? user.name[0].toUpperCase() : <User size={18} />}
                        </div>

                        <div className="profile-info">
                            <p>{user ? "Welcome back!" : "Welcome!"}</p>
                            <h4>{user ? user.name.split(" ")[0] : "Guest"}</h4>
                        </div>

                        <ChevronDown size={17} />
                    </div>

                    {open && (
                        <div className="profile-menu">
                            {user ? (
                                <>
                                    <Link to="/profile" onClick={() => setOpen(false)}>My Profile / Edit</Link>
                                    <Link to="/documents" onClick={() => setOpen(false)}>My Documents</Link>
                                </>
                            ) : (
                                <>
                                    <button onClick={() => choose("login")}>Log in</button>
                                    <button onClick={() => choose("signup")}>Sign up</button>
                                </>
                            )}

                            <button onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
                                {theme === "light" ? "Dark mode" : "Light mode"}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Topbar;