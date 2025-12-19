const express = require("express");
const mongoose = require("mongoose");
const { body, validationResult } = require("express-validator");
const multer = require("multer");
const path = require("path");

const router = express.Router();
const Poster = require("./models/poster");

/*MULTER CONFIGURATION
 */
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/products"); // folder to store product images
  },
  filename: function (req, file, cb) {
    const name = req.body.product_name || "product";
    const ext = path.extname(file.originalname);
    const safeName = name.replace(/\s+/g, "_").toLowerCase();
    cb(null, `${safeName}-${Date.now()}${ext}`);
  },
});
const upload = multer({ storage });

/*  PRODUCT SCHEMA
*/
const ProductSchema = new mongoose.Schema(
  {
    product_name: { type: String, required: true },
    product_price: { type: Number, required: true },
    product_qty: { type: Number, default: 0 },
    product_image: { type: String, default: "" }, 
    product_description: { type: String, default: "" },
    product_for: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);
const Product = mongoose.models.Product || mongoose.model("Product", ProductSchema);

/* STORE INFO SCHEMA
*/
const StoreInfoSchema = new mongoose.Schema(
  {
    store_id: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true, unique: true },
    store_product_count: { type: Number, default: 0 },
    store_profit: { type: Number, default: 0 },
  },
  { timestamps: true }
);
const StoreInfo = mongoose.models.StoreInfo || mongoose.model("StoreInfo", StoreInfoSchema);

// ADD PRODUCT

router.post(
  "/add-product",
  upload.single("product_image"),
  [
    body("product_name").notEmpty(),
    body("product_price").isNumeric(),
    body("product_for").notEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const { product_name, product_price, product_for, product_qty, product_description } = req.body;

      const product = new Product({
        product_name,
        product_price,
        product_qty: product_qty || 0,
        product_for,
        product_description: product_description || "",
        product_image: req.file ? `/uploads/products/${req.file.filename}` : "", // optional
      });

      await product.save();

      let storeInfo = await StoreInfo.findOne({ store_id: product_for });
      if (storeInfo) {
        storeInfo.store_product_count += 1;
        await storeInfo.save();
      } else {
        await StoreInfo.create({ store_id: product_for, store_product_count: 1, store_profit: 0 });
      }

      res.status(201).json({ success: true, message: "Product added successfully", product });
    } catch (err) {
      console.error("Add product error:", err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

/*
   GET PRODUCTS FOR STORE */
router.get("/get-products", async (req, res) => {
  const { ownerId } = req.query;
  try {
    const products = await Product.find({ product_for: ownerId });
    res.json(products);
  } catch (err) {
    console.error("Get products error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// UPDATE PRODUCT
router.put("/update-product/:id", async (req, res) => {
  const { id } = req.params;
  const { product_name, product_price, product_qty, product_description } = req.body;

  try {
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    if (product_name !== undefined) product.product_name = product_name;
    if (product_price !== undefined) product.product_price = product_price;
    if (product_qty !== undefined) product.product_qty = product_qty; 
    if (product_description !== undefined) product.product_description = product_description;

    await product.save();

    // Sync Poster
    const posters = await Poster.find({ productId: product._id });
    for (const poster of posters) {
      if (product_name !== undefined) poster.productName = product_name;
      if (product_price !== undefined) poster.price = product_price;
      if (product_qty !== undefined) poster.quantity = product_qty; // ✅
      if (product_description !== undefined) poster.productDescription = product_description;
      await poster.save();
    }

    res.json({ success: true, message: "Product updated successfully", product });
  } catch (err) {
    console.error("Update product error:", err);
    res.status(500).json({ message: "Server error" });
  }
});


/*
   DELETE PRODUCT
*/
router.delete("/delete-product/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const product = await Product.findByIdAndDelete(id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    let storeInfo = await StoreInfo.findOne({ store_id: product.product_for });
    if (storeInfo && storeInfo.store_product_count > 0) {
      storeInfo.store_product_count -= 1;
      await storeInfo.save();
    }

    res.json({ success: true, message: "Product deleted" });
  } catch (err) {
    console.error("Delete product error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = { router, Product };
