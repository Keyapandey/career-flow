import { useEffect, useState } from "react";
import { api } from "./api.js";
import { useAuth } from "./AuthContext.jsx";

export default function useApply() {
    const { user, openAuth } = useAuth();
    const [appliedIds, setAppliedIds] = useState([]);
    const [message, setMessage] = useState("");

    // Remember which jobs this user has already applied to
    useEffect(() => {
        if (!user) {
            setAppliedIds([]);
            return;
        }

        api("/applications")
            .then((list) => setAppliedIds(list.filter((a) => a.job).map((a) => a.job)))
            .catch(() => {});
    }, [user]);

    const notify = (text) => {
        setMessage(text);
        setTimeout(() => setMessage(""), 3000);
    };

    const apply = async (jobId) => {
        if (!user) {
            openAuth({ message: "Log in or create an account to apply." });
            return;
        }

        try {
            await api("/applications", { method: "POST", body: { jobId } });
            setAppliedIds((ids) => [...ids, jobId]);
            notify("Application saved. Track it in Applications.");
        } catch (err) {
            if (err.message.includes("already applied")) {
                setAppliedIds((ids) => [...ids, jobId]);
            }
            notify(err.message);
        }
    };

    return { appliedIds, apply, message };
}