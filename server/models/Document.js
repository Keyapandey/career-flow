const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        kind: { type: String, enum: ["resume", "certificate", "portfolio", "other"], required: true },
        title: { type: String, required: true, trim: true, maxlength: 100 },
        url: String,
        fileName: String,
        storedName: String,
        mimeType: String,
        size: Number
    },
    { timestamps: true }
);

module.exports = mongoose.model("Document", documentSchema);