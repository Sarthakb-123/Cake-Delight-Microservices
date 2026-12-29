const Cake = require('../models/Cake');

// GET /api/cakes?name=&category=&minPrice=&maxPrice=
async function listCakes(req, res) {
  try {
    const { name, category, minPrice, maxPrice } = req.query;
    const filter = {};

    if (name) {
      filter.name = { $regex: name, $options: 'i' };
    }
    if (category) {
      filter.category = category;
    }
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const cakes = await Cake.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ count: cakes.length, cakes });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch cakes', error: err.message });
  }
}

// GET /api/cakes/:id
async function getCakeById(req, res) {
  try {
    const cake = await Cake.findById(req.params.id);
    if (!cake) {
      return res.status(404).json({ message: 'Cake not found' });
    }
    res.status(200).json(cake);
  } catch (err) {
    res.status(400).json({ message: 'Invalid cake id', error: err.message });
  }
}

// POST /api/cakes
async function createCake(req, res) {
  try {
    const { name, description, category, price, availability, imageUrl } = req.body;

    if (!name || price === undefined) {
      return res.status(400).json({ message: 'name and price are required' });
    }

    const cake = await Cake.create({
      name,
      description,
      category,
      price,
      availability,
      imageUrl,
    });

    res.status(201).json(cake);
  } catch (err) {
    res.status(400).json({ message: 'Failed to create cake', error: err.message });
  }
}

// PUT /api/cakes/:id
async function updateCake(req, res) {
  try {
    const cake = await Cake.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!cake) {
      return res.status(404).json({ message: 'Cake not found' });
    }
    res.status(200).json(cake);
  } catch (err) {
    res.status(400).json({ message: 'Failed to update cake', error: err.message });
  }
}

// DELETE /api/cakes/:id
async function deleteCake(req, res) {
  try {
    const cake = await Cake.findByIdAndDelete(req.params.id);
    if (!cake) {
      return res.status(404).json({ message: 'Cake not found' });
    }
    res.status(200).json({ message: 'Cake deleted' });
  } catch (err) {
    res.status(400).json({ message: 'Failed to delete cake', error: err.message });
  }
}

module.exports = {
  listCakes,
  getCakeById,
  createCake,
  updateCake,
  deleteCake,
};
