const express = require("express");
const Order = require("../models/Order");
const { verifyFirebaseToken } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminOnly");

const router = express.Router();

// User – get own orders (must come before general GET / to avoid conflicts)
router.get("/my", verifyFirebaseToken, async (req, res) => {
  try {
    const orders = await Order.find({ userUid: req.user.uid }).populate("productId");
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin – get all orders
router.get("/", verifyFirebaseToken, adminOnly, async (req, res) => {
  try {
    const orders = await Order.find().populate("productId");
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// User – place order
router.post("/", verifyFirebaseToken, async (req, res) => {
  try {
    const order = await Order.create({
      userUid: req.user.uid,
      ...req.body
    });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin – approve order
router.put("/:id/approve", verifyFirebaseToken, adminOnly, async (req, res) => {
  try {
    await Order.findByIdAndUpdate(req.params.id, { status: "approved" });
    res.json({ message: "Order approved" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

module.exports = router;
