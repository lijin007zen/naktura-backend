const express = require("express");
const Review = require("../models/Review");
const { verifyFirebaseToken } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminOnly");

const router = express.Router();

// Admin – get all reviews (must come before /:productId to avoid route conflicts)
router.get("/all", verifyFirebaseToken, adminOnly, async (req, res) => {
  try {
    res.json(await Review.find());
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Public – get reviews for product
router.get("/:productId", async (req, res) => {
  try {
    const reviews = await Review.find({ productId: req.params.productId });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// User – add review
router.post("/", verifyFirebaseToken, async (req, res) => {
  try {
    const review = await Review.create({
      userUid: req.user.uid,
      ...req.body
    });
    res.json(review);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin – reply to review
router.put("/:id/reply", verifyFirebaseToken, adminOnly, async (req, res) => {
  try {
    await Review.findByIdAndUpdate(req.params.id, {
      adminReply: req.body.adminReply
    });
    res.json({ message: "Reply added" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
