const express = require("express");
const router = express.Router();
const admin = require("../controllers/admin.controller");
const { authenticateToken, isAdmin } = require("../middleware/auth");
const { singlePhoto } = require("../middleware/upload");

router.use(authenticateToken, isAdmin);

router.get("/", admin.index);
router.get("/users/:id/edit", admin.editForm);
router.post("/users/:id/edit", singlePhoto("photo"), admin.update);
router.post("/users/:id/role", admin.updateRole);
router.post("/users/:id/delete", admin.deleteUser);

module.exports = router;
