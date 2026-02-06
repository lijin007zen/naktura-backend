require("dotenv").config();
const mongoose = require('mongoose');
(async () => {
  try {
    const MONGO_URI = process.env.MONGO_URI;
    if (!MONGO_URI) {
      throw new Error("MONGO_URI is not set. Check backend/.env");
    }
    await mongoose.connect(MONGO_URI);
    const User = require('../models/User');
    const indexes = await User.collection.indexes();
    console.log(indexes);
    process.exit(0);
  } catch (err) {
    console.error('ERR', err);
    process.exit(1);
  }
})();
