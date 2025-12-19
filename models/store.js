const mongoose = require("mongoose");

const storeSchema = new mongoose.Schema(
  {
    store_name: { type: String, required: true },
    category: { type: String, required: true },
    location: { type: String, required: true },

    store_logo: {
      type: String,
      default: null,
    },

    owner_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Store", storeSchema);
