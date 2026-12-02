// Turns Mongoose errors into a readable message for the forms
module.exports = (err) => {
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "value";
    return `This ${field} is already in use.`;
  }
  if (err.name === "ValidationError") return Object.values(err.errors).map((e) => e.message).join(", ");
  if (err.name === "CastError") return "Invalid value selected.";
  return err.message;
};
