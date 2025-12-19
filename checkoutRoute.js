const express = require("express");
const router = express.Router();
const Cart = require("./models/cart");
const Poster = require("./models/poster"); 
const StoreInfo = require("./store_info"); 
const Product = require("./product"); 
const Notification = require('./models/notification'); 

// Checkout Route
router.post("/checkout", async (req, res) => {
  const { customerId } = req.body;

  if (!customerId) return res.status(400).json({ message: "CustomerId required" });

  try {
   
    const cart = await Cart.findOne({ customer_id: customerId }).populate("products.product_id");

    if (!cart || cart.products.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    //  Map to store profit per store
    const storeProfitMap = {};

   
    for (let item of cart.products) {
      const product = item.product_id;
      if (!product) continue;
   
      const posters = await Poster.find({ productId: product._id });
      for (let poster of posters) {
        poster.quantity = Math.max((poster.quantity || 0) - item.quantity, 0);
        await poster.save();
      }

      //  Update Product quantity 
      product.product_qty = Math.max((product.product_qty || 0) - item.quantity, 0);
      await product.save();

      // Low stock notification smart feature
      if (product.product_qty <= 1) {
        console.log(`Creating low stock notification for product: ${product.product_name}`);
        await Notification.create({
          ownerId: product.product_for, // store owner
          message: `Your stock of product "${product.product_name}" is low. You need to restock this product.`,
        });
      }

      // Calculate profit
      const storeId = product.product_for.toString();
      if (!storeProfitMap[storeId]) storeProfitMap[storeId] = 0;
      storeProfitMap[storeId] += (product.product_price || 0) * (item.quantity || 0);
    }

 
    for (let storeId in storeProfitMap) {
      let storeInfo = await StoreInfo.findOne({ store_id: storeId });
      if (!storeInfo) {
        storeInfo = new StoreInfo({ store_id: storeId, store_profit: 0 });
      }
      storeInfo.store_profit += storeProfitMap[storeId];
      await storeInfo.save();
    }

    
    cart.products = [];
    await cart.save();

    res.json({ success: true, message: "Checkout completed successfully!" });

  } catch (err) {
    console.error("Checkout error:", err);
    res.status(500).json({ message: "Server error during checkout" });
  }
});

module.exports = router;
