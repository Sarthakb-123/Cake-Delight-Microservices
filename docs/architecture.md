# Cake Delight — Architecture

## 1. Overview

Cake Delight is a cloud-native microservices application. The React frontend uses the API Gateway as its single backend entry point. Each business service owns its capability and logical MongoDB database.

## 2. Components

| Component | Responsibility | Port |
|---|---|---:|
| Frontend | Browse cakes, authentication, basket, checkout, orders, ratings and feedback | 8080/80 |
| API Gateway | Routing, CORS and JWT validation for protected operations | 5000 |
| User Service | Registration, login, password hashing and user profile | 5005 |
| Catalog Service | Cake catalog and filtering | 5001 |
| Order Service | Basket, checkout, order lifecycle and status history | 5002 |
| Rating Service | Product ratings, averages and purchase feedback | 5003 |
| Notification Service | RabbitMQ event consumer and notification delivery status | 5004 |
| MongoDB | Logical database per service | 27017 |
| RabbitMQ | Event bus | 5672 / 15672 |

## 3. Authentication Flow

1. User registers or logs in through `POST /api/users/register` or `POST /api/users/login`.
2. User Service hashes passwords with bcrypt and returns a JWT.
3. Frontend stores the JWT and sends `Authorization: Bearer <token>` to the Gateway.
4. Gateway validates the JWT and derives the user ID from the verified `sub` claim.
5. Gateway removes any client-supplied `x-user-id` and injects its own verified `x-user-id` header for downstream services.
6. Basket, orders, feedback, ratings and notifications therefore use the authenticated identity rather than a random browser ID.

## 4. Service Communication

- Frontend → Gateway: synchronous REST.
- Gateway → services: synchronous REST.
- Order Service → RabbitMQ: asynchronous order events.
- RabbitMQ → Notification Service: asynchronous notification processing.
- Rating Service → Order Service: synchronous purchase verification before accepting post-purchase feedback.

## 5. Order Lifecycle

`CONFIRMED → PREPARING → DISPATCHED → OUT_FOR_DELIVERY → DELIVERED`

Cancellation is permitted before delivery according to the transition map in the Order Service. Invalid transitions return HTTP 400. Each transition is recorded in `statusHistory` and publishes `order.status.changed`.

## 6. Reliability

Services expose `/health` for Kubernetes probes. RabbitMQ publishers/consumers retry connections. Notification delivery falls back to mock email/SMS logging when external credentials are not configured.
