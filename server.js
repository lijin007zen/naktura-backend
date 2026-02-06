require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const productRoutes = require("./routes/products");
const orderRoutes = require("./routes/orders");
const reviewRoutes = require("./routes/reviews");
const adminRoutes = require("./routes/admin");
const userRoutes = require("./routes/users");
const uploadRoutes = require("./routes/uploadRoutes");

const app = express();

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

app.use(cors());
app.use(express.json());

// Serve static files for uploaded images
app.use("/uploads", express.static("uploads"));

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error("MONGO_URI is not set. Check backend/.env");
  process.exit(1);
}

// MongoDB connection
mongoose.connect(MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("MongoDB error:", err.message));

// Attempt to fix legacy index conflicts on startup: drop non-sparse firebaseUID index if present
const UserModel = require('./models/User');
mongoose.connection.once('open', async () => {
  try {
    const indexes = await UserModel.collection.indexes();
    const hasFirebaseUIDIndex = indexes.some(ix => ix.name === 'firebaseUID_1' && !ix.sparse);
    if (hasFirebaseUIDIndex) {
      console.log('Dropping non-sparse index firebaseUID_1 to recreate as sparse');
      await UserModel.collection.dropIndex('firebaseUID_1');
    }
    // ensure mongoose will create the new sparse index defined in schema
    await UserModel.syncIndexes();
    console.log('User indexes synchronized');
  } catch (err) {
    console.warn('Could not modify user indexes:', err.message);
  }
});

// Routes
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/users", userRoutes);
app.use("/api", uploadRoutes);


// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "Server is running", timestamp: new Date() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Error:", err);
  res.status(500).json({ message: "Internal server error", error: err.message });
});

const PORT = process.env.PORT || 5000;

// If running locally with 'node server.js', start the server
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`MongoDB: ${MONGO_URI}`);
  });
}

// Export for Vercel Serverless Functions
module.exports = app;
