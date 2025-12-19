
const express = require("express");
const router = express.Router();
const StoreInfo = require("./store_info");

// Get store info (including profit) by store id
router.get("/store-info/:storeId", async (req, res) => {
  const { storeId } = req.params;

  try {
    const storeInfo = await StoreInfo.findOne({ store_id: storeId });
    if (!storeInfo) {
      return res.status(404).json({ message: "Store info not found" });
    }

    res.json(storeInfo);
  } catch (err) {
    console.error("Store info error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
