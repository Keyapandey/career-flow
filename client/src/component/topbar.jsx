import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Bell, ChevronDown } from "lucide-react";
import useSaved from "../useSaved.js";
import "../pages/Account.css";

const Topbar = () => {
    const [open, setOpen] = useState(false);
    const [showNotes, setShowNotes] = useState(false);
    const [theme, setTheme] = useSaved("theme", "light");

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
    }, [theme]);

    return (
        <header className="topbar">
            <div className="search-container">
                <Search size={19} />
                <input type="text" placeholder="Search jobs, companies, internships..." />
            </div>

            <div className="topbar-right">
                <div className="notification-wrap">
            <button
                className="notification-btn"
                onClick={() => { setShowNotes(!showNotes); setOpen(false); }}>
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
                <div className="profile-avatar">K</div>

                <div className="profile-info">
                    <p>Welcome back!</p>
                    <h4>Keya</h4>
                </div>

                <ChevronDown size={17} />
                </div>

                {open && (
                        <div className="profile-menu">
                            <Link to="/profile" onClick={() => setOpen(false)}>My Profile / Edit</Link>
                            <Link to="/documents" onClick={() => setOpen(false)}>My Documents</Link>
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