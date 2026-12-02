const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    // One-to-many: one customer has many orders
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: [true, "Customer is required"] },
    // Many-to-many: an order has many products, a product appears in many orders
    products: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
      validate: [(arr) => arr.length > 0, "Select at least one product"],
    },
    status: {
      type: String,
      enum: ["pending", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
