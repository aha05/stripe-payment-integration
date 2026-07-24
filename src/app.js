const express = require('express');
const bodyParser = require('body-parser');
const stripeRoutes = require('./routes/stripe.routes');

const app = express();

app.use(bodyParser.json());

app.use('/api/stripe', stripeRoutes);

module.exports = app;