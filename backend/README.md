Payment integration scaffold

This folder contains a minimal Node/Express scaffold demonstrating secure patterns for integrating payments:

- Stripe: credit cards, wallets (Apple Pay / Google Pay via Stripe), ACH bank debits/credit (via Stripe)
- Coinbase Commerce: cryptocurrency charge creation

Important security notes
- Do NOT send raw card numbers to your server. Use Stripe Elements, Checkout, or client-side tokenization.
- Use environment variables for secret keys. See `.env.sample` and copy to `.env`.
- Use webhooks to confirm events such as `payment_intent.succeeded` or crypto charge confirmations.
- For withdrawals, integrate a provider that supports payouts (Stripe Connect, PayPal Payouts) or implement bank wires through a regulated partner.
- For PCI DSS compliance: rely on a PCI-compliant gateway (Stripe, PayPal). If you never handle PAN data directly (use tokenization/checkout), your compliance scope is much smaller.

How to run locally (dev)
1. Install deps:
   ```bash
   cd backend
   npm install
   ```
2. Copy `.env.sample` to `.env` and fill keys.
3. Start server:
   ```bash
   npm start
   ```
4. Test endpoints: `POST /api/payments/stripe/create-payment-intent` with JSON `{ "amount": 500, "currency": "usd" }`

DB schema
- A basic `transactions` table is recommended. See `../db/transactions.sql` for an example.

Next steps you can ask me to do:
- Add Stripe Checkout + client example to the frontend pages.
- Implement a withdrawals flow using Stripe Connect payouts or PayPal Payouts (requires merchant accounts and verification).
- Add KYC/AML scaffolding and example integration (e.g., with Stripe Identity or third-party provider).
