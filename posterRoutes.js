
const express = require("express");
const router = express.Router();
const Poster = require("./models/poster"); 
const Product = require("./models/product");     
const Store = require("./models/store");         

// CREATE POSTER
router.post("/create-poster", async (req, res) => {
  try {
    const { ownerId, productId } = req.body;

    if (!ownerId || !productId) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

  
    const store = await Store.findOne({ owner_id: ownerId });
    if (!store) {
      return res.status(404).json({ message: "Store not found" });
    }

  
    const newPoster = new Poster({
      ownerId,
      storeName: store.store_name,
      storeCategory: store.category,
      productName: product.product_name,
      productId: productId,
      price: product.product_price,
      quantity: product.product_qty,
      productImage: product.product_image || "",        //  Add
      productDescription: product.product_description || "", //  Add
    });

    await newPoster.save();

    return res.json({ message: "Poster created successfully", poster: newPoster });
  } catch (err) {
    console.error("Error creating poster:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

// GET ALL POSTERS
router.get("/get-posters", async (req, res) => {
  try {
    const posters = await Poster.find().sort({ createdAt: -1 });
    console.log("Posters fetched:", posters);
    return res.json(posters);
  } catch (err) {
    console.error("Error loading posters:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
