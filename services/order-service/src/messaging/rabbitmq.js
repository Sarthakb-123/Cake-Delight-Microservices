const amqp = require('amqplib');

const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://localhost:5672';
const EXCHANGE = process.env.ORDER_EVENTS_EXCHANGE || 'order_events';

let channel = null;
let connection = null;

// Connects to RabbitMQ with basic retry, since the broker container
// may start slightly after this service in docker-compose/Kubernetes.
async function connectRabbitMQ(retries = 10, delayMs = 3000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      connection = await amqp.connect(RABBITMQ_URL);
      channel = await connection.createChannel();
      await channel.assertExchange(EXCHANGE, 'topic', { durable: true });

      connection.on('close', () => {
        console.error('[order-service] RabbitMQ connection closed. Retrying...');
        channel = null;
        setTimeout(() => connectRabbitMQ(), delayMs);
      });

      console.log(`[order-service] Connected to RabbitMQ at ${RABBITMQ_URL}`);
      return channel;
    } catch (err) {
      console.error(
        `[order-service] RabbitMQ connection attempt ${attempt}/${retries} failed: ${err.message}`
      );
      if (attempt === retries) {
        console.error('[order-service] Giving up on RabbitMQ connection.');
        return null;
      }
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

function getChannel() {
  return channel;
}

function getExchange() {
  return EXCHANGE;
}

module.exports = { connectRabbitMQ, getChannel, getExchange };
