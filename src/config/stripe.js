const Stripe = require('stripe');

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "no key");

console.log("Stripe initialized with key:", process.env.STRIPE_SECRET_KEY);

module.exports = stripe;