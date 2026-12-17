import { useState } from "react";
import Sidebar from "./component/sidebar.jsx";
import Topbar from "./component/topbar.jsx";
import Home from "./pages/Home.jsx";



function App() {
    const [collapsed, setCollapsed] = useState(false);

    return (
        <div className="app-layout">

            <Sidebar
                collapsed={collapsed}
                setCollapsed={setCollapsed}
            />

            <div className={`main-section ${collapsed ? "expanded" : ""}`}>
                <Topbar />

               <main className="main-content">
    <Home />
</main>
            </div>

        </div>
    );
}

export default App;