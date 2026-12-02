const express = require("express");
const router = express.Router();
const profile = require("../controllers/profile.controller");
const { authenticateToken } = require("../middleware/auth");
const { singlePhoto } = require("../middleware/upload");

// every logged in user (admin or user) manages their own account here
router.use(authenticateToken);

router.get("/", profile.show);
router.post("/", singlePhoto("photo"), profile.update);

module.exports = router;
