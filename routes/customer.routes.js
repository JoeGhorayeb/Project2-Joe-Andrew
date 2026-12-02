const express = require("express");
const router = express.Router();
const c = require("../controllers/customer.controller");
const { authenticateToken, isAdmin } = require("../middleware/auth");

// customer records are managed by admins only
router.use(authenticateToken, isAdmin);

router.get("/", c.index);
router.get("/new", c.newForm);
router.post("/", c.create);
router.get("/:id", c.show);
router.get("/:id/edit", c.editForm);
router.post("/:id/edit", c.update);
router.post("/:id/delete", c.destroy);

module.exports = router;
