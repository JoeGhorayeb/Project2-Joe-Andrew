const Customer = require("../models/customer.model");
const Order = require("../models/order.model");
const errorMessage = require("../utils/errorMessage");

const notFound = (res) => res.status(404).render("error", { title: "Not found", message: "Customer not found" });

const fromForm = (body) => ({ name: body.name, email: body.email, phone: body.phone, address: body.address });

// READ ALL
exports.index = async (req, res) => {
  const customers = await Customer.find().sort({ name: 1 });
  res.render("customers/index", { title: "Customers", customers });
};

// READ ONE + the customer's orders (one-to-many)
exports.show = async (req, res) => {
  const customer = await Customer.findById(req.params.id);
  if (!customer) return notFound(res);
  const orders = await Order.find({ customer: customer._id }).sort({ createdAt: -1 }).populate("products");
  res.render("customers/show", { title: customer.name, customer, orders });
};

// CREATE
exports.newForm = (req, res) => res.render("customers/new", { title: "New customer", customer: {}, error: null });

exports.create = async (req, res) => {
  const data = fromForm(req.body);
  try {
    const customer = await Customer.create(data);
    res.redirect(`/customers/${customer._id}`);
  } catch (err) {
    res.status(400).render("customers/new", { title: "New customer", customer: data, error: errorMessage(err) });
  }
};

// UPDATE
exports.editForm = async (req, res) => {
  const customer = await Customer.findById(req.params.id);
  if (!customer) return notFound(res);
  res.render("customers/edit", { title: "Edit customer", customer, error: null });
};

exports.update = async (req, res) => {
  const data = fromForm(req.body);
  try {
    const customer = await Customer.findByIdAndUpdate(req.params.id, data, { runValidators: true });
    if (!customer) return notFound(res);
    res.redirect(`/customers/${req.params.id}`);
  } catch (err) {
    res.status(400).render("customers/edit", {
      title: "Edit customer",
      customer: { ...data, _id: req.params.id },
      error: errorMessage(err),
    });
  }
};

// DELETE (also deletes the customer's orders)
exports.destroy = async (req, res) => {
  await Customer.findByIdAndDelete(req.params.id);
  await Order.deleteMany({ customer: req.params.id });
  res.redirect("/customers");
};
