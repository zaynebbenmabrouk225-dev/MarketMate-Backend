const mongoose = require("mongoose");

/* =========================
   PRODUCT SCHEMA
========================= */
const ProductSchema = new mongoose.Schema(
  {
    product_name: { type: String, required: true },
    product_price: { type: Number, required: true },
    product_qty: { type: Number, default: 0 },
    product_image: { type: String },
    product_description: { type: String },
    product_for: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

// ✅ Use existing model if already compiled
const Product = mongoose.models.Product || mongoose.model("Product", ProductSchema);

module.exports = Product;
