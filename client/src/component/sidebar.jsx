import { NavLink, useNavigate } from "react-router-dom";
import { useAuth, LOGIN_MESSAGE } from "../AuthContext.jsx";
import {
    Home,
    BriefcaseBusiness,
    GraduationCap,
    FileText,
    CalendarDays,
    Settings,
    LogOut,
    PanelLeftClose,
    PanelLeftOpen
} from "lucide-react";
import { useState } from "react";

const Sidebar = ({ collapsed, setCollapsed }) => {
    const [showLogout, setShowLogout] = useState(false);
    const { user, logout, openAuth } = useAuth();
    const navigate = useNavigate();
    const menuItems = [
        { name: "Home", path: "/", icon: Home },
        { name: "Jobs", path: "/jobs", icon: BriefcaseBusiness },
        { name: "Internships", path: "/internships", icon: GraduationCap },
        { name: "Applications", path: "/applications", icon: FileText, locked: true },
        { name: "Planning", path: "/planning", icon: CalendarDays, locked: true },
    ];

    // Guests get the login popup instead of opening a locked page
    const guard = (e, path) => {
        if (!user) {
            e.preventDefault();
            openAuth({ message: LOGIN_MESSAGE, redirect: path });
        }
    };

    return (
        <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>

            <div className="sidebar-header">

                {!collapsed && (
                    <div className="logo">
                        Career<span>Flow.</span>
                    </div>
                )}

                <button
                    className="collapse-btn"
                    onClick={() => setCollapsed(!collapsed)}
                    title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                >
                    {collapsed ? <PanelLeftOpen size={21} /> : <PanelLeftClose size={21} />}
                </button>

            </div>

            <nav className="sidebar-menu">

                {!collapsed && <p className="menu-label">MENU</p>}

                {menuItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            end
                            className={({ isActive }) => `menu-item ${isActive ? "active" : ""}`}
                            title={collapsed ? item.name : ""}
                            onClick={item.locked ? (e) => guard(e, item.path) : undefined}
                        >
                            <Icon size={20} />

                            {!collapsed && <span>{item.name}</span>}
                        </NavLink>
                    );
                })}

            </nav>

            <div className="sidebar-bottom">

                <NavLink to="/settings" className="menu-item" title={collapsed ? "Settings" : ""} onClick={(e) => guard(e, "/settings")}>
                    <Settings size={20} />
                    {!collapsed && <span>Settings</span>}
                </NavLink>

                {user && (
                    <div className="menu-item logout" title={collapsed ? "Logout" : ""} onClick={() => setShowLogout(true)}>
                        <LogOut size={20} />
                        {!collapsed && <span>Logout</span>}
                    </div>
                )}

            </div>

            {showLogout && (
                <div className="modal-overlay">
                    <div className="modal-box">
                        <p>Are you sure you want to logout?</p>

                        <div className="modal-buttons">
                            <button className="modal-btn" onClick={() => { logout(); setShowLogout(false); navigate("/"); }}>Yes</button>
                            <button className="modal-btn" onClick={() => setShowLogout(false)}>No</button>
                        </div>
                    </div>
                </div>
            )}

        </aside>
    );
};

export default Sidebar;