const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    seats: { type: Number, default: 1 },
    status: { type: String, enum: ["PENDING", "CONFIRMED", "CANCELLED"], default: "PENDING" },
    qrCode: String,
    paymentStatus: { type: String, default: "unpaid" },
    paymentCurrency: { type: String, default: "XOF" },
    paymentAmountXof: { type: Number, default: 0 },
    paymentProvider: { type: String, default: "stripe" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Reservation", reservationSchema);
