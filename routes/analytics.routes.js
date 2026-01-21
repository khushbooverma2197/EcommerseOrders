const express = require('express');
const router = express.Router();
const { readDB } = require('../utils/db');

// GET /analytics/allorders
router.get('/allorders', (req, res) => {
  const db = readDB();
  const orders = db.orders.map(order => order); // using map
  res.json({ count: orders.length, orders });
});

// GET /analytics/cancelled-orders
router.get('/cancelled-orders', (req, res) => {
  const db = readDB();
  const cancelled = db.orders.filter(order => order.status === 'cancelled');
  res.json({ count: cancelled.length, orders: cancelled });
});

// GET /analytics/shipped
router.get('/shipped', (req, res) => {
  const db = readDB();
  const shipped = db.orders.filter(order => order.status === 'shipped');
  res.json({ count: shipped.length, orders: shipped });
});

// GET /analytics/total-revenue/:productId
router.get('/total-revenue/:productId', (req, res) => {
  const { productId } = req.params;
  const db = readDB();
  const product = db.products.find(p => p.id === Number(productId));
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }
  const orders = db.orders.filter(order => order.productId === Number(productId) && order.status !== 'cancelled');
  const totalRevenue = orders.reduce((sum, order) => sum + (order.quantity * product.price), 0);
  res.json({ productId: Number(productId), totalRevenue });
});

// GET /analytics/alltotalrevenue
router.get('/alltotalrevenue', (req, res) => {
  const db = readDB();
  const totalRevenue = db.orders.filter(order => order.status !== 'cancelled').reduce((sum, order) => {
    const product = db.products.find(p => p.id === order.productId);
    return product ? sum + (order.quantity * product.price) : sum;
  }, 0);
  res.json({ totalRevenue });
});

module.exports = router;
