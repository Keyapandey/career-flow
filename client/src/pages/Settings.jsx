import { useEffect, useState } from "react";
import { api } from "../api.js";
import "./Account.css";

const sections = [
    { title: "Notification Settings", fields: [["updates", "Application updates", "checkbox"], ["interviews", "Interview alerts", "checkbox"], ["followups", "Follow-up reminders", "checkbox"]] },
    { title: "Application Preferences", fields: [["status", "Default status", ["Applied", "Saved", "Interview"]], ["jobType", "Preferred job type", ["Internship", "Full-time", "Remote"]]] },
    { title: "Calendar Preferences", fields: [["weekStart", "Week starts on", ["Monday", "Sunday"]], ["dateFormat", "Date format", ["DD/MM/YYYY", "MM/DD/YYYY"]], ["reminder", "Default reminder", ["1 day before", "1 hour before"]]] }
];

const Settings = () => {
    const [data, setData] = useState(null);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
    const [pwSaving, setPwSaving] = useState(false);
    const [pwMessage, setPwMessage] = useState("");
    const [pwError, setPwError] = useState("");

    useEffect(() => {
        api("/settings").then(setData).catch((err) => setError(err.message));
    }, []);

    const update = (name, value) => {
        setMessage("");
        setData({ ...data, [name]: value });
    };

    const save = async () => {
        setSaving(true);
        setMessage("");
        setError("");

        try {
            setData(await api("/settings", { method: "PUT", body: data }));
            setMessage("Settings saved.");
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const download = () => {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)]));
        link.download = "careerflow-settings.json";
        link.click();
    };
    
    const changePassword = async (e) => {
    e.preventDefault();
    setPwMessage("");
    setPwError("");

        if (pw.next !== pw.confirm) {
            setPwError("New passwords don't match");
            return;
        }

        setPwSaving(true);

        try {
            await api("/auth/password", {
                method: "PUT",
                body: { currentPassword: pw.current, newPassword: pw.next }
            });
            setPw({ current: "", next: "", confirm: "" });
            setPwMessage("Password changed.");
        } catch (err) {
            setPwError(err.message);
        } finally {
            setPwSaving(false);
        }
    };

    if (!data) {
        return error ? <p className="form-error">{error}</p> : <p className="note">Loading settings...</p>;
    }

    return (
        <div className="account-page">
            <h1>Settings</h1>

            {sections.map((section) => (
                <section className="panel" key={section.title}>
                    <h2>{section.title}</h2>

                    {section.fields.map(([name, label, type]) => (
                        <label key={name}>
                            {label}
                            {Array.isArray(type) ? (
                                <select value={data[name]} onChange={(e) => update(name, e.target.value)}>
                                    {type.map((option) => <option key={option}>{option}</option>)}
                                </select>
                            ) : (
                                <input type="checkbox" checked={data[name]} onChange={(e) => update(name, e.target.checked)} />
                            )}
                        </label>
                    ))}
                </section>
            ))}

                        <form className="panel" onSubmit={changePassword}>
                <h2>Privacy & Security</h2>

                <label>
                    Current password
                    <input
                        type="password"
                        required
                        autoComplete="current-password"
                        value={pw.current}
                        onChange={(e) => setPw({ ...pw, current: e.target.value })}
                    />
                </label>

                <label>
                    New password
                    <input
                        type="password"
                        required
                        minLength="6"
                        autoComplete="new-password"
                        value={pw.next}
                        onChange={(e) => setPw({ ...pw, next: e.target.value })}
                    />
                </label>

                <label>
                    Confirm new password
                    <input
                        type="password"
                        required
                        autoComplete="new-password"
                        value={pw.confirm}
                        onChange={(e) => setPw({ ...pw, confirm: e.target.value })}
                    />
                </label>

                <button type="submit" disabled={pwSaving}>{pwSaving ? "Changing..." : "Change password"}</button>

                {pwMessage && <p className="note">{pwMessage}</p>}
                {pwError && <p className="form-error">{pwError}</p>}
            </form>

            <section className="panel">
                <h2>Data Management</h2>
                <button type="button" onClick={download}>Download my settings</button>
            </section>

                        <button type="button" className="save-btn" onClick={save} disabled={saving}>{saving ? "Saving..." : "Save settings"}</button>
            {message && <p className="note">{message}</p>}
            {error && <p className="form-error">{error}</p>}
        </div>
    );
};

export default Settings;