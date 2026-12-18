import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import "./Account.css";

const OTHER = "__other";

const Profile = () => {
    const { updateUser } = useAuth();
    const [form, setForm] = useState({ name: "", email: "", college: "" });
    const [skills, setSkills] = useState([]);
    const [catalog, setCatalog] = useState([]);
    const [typing, setTyping] = useState(false);
    const [custom, setCustom] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        Promise.all([api("/profile"), api("/skills")])
            .then(([profile, list]) => {
                setForm({ name: profile.name, email: profile.email, college: profile.college });
                setSkills(profile.skills);
                setCatalog(list);
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    // Returns true when the skill was added
    const addSkill = (name) => {
        const skill = name.trim();
        setMessage("");
        setError("");

        if (!skill) return false;

        if (skill.length > 30) {
            setError("A skill can be at most 30 characters");
            return false;
        }
        if (skills.length >= 20) {
            setError("You can add up to 20 skills");
            return false;
        }
        if (skills.some((s) => s.toLowerCase() === skill.toLowerCase())) {
            setError("You already added that skill");
            return false;
        }

        setSkills([...skills, skill]);
        return true;
    };

    const choose = (value) => {
        if (value === OTHER) setTyping(true);
        else if (value) addSkill(value);
    };

    const stopTyping = () => {
        setTyping(false);
        setCustom("");
    };

    const addCustom = () => {
        if (addSkill(custom)) stopTyping();
    };

    const submit = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");
        setSaving(true);

        try {
            const saved = await api("/profile", {
                method: "PUT",
                body: { name: form.name, college: form.college, skills }
            });
            setForm({ ...form, name: saved.name, college: saved.college });
            setSkills(saved.skills);
            updateUser({ name: saved.name });
            setMessage("Profile saved.");
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <p className="note">Loading profile...</p>;

    const available = catalog.filter((name) => !skills.some((s) => s.toLowerCase() === name.toLowerCase()));

    return (
        <div className="account-page">
            <h1>My Profile</h1>

            <form className="panel" onSubmit={submit}>

                <label>
                    Name
                    <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                </label>

                <label>
                    Email
                    <input type="email" value={form.email} disabled />
                </label>

                <label>
                    College
                    <input
                        type="text"
                        maxLength="100"
                        value={form.college}
                        onChange={(e) => setForm({ ...form, college: e.target.value })}
                    />
                </label>

                <label>
                    Skills

                    {typing ? (
                        <div className="skill-input">
                            <input
                                type="text"
                                autoFocus
                                placeholder="Type a skill, press Enter"
                                value={custom}
                                onChange={(e) => setCustom(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        addCustom();
                                    }
                                    if (e.key === "Escape") stopTyping();
                                }}
                            />
                            <button type="button" onClick={addCustom}>Add</button>
                            <button type="button" className="cancel" onClick={stopTyping} aria-label="Cancel">
                                <X size={14} />
                            </button>
                        </div>
                    ) : (
                        <select value="" onChange={(e) => choose(e.target.value)}>
                            <option value="">Choose a skill</option>
                            {available.map((name) => <option key={name} value={name}>{name}</option>)}
                            <option value={OTHER}>Other (type your own)</option>
                        </select>
                    )}
                </label>

                {skills.length > 0 && (
                    <div className="chips">
                        {skills.map((skill) => (
                            <span className="chip" key={skill}>
                                {skill}
                                <button
                                    type="button"
                                    aria-label={`Remove ${skill}`}
                                    onClick={() => setSkills(skills.filter((s) => s !== skill))}
                                >
                                    <X size={13} />
                                </button>
                            </span>
                        ))}
                    </div>
                )}

                <button type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</button>

                {message && <p className="note">{message}</p>}
                {error && <p className="form-error">{error}</p>}
            </form>
        </div>
    );
};

export default Profile;