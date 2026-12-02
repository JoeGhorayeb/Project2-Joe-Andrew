const User = require("../models/user.model");

// Admin panel: list accounts, change roles, delete accounts
exports.index = async (req, res) => {
  const users = await User.find().sort({ createdAt: 1 });
  res.render("admin/index", { title: "Admin Panel", users });
};

exports.updateRole = async (req, res) => {
  // an admin cannot change their own role (avoids locking everyone out)
  if (req.params.id !== String(req.user._id)) {
    await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { runValidators: true });
  }
  res.redirect("/admin");
};

exports.deleteUser = async (req, res) => {
  if (req.params.id !== String(req.user._id)) {
    await User.findByIdAndDelete(req.params.id);
  }
  res.redirect("/admin");
};
