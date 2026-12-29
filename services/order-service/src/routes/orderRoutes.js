const express = require('express');
const { checkout, listOrdersForUser, getOrderById, updateOrderStatus, verifyPurchase } = require('../controllers/orderController');
const router = express.Router();

router.post('/checkout', checkout);
router.post('/checkout/:ignoredUserId', checkout);
router.get('/verify-purchase/:orderId/:cakeId', verifyPurchase);
router.get('/detail/:orderId', getOrderById);
router.patch('/:orderId/status', updateOrderStatus);
router.get('/', listOrdersForUser);
router.get('/:ignoredUserId', listOrdersForUser);

module.exports = router;
