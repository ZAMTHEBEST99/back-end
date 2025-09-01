const mongoose = require("mongoose");
const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    date: { type: Date, required: true },
    city: String,
    country: String,
    capacity: { type: Number, default: 0 },
    priceXof: { type: Number, default: 0 },
  },
  { timestamps: true }
);
module.exports = mongoose.model("Event", eventSchema);
