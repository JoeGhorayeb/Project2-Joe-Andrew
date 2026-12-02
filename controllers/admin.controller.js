const User = require("../models/user.model");
const errorMessage = require("../utils/errorMessage");

const notFound = (res) => res.status(404).render("error", { title: "Not found", message: "User not found" });
const isSelf = (req) => req.params.id === String(req.user._id);

// Admin panel: list accounts, change roles, delete accounts
exports.index = async (req, res) => {
  const users = await User.find().sort({ createdAt: 1 });
  res.render("admin/index", { title: "Admin Panel", users });
};

// Edit a user: username, role and profile photo
exports.editForm = async (req, res) => {
  const account = await User.findById(req.params.id);
  if (!account) return notFound(res);
  res.render("admin/edit", { title: "Edit user", account, error: null });
};

exports.update = async (req, res) => {
  const account = await User.findById(req.params.id);
  if (!account) return notFound(res);

  const renderError = (error) => res.status(400).render("admin/edit", { title: "Edit user", account, error });
  if (req.uploadError) return renderError(req.uploadError);

  account.username = req.body.username;
  // an admin cannot change their own role (avoids locking everyone out)
  if (!isSelf(req) && ["admin", "user"].includes(req.body.role)) account.role = req.body.role;
  if (req.file) {
    account.photo = { data: req.file.buffer, contentType: req.file.mimetype };
  } else if (req.body.removePhoto) {
    account.photo = undefined;
  }

  try {
    await account.save();
    res.redirect("/admin");
  } catch (err) {
    renderError(errorMessage(err));
  }
};

exports.updateRole = async (req, res) => {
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

// Sends the stored photo bytes as an image
exports.photo = async (req, res) => {
  const account = await User.findById(req.params.id).select("+photo.data");
  if (!account || !account.photo || !account.photo.data) return res.status(404).end();
  res.set("Content-Type", account.photo.contentType);
  res.set("Cache-Control", "private, max-age=60");
  res.send(account.photo.data);
};
