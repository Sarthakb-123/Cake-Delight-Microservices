# Cake Delight — Cloud-Native Microservices Capstone

Cake Delight is a cloud-native microservices-based cake ordering application. Users can register and log in, browse and filter cakes, manage a user-specific basket, place orders, track order status, submit ratings and feedback, and receive order/status notifications.

## Features

- User registration and JWT-based login
- Authenticated username display
- Cake catalog with local cake images
- Filtering by name, category and price
- User-specific shopping basket
- Basket item count and total
- Add, update and remove basket items
- Checkout and order creation
- Order status tracking and status history
- Ratings and post-purchase feedback
- RabbitMQ-based order/status events
- Notification service
- Docker and Docker Compose deployment
- Kubernetes/Minikube deployment

## Architecture

```text
                         +----------------+
                         |    Frontend    |
                         | React + Vite   |
                         +-------+--------+
                                 |
                                 v
                         +----------------+
                         |  API Gateway   |
                         |    Express     |
                         +-------+--------+
                                 |
          +----------------------+----------------------+
          |                      |                      |
          v                      v                      v
   +-------------+        +-------------+        +-------------+
   | User        |        | Catalog     |        | Order       |
   | Service     |        | Service     |        | Service     |
   +------+------+        +------+------+        +------+------+
          |                      |                      |
       MongoDB                MongoDB                MongoDB
                                                        |
                                                        v
                                                 +-------------+
                                                 |  RabbitMQ   |
                                                 +------+------+
                                                        |
                                                        v
                                                 +-------------+
                                                 | Notification|
                                                 | Service     |
                                                 +-------------+

                         +----------------+
                         | Rating/        |
                         | Feedback      |
                         | Service       |
                         +-------+--------+
                                 |
                              MongoDB
```

## Microservices

| Component | Directory | Port | Responsibility |
|---|---|---:|---|
| Frontend | `frontend/` | 8080 | React user interface |
| API Gateway | `api-gateway/` | 5000 | API entry point and JWT validation |
| Catalog Service | `services/catalog-service/` | 5001 | Cakes and catalog operations |
| Order Service | `services/order-service/` | 5002 | Basket, checkout and orders |
| Rating Service | `services/rating-service/` | 5003 | Ratings and feedback |
| Notification Service | `services/notification-service/` | 5004 | Notifications and RabbitMQ consumers |
| User Service | `services/user-service/` | 5005 | Registration, login and user identity |
| MongoDB | infrastructure | 27017 | Service data |
| RabbitMQ | infrastructure | 5672 | Event messaging |
| RabbitMQ Management | infrastructure | 15672 | RabbitMQ management UI |

## Technology Stack

- React / Vite
- Node.js / Express
- MongoDB / Mongoose
- JWT / bcrypt
- RabbitMQ
- Nodemailer / notification integrations
- Docker / Docker Compose
- Kubernetes / Minikube

## Project Structure

```text
SarthaBahuguna_CApstonePRoject_Cohort2/
├── api-gateway/
├── frontend/
│   └── public/
│       └── cakes/
├── services/
│   ├── user-service/
│   ├── catalog-service/
│   ├── order-service/
│   ├── rating-service/
│   └── notification-service/
├── k8s/
├── docs/
├── docker-compose.yml
├── .env.example
└── README.md
```

## Docker Compose

### Prerequisites

- Docker
- Docker Compose

Verify:

```bash
docker --version
docker compose version
```

### Start

From the project root:

```bash
docker compose up --build
```

Open:

```text
http://localhost:8080
```

RabbitMQ Management:

```text
http://localhost:15672
```

Local RabbitMQ credentials:

```text
Username: guest
Password: guest
```

### Stop

```bash
docker compose down
```

## Catalog Seed Data

The catalog contains six cakes with local image assets stored in:

```text
frontend/public/cakes/
```

The seed data references:

```text
/cakes/red-velvet.jpg
/cakes/chocolate-truffle.jpg
/cakes/black-forest.jpg
/cakes/butterscotch.jpg
/cakes/strawberry.jpg
/cakes/custom.jpg
```

For Docker Compose:

```bash
docker compose run --rm catalog-service node src/seed/seed.js
```

## Kubernetes / Minikube

### Prerequisites

```bash
docker --version
kubectl version --client
minikube version
```

Start Minikube:

```bash
minikube start --driver=docker
```

Verify:

```bash
minikube status
kubectl get nodes
```

### Build and Load Application Images

The Kubernetes manifests use these image names:

