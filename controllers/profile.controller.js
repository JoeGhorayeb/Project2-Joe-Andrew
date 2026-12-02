const User = require("../models/user.model");
const errorMessage = require("../utils/errorMessage");

// Account info page of the logged in user
exports.show = (req, res) => {
  res.render("profile/show", { title: "My account", account: req.user, error: null, saved: req.query.saved === "1" });
};

// A user changes their own username and photo (the role can only be changed by an admin)
exports.update = async (req, res) => {
  const account = await User.findById(req.user._id);
  const renderError = (error) =>
    res.status(400).render("profile/show", { title: "My account", account, error, saved: false });
  if (req.uploadError) return renderError(req.uploadError);

  account.username = req.body.username;
  if (req.file) {
    account.photo = { data: req.file.buffer, contentType: req.file.mimetype };
  } else if (req.body.removePhoto) {
    account.photo = undefined;
  }

  try {
    await account.save();
    res.redirect("/profile?saved=1");
  } catch (err) {
    account.username = req.user.username; // show the current name again in the nav bar
    renderError(errorMessage(err));
  }
};

// Sends the stored photo bytes as an image
exports.photo = async (req, res) => {
  const account = await User.findById(req.params.id).select("+photo.data");
  if (!account || !account.photo || !account.photo.data) return res.status(404).end();
  res.set("Content-Type", account.photo.contentType);
  res.set("Cache-Control", "private, max-age=60");
  res.send(account.photo.data);
};
