import { Search, Bell, ChevronDown } from "lucide-react";

const Topbar = () => {
    return (
        <header className="topbar">

            <div className="search-container">
                <Search size={19} />
                <input
                    type="text"
                    placeholder="Search jobs, companies, internships..."
                />
            </div>

            <div className="topbar-right">

                <button className="notification-btn">
                    <Bell size={21} />
                    <span className="notification-dot"></span>
                </button>

                <div className="profile">
                    <div className="profile-avatar">K</div>

                    <div className="profile-info">
                        <p>Welcome back!</p>
                        <h4>Keya</h4>
                    </div>

                    <ChevronDown size={17} />
                </div>

            </div>

        </header>
    );
};

export default Topbar;