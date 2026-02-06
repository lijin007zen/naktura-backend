const express = require("express");
const User = require("../models/User");
const { verifyFirebaseToken } = require("../middleware/authMiddleware");

const router = express.Router();

// Create or get user (called after Firebase registration)
router.post("/", verifyFirebaseToken, async (req, res) => {
  try {
    const { name, email } = req.body;
    const firebaseUid = req.user.uid;

    console.log("📥 Received user data:", { firebaseUid, name, email });

    // Check if user already exists (handle different index field names)
    let user = await User.findOne({ $or: [{ firebaseUid }, { firebaseUID: firebaseUid }] });
    
    if (user) {
      console.log("✅ User already exists:", firebaseUid);
      return res.json(user);
    }

    // Create new user in MongoDB
    user = new User({
      firebaseUid,
      // also set firebaseUID to match existing index (some records used uppercase field)
      firebaseUID: firebaseUid,
      name,
      email,
      role: "user"
    });

    await user.save();
    console.log("✅ User saved to MongoDB:", email);
    res.json(user);
  } catch (err) {
    console.error("❌ Error creating user:", err);
    res.status(500).json({ message: err.message });
  }
});

// 🚨 TEMPORARY DEBUG ENDPOINT — no authentication required (remove after testing)
router.post("/public-create", async (req, res) => {
  try {
    const { name, email, firebaseUid } = req.body;

    if (!name || !email || !firebaseUid) {
      return res.status(400).json({ message: "Missing required fields: name, email, firebaseUid" });
    }

    console.log("📥 [PUBLIC] Received user data:", { firebaseUid, name, email });

    // Check if user already exists
    let user = await User.findOne({ firebaseUid });
    
    if (user) {
      console.log("✅ [PUBLIC] User already exists:", firebaseUid);
      return res.json({ ok: true, message: "User already exists", user });
    }

    // Create new user in MongoDB
    user = new User({
      firebaseUid,
      // also set firebaseUID to match existing index (some records used uppercase field)
      firebaseUID: firebaseUid,
      name,
      email,
      role: "user"
    });

    await user.save();
    console.log("✅ [PUBLIC] User saved to MongoDB:", email);
    res.json({ ok: true, message: "User created successfully", user });
  } catch (err) {
    console.error("❌ [PUBLIC] Error creating user:", err);
    res.status(500).json({ message: err.message });
  }
});

// Get user profile
router.get("/profile", verifyFirebaseToken, async (req, res) => {
  try {
    const user = await User.findOne({ firebaseUid: req.user.uid });
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
