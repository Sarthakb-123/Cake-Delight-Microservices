const Basket = require('../models/Basket');

async function getOrCreateBasket(userId) {
  if (!userId) throw new Error('Authenticated user ID is required');
  let basket = await Basket.findOne({ userId });
  if (!basket) {
    try {
      basket = await Basket.create({ userId, items: [] });
    } catch (err) {
      if (err.code === 11000) basket = await Basket.findOne({ userId });
      else throw err;
    }
  }
  return basket;
}

async function getBasket(req, res) {
  try {
    const basket = await getOrCreateBasket(req.userId);
    res.status(200).json(basket);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch basket', error: err.message });
  }
}

async function addItem(req, res) {
  try {
    const { cakeId, name, price, quantity } = req.body;
    if (!cakeId || !name || price === undefined) {
      return res.status(400).json({ message: 'cakeId, name and price are required' });
    }
    if (Number(price) < 0 || (quantity !== undefined && Number(quantity) < 1)) {
      return res.status(400).json({ message: 'Invalid price or quantity' });
    }

    const basket = await getOrCreateBasket(req.userId);
    const existing = basket.items.find((item) => item.cakeId === cakeId);
    const amount = Number(quantity) || 1;

    if (existing) existing.quantity += amount;
    else basket.items.push({ cakeId, name, price: Number(price), quantity: amount });

    await basket.save();
    res.status(200).json(basket);
  } catch (err) {
    res.status(400).json({ message: 'Failed to add item to basket', error: err.message });
  }
}

async function updateItem(req, res) {
  try {
    const quantity = Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: 'quantity must be an integer of at least 1' });
    }

    const basket = await getOrCreateBasket(req.userId);
    const item = basket.items.find((i) => i.cakeId === req.params.cakeId);
    if (!item) return res.status(404).json({ message: 'Item not found in basket' });

    item.quantity = quantity;
    await basket.save();
    res.status(200).json(basket);
  } catch (err) {
    res.status(400).json({ message: 'Failed to update basket item', error: err.message });
  }
}

async function removeItem(req, res) {
  try {
    const basket = await getOrCreateBasket(req.userId);
    basket.items = basket.items.filter((i) => i.cakeId !== req.params.cakeId);
    await basket.save();
    res.status(200).json(basket);
  } catch (err) {
    res.status(400).json({ message: 'Failed to remove basket item', error: err.message });
  }
}

module.exports = { getBasket, addItem, updateItem, removeItem, getOrCreateBasket };
