const express = require('express');
const { getNotificationsForOrder, getNotificationsForUser } = require('../controllers/notificationController');
const router = express.Router();

router.get('/user', getNotificationsForUser);
router.get('/user/:ignoredUserId', getNotificationsForUser);
router.get('/:orderId', getNotificationsForOrder);

module.exports = router;
