import { useState } from "react";
import useSaved from "../useSaved.js";
import "./Account.css";

const fields = [["name", "Name"], ["email", "Email"], ["college", "College"], ["skills", "Skills"]];

const Profile = () => {
    const [profile, setProfile] = useSaved("profile", { name: "Keya" });
    const [form, setForm] = useState(profile);
    const [message, setMessage] = useState("");

    const submit = (e) => {
        e.preventDefault();
        setProfile(form);
        setMessage("Profile saved.");
    };

    return (
        <div className="account-page">
            <h1>My Profile</h1>

            <form className="panel" onSubmit={submit}>
                {fields.map(([key, label]) => (
                    <label key={key}>
                        {label}
                        <input
                            type={key === "email" ? "email" : "text"}
                            required={key === "name"}
                            value={form[key] ?? ""}
                            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                        />
                    </label>
                ))}

                <button type="submit">Save</button>
                <p className="note">{message}</p>
            </form>
        </div>
    );
};

export default Profile;