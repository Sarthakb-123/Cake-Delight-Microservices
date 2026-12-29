# Cake Delight — Setup Instructions

## Docker Compose

1. Copy `.env.example` to `.env`.
2. Optionally change `JWT_SECRET` to a private value.
3. From the project root run:

```bash
docker compose up --build
```

Open the frontend at `http://localhost:8080` and RabbitMQ management UI at `http://localhost:15672` (`guest` / `guest` for the default local broker configuration).

The services use:
- Gateway: 5000
- Catalog: 5001
- Order: 5002
- Rating: 5003
- Notification: 5004
- User: 5005

## Local development

Start MongoDB and RabbitMQ, then run each Node service with `npm install` followed by `npm start`. Set service URLs and JWT environment variables as documented in each `.env.example`.

## Kubernetes / Minikube

Build or load these images into the Minikube runtime:

- `cake-delight/user-service:latest`
- `cake-delight/catalog-service:latest`
- `cake-delight/order-service:latest`
- `cake-delight/rating-service:latest`
- `cake-delight/notification-service:latest`
- `cake-delight/api-gateway:latest`
- `cake-delight/frontend:latest`

Apply the manifests in `k8s/` in numeric order. The authentication secret is in `10-auth-secrets.yaml` and the User Service is in `11-user-service.yaml`.

## End-to-end demo

1. Register a user.
2. Login and verify the username appears in the navbar.
3. Browse/filter cakes without authentication.
4. Add cakes to the basket and verify item count + total in the navbar.
5. Checkout and verify the order starts as `CONFIRMED`.
6. Advance status using the authenticated order status API through the valid state machine.
7. Verify each status creates a RabbitMQ event and a Notification Service record.
8. Reach `DELIVERED`.
9. Submit rating + comments for a purchased cake through the feedback form.
10. Verify average ratings and notification status.
