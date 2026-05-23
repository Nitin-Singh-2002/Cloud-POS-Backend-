const mongoose = require("mongoose");

const saleItemSchema = new mongoose.Schema({
  product:     { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  productName: String,
  // barcode:     String,
  quantity:    { type: Number, required: true },
  price:       { type: Number, required: true },   // price at time of sale
  gstRate:     { type: Number, default: 18 },
  gstAmount:   Number,
  total:       Number,
});

const saleSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, unique: true },
    items:         [saleItemSchema],
    subtotal:      Number,
    totalGST:      Number,
    grandTotal:    Number,
    paymentMethod: { type: String, enum: ["cash","card","upi"], default: "cash" },
    customerName:  { type: String, default: "Walk-in Customer" },
    customerPhone: String,
    cashier:       { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    cashierName:   String,
    status:        { type: String, enum: ["completed","refunded"], default: "completed" },
  },
  { timestamps: true }
);

// Auto-generate invoice number before saving
saleSchema.pre("save", async function (next) {
  if (!this.invoiceNumber) {
    const count = await mongoose.model("Sale").countDocuments();
    const date = new Date();
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    this.invoiceNumber = `INV-${y}${m}-${String(count + 1).padStart(4, "0")}`;
  }
  next();
});

module.exports = mongoose.model("Sale", saleSchema);
