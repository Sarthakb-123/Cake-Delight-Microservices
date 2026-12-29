const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, index: true },
    userId: { type: String, required: true },
    channel: {
      type: String,
      enum: ['EMAIL', 'SMS', 'IN_APP'],
      default: 'IN_APP',
    },
    message: { type: String, required: true },
    deliveryStatus: {
      type: String,
      enum: ['PENDING', 'SENT', 'FAILED'],
      default: 'PENDING',
    },
    sentAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
