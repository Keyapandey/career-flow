import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import { useAuth } from "../AuthContext.jsx";
import "../pages/Auth.css";

const AuthBox = ({ modal }) => {
    const { login, signup, closeAuth } = useAuth();
    const navigate = useNavigate();
    const [mode, setMode] = useState(modal.mode);
    const [form, setForm] = useState({ name: "", email: "", password: "" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const switchMode = (next) => {
        setMode(next);
        setError("");
    };

    const submit = async (e) => {
        e.preventDefault();
        setError("");

        if (mode === "signup" && form.password.length < 6) {
            setError("Password must be at least 6 characters");
            return;
        }

        setLoading(true);

        try {
            if (mode === "login") {
                await login(form.email, form.password);
            } else {
                await signup(form.name, form.email, form.password);
            }

            closeAuth();
            if (modal.redirect) navigate(modal.redirect);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={closeAuth}>
            <form className="auth-box" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
                <button type="button" className="auth-close" onClick={closeAuth} aria-label="Close">
                    <X size={18} />
                </button>

                <div className="auth-logo">Career<span>Flow.</span></div>

                {modal.message && <p className="auth-message">{modal.message}</p>}

                <div className="auth-tabs">
                    <button type="button" className={mode === "login" ? "active" : ""} onClick={() => switchMode("login")}>
                        Log in
                    </button>
                    <button type="button" className={mode === "signup" ? "active" : ""} onClick={() => switchMode("signup")}>
                        Sign up
                    </button>
                </div>

                {mode === "signup" && (
                    <label>
                        Name
                        <input
                            type="text"
                            required
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                        />
                    </label>
                )}

                <label>
                    Email
                    <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                </label>

                <label>
                    Password
                    <input
                        type="password"
                        required
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                    />
                </label>

                {error && <p className="auth-error">{error}</p>}

                <button type="submit" className="auth-submit" disabled={loading}>
                    {loading ? "Please wait..." : mode === "login" ? "Log in" : "Create account"}
                </button>
            </form>
        </div>
    );
};

const AuthModal = () => {
    const { modal } = useAuth();
    return modal ? <AuthBox modal={modal} /> : null;
};

export default AuthModal;