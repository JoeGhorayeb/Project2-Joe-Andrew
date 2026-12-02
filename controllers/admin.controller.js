const User = require("../models/user.model");

const isSelf = (req) => req.params.id === String(req.user._id);

// Admin panel: list accounts, change roles, delete accounts
// (username and photo are changed by each user on their own /profile page)
exports.index = async (req, res) => {
  const users = await User.find().sort({ createdAt: 1 });
  res.render("admin/index", { title: "Admin Panel", users });
};

exports.updateRole = async (req, res) => {
  // an admin cannot change their own role (avoids locking everyone out)
  if (!isSelf(req)) {
    await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { runValidators: true });
  }
  res.redirect("/admin");
};

exports.deleteUser = async (req, res) => {
  if (!isSelf(req)) {
    await User.findByIdAndDelete(req.params.id);
  }
  res.redirect("/admin");
};
