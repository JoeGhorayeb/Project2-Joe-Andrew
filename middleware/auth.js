const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

const SECRET = () => process.env.JWT_SECRET;

// Runs on every request (same idea as populateUser in the ch05 demo):
// reads the JWT from the cookie and puts the logged in user in req.user / res.locals.user
function populateUser(req, res, next) {
  req.user = null;
  res.locals.user = null;

  const token = req.cookies.token;
  if (!token) return next();

  jwt.verify(token, SECRET(), async (err, payload) => {
    if (err) {
      res.clearCookie("token");
      return next();
    }
    try {
      // load the user from MongoDB so a deleted user or a changed role takes effect right away
      const user = await User.findById(payload.id);
      if (!user) res.clearCookie("token");
      req.user = user;
      res.locals.user = user;
      next();
    } catch (e) {
      next(e);
    }
  });
}

// Protected routes: no valid token -> back to login
function authenticateToken(req, res, next) {
  if (!req.user) return res.redirect("/login");
  next();
}

// Only admins
function isAdmin(req, res, next) {
  if (req.user && req.user.role === "admin") return next();
  res.status(403).render("error", { title: "Access denied", message: "Restricted area for admins only." });
}

// Usage: authorizeRoles("admin", "user")
function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (req.user && roles.includes(req.user.role)) return next();
    res.status(403).render("error", { title: "Access denied", message: "Your role does not have permission to do this." });
  };
}

module.exports = { populateUser, authenticateToken, isAdmin, authorizeRoles };
