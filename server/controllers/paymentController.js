const { body, validationResult } = require('express-validator');
const Stripe = require('stripe');
const prisma = require('../prisma');

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

const validatePaymentIntent = [
  body('reservationId').isInt()
];

function bad(req,res){ const e=require('express-validator').validationResult(req); if(!e.isEmpty()){res.status(422).json({errors:e.array()}); return true;} return false; }

async function createIntent(req, res) {
  if (bad(req, res)) return;
  const reservationId = Number(req.body.reservationId);

  const r = await prisma.reservation.findUnique({ where: { id: reservationId }, include: { event: true } });
  if (!r) return res.status(404).json({ message: 'Réservation introuvable' });
  if (r.userId !== req.user.id && req.user.role !== 'ADMIN') return res.status(403).json({ message: 'Non autorisé' });

  // Stripe attend les plus petites unités. XOF n’a pas de décimales -> OK
  if (!stripe) return res.json({ clientSecret: 'pi_test_secret_mock' });

  const intent = await stripe.paymentIntents.create({
    amount: r.paymentAmountXof,
    currency: 'xof',
    automatic_payment_methods: { enabled: true },
    metadata: { reservationId: String(r.id), eventId: String(r.eventId), userId: String(r.userId) }
  });

  await prisma.reservation.update({
    where: { id: r.id },
    data: { paymentStatus: 'requires_action' }
  });

  res.json({ clientSecret: intent.client_secret });
}

// webhook/confirm mock (pour dev)
async function confirmMock(req, res) {
  const { reservationId, status = 'paid', transactionId = 'test_txn' } = req.body;
  const id = Number(reservationId);
  const r = await prisma.reservation.findUnique({ where: { id } });
  if (!r) return res.status(404).json({ message: 'Réservation introuvable' });

  const data = { paymentStatus: status, paymentTxnId: transactionId };
  if (status === 'paid') data.status = 'CONFIRMED';

  const updated = await prisma.reservation.update({ where: { id }, data });
  res.json({ message: 'Paiement mis à jour', reservation: updated });
}

module.exports = { validatePaymentIntent, createIntent, confirmMock };
