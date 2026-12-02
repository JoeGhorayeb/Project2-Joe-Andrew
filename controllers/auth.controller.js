const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const errorMessage = require("../utils/errorMessage");

const ONE_HOUR = 60 * 60 * 1000;

// Generate JWT and store it in an httpOnly cookie (browser JavaScript cannot read it)
function setTokenCookie(res, user) {
  const token = jwt.sign(
    { id: user._id, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: ONE_HOUR,
  });
}

// admins land on the dashboard, normal users on the product catalog
const homeFor = (user) => (user.role === "admin" ? "/dashboard" : "/products");
exports.homeFor = homeFor;

exports.showLogin = (req, res) => {
  if (req.user) return res.redirect(homeFor(req.user));
  res.render("auth/login", { title: "Login", error: null, form: {} });
};

exports.login = async (req, res) => {
  const username = String(req.body.username || "").toLowerCase().trim();
  const password = String(req.body.password || "");

  const user = await User.findOne({ username }).select("+password");
  // same message for unknown user and wrong password, so usernames cannot be guessed
  if (!user || !(await user.checkPassword(password))) {
    return res.status(401).render("auth/login", { title: "Login", error: "Invalid credentials", form: { username } });
  }

  setTokenCookie(res, user);
  res.redirect(homeFor(user));
};

exports.showRegister = (req, res) => {
  if (req.user) return res.redirect(homeFor(req.user));
  res.render("auth/register", { title: "Register", error: null, form: {} });
};

exports.register = async (req, res) => {
  const { username, password, confirmPassword } = req.body;
  const form = { username };
  try {
    if (password !== confirmPassword) throw new Error("Passwords do not match");
    // The very first account becomes admin, everyone after that is a normal user.
    // The role is never read from the form, so nobody can register as admin.
    const role = (await User.countDocuments()) === 0 ? "admin" : "user";
    const user = await User.create({ username, password, role });
    setTokenCookie(res, user);
    res.redirect(homeFor(user));
  } catch (err) {
    res.status(400).render("auth/register", { title: "Register", error: errorMessage(err), form });
  }
};

exports.logout = (req, res) => {
  res.clearCookie("token");
  res.redirect("/");
};
