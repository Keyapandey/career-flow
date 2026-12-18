import { createContext, useContext, useState } from "react";
import { api } from "./api.js";

export const LOGIN_MESSAGE = "You need an account to continue. Create an account or log in.";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user")));
    const [modal, setModal] = useState(null);

    const openAuth = (options = {}) => setModal({ mode: "login", ...options });
    const closeAuth = () => setModal(null);

    const saveSession = (data) => {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);
    };

    const login = async (email, password) => {
        saveSession(await api("/auth/login", { method: "POST", body: { email, password } }));
    };

    const signup = async (name, email, password) => {
        saveSession(await api("/auth/signup", { method: "POST", body: { name, email, password } }));
    };
        // Keeps the name in the top bar up to date after a profile change
    const updateUser = (changes) => {
        const next = { ...user, ...changes };
        localStorage.setItem("user", JSON.stringify(next));
        setUser(next);
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
    };

    return (
                <AuthContext.Provider value={{ user, modal, openAuth, closeAuth, login, signup, logout, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);