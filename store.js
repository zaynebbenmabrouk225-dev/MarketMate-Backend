const express = require("express");
const mongoose = require("mongoose");
const { body, validationResult } = require("express-validator");
const multer = require("multer");
const path = require("path");

const Store = require("./models/store");

const router = express.Router();

// ---------- MULTER CONFIG ----------
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/stores");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// ---------- GET STORE BY OWNER ----------
router.get('/get-store', async (req, res) => {
  const { ownerId } = req.query;

  try {
    const store = await Store.findOne({ owner_id: ownerId });

    if (!store)
      return res.status(404).json({ message: "Store not found" });

    res.json(store);

  } catch (err) {
    console.error("Get store error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ---------- CREATE STORE ----------
router.post(
  "/create-store",
  upload.single("store_logo"),
  [
    body("store_name").notEmpty(),
    body("category").notEmpty(),
    body("location").notEmpty(),
    body("owner_id").notEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    try {
      const { store_name, category, location, owner_id } = req.body;

      const existing = await Store.findOne({ owner_id });
      if (existing)
        return res.status(400).json({ message: "User already has a store" });

      const store = new Store({
        store_name,
        category,
        location,
        owner_id,
        store_logo: req.file ? `/uploads/stores/${req.file.filename}` : null,
      });

      await store.save();

      res.status(201).json({
        success: true,
        message: "Store created successfully",
        store
      });

    } catch (err) {
      console.error("Create store error:", err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// ---------- UPDATE STORE ----------
router.post(
  "/update-store/:ownerId",
  upload.single("store_logo"),
  async (req, res) => {
    const { ownerId } = req.params;
    const { store_name, category, location } = req.body;

    try {
      const store = await Store.findOne({ owner_id: ownerId });
      if (!store)
        return res.status(404).json({ message: "Store not found" });

      // Update fields if provided
      if (store_name) store.store_name = store_name;
      if (category) store.category = category;
      if (location) store.location = location;
      if (req.file) store.store_logo = `/uploads/stores/${req.file.filename}`;

      await store.save();

      res.status(200).json({
        success: true,
        message: "Store updated successfully",
        store
      });

    } catch (err) {
      console.error("Update store error:", err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

module.exports = {
  router,
  Store,
};
