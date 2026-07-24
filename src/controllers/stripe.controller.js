const stripe = require('../config/stripe');
const User = require('../models/user.model');


// 1. Create Connected Account
exports.createConnectedAccount = async (req, res) => {
  try {
    const { name, email } = req.body;

    const account = await stripe.accounts.create({
      type: 'express',
      email,
    });

    const user = await User.create({
      name,
      email,
      stripeAccountId: account.id,
    });

    res.json({
      message: 'Account created',
      accountId: account.id,
      user,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// 2. Generate Onboarding Link
exports.generateAccountLink = async (req, res) => {
  try {
    const { accountId } = req.body;

    const accountLink = await stripe.accountLinks.create({
      account: accountId,
      refresh_url: 'http://localhost:5000/reauth',
      return_url: 'http://localhost:5000/success',
      type: 'account_onboarding',
    });

    res.json({
      url: accountLink.url,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// 3. Create Payment Intent (90/10 split)
exports.createPaymentIntent = async (req, res) => {
  try {
    const { amount, accountId } = req.body;

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount, // cents
      currency: 'usd',

      application_fee_amount: Math.floor(amount * 0.10),

      transfer_data: {
        destination: accountId,
      },
    });

    res.json({
      paymentIntent: paymentIntent,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ STEP 2: Create Payment Method (card)
exports.createPaymentMethod = async (req, res) => {
  try {
    const paymentMethod = await stripe.paymentMethods.create({
      type: 'card',
      card: {
        number: '4242424242424242',
        exp_month: 12,
        exp_year: 2030,
        cvc: '123',
      },
    });

    res.json(paymentMethod);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// ✅ STEP 3: Confirm PaymentIntent
exports.confirmPayment = async (req, res) => {
  try {
    const { paymentIntentId, paymentMethodId } = req.body;

    const confirmed = await stripe.paymentIntents.confirm(
      paymentIntentId,
      {
        payment_method: paymentMethodId || 'pm_card_visa',
      }
    );

    res.json(confirmed);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// ⚡ BONUS: One-step payment (create + confirm)
exports.quickPay = async (req, res) => {
  try {
    const { amount, currency } = req.body;

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency,
      payment_method: 'pm_card_visa',
      confirm: true,
    });

    res.json(paymentIntent);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createCheckoutSession = async (req, res) => {
  try {
    const { amount, accountId } = req.body;

    if (!amount || !accountId) {
      return res.status(400).json({
        success: false,
        error: 'amount and accountId are required',
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',

      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Music Payment',
            },
            unit_amount: Number(amount), // cents
          },
          quantity: 1,
        },
      ],

      // ✅ Stripe Connect split (90/10)
      payment_intent_data: {
        application_fee_amount: Math.floor(amount * 0.10),
        transfer_data: {
          destination: accountId,
        },
      },

      // 🔁 Redirect URLs
      success_url: 'http://localhost:3000/success',
      cancel_url: 'http://localhost:3000/cancel',
    });

    return res.status(200).json({
      success: true,
      url: session.url, // 👉 redirect user to this URL
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};


