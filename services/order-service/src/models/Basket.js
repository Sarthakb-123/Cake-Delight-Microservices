const mongoose = require('mongoose');

const basketItemSchema = new mongoose.Schema(
  {
    cakeId: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, default: 1 },
  },
  { _id: false }
);

const basketSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    items: [basketItemSchema],
  },
  { timestamps: true }
);

basketSchema.virtual('total').get(function () {
  return this.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
});

basketSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Basket', basketSchema);
