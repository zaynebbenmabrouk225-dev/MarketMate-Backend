const mongoose = require("mongoose");

const posterSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    storeName: String,
    storeCategory: String,
    productName: String,
    price: Number,
    quantity: Number,
    productImage: { type: String, default: "" },       // ✅ Add this
    productDescription: { type: String, default: "" }, // ✅ Add this
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Poster", posterSchema);
