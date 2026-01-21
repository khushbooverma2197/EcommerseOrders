const express = require('express');
const fs = require('fs');
const path = require('path');

const productsRouter = require('./routes/products.routes');
const ordersRouter = require('./routes/orders.routes');
const analyticsRouter = require('./routes/analytics.routes');

const app = express();
app.use(express.json());

app.use('/products', productsRouter);
app.use('/orders', ordersRouter);
app.use('/analytics', analyticsRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
