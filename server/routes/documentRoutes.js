const express = require("express");
const auth = require("../middleware/auth");
const { uploadOne } = require("../middleware/upload");
const { getDocuments, createDocument, getFile, deleteDocument } = require("../controllers/documentController");

const router = express.Router();

router.use(auth);

router.get("/", getDocuments);
router.post("/", uploadOne, createDocument);
router.get("/:id/file", getFile);
router.delete("/:id", deleteDocument);

module.exports = router;