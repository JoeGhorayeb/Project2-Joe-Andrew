const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true },
    price: { type: Number, required: [true, "Price is required"], min: [0, "Price cannot be negative"] },
    category: { type: String, enum: ["men", "women", "unisex"], required: [true, "Category is required"] },
    sizes: [{ type: String, enum: ["XS", "S", "M", "L", "XL"] }],
    stock: { type: Number, default: 0, min: [0, "Stock cannot be negative"] },
    image: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
