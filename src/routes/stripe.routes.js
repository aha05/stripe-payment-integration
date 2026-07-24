const express = require('express');
const router = express.Router();
const stripeController = require('../controllers/stripe.controller');

router.post('/create-account', stripeController.createConnectedAccount);
router.post('/onboard', stripeController.generateAccountLink);
router.post('/pay', stripeController.createPaymentIntent);
router.post('/create-payment-method', stripeController.createPaymentMethod);
router.post('/confirm-payment', stripeController.confirmPayment);
router.post('/checkout', stripeController.createCheckoutSession);

// bonus
router.post('/quick-pay', stripeController.quickPay);


module.exports = router;