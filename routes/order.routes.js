const express = require("express");
const router = express.Router();
const c = require("../controllers/order.controller");
const { authenticateToken, authorizeRoles, isAdmin } = require("../middleware/auth");

// users: place orders and see their own orders. admin: everything.
router.use(authenticateToken, authorizeRoles("admin", "user"));

router.get("/", c.index);
router.get("/new", c.newForm);
router.post("/", c.create);
router.get("/:id", c.show);
router.get("/:id/edit", isAdmin, c.editForm);
router.post("/:id/edit", isAdmin, c.update);
router.post("/:id/delete", isAdmin, c.destroy);

module.exports = router;
