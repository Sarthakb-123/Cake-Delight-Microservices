const express = require('express');
const { getBasket, addItem, updateItem, removeItem } = require('../controllers/basketController');
const router = express.Router();

router.get('/', getBasket);
router.post('/items', addItem);
router.put('/items/:cakeId', updateItem);
router.delete('/items/:cakeId', removeItem);
// Backward-compatible URL shapes; identity still comes only from x-user-id.
router.get('/:ignoredUserId', getBasket);
router.post('/:ignoredUserId/items', addItem);
router.put('/:ignoredUserId/items/:cakeId', updateItem);
router.delete('/:ignoredUserId/items/:cakeId', removeItem);

module.exports = router;
