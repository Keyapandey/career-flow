const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const authHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
};

const sessionExpired = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
};

export async function api(path, options = {}) {
    const isForm = options.body instanceof FormData;
    let response;

    try {
        response = await fetch(API + path, {
            ...options,
            headers: {
                // The browser sets the type for file uploads itself
                ...(!isForm && { "Content-Type": "application/json" }),
                ...authHeaders()
            },
            body: isForm ? options.body : options.body ? JSON.stringify(options.body) : undefined
        });
    } catch {
        throw new Error("Cannot reach the server. Is it running?");
    }

    const data = await response.json().catch(() => ({}));

    // Token missing or expired: send the user back to the start
    if (response.status === 401 && localStorage.getItem("token")) {
        sessionExpired();
    }

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
    }

    return data;
}

// Files are private, so they are fetched with the login token and shown in a new tab
export async function openFile(path) {
    const tab = window.open("", "_blank");
    if (!tab) throw new Error("Please allow pop-ups to open files");

    try {
        const response = await fetch(API + path, { headers: authHeaders() });
        if (!response.ok) throw new Error("Could not open the file");

        tab.location = URL.createObjectURL(await response.blob());
    } catch (error) {
        tab.close();
        throw error;
    }
}