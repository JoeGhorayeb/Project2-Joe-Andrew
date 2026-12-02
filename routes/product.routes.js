const express = require("express");
const router = express.Router();
const c = require("../controllers/product.controller");
const { authenticateToken, isAdmin } = require("../middleware/auth");

// everyone logged in can view, only admins manage the product catalog
router.use(authenticateToken);

router.get("/", c.index);
router.get("/new", isAdmin, c.newForm);
router.post("/", isAdmin, c.create);
router.get("/:id", c.show);
router.get("/:id/edit", isAdmin, c.editForm);
router.post("/:id/edit", isAdmin, c.update);
router.post("/:id/delete", isAdmin, c.destroy);

module.exports = router;
