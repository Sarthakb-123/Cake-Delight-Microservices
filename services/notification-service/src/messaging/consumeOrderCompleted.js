const amqp = require('amqplib');
const Notification = require('../models/Notification');
const sendNotification = require('./notifier');

const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://localhost:5672';
const EXCHANGE = process.env.ORDER_EVENTS_EXCHANGE || 'order_events';
const COMPLETED_KEY = process.env.ORDER_COMPLETED_ROUTING_KEY || 'order.completed';
const STATUS_KEY = process.env.ORDER_STATUS_CHANGED_ROUTING_KEY || 'order.status.changed';
const QUEUE = process.env.NOTIFICATION_QUEUE || 'notification.order_completed';

function buildMessage(event) {
  if (event.eventType === 'order.status.changed') {
    const labels = {
      CONFIRMED: 'confirmed',
      PREPARING: 'being prepared',
      DISPATCHED: 'dispatched',
      OUT_FOR_DELIVERY: 'out for delivery',
      DELIVERED: 'delivered',
      CANCELLED: 'cancelled',
    };
    return `Cake Delight order ${event.orderId} is now ${labels[event.status] || event.status}.`;
  }
  return `Hi! Your Cake Delight order ${event.orderId} for a total of ${event.totalAmount} has been confirmed.`;
}

async function processEvent(event) {
  const message = buildMessage(event);
  for (const channelName of ['EMAIL', 'SMS']) {
    const notification = await Notification.create({
      orderId: event.orderId,
      userId: event.userId,
      channel: channelName,
      message,
      deliveryStatus: 'PENDING',
    });
    const result = await sendNotification({ channel: channelName, message });
    notification.deliveryStatus = result.success ? 'SENT' : 'FAILED';
    notification.sentAt = new Date();
    await notification.save();
  }
}

async function consumeOrderCompleted(retries = 10, delayMs = 3000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const connection = await amqp.connect(RABBITMQ_URL);
      const channel = await connection.createChannel();
      await channel.assertExchange(EXCHANGE, 'topic', { durable: true });
      await channel.assertQueue(QUEUE, { durable: true });
      await channel.bindQueue(QUEUE, EXCHANGE, COMPLETED_KEY);
      await channel.bindQueue(QUEUE, EXCHANGE, STATUS_KEY);
      await channel.prefetch(1);

      console.log(`[notification-service] Listening for "${COMPLETED_KEY}" and "${STATUS_KEY}" on queue "${QUEUE}"`);

      channel.consume(QUEUE, async (msg) => {
        if (!msg) return;
        try {
          const event = JSON.parse(msg.content.toString());
          console.log(`[notification-service] Received ${event.eventType} for order ${event.orderId}`);
          await processEvent(event);
          channel.ack(msg);
        } catch (err) {
          console.error('[notification-service] Failed to process message:', err.message);
          channel.nack(msg, false, false);
        }
      });

      connection.on('close', () => {
        console.error('[notification-service] RabbitMQ connection closed. Retrying...');
        setTimeout(() => consumeOrderCompleted(), delayMs);
      });
      return;
    } catch (err) {
      console.error(`[notification-service] RabbitMQ connection attempt ${attempt}/${retries} failed: ${err.message}`);
      if (attempt === retries) {
        console.error('[notification-service] Giving up on RabbitMQ connection.');
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

module.exports = consumeOrderCompleted;
