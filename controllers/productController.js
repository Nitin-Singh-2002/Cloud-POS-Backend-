const Product = require("../models/Product");

exports.getProducts = async (req, res) => {
  try {
    const { search, category } = req.query;
    const query = { isActive: true };
    if (search) query.name = { $regex: search, $options: "i" };
    if (category) query.category = category;
    const products = await Product.find(query).sort({ name: 1 });
    res.json(products);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

exports.getProductByBarcode = async (req, res) => {
  try {
    const product = await Product.findOne({ barcode: req.params.barcode, isActive: true });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

exports.createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (e) { res.status(400).json({ message: e.message }); }
};

exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (e) { res.status(400).json({ message: e.message }); }
};

exports.deleteProduct = async (req, res) => {
  try {
    await Product.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: "Product deleted" });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

// productController.js — Low stock query
exports.getLowStockProducts = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true, $expr: { $lte: ["$stock", "$lowStockAt"] } });
    res.json(products);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

exports.getCategories = async (req, res) => {
  try {
    const cats = await Product.distinct("category", { isActive: true });
    res.json(cats);
  } catch (e) { res.status(500).json({ message: e.message }); }
};
