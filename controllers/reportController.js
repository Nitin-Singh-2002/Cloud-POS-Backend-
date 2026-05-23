const Sale = require("../models/Sale");
const Product = require("../models/Product");

exports.getSalesReport = async (req, res) => {
  try {
    const { from, to } = req.query;
    const query = { status: "completed" };
    if (from || to) {
      query.createdAt = {};
      if (from) query.createdAt.$gte = new Date(from);
      if (to)   query.createdAt.$lte = new Date(new Date(to).setHours(23,59,59));
    }
    const sales = await Sale.find(query).sort({ createdAt: -1 });

    const totalRevenue = sales.reduce((s, x) => s + x.grandTotal, 0);
    const totalGST     = sales.reduce((s, x) => s + x.totalGST,   0);
    const totalOrders  = sales.length;

    // Group by payment method
    const byPayment = {};
    sales.forEach(s => {
      byPayment[s.paymentMethod] = (byPayment[s.paymentMethod] || 0) + s.grandTotal;
    });

    res.json({
      totalRevenue: parseFloat(totalRevenue.toFixed(2)),
      totalGST:     parseFloat(totalGST.toFixed(2)),
      totalOrders,
      avgOrderValue: totalOrders ? parseFloat((totalRevenue / totalOrders).toFixed(2)) : 0,
      byPayment,
      sales,
    });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

exports.getInventoryReport = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true }).sort({ stock: 1 });
    const totalValue = products.reduce((s, p) => s + p.price * p.stock, 0);
    const lowStock   = products.filter(p => p.stock <= p.lowStockAt);
    const outOfStock = products.filter(p => p.stock === 0);
    res.json({ products, totalValue: parseFloat(totalValue.toFixed(2)), lowStockCount: lowStock.length, outOfStockCount: outOfStock.length });
  } catch (e) { res.status(500).json({ message: e.message }); }
};
