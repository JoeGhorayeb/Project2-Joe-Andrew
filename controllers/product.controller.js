const fs = require("fs");
const path = require("path");
const Product = require("../models/product.model");
const Order = require("../models/order.model");
const errorMessage = require("../utils/errorMessage");
const toArray = require("../utils/toArray");

const notFound = (res) => res.status(404).render("error", { title: "Not found", message: "Product not found" });

// Image file names available in public/images, shown in a dropdown
const images = () => fs.readdirSync(path.join(__dirname, "..", "public", "images"));

const fromForm = (body) => ({
  name: body.name,
  price: body.price,
  category: body.category,
  sizes: toArray(body.sizes),
  stock: body.stock || 0,
  image: body.image || undefined,
});

// READ ALL (optional ?category= filter)
exports.index = async (req, res) => {
  const category = typeof req.query.category === "string" ? req.query.category : "";
  const products = await Product.find(category ? { category } : {}).sort({ name: 1 });
  res.render("products/index", { title: "Products", products, category });
};

// READ ONE + orders that contain this product (many-to-many)
exports.show = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return notFound(res);
  // only admins see which orders contain the product
  const orders = req.user.role === "admin"
    ? await Order.find({ products: product._id }).sort({ createdAt: -1 }).populate("customer").populate("user")
    : [];
  res.render("products/show", { title: product.name, product, orders });
};

// CREATE
exports.newForm = (req, res) =>
  res.render("products/new", { title: "New product", product: { sizes: [] }, images: images(), error: null });

exports.create = async (req, res) => {
  const data = fromForm(req.body);
  try {
    const product = await Product.create(data);
    res.redirect(`/products/${product._id}`);
  } catch (err) {
    res.status(400).render("products/new", { title: "New product", product: data, images: images(), error: errorMessage(err) });
  }
};

// UPDATE
exports.editForm = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return notFound(res);
  res.render("products/edit", { title: "Edit product", product, images: images(), error: null });
};

exports.update = async (req, res) => {
  const data = fromForm(req.body);
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, data, { runValidators: true });
    if (!product) return notFound(res);
    res.redirect(`/products/${req.params.id}`);
  } catch (err) {
    res.status(400).render("products/edit", {
      title: "Edit product",
      product: { ...data, _id: req.params.id },
      images: images(),
      error: errorMessage(err),
    });
  }
};

// DELETE (also removes the product from every order)
exports.destroy = async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  await Order.updateMany({ products: req.params.id }, { $pull: { products: req.params.id } });
  res.redirect("/products");
};
