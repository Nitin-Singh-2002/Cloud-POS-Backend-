const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, trim: true },
    // barcode:     { type: String, unique: true, sparse: true },
    category:    { type: String, default: "General" },
    price:       { type: Number, required: true, min: 0 },
    gstRate:     { type: Number, default: 18, enum: [0, 5, 18, 40] }, // GST %
    stock:       { type: Number, required: true, default: 0 },
    lowStockAt:  { type: Number, default: 10 }, // alert threshold
    unit:        { type: String, default: "pcs" },
    description: { type: String },
    isActive:    { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