```text
cake-delight/api-gateway:latest
cake-delight/catalog-service:latest
cake-delight/frontend:latest
cake-delight/notification-service:latest
cake-delight/order-service:latest
cake-delight/rating-service:latest
cake-delight/user-service:latest
```

If the images were built by Docker Compose, tag them:

```bash
docker tag sarthabahuguna_capstoneproject_cohort2-api-gateway:latest cake-delight/api-gateway:latest
docker tag sarthabahuguna_capstoneproject_cohort2-catalog-service:latest cake-delight/catalog-service:latest
docker tag sarthabahuguna_capstoneproject_cohort2-frontend:latest cake-delight/frontend:latest
docker tag sarthabahuguna_capstoneproject_cohort2-notification-service:latest cake-delight/notification-service:latest
docker tag sarthabahuguna_capstoneproject_cohort2-order-service:latest cake-delight/order-service:latest
docker tag sarthabahuguna_capstoneproject_cohort2-rating-service:latest cake-delight/rating-service:latest
docker tag sarthabahuguna_capstoneproject_cohort2-user-service:latest cake-delight/user-service:latest
```

Load them into Minikube:

```bash
minikube image load cake-delight/api-gateway:latest
minikube image load cake-delight/catalog-service:latest
minikube image load cake-delight/frontend:latest
minikube image load cake-delight/notification-service:latest
minikube image load cake-delight/order-service:latest
minikube image load cake-delight/rating-service:latest
minikube image load cake-delight/user-service:latest
```

### Deploy

```bash
kubectl apply -f k8s/
```

Check:

```bash
kubectl get pods -n cake-delight
kubectl get svc -n cake-delight
```

Application pods should reach:

```text
1/1 Running
```

### Seed the Kubernetes Catalog

Find the catalog pod:

```bash
kubectl get pods -n cake-delight | grep catalog
```

Then:

```bash
POD=$(kubectl get pods -n cake-delight -l app=catalog-service -o jsonpath='{.items[0].metadata.name}')
kubectl exec -n cake-delight -it $POD -- node src/seed/seed.js
```

### Open the Kubernetes Frontend

```bash
minikube service frontend -n cake-delight --url
```

Open the returned URL in a browser.

## Authentication Flow

1. User registers.
2. User logs in.
3. User Service validates credentials and generates a JWT.
4. Frontend sends the JWT as a Bearer token.
5. API Gateway validates the JWT.
6. Gateway derives the authenticated user ID.
7. Downstream services use the authenticated user identity.

## Order Status Flow

```text
CONFIRMED
    ↓
PREPARING
    ↓
DISPATCHED
    ↓
OUT_FOR_DELIVERY
    ↓
DELIVERED
```

Order status history is stored with the order.

Status and completion events are published through RabbitMQ:

```text
order.status.changed
order.completed
```

## Notification Flow

```text
Order Service
     |
     | order.completed / order.status.changed
     v
  RabbitMQ
     |
     v
Notification Service
     |
     +---- Email
     |
     +---- SMS / mock notification
```

## Ratings and Feedback

Users can submit ratings and feedback for purchased cakes. Feedback is associated with the authenticated user, order and cake.

## Documentation

Additional documentation is available in:

```text
docs/architecture.md
docs/api-documentation.md
docs/database-schema.md
docs/rabbitmq-event-contract.md
docs/setup-instructions.md
docs/postman_collection.json
```

## End-to-End Demo Flow

1. Start the application.
2. Register a user.
3. Log in.
4. Browse cakes.
5. Filter the catalog.
6. Add cakes to the basket.
7. Verify basket count and total.
8. Update/remove basket items.
9. Checkout.
10. Open My Orders.
11. Verify `CONFIRMED` status and status history.
12. Progress the order through its status flow.
13. Verify notification events.
14. Complete the order.
15. Submit rating and feedback.

## Environment Configuration

Example environment configuration is provided in `.env.example` and service-specific `.env.example` files.

For the capstone/demo environment, the included demonstration configuration can be used. Real credentials should not be committed to source control.

## Submission Contents

The project includes:

- Microservices source code
- React frontend
- API Gateway
- User, Catalog, Order, Rating and Notification services
- Dockerfiles
- Docker Compose configuration
- Kubernetes manifests
- MongoDB and RabbitMQ configuration
- Seed data
- Local cake image assets
- API documentation
- Architecture documentation
- Database schema documentation
- RabbitMQ event contract
- Postman collection
- Setup and execution instructions

## Author

**Sarthak Bahuguna**

Cloud-Native Microservices Engineering Capstone
