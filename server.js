require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./app");
const User = require("./models/user.model");

const { MONGODB_URI, JWT_SECRET, PORT = 3000 } = process.env;

if (!MONGODB_URI || !JWT_SECRET) {
  console.error("Missing MONGODB_URI or JWT_SECRET (see .env.example)");
  process.exit(1);
}

mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log("Connected to MongoDB");
    // make the users indexes match the schema (drops the old unique email index from the first version)
    await User.syncIndexes();
    app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
