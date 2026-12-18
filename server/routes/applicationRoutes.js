const express = require("express");
const auth = require("../middleware/auth");
const {
    createApplication,
    getApplications,
    getApplication,
    updateApplication,
    deleteApplication,
    getStats
} = require("../controllers/applicationController");

const router = express.Router();

router.use(auth);

router.get("/stats", getStats);
router.post("/", createApplication);
router.get("/", getApplications);
router.get("/:id", getApplication);
router.put("/:id", updateApplication);
router.delete("/:id", deleteApplication);

module.exports = router;