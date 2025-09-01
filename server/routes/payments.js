const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { validatePaymentIntent, createIntent, confirmMock } = require('../controllers/paymentController');

router.post('/intent', protect, validatePaymentIntent, createIntent);
router.post('/confirm-mock', confirmMock); // à remplacer par un vrai webhook stripe en prod

module.exports = router;
