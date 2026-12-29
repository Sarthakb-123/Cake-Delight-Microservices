const crypto = require('crypto');
const { getChannel, getExchange } = require('./rabbitmq');

const ROUTING_KEY = process.env.ORDER_STATUS_CHANGED_ROUTING_KEY || 'order.status.changed';

function publishOrderStatusChanged(order, previousStatus = null, source = 'SYSTEM') {
  const channel = getChannel();
  if (!channel) {
    console.error('[order-service] RabbitMQ channel unavailable — order.status.changed not published');
    return false;
  }

  const event = {
    eventId: crypto.randomUUID(),
    eventType: 'order.status.changed',
    eventVersion: 1,
    orderId: order._id.toString(),
    userId: order.userId,
    status: order.status,
    previousStatus,
    totalAmount: order.totalAmount,
    items: order.items,
    source,
    occurredAt: new Date().toISOString(),
  };

  channel.publish(getExchange(), ROUTING_KEY, Buffer.from(JSON.stringify(event)), {
    contentType: 'application/json',
    persistent: true,
    messageId: event.eventId,
  });

  console.log(`[order-service] Published order.status.changed for order ${order._id}: ${previousStatus || 'NEW'} -> ${order.status}`);
  return true;
}

module.exports = publishOrderStatusChanged;
