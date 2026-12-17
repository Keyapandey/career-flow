import { useState } from "react";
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
    const [active, setActive] = useState("Home");

    const menuItems = [
        { name: "Home", icon: Home },
        { name: "Jobs", icon: BriefcaseBusiness },
        { name: "Internships", icon: GraduationCap },
        { name: "Applications", icon: FileText },
        { name: "Planning", icon: CalendarDays },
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
                        <div
                            key={item.name}
                            className={`menu-item ${active === item.name ? "active" : ""}`}
                            onClick={() => setActive(item.name)}
                            title={collapsed ? item.name : ""}
                        >
                            <Icon size={20} />

                            {!collapsed && <span>{item.name}</span>}
                        </div>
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