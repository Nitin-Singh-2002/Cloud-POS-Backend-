const Sale = require("../models/Sale");
const Product = require("../models/Product");

exports.createSale = async (req, res) => {
  const { items, paymentMethod, customerName, customerPhone } = req.body;
  try {
    let subtotal = 0, totalGST = 0;
    const enrichedItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) return res.status(404).json({ message: `Product not found: ${item.product}` });
      if (product.stock < item.quantity)
        return res.status(400).json({ message: `Insufficient stock for ${product.name}` });

      // GST computation per line item 
      const lineTotal = product.price * item.quantity;
      const gstAmount = parseFloat(((lineTotal * product.gstRate) / 100).toFixed(2));
      const total     = parseFloat((lineTotal + gstAmount).toFixed(2));

      subtotal += lineTotal;
      totalGST += gstAmount;

      enrichedItems.push({
        product:     product._id,
        productName: product.name,
        // barcode:     product.barcode,
        quantity:    item.quantity,
        price:       product.price,
        gstRate:     product.gstRate,
        gstAmount,
        total,
      });

      // Deduct stock
      await Product.findByIdAndUpdate(product._id, { $inc: { stock: -item.quantity } });
    }

    const grandTotal = parseFloat((subtotal + totalGST).toFixed(2));

    const sale = await Sale.create({
      items: enrichedItems,
      subtotal: parseFloat(subtotal.toFixed(2)),
      totalGST: parseFloat(totalGST.toFixed(2)),
      grandTotal,
      paymentMethod,
      customerName:  customerName || "Walk-in Customer",
      customerPhone,
      cashier:       req.user._id,
      cashierName:   req.user.name,
    });

    res.status(201).json(sale);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

exports.getSales = async (req, res) => {
  try {
    const { from, to, cashier } = req.query;
    const query = {};
    if (from || to) {
      query.createdAt = {};
      if (from) query.createdAt.$gte = new Date(from);
      if (to)   query.createdAt.$lte = new Date(new Date(to).setHours(23,59,59));
    }
    if (cashier) query.cashier = cashier;
    const sales = await Sale.find(query).sort({ createdAt: -1 }).limit(200);
    res.json(sales);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

exports.getSaleById = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id);
    if (!sale) return res.status(404).json({ message: "Sale not found" });
    res.json(sale);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const today = new Date(); today.setHours(0,0,0,0);
    const todaySales = await Sale.find({ createdAt: { $gte: today }, status: "completed" });
    const todayRevenue = todaySales.reduce((s, sale) => s + sale.grandTotal, 0);

    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthSales = await Sale.find({ createdAt: { $gte: monthStart }, status: "completed" });
    const monthRevenue = monthSales.reduce((s, sale) => s + sale.grandTotal, 0);

    // Last 7 days chart data
    const last7 = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today); d.setDate(d.getDate() - i);
      const next = new Date(d); next.setDate(next.getDate() + 1);
      const daySales = await Sale.find({ createdAt: { $gte: d, $lt: next }, status: "completed" });
      last7.push({
        date: d.toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
        revenue: parseFloat(daySales.reduce((s, x) => s + x.grandTotal, 0).toFixed(2)),
        count: daySales.length,
      });
    }

    // Top 5 selling products this month
    const allItems = monthSales.flatMap(s => s.items);
    const productMap = {};
    allItems.forEach(item => {
      if (!productMap[item.productName]) productMap[item.productName] = 0;
      productMap[item.productName] += item.quantity;
    });
    const topProducts = Object.entries(productMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, qty]) => ({ name, qty }));

    res.json({
      todaySales:   todaySales.length,
      todayRevenue: parseFloat(todayRevenue.toFixed(2)),
      monthSales:   monthSales.length,
      monthRevenue: parseFloat(monthRevenue.toFixed(2)),
      last7,
      topProducts,
    });
  } catch (e) { res.status(500).json({ message: e.message }); }
};
