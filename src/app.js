const express = require('express');
const cors = require('cors');

const app = express();

app.use(express.json());
app.use(cors());

const ticketRoutes = require('./routes/ticket.routes');

app.use('/api/tickets', ticketRoutes);

app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    error: err.message || 'Internal Server Error',
  });
});

module.exports = app;
