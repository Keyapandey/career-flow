import useSaved from "../useSaved.js";
import "./Account.css";

const sections = [
    { title: "Account Preferences", fields: [["username", "Username"], ["email", "Email", "email"]] },
    { title: "Notification Settings", fields: [["updates", "Application updates", "checkbox"], ["interviews", "Interview alerts", "checkbox"], ["followups", "Follow-up reminders", "checkbox"]] },
    { title: "Application Preferences", fields: [["status", "Default status", ["Applied", "Saved", "Interview"]], ["jobType", "Preferred job type", ["Internship", "Full-time", "Remote"]]] },
    { title: "Calendar Preferences", fields: [["weekStart", "Week starts on", ["Monday", "Sunday"]], ["dateFormat", "Date format", ["DD/MM/YYYY", "MM/DD/YYYY"]], ["reminder", "Default reminder", ["1 day before", "1 hour before"]]] }
];

const Settings = () => {
    const [data, setData] = useSaved("settings", {});
    const update = (name, value) => setData({ ...data, [name]: value });

    const download = () => {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)]));
        link.download = "careerflow-settings.json";
        link.click();
    };

    return (
        <div className="account-page">
            <h1>Settings</h1>

            {sections.map((section) => (
                <section className="panel" key={section.title}>
                    <h2>{section.title}</h2>

                    {section.fields.map(([name, label, type = "text"]) => (
                        <label key={name}>
                            {label}
                            {Array.isArray(type) ? (
                                <select value={data[name] ?? type[0]} onChange={(e) => update(name, e.target.value)}>
                                    {type.map((option) => <option key={option}>{option}</option>)}
                                </select>
                            ) : type === "checkbox" ? (
                                <input type="checkbox" checked={data[name] ?? false} onChange={(e) => update(name, e.target.checked)} />
                            ) : (
                                <input type={type} value={data[name] ?? ""} onChange={(e) => update(name, e.target.value)} />
                            )}
                        </label>
                    ))}
                </section>
            ))}

            <section className="panel">
                <h2>Privacy & Security</h2>
                <p className="note">Password change will be available after login is added.</p>
            </section>

            <section className="panel">
                <h2>Data Management</h2>
                <button onClick={download}>Download my settings</button>
            </section>
        </div>
    );
};

export default Settings;