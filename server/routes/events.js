// server/routes/events.js
const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const { checkRole } = require('../middleware/roles');
const Event = require('../models/Event');

// GET /api/events
router.get('/', async (_req, res, next) => {
  try {
    const list = await Event.find().sort({ date: 1 });
    res.json(list);
  } catch (e) { next(e); }
});

// POST /api/events (ADMIN | ORGANIZER)
router.post('/', requireAuth, checkRole('ADMIN','ORGANIZER'), async (req, res, next) => {
  try {
    const { title, description, date, city, country, capacity = 0, priceXof = 0 } = req.body;
    if (!title || !date) return res.status(422).json({ message: 'title et date requis' });

    const ev = await Event.create({ title, description, date, city, country, capacity, priceXof });
    res.status(201).json(ev);
  } catch (e) { next(e); }
});

module.exports = router;
