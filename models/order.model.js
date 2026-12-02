const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    // One-to-many: one customer has many orders (orders entered by an admin)
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer" },
    // One-to-many: one user account has many orders (orders placed by a logged in user)
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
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

// every order must belong to a customer or to a user account
orderSchema.pre("validate", function () {
  if (!this.customer && !this.user) this.invalidate("customer", "Customer is required");
});

module.exports = mongoose.model("Order", orderSchema);
