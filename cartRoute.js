const express = require("express");
const router = express.Router();
const Cart = require("./models/cart");

//add cart
router.post("/add-to-cart", async (req, res) => {
  const { customerId, productId, quantity } = req.body;

  try {
    let cart = await Cart.findOne({ customer_id: customerId });

    if (!cart) {
      cart = new Cart({
        customer_id: customerId,
        products: [],
      });
    }

    const index = cart.products.findIndex(
      (p) => p.product_id.toString() === productId
    );

    if (index !== -1) {
      cart.products[index].quantity += quantity;
    } else {
      cart.products.push({
        product_id: productId,
        quantity,
      });
    }

    await cart.save();
    await cart.populate("products.product_id");

    res.json({ success: true, cart });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

//get cart
router.get("/get-cart/:customerId", async (req, res) => {
  try {
    const cart = await Cart.findOne({
      customer_id: req.params.customerId,
    }).populate("products.product_id");

    res.json(cart || { products: [] });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

//quantity upd
router.put("/update-cart-quantity", async (req, res) => {
  const { cartItemId, quantity } = req.body;

  try {
    if (quantity < 1) {
      return res.status(400).json({ message: "Quantity must be at least 1" });
    }

    const cart = await Cart.findOne({
      "products._id": cartItemId,
    });

    if (!cart) {
      return res.status(404).json({ message: "Cart item not found" });
    }

    const item = cart.products.id(cartItemId);
    item.quantity = quantity;

    await cart.save();
    await cart.populate("products.product_id");

    res.json({ success: true, cart });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});


// REMOVE ITEM FROM CART 
router.delete("/remove-from-cart/:cartItemId", async (req, res) => {
  try {
    const result = await Cart.findOneAndUpdate(
      { "products._id": req.params.cartItemId },
      {
        $pull: {
          products: { _id: req.params.cartItemId }
        }
      },
      { new: true }
    ).populate("products.product_id");

    if (!result) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.json({ success: true, cart: result });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});


module.exports = router;
