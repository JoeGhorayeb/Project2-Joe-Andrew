const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const SALT_ROUNDS = 10;

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      lowercase: true,
      trim: true,
      minlength: [3, "Username must be at least 3 characters"],
      maxlength: [30, "Username must be at most 30 characters"],
      match: [/^[a-z0-9_]+$/, "Username can only contain letters, numbers and _"],
    },
    // select: false -> the hash is never returned by queries unless asked for with .select("+password")
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false,
    },
    role: { type: String, enum: ["admin", "user"], default: "user" },
    // profile photo stored in MongoDB (Render's disk is wiped on every deploy, so files would be lost)
    photo: {
      data: { type: Buffer, select: false },
      contentType: String,
    },
  },
  { timestamps: true }
);

// Hash the password with bcrypt before saving (validation runs first, on the plain password)
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
});

userSchema.methods.checkPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model("User", userSchema);
