const express = require("express");
const router = express.Router();
const { verifyFirebaseToken } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminOnly");

// ADD PRODUCT (ADMIN ONLY)
router.post("/product", verifyFirebaseToken, adminOnly, async (req, res) => {
  res.json({ message: "Product added (admin only)" });
});

// APPROVE ORDER
router.put("/order/:id/approve", verifyFirebaseToken, adminOnly, async (req, res) => {
  res.json({ message: "Order approved" });
});

module.exports = router;
