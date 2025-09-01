// server/controllers/eventController.js
const Event = require('../models/Event');

async function listEvents(req, res) {
  const { q } = req.query;
  const filter = q ? { title: { $regex: q, $options: 'i' } } : {};
  const events = await Event.find(filter).sort({ date: 1 }).lean();
  res.json(events);
}

async function getEvent(req, res) {
  const ev = await Event.findById(req.params.id).lean();
  if (!ev) return res.status(404).json({ message: 'Event not found' });
  res.json(ev);
}

async function createEvent(req, res) {
  // suppose que req.user.id existe après auth (sinon enlève owner)
  const payload = { ...req.body, owner: req.user?.id || null };
  const created = await Event.create(payload);
  res.status(201).json(created);
}

async function updateEvent(req, res) {
  const updated = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!updated) return res.status(404).json({ message: 'Event not found' });
  res.json(updated);
}

async function removeEvent(req, res) {
  const removed = await Event.findByIdAndDelete(req.params.id);
  if (!removed) return res.status(404).json({ message: 'Event not found' });
  res.json({ ok: true });
}

module.exports = { listEvents, getEvent, createEvent, updateEvent, removeEvent };
