import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Jobs from "./pages/Jobs.jsx";
import Sidebar from "./component/sidebar.jsx";
import Topbar from "./component/topbar.jsx";
import Home from "./pages/Home.jsx";
import Internships from "./pages/Internships.jsx";
import Applications from "./pages/Applications.jsx";
import Planning from "./pages/Planning.jsx";
import Settings from "./pages/Settings.jsx";
import Profile from "./pages/Profile.jsx";
import Documents from "./pages/Documents.jsx";

function App() {
    const [collapsed, setCollapsed] = useState(false);

    return (
        <BrowserRouter>
        <div className="app-layout">

            <Sidebar
                collapsed={collapsed}
                setCollapsed={setCollapsed}
            />

            <div className={`main-section ${collapsed ? "expanded" : ""}`}>
                <Topbar />

               <main className="main-content">
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/jobs" element={<Jobs />} />
                        <Route path="/internships" element={<Internships />} />
                        <Route path="/applications" element={<Applications />} />
                        <Route path="/planning" element={<Planning />} />
                        <Route path="/settings" element={<Settings />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/documents" element={<Documents />} />
                        <Route path="*" element={<p>Coming soon.</p>} />
                    </Routes>
</main>
            </div>

        </div>
        </BrowserRouter>
    );
}

export default App;