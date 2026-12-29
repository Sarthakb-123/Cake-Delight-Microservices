// Seeds the catalog with sample cakes for demoing/testing.
// Run inside the container so it can reach the "mongo" service by name:
//   docker compose run --rm catalog-service node src/seed/seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const Cake = require('../models/Cake');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://mongo:27017/catalog_db';

const cakes = [
  {
    name: 'Red Velvet Delight',
    description: 'Classic red velvet with cream cheese frosting',
    category: 'Birthday',
    price: 799,
    availability: true,
    imageUrl: '/cakes/red-velvet.jpg',
  },
  {
    name: 'Chocolate Truffle',
    description: 'Rich dark chocolate layered with truffle ganache',
    category: 'Birthday',
    price: 899,
    availability: true,
    imageUrl: '/cakes/chocolate-truffle.jpg',
  },
  {
    name: 'Vanilla Wedding Tier',
    description: 'Three-tier vanilla sponge with buttercream florals',
    category: 'Wedding',
    price: 4999,
    availability: true,
    imageUrl: '/cakes/vanilla-wedding-tier.jpg',
  },
  {
    name: 'Blueberry Cupcake (Box of 6)',
    description: 'Soft cupcakes topped with blueberry compote',
    category: 'Cupcake',
    price: 349,
    availability: true,
    imageUrl: '/cakes/blueberry-cupcake.jpg',
  },
  {
    name: 'Butter Croissant Pastry',
    description: 'Flaky, buttery, freshly baked pastry',
    category: 'Pastry',
    price: 129,
    availability: true,
    imageUrl: '/cakes/butter-croissant.jpg',
  },
  {
    name: 'Custom Photo Cake',
    description: 'Personalized edible-print photo cake',
    category: 'Custom',
    price: 1199,
    availability: true,
    imageUrl: '/cakes/custom.jpg',
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log(`[seed] Connected to MongoDB at ${MONGO_URI}`);

    await Cake.deleteMany({});
    console.log('[seed] Cleared existing cakes');

    const inserted = await Cake.insertMany(cakes);
    console.log(`[seed] Inserted ${inserted.length} cakes`);
  } catch (err) {
    console.error('[seed] Failed to seed database:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seed();
