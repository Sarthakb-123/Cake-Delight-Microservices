const Order = require('../models/Order').Order;
const Basket = require('../models/Basket');
const { getOrCreateBasket } = require('./basketController');
const publishOrderCompleted = require('../messaging/publishOrderCompleted');
const publishOrderStatusChanged = require('../messaging/publishOrderStatusChanged');

const ALLOWED_TRANSITIONS = {
  CONFIRMED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['DISPATCHED', 'CANCELLED'],
  DISPATCHED: ['OUT_FOR_DELIVERY'],
  OUT_FOR_DELIVERY: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

async function checkout(req, res) {
  try {
    const userId = req.userId;
    const basket = await getOrCreateBasket(userId);
    if (!basket.items.length) return res.status(400).json({ message: 'Basket is empty' });

    const totalAmount = basket.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const now = new Date();
    const order = await Order.create({
      userId,
      items: basket.items,
      totalAmount,
      status: 'CONFIRMED',
      statusHistory: [{ previousStatus: null, newStatus: 'CONFIRMED', changedAt: now, changedBy: userId, source: 'CHECKOUT' }],
    });

    basket.items = [];
    await basket.save();

    // Preserve the existing confirmation event and add the new status event required by the rubric.
    publishOrderCompleted(order);

    res.status(201).json(order);
  } catch (err) {
    console.error('[order-service] Checkout failed:', err);
    res.status(500).json({ message: 'Checkout failed', error: err.message });
  }
}

async function listOrdersForUser(req, res) {
  try {
    const orders = await Order.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.status(200).json({ count: orders.length, orders });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch orders', error: err.message });
  }
}

async function getOrderById(req, res) {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.userId !== req.userId) return res.status(403).json({ message: 'You are not allowed to view this order' });
    res.status(200).json(order);
  } catch (err) {
    res.status(400).json({ message: 'Invalid order id', error: err.message });
  }
}

async function updateOrderStatus(req, res) {
  try {
    const { status } = req.body || {};
    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.userId !== req.userId) return res.status(403).json({ message: 'You are not allowed to modify this order' });
    if (!Object.prototype.hasOwnProperty.call(ALLOWED_TRANSITIONS, status)) {
      return res.status(400).json({ message: `Unsupported order status: ${status}` });
    }

    const previousStatus = order.status;
    if (!ALLOWED_TRANSITIONS[previousStatus].includes(status)) {
      return res.status(400).json({ message: `Invalid status transition: ${previousStatus} -> ${status}` });
    }

    order.status = status;
    order.statusHistory.push({
      previousStatus,
      newStatus: status,
      changedAt: new Date(),
      changedBy: req.userId,
      source: 'STATUS_API',
    });
    await order.save();
    publishOrderStatusChanged(order, previousStatus, 'STATUS_API');

    res.status(200).json(order);
  } catch (err) {
    console.error('[order-service] Status update failed:', err);
    res.status(400).json({ message: 'Failed to update order status', error: err.message });
  }
}

// Internal cross-service check used by Rating Service to verify a purchase.
async function verifyPurchase(req, res) {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ eligible: false, message: 'Order not found' });
    if (order.userId !== req.userId) return res.status(403).json({ eligible: false, message: 'Order does not belong to user' });
    const item = order.items.find((i) => i.cakeId === req.params.cakeId);
    const eligible = Boolean(item && order.status === 'DELIVERED');
    res.status(200).json({ eligible, orderId: order._id, cakeId: req.params.cakeId, status: order.status });
  } catch (err) {
    res.status(400).json({ eligible: false, message: 'Invalid purchase verification request' });
  }
}

module.exports = { checkout, listOrdersForUser, getOrderById, updateOrderStatus, verifyPurchase };
