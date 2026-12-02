const Order = require("../models/order.model");
const Customer = require("../models/customer.model");
const Product = require("../models/product.model");
const errorMessage = require("../utils/errorMessage");
const toArray = require("../utils/toArray");

const notFound = (res) => res.status(404).render("error", { title: "Not found", message: "Order not found" });

// Data needed by the order form: customers (one-to-many) and products (many-to-many)
const formOptions = async () => ({
  customers: await Customer.find().sort({ name: 1 }),
  products: await Product.find().sort({ name: 1 }),
});

const fromForm = (body) => ({
  customer: body.customer || undefined,
  products: toArray(body.products),
  status: body.status,
});

// READ ALL
exports.index = async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 }).populate("customer").populate("products");
  res.render("orders/index", { title: "Orders", orders });
};

// READ ONE
exports.show = async (req, res) => {
  const order = await Order.findById(req.params.id).populate("customer").populate("products");
  if (!order) return notFound(res);
  res.render("orders/show", { title: "Order details", order });
};

// CREATE (?customer=<id> pre-selects the customer)
exports.newForm = async (req, res) => {
  res.render("orders/new", {
    title: "New order",
    order: { customer: req.query.customer, products: [], status: "pending" },
    ...(await formOptions()),
    error: null,
  });
};

exports.create = async (req, res) => {
  const data = fromForm(req.body);
  try {
    if (data.customer && !(await Customer.exists({ _id: data.customer }))) throw new Error("Customer does not exist");
    const order = await Order.create(data);
    res.redirect(`/orders/${order._id}`);
  } catch (err) {
    res.status(400).render("orders/new", { title: "New order", order: data, ...(await formOptions()), error: errorMessage(err) });
  }
};

// UPDATE (change customer, status, and which products are in the order)
exports.editForm = async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return notFound(res);
  res.render("orders/edit", { title: "Edit order", order, ...(await formOptions()), error: null });
};

exports.update = async (req, res) => {
  const data = fromForm(req.body);
  try {
    if (data.customer && !(await Customer.exists({ _id: data.customer }))) throw new Error("Customer does not exist");
    const order = await Order.findByIdAndUpdate(req.params.id, data, { runValidators: true });
    if (!order) return notFound(res);
    res.redirect(`/orders/${req.params.id}`);
  } catch (err) {
    res.status(400).render("orders/edit", {
      title: "Edit order",
      order: { ...data, _id: req.params.id },
      ...(await formOptions()),
      error: errorMessage(err),
    });
  }
};

// DELETE
exports.destroy = async (req, res) => {
  await Order.findByIdAndDelete(req.params.id);
  res.redirect("/orders");
};
