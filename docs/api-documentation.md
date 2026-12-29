# Cake Delight — API Documentation

All frontend requests use the API Gateway at `/api`.
Protected endpoints require `Authorization: Bearer <JWT>`.

## User Account

### Register
`POST /api/users/register`

```json
{"username":"Sarthak","email":"sarthak@example.com","password":"secret123"}
```

### Login
`POST /api/users/login`

```json
{"email":"sarthak@example.com","password":"secret123"}
```

Returns `{ user, token }`.

### Current User
`GET /api/users/me`

Requires JWT.

## Catalog

- `GET /api/cakes`
- `GET /api/cakes?name=Chocolate&category=Birthday&minPrice=500&maxPrice=1500`

Catalog browsing is public.

## Basket

Protected by JWT. User identity comes from the verified JWT, not a URL parameter.

- `GET /api/basket`
- `POST /api/basket/items` body `{ cakeId, name, price, quantity }`
- `PUT /api/basket/items/:cakeId` body `{ quantity }`
- `DELETE /api/basket/items/:cakeId`

There is one active basket per authenticated user.

## Orders

- `POST /api/orders/checkout`
- `GET /api/orders`
- `GET /api/orders/detail/:orderId`
- `PATCH /api/orders/:orderId/status` body `{ status }`
- `GET /api/orders/verify-purchase/:orderId/:cakeId` (used by Rating Service)

New orders start as `CONFIRMED`.

Allowed lifecycle:
`CONFIRMED → PREPARING → DISPATCHED → OUT_FOR_DELIVERY → DELIVERED`

Cancellation is allowed only before delivery. Invalid transitions return HTTP 400.

## Ratings and Feedback

Public reads:
- `GET /api/ratings/:cakeId`
- `GET /api/ratings/:cakeId/average`

Authenticated writes:
- `POST /api/ratings` body `{ cakeId, score, comment }`
- `POST /api/ratings/feedback` body `{ orderId, cakeId, score, comment }`

Feedback is accepted only when the authenticated user owns the order, the cake exists in that order, and the order is `DELIVERED`.

## Notifications

Authenticated:
- `GET /api/notifications/:orderId`
- `GET /api/notifications/user`

## Health

- `GET /health` on each service.
