const express = require("express");
const multer = require("multer");
const path = require("path");
const Product = require("../models/Product");
const { verifyFirebaseToken } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminOnly");

const { storage } = require("../firebaseConfig");

const router = express.Router();

// Configure multer for memory storage (for Firebase Cloud Functions)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

// Public – get products
router.get("/", async (req, res) => {
  try {
    const products = await Product.find({ isActive: true });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin – add product (with file upload or URL)
router.post("/", verifyFirebaseToken, adminOnly, upload.single("imageFile"), async (req, res) => {
  try {
    let imageUrl = req.body.imageUrl || "";

    // If file was uploaded to memory, upload to Firebase Storage
    if (req.file) {
      const bucket = storage.bucket();
      // Note: If storageBucket is set in firebaseConfig, bucket() uses it. 
      // Ideally, ensure uniqueness with timestamp
      const filename = `products/${Date.now()}_${req.file.originalname}`;
      const file = bucket.file(filename);

      await file.save(req.file.buffer, {
        metadata: {
          contentType: req.file.mimetype,
        },
      });

      // Make the file public
      await file.makePublic();

      // Construct the public URL
      // Use the Google Storage public URL format
      imageUrl = `https://storage.googleapis.com/${bucket.name}/${filename}`;
    }

    const ingredients = req.body.ingredients ? JSON.parse(req.body.ingredients) : [];
    const benefits = req.body.benefits ? JSON.parse(req.body.benefits) : [];

    const product = await Product.create({
      name: req.body.name,
      category: req.body.category,
      price: req.body.price,
      description: req.body.description,
      imageUrl: imageUrl,
      ingredients: ingredients,
      benefits: benefits,
      isActive: true
    });

    res.json(product);
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ message: err.message });
  }
});

// Admin – delete product
router.delete("/:id", verifyFirebaseToken, adminOnly, async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
