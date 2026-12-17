import { NavLink } from "react-router-dom";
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

const Sidebar = ({ collapsed, setCollapsed }) => {
    const menuItems = [
        { name: "Home", path: "/", icon: Home },
        { name: "Jobs", path: "/jobs", icon: BriefcaseBusiness },
        { name: "Internships", path: "/internships", icon: GraduationCap },
        { name: "Applications", path: "/applications", icon: FileText },
        { name: "Planning", path: "/planning", icon: CalendarDays },
    ];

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
                        >
                            <Icon size={20} />

                            {!collapsed && <span>{item.name}</span>}
                        </NavLink>
                    );
                })}

            </nav>

            <div className="sidebar-bottom">

                <div className="menu-item" title={collapsed ? "Settings" : ""}>
                    <Settings size={20} />
                    {!collapsed && <span>Settings</span>}
                </div>

                <div className="menu-item logout" title={collapsed ? "Logout" : ""}>
                    <LogOut size={20} />
                    {!collapsed && <span>Logout</span>}
                </div>

            </div>

        </aside>
    );
};

export default Sidebar;