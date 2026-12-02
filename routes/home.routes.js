const express = require("express");
const router = express.Router();
const home = require("../controllers/home.controller");
const { authenticateToken } = require("../middleware/auth");

router.get("/", home.index);
router.get("/dashboard", authenticateToken, home.dashboard);

module.exports = router;
