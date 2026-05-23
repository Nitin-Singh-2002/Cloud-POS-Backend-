const router = require("express").Router();
const { protect } = require("../middleware/authMiddleware");
const Product = require("../models/Product");

router.get("/low-stock", protect, async (req, res) => {
  try {
    const products = await Product.find({ isActive: true, $expr: { $lte: ["$stock", "$lowStockAt"] } });
    res.json({ count: products.length, products });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
