// notificationsRoute.js
const express = require("express");
const router = express.Router();
const Notification = require("./models/notification");

// Get all notifications for a store owner
router.get("/notifications/:ownerId", async (req, res) => {
  const { ownerId } = req.params;

  if (!ownerId) return res.status(400).json({ message: "ownerId required" });

  try {
    const notifications = await Notification.find({ ownerId })
      .sort({ createdAt: -1 }); // newest first
    res.json(notifications);
  } catch (err) {
    console.error("Failed to fetch notifications:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
