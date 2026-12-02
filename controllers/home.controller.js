const Customer = require("../models/customer.model");
const Product = require("../models/product.model");
const Order = require("../models/order.model");

// Public home page
exports.index = (req, res) => {
  res.render("index", { title: "Home" });
};

// Protected dashboard: counts + latest orders
exports.dashboard = async (req, res) => {
  const [customers, products, orders, recentOrders, lowStock] = await Promise.all([
    Customer.countDocuments(),
    Product.countDocuments(),
    Order.countDocuments(),
    Order.find().sort({ createdAt: -1 }).limit(5).populate("customer").populate("user"),
    Product.find({ stock: { $lt: 5 } }).sort({ stock: 1 }).limit(5),
  ]);
  res.render("dashboard", { title: "Dashboard", counts: { customers, products, orders }, recentOrders, lowStock });
};
