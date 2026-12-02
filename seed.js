// Creates demo accounts and some sample data (like the fake users array in the ch05 demo,
// but stored in MongoDB with bcrypt hashed passwords). Run with: npm run seed
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/user.model");
const Customer = require("./models/customer.model");
const Product = require("./models/product.model");
const Order = require("./models/order.model");

async function upsertUser(username, password, role) {
  const existing = await User.findOne({ username });
  if (existing) return existing;
  return User.create({ username, password, role }); // pre-save hook hashes the password
}

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);

  await upsertUser("admin", "admin123", "admin");
  await upsertUser("user", "user123", "user");

  if ((await Product.countDocuments()) === 0) {
    await Product.insertMany([
      { name: "Classic T-Shirt", price: 15, category: "men", sizes: ["S", "M", "L", "XL"], stock: 40, image: "tshirt.png" },
      { name: "Women's T-Shirt", price: 17, category: "women", sizes: ["XS", "S", "M", "L"], stock: 25, image: "womens-tshirt.png" },
      { name: "Denim Jacket", price: 60, category: "unisex", sizes: ["M", "L"], stock: 8, image: "jacket.png" },
      { name: "Biker Jacket", price: 120, category: "men", sizes: ["M", "L", "XL"], stock: 3, image: "biker-jacket.png" },
      { name: "Raincoat", price: 45, category: "unisex", sizes: ["S", "M", "L"], stock: 12, image: "raincoat.png" },
    ]);
  }

  if ((await Customer.countDocuments()) === 0) {
    const [maya, karim] = await Customer.insertMany([
      { name: "Maya Haddad", email: "maya@example.com", phone: "03 123 456", address: "Beirut" },
      { name: "Karim Saleh", email: "karim@example.com", phone: "71 987 654", address: "Jounieh" },
    ]);
    const products = await Product.find();
    await Order.create([
      { customer: maya._id, products: [products[0]._id, products[2]._id], status: "shipped" },
      { customer: karim._id, products: [products[3]._id], status: "pending" },
    ]);
  }

  console.log("Seed done. Logins: admin / admin123 and user / user123");
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
