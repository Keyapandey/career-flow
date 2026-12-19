if (require.main === module) require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const connectDB = require("./config/db");

if (require.main === module) {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is required. Set it in the server environment or server/.env.");
    }
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is required. Set it in the server environment or server/.env.");
    }
}

const app = express();

const trustProxy = process.env.TRUST_PROXY;
if (trustProxy !== undefined && trustProxy.trim() !== "") {
    const normalizedTrustProxy = trustProxy.trim().toLowerCase();
    const numericTrustProxy = Number(normalizedTrustProxy);
    const trustProxySetting = normalizedTrustProxy === "true"
        ? true
        : normalizedTrustProxy === "false"
            ? false
            : Number.isFinite(numericTrustProxy)
                ? numericTrustProxy
                : trustProxy.trim();
    app.set("trust proxy", trustProxySetting);
}

app.use(helmet());
const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
app.use(cors({
    origin: (origin, callback) => callback(null, !origin || origin === clientOrigin)
}));
app.use(express.json());
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/jobs", require("./routes/jobRoutes"));
app.use("/api/applications", require("./routes/applicationRoutes"));
app.use("/api/profile", require("./routes/profileRoutes"));
app.use("/api/skills", require("./routes/skillRoutes"));
app.use("/api/documents", require("./routes/documentRoutes"));
app.use("/api/settings", require("./routes/settingsRoutes"));

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
});
app.use(require("./middleware/errorHandler"));

if (require.main === module) {
    connectDB().then(() => {
        app.listen(process.env.PORT, () => {
            console.log(`Server running on port ${process.env.PORT}`);
        });
    });
}

module.exports = app;