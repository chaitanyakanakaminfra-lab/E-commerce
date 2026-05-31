const router = require('express').Router();
const Order  = require('../models/Order');
const auth   = require('../middleware/auth');

// GET my orders
router.get('/my', auth, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id }).populate('items.product', 'name price');
    res.json(orders);
  } catch (err) { next(err); }
});

// GET all orders (admin)
router.get('/', auth, async (_req, res, next) => {
  try {
    const orders = await Order.find().populate('user', 'name email').populate('items.product', 'name price');
    res.json(orders);
  } catch (err) { next(err); }
});

// POST place an order
router.post('/', auth, async (req, res, next) => {
  try {
    const { items, address } = req.body;
    const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const order = await Order.create({ user: req.user.id, items, totalPrice, address });
    res.status(201).json(order);
  } catch (err) { next(err); }
});

// PATCH update order status (admin)
router.patch('/:id/status', auth, async (req, res, next) => {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) { next(err); }
});

module.exports = router;
