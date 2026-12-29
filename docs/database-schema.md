# Cake Delight — Database Schema

## User Service (`user_db`)

`User`
- `_id`
- `username` (unique)
- `email` (unique)
- `passwordHash`
- `accountStatus` (`ACTIVE` / `DISABLED`)
- `createdAt`, `updatedAt`

## Catalog Service (`catalog_db`)

`Cake` contains the existing cake catalog fields including name, category, price, description, image URL and availability.

## Order Service (`order_db`)

`Basket`
- `userId` (indexed)
- `items[]`: cakeId, name, price, quantity
- timestamps

One basket is created per authenticated user.

`Order`
- `userId`
- `items[]`
- `totalAmount`
- `status`: CONFIRMED, PREPARING, DISPATCHED, OUT_FOR_DELIVERY, DELIVERED, CANCELLED
- `statusHistory[]`: previousStatus, newStatus, changedAt, changedBy, source
- timestamps

## Rating Service (`rating_db`)

`Rating`
- `cakeId`
- `userId`
- `orderId` (present for purchase feedback)
- `score` (1–5)
- `comment`
- timestamps

A unique index prevents duplicate user/cake ratings.

## Notification Service (`notification_db`)

`Notification`
- `orderId`
- `userId`
- `channel`
- `message`
- `deliveryStatus`
- `sentAt`
- timestamps
