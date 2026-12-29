const { getChannel, getExchange } = require('./rabbitmq');

const ROUTING_KEY = process.env.ORDER_COMPLETED_ROUTING_KEY || 'order.completed';

// Publishes the "order completed" event so the Notification Service
// can pick it up and send a confirmation. See docs/rabbitmq-event-contract.md
function publishOrderCompleted(order) {
  const channel = getChannel();
  if (!channel) {
    console.error(
      '[order-service] RabbitMQ channel unavailable — order.completed event NOT published for order',
      order._id
    );
    return false;
  }

  const event = {
    eventType: 'order.completed',
    eventVersion: 1,
    orderId: order._id.toString(),
    userId: order.userId,
    items: order.items,
    totalAmount: order.totalAmount,
    status: order.status,
    occurredAt: new Date().toISOString(),
  };

  channel.publish(getExchange(), ROUTING_KEY, Buffer.from(JSON.stringify(event)), {
    contentType: 'application/json',
    persistent: true,
  });

  console.log(`[order-service] Published order.completed event for order ${order._id}`);
  return true;
}

module.exports = publishOrderCompleted;
