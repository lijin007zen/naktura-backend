require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");

const products = [
  {
    name: "Rosehip Radiance Serum",
    category: "Serum",
    price: 89,
    description: "Luxurious rosehip serum that brightens and rejuvenates your skin.",
    ingredients: ["Rosehip Oil", "Vitamin C", "Hyaluronic Acid"],
    benefits: ["Brightening", "Anti-aging", "Moisturizing"],
    imageUrl: "/uploads/rosehip.jpg",
    isActive: true
  },
  {
    name: "Lavender Night Cream",
    category: "Cream",
    price: 75,
    description: "Soothing night cream infused with lavender to relax and repair.",
    ingredients: ["Lavender Extract", "Jojoba Oil", "Shea Butter"],
    benefits: ["Calming", "Deep hydration", "Sleep enhancing"],
    imageUrl: "/uploads/lavender.jpg",
    isActive: true
  },
  {
    name: "Green Tea Cleanser",
    category: "Cleanser",
    price: 45,
    description: "Gentle green tea cleanser that removes impurities without stripping.",
    ingredients: ["Green Tea", "Aloe Vera", "Chamomile"],
    benefits: ["Antioxidant", "Gentle cleansing", "Oil control"],
    imageUrl: "/uploads/greentea.jpg",
    isActive: true
  },
  {
    name: "Honey Glow Mask",
    category: "Mask",
    price: 55,
    description: "Nourishing honey mask for radiant and glowing complexion.",
    ingredients: ["Raw Honey", "Manuka Honey", "Turmeric"],
    benefits: ["Moisturizing", "Brightening", "Healing"],
    imageUrl: "/uploads/honey.jpg",
    isActive: true
  }
];

async function seedDatabase() {
  try {
    const MONGO_URI = process.env.MONGO_URI;
    if (!MONGO_URI) {
      throw new Error("MONGO_URI is not set. Check backend/.env");
    }
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    // Clear existing products
    await Product.deleteMany({});
    console.log("Cleared existing products");

    // Insert sample products
    await Product.insertMany(products);
    console.log("Seeded products successfully!");

    mongoose.connection.close();
  } catch (err) {
    console.error("Error seeding database:", err);
    process.exit(1);
  }
}

seedDatabase();
