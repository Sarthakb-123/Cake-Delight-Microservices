# Cake Delight — RabbitMQ Event Contracts

Exchange: `order_events` (topic, durable)

## `order.completed`

Published at checkout to preserve the existing order-confirmation flow.

```json
{
  "eventType":"order.completed",
  "eventVersion":1,
  "orderId":"...",
  "userId":"...",
  "items":[],
  "totalAmount":1200,
  "status":"CONFIRMED",
  "occurredAt":"..."
}
```

## `order.status.changed`

Published whenever an existing order changes status after checkout.

```json
{
  "eventId":"uuid",
  "eventType":"order.status.changed",
  "eventVersion":1,
  "orderId":"...",
  "userId":"...",
  "status":"PREPARING",
  "previousStatus":"CONFIRMED",
  "totalAmount":1200,
  "items":[],
  "source":"STATUS_API",
  "occurredAt":"..."
}
```

The Notification Service binds to both routing keys and records mock/real delivery status.
