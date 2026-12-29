# Orders Service

A NestJS microservice that manages orders and reacts to order and payment events over Kafka.

## Stack

NestJS · KafkaJS · PostgreSQL with Prisma 7 · Redis caching · Terminus health checks · Node 24

## Architecture

```mermaid
flowchart LR
  P[Other services] -- order.created / order.updated --> K[(Kafka)]
  K --> O[Orders Service]
  O -- published events --> K
  O --> DB[(PostgreSQL)]
  O --> R[(Redis)]
  M[Monitoring] -- /health, /metrics --> O
```

The service runs an HTTP server and a Kafka consumer (group `orders-service-consumer-server`).

## HTTP endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/` | App root |
| GET | `/health` | Health checks |
| GET | `/metrics` | Metrics |

## Kafka events

| Topic | Purpose |
|---|---|
| `order.created` | Handles a new order |
| `order.updated` | Handles a payment result and marks the order `PAID` |

Expected `order.updated` payload:

```json
{
  "status": "success",
  "message": {
    "orderId": "uuid",
    "userId": "customer-id",
    "amount": 149.5,
    "verified": true
  }
}
```

An order is marked paid only when `status` is `success` and `verified` is `true`.

## Getting started

You need Node 24, PostgreSQL, Redis and Kafka.

```bash
npm ci
npx prisma generate
npx prisma migrate deploy
npm run start:dev
```

Create the Kafka topics first if your broker doesn't create them automatically.

## Configuration

| Variable | Example |
|---|---|
| `DATABASE_URL` | `postgresql://user:password@localhost:5432/orders` |
| `REDIS_URL` | `redis://localhost:6379` |
| `KAFKA_BROKERS` | `localhost:9092` |
| `PORT` | `3000` |

Never commit `.env` files.

## Project layout

```text
src/orders/              controller and order logic
src/kafka/               event producer
src/prisma/              schema and database service
src/generated/prisma/    generated client (not committed)
```

The Prisma schema is at `src/prisma/schema.prisma`. Its `output` must be `../generated/prisma`.

## Commands

| Command | Does |
|---|---|
| `npm run build` | Compiles the app |
| `npm run start:prod` | Runs the compiled app |
| `npx eslint "{src,test}/**/*.ts"` | Lints |
| `npm test` | Unit tests |

## CI

`.github/workflows/ci.yml` lints, builds, applies migrations, starts the app and calls `/health`. It also runs `npm audit`, Gitleaks and CodeQL. Unit and end-to-end tests are currently commented out.

## Troubleshooting

| Error | Fix |
|---|---|
| Cannot find `generated/prisma/client.js` | Check the schema `output` path, then regenerate |
| `UNKNOWN_TOPIC_OR_PARTITION` | Create every subscribed topic |
| Health check can't connect | Make sure the app and the check use the same port |