const express = require('express');
const router = express.Router();
const Stripe = require('stripe');
const coinbase = require('coinbase-commerce-node');

const stripe = Stripe(process.env.STRIPE_SECRET_KEY || '');
const Client = coinbase.Client;
Client.init(process.env.COINBASE_COMMERCE_API_KEY || '');
const Charge = coinbase.resources.Charge;

// NOTE: This example keeps logic minimal and demonstrates patterns only.
// Production: do not store raw card data on your servers. Use Stripe Elements or Checkout.

// Create a Stripe Payment Intent (for credit cards, wallets via Stripe)
router.post('/stripe/create-payment-intent', async (req, res) => {
  try {
    const { amount, currency = 'usd', metadata } = req.body;
    if (!amount) return res.status(400).json({ error: 'amount is required (in smallest currency unit)' });

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency,
      payment_method_types: ['card'],
      metadata: metadata || {}
    });

    res.json({ clientSecret: paymentIntent.client_secret, id: paymentIntent.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Webhook endpoint for Stripe events (verify using STRIPE_WEBHOOK_SECRET)
router.post('/stripe/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;
  try {
    if (webhookSecret) {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } else {
      // If no secret provided (dev only), parse body as json
      event = JSON.parse(req.body.toString());
    }
  } catch (err) {
    console.error('Webhook signature verification failed.', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      // TODO: mark deposit as completed in DB, notify user
      console.log('PaymentIntent was successful!', paymentIntent.id);
      break;
    case 'charge.refunded':
      // handle refund
      break;
    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.json({ received: true });
});

// Coinbase Commerce - create crypto charge
router.post('/crypto/create-charge', async (req, res) => {
  try {
    const { name = 'Deposit', description = 'Crypto deposit', local_price } = req.body; // local_price: { amount: '10.00', currency: 'USD' }
    if (!local_price) return res.status(400).json({ error: 'local_price is required' });

    const chargeData = {
      name,
      description,
      local_price,
      pricing_type: 'fixed_price'
    };

    const charge = await Charge.create(chargeData);
    res.json({ charge });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Coinbase webhook (verify using shared secret)
router.post('/crypto/webhook', bodyParser.json(), (req, res) => {
  // Coinbase Commerce verification should be implemented in production
  // See: https://commerce.coinbase.com/docs/api/#webhooks
  console.log('Coinbase webhook received', req.body);
  // TODO: handle charge:confirmed -> mark user deposit complete
  res.json({ received: true });
});

// Simple route to request a withdrawal (placeholder)
router.post('/withdraw', async (req, res) => {
  // In production you must implement:
  // - KYC verification
  // - Anti-fraud checks
  // - Payout provider integration (Stripe Connect Payouts, PayPal Payouts, or bank transfer API)
  res.status(501).json({ error: 'Withdrawal processing not implemented. See docs.' });
});

module.exports = router;
