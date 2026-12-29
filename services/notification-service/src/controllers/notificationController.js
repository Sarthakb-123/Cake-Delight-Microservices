const Notification = require('../models/Notification');

async function getNotificationsForOrder(req, res) {
  try {
    const notifications = await Notification.find({ orderId: req.params.orderId, userId: req.userId }).sort({ createdAt: -1 });
    res.status(200).json({ count: notifications.length, notifications });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch notifications', error: err.message });
  }
}

async function getNotificationsForUser(req, res) {
  try {
    const notifications = await Notification.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.status(200).json({ count: notifications.length, notifications });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch notifications', error: err.message });
  }
}

module.exports = { getNotificationsForOrder, getNotificationsForUser };
