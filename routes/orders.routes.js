const express = require('express');
const router = express.Router();
const { readDB, writeDB } = require('../utils/db');

// POST /orders - Create Order
router.post('/', (req, res) => {
  const { productId, quantity } = req.body;
  if (!productId || !quantity) {
    return res.status(400).json({ message: 'productId and quantity required' });
  }
  const db = readDB();
  const product = db.products.find(p => p.id === productId);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }
  if (product.stock === 0 || quantity > product.stock) {
    return res.status(400).json({ message: 'Insufficient stock' });
  }
  const totalAmount = product.price * quantity;
  const newOrder = {
    id: db.orders.length ? db.orders[db.orders.length - 1].id + 1 : 1,
    productId,
    quantity,
    totalAmount,
    status: 'placed',
    createdAt: new Date().toISOString().slice(0, 10)
  };
  db.orders.push(newOrder);
  product.stock -= quantity;
  writeDB(db);
  res.status(201).json(newOrder);
});

// GET /orders - Get All Orders
router.get('/', (req, res) => {
  const db = readDB();
  res.status(200).json(db.orders);
});

// DELETE /orders/:orderId - Cancel Order
router.delete('/:orderId', (req, res) => {
  const { orderId } = req.params;
  const db = readDB();
  const order = db.orders.find(o => o.id === Number(orderId));
  if (!order) {
    return res.status(404).json({ message: 'Order not found' });
  }
  if (order.status === 'cancelled') {
    return res.status(400).json({ message: 'Order already cancelled' });
  }
  const today = new Date().toISOString().slice(0, 10);
  if (order.createdAt !== today) {
    return res.status(400).json({ message: 'Cancellation only allowed on the same day' });
  }
  order.status = 'cancelled';
  // Revert product stock
  const product = db.products.find(p => p.id === order.productId);
  if (product) {
    product.stock += order.quantity;
  }
  writeDB(db);
  res.status(200).json({ message: 'Order cancelled', order });
});

// PATCH /orders/change-status/:orderId - Change Order Status
router.patch('/change-status/:orderId', (req, res) => {
  const { orderId } = req.params;
  const db = readDB();
  const order = db.orders.find(o => o.id === Number(orderId));
  if (!order) {
    return res.status(404).json({ message: 'Order not found' });
  }
  if (order.status === 'cancelled' || order.status === 'delivered') {
    return res.status(400).json({ message: 'Cannot change status of cancelled or delivered order' });
  }
  const statusFlow = ['placed', 'shipped', 'delivered'];
  const currentIndex = statusFlow.indexOf(order.status);
  if (currentIndex === -1 || currentIndex === statusFlow.length - 1) {
    return res.status(400).json({ message: 'Invalid status change' });
  }
  order.status = statusFlow[currentIndex + 1];
  writeDB(db);
  res.status(200).json({ message: 'Order status updated', order });
});

module.exports = router;
