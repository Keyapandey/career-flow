const express = require("express");
const { getSkills } = require("../controllers/profileController");

const router = express.Router();

router.get("/", getSkills);

module.exports = router;