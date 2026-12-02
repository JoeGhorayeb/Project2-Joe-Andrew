const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const { populateUser } = require("./middleware/auth");

const app = express();

// Middleware
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true })); // built-in body parser
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));
app.use(populateUser); // req.user from the JWT cookie

// Routes
app.use("/", require("./routes/home.routes"));
app.use("/", require("./routes/auth.routes"));
app.use("/customers", require("./routes/customer.routes"));
app.use("/products", require("./routes/product.routes"));
app.use("/orders", require("./routes/order.routes"));
app.use("/profile", require("./routes/profile.routes"));
app.use("/admin", require("./routes/admin.routes"));

// 404
app.use((req, res) => {
  res.status(404).render("error", { title: "Not found", message: "Page not found" });
});

// Express 5 forwards errors thrown in async controllers here
app.use((err, req, res, next) => {
  if (err.name === "CastError") {
    return res.status(404).render("error", { title: "Not found", message: "Invalid id" });
  }
  console.error(err);
  res.status(500).render("error", { title: "Error", message: "Something went wrong" });
});

module.exports = app;
