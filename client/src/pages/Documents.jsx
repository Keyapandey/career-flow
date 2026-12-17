import useSaved from "../useSaved.js";
import "./Account.css";

const Documents = () => {
    const [files, setFiles] = useSaved("documents", []);

    return (
        <div className="account-page">
            <h1>My Documents</h1>

            <section className="panel">
                <input
                    type="file"
                    onChange={(e) => e.target.files[0] && setFiles([...files, e.target.files[0].name])}
                />

                {files.map((file, i) => (
                    <label key={i}>
                        {file}
                        <button onClick={() => setFiles(files.filter((_, n) => n !== i))}>Remove</button>
                    </label>
                ))}

                <p className="note">Only file names are saved until the backend is ready.</p>
            </section>
        </div>
    );
};

export default Documents;