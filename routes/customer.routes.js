const express = require("express");
const router = express.Router();
const c = require("../controllers/customer.controller");
const { authenticateToken, authorizeRoles, isAdmin } = require("../middleware/auth");

// admin: everything. user: view, create and edit (no delete).
router.use(authenticateToken);

router.get("/", c.index);
router.get("/new", authorizeRoles("admin", "user"), c.newForm);
router.post("/", authorizeRoles("admin", "user"), c.create);
router.get("/:id", c.show);
router.get("/:id/edit", authorizeRoles("admin", "user"), c.editForm);
router.post("/:id/edit", authorizeRoles("admin", "user"), c.update);
router.post("/:id/delete", isAdmin, c.destroy);

module.exports = router;
