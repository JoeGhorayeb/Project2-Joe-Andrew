const express = require("express");
const router = express.Router();
const admin = require("../controllers/admin.controller");
const { authenticateToken, isAdmin } = require("../middleware/auth");

router.use(authenticateToken, isAdmin);

router.get("/", admin.index);
router.post("/users/:id/role", admin.updateRole);
router.post("/users/:id/delete", admin.deleteUser);

module.exports = router;
