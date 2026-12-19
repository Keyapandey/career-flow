import { useEffect, useState } from "react";
import {
    BriefcaseBusiness,
    CalendarDays,
    Clock,
    Trophy,
    Plus,
    Bell,
    X
} from "lucide-react";
import { api } from "../api.js";
import "./Applications.css";

const filters = ["All", "Applied", "Shortlisted", "Interview", "Selected", "Rejected"];
const statuses = filters.slice(1);

const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

// Dates from the API look like 2026-12-28T00:00:00.000Z
const dateInput = (date) => (date ? date.slice(0, 10) : "");

const formatDay = (date) =>
    new Date(`${dateInput(date)}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

const today = () => new Date().toLocaleDateString("en-CA");

const ApplicationCard = ({ application, onSave, onDelete }) => {
    const [open, setOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [confirming, setConfirming] = useState(false);
    const [error, setError] = useState("");
    const [form, setForm] = useState({
        status: application.status,
        note: "",
        nextStep: application.nextStep || "",
        nextStepDate: dateInput(application.nextStepDate),
        notes: application.notes || ""
    });

    const finished = ["Selected", "Rejected"].includes(application.status);
    const overdue = application.nextStepDate && !finished && dateInput(application.nextStepDate) < today();

    const change = (field, value) => setForm({ ...form, [field]: value });

    const save = async () => {
        setError("");
        setSaving(true);

        try {
            const updated = await api(`/applications/${application._id}`, { method: "PUT", body: form });
            onSave(updated);
            setForm({ ...form, note: "" });
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const remove = async () => {
        try {
            await api(`/applications/${application._id}`, { method: "DELETE" });
            onDelete(application._id);
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="application-card">

            <div className="application-card-top">

                <div className="application-company-logo">
                    {application.company[0]}
                </div>

                <div className="application-info">
                    <h3>{application.company}</h3>
                    <p>{application.role}</p>
                </div>

                <button
                    className={`followup-btn ${overdue ? "overdue" : ""}`}
                    onClick={() => setOpen(!open)}
                >
                    <Bell size={15} />
                    {application.nextStepDate
                        ? `${overdue ? "Overdue" : "Follow up"} ${formatDay(application.nextStepDate)}`
                        : open ? "Close" : "Details"}
                </button>

            </div>

            <div className="application-card-bottom">
                <span className="applied-date">
                    Applied on {formatDate(application.createdAt)}
                </span>

                <span className={`application-status ${application.status.toLowerCase()}`}>
                    {application.status}
                </span>
            </div>

            {open && (
                <div className="application-details">

                    <div className="detail-grid">
                        <label>
                            Status
                            <select value={form.status} onChange={(e) => change("status", e.target.value)}>
                                {statuses.map((status) => <option key={status}>{status}</option>)}
                            </select>
                        </label>

                        <label>
                            Note for this update
                            <input
                                type="text"
                                placeholder="e.g. Round 1 on Monday"
                                value={form.note}
                                onChange={(e) => change("note", e.target.value)}
                            />
                        </label>

                        <label>
                            Next step
                            <input
                                type="text"
                                placeholder="e.g. Prepare DSA"
                                value={form.nextStep}
                                onChange={(e) => change("nextStep", e.target.value)}
                            />
                        </label>

                        <label>
                            Follow-up date
                            <input
                                type="date"
                                value={form.nextStepDate}
                                onChange={(e) => change("nextStepDate", e.target.value)}
                            />
                        </label>
                    </div>

                    <label>
                        Notes
                        <textarea
                            rows="3"
                            placeholder="Questions asked, recruiter name, feedback..."
                            value={form.notes}
                            onChange={(e) => change("notes", e.target.value)}
                        />
                    </label>

                    <div className="timeline">
                        <h4>History</h4>
                        {application.history.map((entry) => (
                            <div className="timeline-item" key={entry._id}>
                                <span className="timeline-dot"></span>
                                <div>
                                    <strong>{entry.status}</strong>
                                    <p>{formatDate(entry.date)}{entry.note ? ` · ${entry.note}` : ""}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {error && <p className="form-error">{error}</p>}

                    <div className="detail-actions">
                        <button className="save-btn" onClick={save} disabled={saving}>
                            {saving ? "Saving..." : "Save changes"}
                        </button>

                        {confirming ? (
                            <>
                                <button className="delete-btn" onClick={remove}>Yes, delete</button>
                                <button className="cancel-btn" onClick={() => setConfirming(false)}>Cancel</button>
                            </>
                        ) : (
                            <button className="delete-btn" onClick={() => setConfirming(true)}>Delete</button>
                        )}
                    </div>

                </div>
            )}

        </div>
    );
};

const AddApplication = ({ onAdd, onClose }) => {
    const [form, setForm] = useState({ company: "", role: "", type: "Job", location: "", status: "Applied", notes: "" });
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const [loadingPreferences, setLoadingPreferences] = useState(true);

    useEffect(() => {
        api("/settings")
            .then((settings) => {
                setForm((current) => ({
                    ...current,
                    status: statuses.includes(settings.status) ? settings.status : "Applied",
                    type: ["Job", "Internship"].includes(settings.jobType) ? settings.jobType : "Job"
                }));
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoadingPreferences(false));
    }, []);

    const change = (field, value) => setForm({ ...form, [field]: value });

    const submit = async (e) => {
        e.preventDefault();
        setError("");
        setSaving(true);

        try {
            onAdd(await api("/applications", { method: "POST", body: form }));
            onClose();
        } catch (err) {
            setError(err.message);
            setSaving(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <form className="application-form" onClick={(e) => e.stopPropagation()} onSubmit={submit}>

                <button type="button" className="form-close" onClick={onClose} aria-label="Close">
                    <X size={18} />
                </button>

                <h2>Add an application</h2>
                <p className="form-hint">Track a job you applied to somewhere else.</p>

                <label>
                    Company
                    <input type="text" required value={form.company} onChange={(e) => change("company", e.target.value)} />
                </label>

                <label>
                    Role
                    <input type="text" required value={form.role} onChange={(e) => change("role", e.target.value)} />
                </label>

                <div className="detail-grid">
                    <label>
                        Type
                        <select value={form.type} onChange={(e) => change("type", e.target.value)}>
                            <option>Job</option>
                            <option>Internship</option>
                        </select>
                    </label>

                    <label>
                        Status
                        <select value={form.status} onChange={(e) => change("status", e.target.value)}>
                            {statuses.map((status) => <option key={status}>{status}</option>)}
                        </select>
                    </label>
                </div>

                <label>
                    Location
                    <input type="text" value={form.location} onChange={(e) => change("location", e.target.value)} />
                </label>

                {error && <p className="form-error">{error}</p>}

                <button type="submit" className="save-btn" disabled={saving || loadingPreferences}>
                    {loadingPreferences ? "Loading preferences..." : saving ? "Adding..." : "Add application"}
                </button>

            </form>
        </div>
    );
};

const Applications = () => {
    const [activeFilter, setActiveFilter] = useState("All");
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [adding, setAdding] = useState(false);

    useEffect(() => {
        api("/applications")
            .then(setApplications)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    const filteredApplications =
        activeFilter === "All"
            ? applications
            : applications.filter(app => app.status === activeFilter);

    const stats = [
        {
            label: "Total Applications",
            value: applications.length,
            icon: <BriefcaseBusiness />
        },
        {
            label: "In Progress",
            value: applications.filter(app =>
                ["Applied", "Shortlisted"].includes(app.status)
            ).length,
            icon: <Clock />
        },
        {
            label: "Interviews",
            value: applications.filter(app =>
                app.status === "Interview"
            ).length,
            icon: <CalendarDays />
        },
        {
            label: "Offers Received",
            value: applications.filter(app =>
                app.status === "Selected"
            ).length,
            icon: <Trophy />
        }
    ];

    return (
        <div className="applications-page">

            <div className="applications-heading">
                <div>
                    <h1>My Applications</h1>
                    <p>Track your applications and never miss a follow-up.</p>
                </div>

                <button className="add-application-btn" onClick={() => setAdding(true)}>
                    <Plus size={18} />
                    Add application
                </button>
            </div>

            {/* HORIZONTAL STATUS FILTERS */}

            <div className="application-filter-bar">
                <span className="filter-heading">Status:</span>

                {filters.map((filter, index) => (
                    <div className="filter-item" key={filter}>
                        <button
                            className={activeFilter === filter ? "filter-btn active" : "filter-btn"}
                            onClick={() => setActiveFilter(filter)}
                        >
                            {filter}
                        </button>

                        {index !== filters.length - 1 && (
                            <span className="filter-divider"></span>
                        )}
                    </div>
                ))}
            </div>

            {/* MAIN CONTENT */}

            <div className="applications-layout">

                {/* APPLICATION LIST */}

                <div className="applications-left">

                    <div className="application-list-heading">
                        <h2>Your Applications</h2>
                        <span>{filteredApplications.length} applications</span>
                    </div>

                    <div className="application-list">

                        {loading && <p className="note">Loading applications...</p>}
                        {error && <p className="form-error">{error}</p>}

                        {filteredApplications.map(application => (
                            <ApplicationCard
                                key={application._id}
                                application={application}
                                onSave={(updated) =>
                                    setApplications(applications.map(app => app._id === updated._id ? updated : app))
                                }
                                onDelete={(id) =>
                                    setApplications(applications.filter(app => app._id !== id))
                                }
                            />
                        ))}

                        {!loading && !error && filteredApplications.length === 0 && (
                            <div className="empty-applications">
                                <BriefcaseBusiness size={32} />
                                <h3>No applications found</h3>
                                <p>
                                    {applications.length === 0
                                        ? "Apply from Jobs or Internships, or add one yourself."
                                        : "Try selecting another status."}
                                </p>
                            </div>
                        )}

                    </div>
                </div>

                {/* RIGHT APPLICATION OVERVIEW */}

                <div className="application-overview">

                    <h3>Application Overview</h3>

                    {stats.map((stat, index) => (
                        <div className="overview-box" key={index}>
                            <div className="overview-icon">
                                {stat.icon}
                            </div>

                            <div>
                                <p>{stat.label}</p>
                                <h2>{stat.value}</h2>
                            </div>
                        </div>
                    ))}

                </div>

            </div>

            {adding && (
                <AddApplication
                    onAdd={(created) => setApplications([created, ...applications])}
                    onClose={() => setAdding(false)}
                />
            )}

        </div>
    );
};

export default Applications;