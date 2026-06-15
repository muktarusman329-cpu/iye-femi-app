const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    category: {
      type: String,
      required: true,
      enum: ['Rice', 'Swallow', 'Soup', 'Grills', 'Drinks', 'Snacks', 'Combo'],
    },
    image: { type: String, required: true },
    available: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    prepTime: { type: Number, default: 30 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Food', foodSchema);
