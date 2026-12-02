const express = require("express");
const router = express.Router();
const home = require("../controllers/home.controller");
const admin = require("../controllers/admin.controller");
const { authenticateToken, isAdmin } = require("../middleware/auth");

router.get("/", home.index);
router.get("/dashboard", authenticateToken, isAdmin, home.dashboard);
// profile photos (any logged in user can see them, e.g. in the nav bar)
router.get("/users/:id/photo", authenticateToken, admin.photo);

module.exports = router;
