const mongoose = require("mongoose");

const StoreInfoSchema = new mongoose.Schema(
  {
    store_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "store",
      required: true,
      unique: true,
    },
    store_product_count: { type: Number, default: 0 },
    store_profit: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// ✅ IMPORTANT FIX
module.exports =
  mongoose.models.StoreInfo ||
  mongoose.model("StoreInfo", StoreInfoSchema);
