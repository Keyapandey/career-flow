const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const Document = require("../models/Document");
const { uploadDir, types } = require("../middleware/upload");

const KINDS = ["resume", "certificate", "portfolio", "other"];
const MAX_DOCUMENTS = 30;

const removeFile = (storedName) => {
    if (storedName) fs.unlink(path.join(uploadDir, storedName), () => {});
};

exports.getDocuments = async (req, res) => {
    try {
        const documents = await Document.find({ user: req.userId }).select("-storedName").sort({ createdAt: -1 });
        res.json(documents);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// A file (resume, certificate, other) or a link (portfolio)
exports.createDocument = async (req, res) => {
    const file = req.file;
    const fail = (status, message) => {
        if (file) removeFile(file.filename);
        return res.status(status).json({ message });
    };

    try {
        const { kind, url } = req.body;
        let title = (req.body.title || "").trim();

        if (!KINDS.includes(kind)) return fail(400, "Invalid document type");
        if (await Document.countDocuments({ user: req.userId }) >= MAX_DOCUMENTS) {
            return fail(400, "You have reached the limit of 30 documents");
        }

        const data = { user: req.userId, kind };

        if (kind === "portfolio") {
            if (!title) return fail(400, "Give the link a title");

            let link;
            try {
                link = new URL(url);
            } catch {
                return fail(400, "Enter a valid link, starting with https://");
            }
            if (!["http:", "https:"].includes(link.protocol)) {
                return fail(400, "Enter a valid link, starting with https://");
            }

            data.url = link.href;
        } else {
            if (!file) return fail(400, "Please choose a file");

            if (!title) title = kind === "resume" ? "Resume" : path.parse(file.originalname).name;

            data.fileName = file.originalname;
            data.storedName = file.filename;
            data.mimeType = types[path.extname(file.originalname).toLowerCase()];
            data.size = file.size;
        }

        data.title = title;

        // A user has one resume: the new one replaces the old
        const old = kind === "resume" ? await Document.find({ user: req.userId, kind: "resume" }) : [];

        const document = await Document.create(data);

        for (const previous of old) {
            removeFile(previous.storedName);
            await Document.findByIdAndDelete(previous._id);
        }

        const saved = document.toObject();
        delete saved.storedName;
        res.status(201).json(saved);
    } catch (error) {
        if (error.name === "ValidationError") return fail(400, "Title is too long");
        fail(500, "Server error");
    }
};

// Files are private: only the owner can open them
exports.getFile = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid id" });
        }

        const document = await Document.findOne({ _id: req.params.id, user: req.userId });
        if (!document || !document.storedName) return res.status(404).json({ message: "File not found" });

        res.setHeader("X-Content-Type-Options", "nosniff");
        res.type(document.mimeType);
        res.sendFile(path.join(uploadDir, document.storedName), (err) => {
            if (err && !res.headersSent) res.status(404).json({ message: "File not found" });
        });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

exports.deleteDocument = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid id" });
        }

        const document = await Document.findOneAndDelete({ _id: req.params.id, user: req.userId });
        if (!document) return res.status(404).json({ message: "Document not found" });

        removeFile(document.storedName);
        res.json({ message: "Document deleted" });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};