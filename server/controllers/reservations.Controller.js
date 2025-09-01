const { body, validationResult } = require("express-validator");
const mongoose = require("mongoose");
const Event = require("../models/Event");
const Reservation = require("../models/Reservation");
const { makeQr } = require("../utils/qrcode");
const { sendMail } = require("../utils/mailer");

const validateReservation = [
  body("eventId").notEmpty().withMessage("eventId requis"),
  body("seats").optional().isInt({ min: 1 }).withMessage("seats doit être >= 1"),
];

function bad(req, res) {
  const e = validationResult(req);
  if (!e.isEmpty()) { res.status(422).json({ errors: e.array() }); return true; }
  return false;
}

async function createReservation(req, res) {
  if (bad(req, res)) return;

  const { eventId, seats = 1 } = req.body;
  if (!mongoose.isValidObjectId(eventId)) return res.status(422).json({ message: "eventId invalide" });

  const event = await Event.findById(eventId);
  if (!event) return res.status(404).json({ message: "Événement introuvable" });

  const agg = await Reservation.aggregate([
    { $match: { eventId: new mongoose.Types.ObjectId(eventId), status: { $in: ["PENDING", "CONFIRMED"] } } },
    { $group: { _id: null, total: { $sum: "$seats" } } },
  ]);
  const taken = agg[0]?.total || 0;
  if (taken + Number(seats) > event.capacity) return res.status(400).json({ message: "Capacité dépassée" });

  const payload = `event:${event._id};user:${req.user._id};seats:${seats};status:PENDING`;
  const qr = await makeQr(payload);

  const reservation = await Reservation.create({
    userId: req.user._id,
    eventId: event._id,
    seats: Number(seats),
    status: "PENDING",
    qrCode: qr,
    paymentStatus: "unpaid",
    paymentCurrency: "XOF",
    paymentAmountXof: (event.priceXof || 0) * Number(seats),
    paymentProvider: "stripe",
  });

  if (req.user?.email) {
    try {
      await sendMail({
        to: req.user.email,
        subject: `Réservation créée - ${event.title}`,
        html: `<p>Bonjour ${req.user.name || ""},</p>
               <p>Votre réservation est créée. Montant: ${reservation.paymentAmountXof} XOF.</p>`,
      });
    } catch {}
  }
  res.status(201).json(reservation);
}

async function myReservations(req, res) {
  const list = await Reservation.find({ userId: req.user._id }).populate("eventId").sort({ createdAt: -1 });
  const data = list.map((r) => {
    const obj = r.toObject();
    obj.event = obj.eventId;
    delete obj.eventId;
    return obj;
  });
  res.json(data);
}

async function cancelReservation(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return res.status(422).json({ message: "id invalide" });

  const r = await Reservation.findById(id);
  if (!r) return res.status(404).json({ message: "Réservation introuvable" });
  if (String(r.userId) !== String(req.user._id) && req.user.role !== "ADMIN")
    return res.status(403).json({ message: "Non autorisé" });

  r.status = "CANCELLED";
  await r.save();
  res.json({ message: "Réservation annulée", reservation: r });
}

module.exports = { validateReservation, createReservation, myReservations, cancelReservation };
