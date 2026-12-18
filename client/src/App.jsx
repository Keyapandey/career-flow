import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth, LOGIN_MESSAGE } from "./AuthContext.jsx";
import Jobs from "./pages/Jobs.jsx";
import Sidebar from "./component/sidebar.jsx";
import Topbar from "./component/topbar.jsx";
import AuthModal from "./component/authmodal.jsx";
import Home from "./pages/Home.jsx";
import Internships from "./pages/Internships.jsx";
import Applications from "./pages/Applications.jsx";
import Planning from "./pages/Planning.jsx";
import Settings from "./pages/Settings.jsx";
import Profile from "./pages/Profile.jsx";
import Documents from "./pages/Documents.jsx";
import Search from "./pages/Search.jsx";

// Guests who open one of these pages by link get the login popup on Home
const RequireAuth = ({ children }) => {
    const { user, openAuth } = useAuth();

    useEffect(() => {
        if (!user) openAuth({ message: LOGIN_MESSAGE });
    }, [user]);

    if (!user) return <Navigate to="/" replace />;

    return children;
};

function App() {
    const [collapsed, setCollapsed] = useState(false);

    return (
        <BrowserRouter>
            <AuthProvider>
                <div className="app-layout">
                    <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

                    <div className={`main-section ${collapsed ? "expanded" : ""}`}>
                        <Topbar />

                        <main className="main-content">
                            <Routes>
                                <Route path="/" element={<Home />} />
                                <Route path="/jobs" element={<Jobs />} />
                                <Route path="/internships" element={<Internships />} />
                                <Route path="/search" element={<Search />} />
                                <Route path="/applications" element={<RequireAuth><Applications /></RequireAuth>} />
                                <Route path="/planning" element={<RequireAuth><Planning /></RequireAuth>} />
                                <Route path="/settings" element={<RequireAuth><Settings /></RequireAuth>} />
                                <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
                                <Route path="/documents" element={<RequireAuth><Documents /></RequireAuth>} />
                                <Route path="*" element={<p>Page not found.</p>} />
                            </Routes>
                        </main>
                    </div>
                </div>

                <AuthModal />
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;