import { useEffect, useState } from "react";
import { api, openFile } from "../api.js";
import "./Account.css";

const sections = [
    { kind: "resume", title: "Resume", hint: "One resume. Uploading a new one replaces the old.", mode: "file", single: true },
    { kind: "certificate", title: "Certificates", hint: "Add as many as you need.", mode: "file" },
    { kind: "portfolio", title: "Portfolio links", hint: "GitHub, LinkedIn, your website or projects.", mode: "link" },
    { kind: "other", title: "Other documents", hint: "Cover letters, marksheets or anything else.", mode: "file" }
];

const size = (bytes) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

const DocSection = ({ section, docs, onAdded, onRemoved, onError }) => {
    const [title, setTitle] = useState("");
    const [url, setUrl] = useState("");
    const [file, setFile] = useState(null);
    const [inputKey, setInputKey] = useState(0);
    const [saving, setSaving] = useState(false);

    const add = async (e) => {
        e.preventDefault();
        onError("");
        setSaving(true);

        try {
            const body = new FormData();
            body.append("kind", section.kind);
            body.append("title", title);

            if (section.mode === "link") body.append("url", url);
            else if (file) body.append("file", file);

            onAdded(await api("/documents", { method: "POST", body }));

            setTitle("");
            setUrl("");
            setFile(null);
            setInputKey(inputKey + 1);
        } catch (err) {
            onError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const open = (doc) => openFile(`/documents/${doc._id}/file`).catch((err) => onError(err.message));

    const remove = async (doc) => {
        onError("");

        try {
            await api(`/documents/${doc._id}`, { method: "DELETE" });
            onRemoved(doc._id);
        } catch (err) {
            onError(err.message);
        }
    };

    return (
        <section className="panel">
            <h2>{section.title}</h2>
            <p className="note">{section.hint}</p>

            {docs.map((doc) => (
                <div className="doc-row" key={doc._id}>
                    <div>
                        <strong>{doc.title}</strong>
                        <p className="note">{doc.url ? doc.url : `${doc.fileName} · ${size(doc.size)}`}</p>
                    </div>

                    <div className="doc-actions">
                        {doc.url ? (
                            <a href={doc.url} target="_blank" rel="noopener noreferrer">Open</a>
                        ) : (
                            <button type="button" onClick={() => open(doc)}>View</button>
                        )}
                        <button type="button" className="danger" onClick={() => remove(doc)}>Delete</button>
                    </div>
                </div>
            ))}

            {docs.length === 0 && <p className="note">Nothing added yet.</p>}

            <form className="doc-form" onSubmit={add}>
                {!section.single && (
                    <input
                        type="text"
                        placeholder={section.mode === "link" ? "Title, e.g. GitHub" : "Title (optional)"}
                        required={section.mode === "link"}
                        maxLength="100"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />
                )}

                {section.mode === "link" ? (
                    <input
                        type="url"
                        placeholder="https://..."
                        required
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                    />
                ) : (
                    <input
                        key={inputKey}
                        type="file"
                        required
                        accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                        onChange={(e) => setFile(e.target.files[0] || null)}
                    />
                )}

                <button type="submit" disabled={saving}>
                    {saving ? "Saving..." : section.single && docs.length ? "Replace" : "Add"}
                </button>
            </form>
        </section>
    );
};

const Documents = () => {
    const [docs, setDocs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        api("/documents")
            .then(setDocs)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    // A new resume replaces the old one on the server, so drop it here too
    const added = (doc) =>
        setDocs((list) => [doc, ...(doc.kind === "resume" ? list.filter((d) => d.kind !== "resume") : list)]);

    if (loading) return <p className="note">Loading documents...</p>;

    return (
        <div className="account-page">
            <h1>My Documents</h1>
            <p className="note">PDF, Word or image files up to 5 MB.</p>

            {error && <p className="form-error">{error}</p>}

            {sections.map((section) => (
                <DocSection
                    key={section.kind}
                    section={section}
                    docs={docs.filter((doc) => doc.kind === section.kind)}
                    onAdded={added}
                    onRemoved={(id) => setDocs((list) => list.filter((d) => d._id !== id))}
                    onError={setError}
                />
            ))}
        </div>
    );
};

export default Documents;