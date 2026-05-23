const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("./models/User");
const Product = require("./models/Product");
dotenv.config();

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ Connected");

  // Users seed data (passwords are bcrypt-hashed before insert) 

  // Admin user
  const adminExists = await User.findOne({ email: "admin@pos.com" });
  if (!adminExists) {
    await User.create({ name: "Admin", email: "admin@pos.com", password: "admin123", role: "admin" });
    console.log("✅ Admin created: admin@pos.com / admin123");
  }

  // Cashier user
  const cashierExists = await User.findOne({ email: "cashier@pos.com" });
  if (!cashierExists) {
    await User.create({ name: "Cashier One", email: "cashier@pos.com", password: "cashier123", role: "cashier" });
    console.log("✅ Cashier created: cashier@pos.com / cashier123");
  }

  // Sample products
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany([
      { name: "Basmati Rice 5kg",     category: "Grocery",    price: 450, gstRate: 5,  stock: 50, lowStockAt: 10 },
      { name: "Toor Dal 1kg",         category: "Grocery",    price: 120, gstRate: 5,  stock: 80, lowStockAt: 15 },
      { name: "Sunflower Oil 1L",     category: "Grocery",    price: 160, gstRate: 5,  stock: 40, lowStockAt: 10 },
      { name: "Colgate Toothpaste",   category: "Personal",   price: 85,  gstRate: 18, stock: 60, lowStockAt: 10 },
      { name: "Dove Soap",            category: "Personal",   price: 45,  gstRate: 18, stock: 100, lowStockAt: 20 },
      { name: "Lays Chips Classic",   category: "Snacks",     price: 20,  gstRate: 5, stock: 200, lowStockAt: 30 },
      { name: "Maggi Noodles 2-pack", category: "Snacks",     price: 28,  gstRate: 5, stock: 150, lowStockAt: 25 },
      { name: "Pen Blue Ink",         category: "Stationery", price: 10,  gstRate: 18, stock: 5,  lowStockAt: 20 },
      { name: "A4 Paper Ream 500",    category: "Stationery", price: 350, gstRate: 18, stock: 12, lowStockAt: 5  },
    ]);
    console.log("✅ Sample products inserted");
  }

  console.log("🎉 Database seeded successfully!");
  process.exit();
};

seed().catch(e => { console.error(e); process.exit(1); });
