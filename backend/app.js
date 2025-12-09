require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const paymentsRouter = require('./routes/payments');

const app = express();
const port = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use('/api/payments', paymentsRouter);

app.get('/', (req, res) => res.send('Betting Site Backend — Payment endpoints available at /api/payments'));

app.listen(port, () => console.log(`Server listening on port ${port}`));
