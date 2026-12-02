const Order = require("../models/order.model");
const Customer = require("../models/customer.model");
const Product = require("../models/product.model");
const errorMessage = require("../utils/errorMessage");
const toArray = require("../utils/toArray");

const notFound = (res) => res.status(404).render("error", { title: "Not found", message: "Order not found" });
const isAdmin = (req) => req.user.role === "admin";

// Data needed by the order form: customers (admins only) and products
const formOptions = async (req) => ({
  customers: isAdmin(req) ? await Customer.find().sort({ name: 1 }) : [],
  products: await Product.find().sort({ name: 1 }),
});

// Admins choose the customer and status. A normal user always orders for their own account
// and the status always starts as pending, whatever the form sends.
const fromForm = (req) => {
  const products = toArray(req.body.products);
  if (!isAdmin(req)) return { user: req.user._id, products, status: "pending" };
  return { customer: req.body.customer || undefined, products, status: req.body.status };
};

// Users only ever see their own orders
const scope = (req) => (isAdmin(req) ? {} : { user: req.user._id });

// READ ALL
exports.index = async (req, res) => {
  const orders = await Order.find(scope(req)).sort({ createdAt: -1 }).populate("customer").populate("user").populate("products");
  res.render("orders/index", { title: isAdmin(req) ? "Orders" : "My orders", orders });
};

// READ ONE
exports.show = async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, ...scope(req) })
    .populate("customer")
    .populate("user")
    .populate("products");
  if (!order) return notFound(res);
  res.render("orders/show", { title: "Order details", order });
};

// CREATE (?customer=<id> pre-selects the customer, ?product=<id> pre-checks a product)
exports.newForm = async (req, res) => {
  res.render("orders/new", {
    title: "New order",
    order: { customer: req.query.customer, products: toArray(req.query.product), status: "pending" },
    ...(await formOptions(req)),
    error: null,
  });
};

exports.create = async (req, res) => {
  const data = fromForm(req);
  try {
    if (data.customer && !(await Customer.exists({ _id: data.customer }))) throw new Error("Customer does not exist");
    const order = await Order.create(data);
    res.redirect(`/orders/${order._id}`);
  } catch (err) {
    res.status(400).render("orders/new", { title: "New order", order: data, ...(await formOptions(req)), error: errorMessage(err) });
  }
};

// UPDATE (admin only: change customer, status, and which products are in the order)
exports.editForm = async (req, res) => {
  const order = await Order.findById(req.params.id).populate("user");
  if (!order) return notFound(res);
  res.render("orders/edit", { title: "Edit order", order, ...(await formOptions(req)), error: null });
};

exports.update = async (req, res) => {
  const order = await Order.findById(req.params.id).populate("user");
  if (!order) return notFound(res);
  const data = fromForm(req);
  // an order placed by a user account stays linked to that account
  if (order.user) delete data.customer;
  try {
    if (data.customer && !(await Customer.exists({ _id: data.customer }))) throw new Error("Customer does not exist");
    order.set(data);
    await order.save();
    res.redirect(`/orders/${order._id}`);
  } catch (err) {
    res.status(400).render("orders/edit", {
      title: "Edit order",
      order: { ...order.toObject(), ...data, _id: order._id },
      ...(await formOptions(req)),
      error: errorMessage(err),
    });
  }
};

// DELETE (admin only)
exports.destroy = async (req, res) => {
  await Order.findByIdAndDelete(req.params.id);
  res.redirect("/orders");
};
