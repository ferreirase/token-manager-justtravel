# Token Management System API

## 1. Project Overview

A robust REST API for managing a fixed pool of 100 tokens. This system handles concurrent token requests, ensures exclusive allocation, maintains a complete usage history, and automatically recycles tokens after a 2-minute expiration period.

Key Features:
- **Fixed Pool**: Exactly 100 tokens, never created or destroyed.
- **Concurrency Safe**: Prevents race conditions using database-level locking.
- **Automatic Expiration**: Background job releases tokens after 120 seconds.
- **Smart Recycling**: Automatically frees the oldest active token when the pool is full.
- **Audit Trail**: Immutable history of every token usage.

## 2. Technology Stack

- **Framework**: [NestJS](https://nestjs.com/) (v10+) - Modular, scalable Node.js framework.
- **Language**: TypeScript (Strict Mode) - For type safety and maintainability.
- **Database**: PostgreSQL (v15+) - Relational database for ACID compliance.
- **ORM**: [Prisma](https://www.prisma.io/) (v5+) - Type-safe database client with migration tools.
- **Scheduling**: `@nestjs/schedule` - For the expiration background job.
- **Testing**: Jest - Unit testing framework.

## 3. Setup Instructions

### Prerequisites
- Node.js (v20+)
- Yarn package manager
- PostgreSQL database running locally or remote

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd token-manager-back
   ```

2. Install dependencies:
   ```bash
   yarn install
   ```

### Environment Configuration

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and set your database connection string:
   ```
   DATABASE_URL="postgresql://user:password@localhost:5432/token_db?schema=public"
   PORT=3000
   ```

### Database Setup

1. Run migrations to create tables:
   ```bash
   npx prisma migrate dev --name init
   ```

2. Seed the database with the initial 100 tokens:
   ```bash
   npx prisma db seed
   ```
   *Note: This script handles idempotency and will reset data if run again.*

### Starting the Application

- Development mode:
  ```bash
  yarn start:dev
  ```

- Production mode:
  ```bash
  yarn build
  yarn start:prod
  ```

The API will be available at `http://localhost:3000` (or configured PORT).

## 4. API Usage Examples

### 1. List Tokens
Get a paginated list of tokens. Supports filtering by status.

**Request:**
```bash
curl "http://localhost:3000/tokens?status=AVAILABLE"
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "tokenId": "uuid-string",
      "status": "AVAILABLE",
      "activeUserId": null,
      ...
    }
  ],
  "meta": { "total": 100, "available": 50, "active": 50 }
}
```

### 2. Claim Token (Main Feature)
Allocates a token to a user. If pool is full, recycles the oldest active token.

**Request:**
```bash
curl -X POST http://localhost:3000/tokens/claim \
  -H "Content-Type: application/json" \
  -d '{"userId": "123e4567-e89b-12d3-a456-426614174000"}'
```

**Response (200 OK):**
```json
{
  "tokenId": "uuid-string",
  "status": "ACTIVE",
  "activeUserId": "123e4567-e89b-12d3-a456-426614174000",
  "activatedAt": "2023-10-27T10:00:00.000Z",
  "expiresAt": "2023-10-27T10:02:00.000Z"
}
```

### 3. Get Token Details
Retrieve current state of a specific token.

**Request:**
```bash
curl http://localhost:3000/tokens/<token-uuid>
```

### 4. Get Token History
View usage history for a specific token.

**Request:**
```bash
curl "http://localhost:3000/tokens/<token-uuid>/history?limit=10&offset=0"
```

**Response (200 OK):**
```json
{
  "total": 5,
  "data": [
    {
      "userId": "user-uuid",
      "activatedAt": "...",
      "releasedAt": "...",
      "durationSeconds": 120
    }
  ]
}
```

### 5. Clear All Active Tokens (Admin)
Forcibly release all currently active tokens.

**Request:**
```bash
curl -X POST http://localhost:3000/tokens/clear-active
```

**Response (200 OK):**
```json
{
  "count": 42
}
```

## 5. Running Tests

Unit tests focus on the Service layer to validate business logic, edge cases (overflow), and atomic operations.

- Run unit tests:
  ```bash
  yarn test
  ```

- Run tests with coverage (Target: >80%):
  ```bash
  yarn test:cov
  ```

## 6. Architectural Decisions

- **NestJS**: Chosen for its structured, opinionated design which scales well. The Dependency Injection system makes testing and modularization straightforward.
- **Prisma**: Provides a type-safe interface to the database. We use **Interactive Transactions** (`$transaction`) combined with **Row-Level Locking** (`FOR UPDATE` in raw queries) to guarantee consistency during concurrent token claims.
- **Concurrency Handling**: The system assumes high contention. By locking specific rows (or filtering for available ones with lock), we prevent double-allocation (Race Condition #1). The overflow logic is also transactional to ensure we don't release a token that was just re-allocated.
- **Expiration Strategy**: A **Cron Job** (`@nestjs/schedule`) runs every 30 seconds. This is a robust "safety net" ensuring tokens are eventually released even if not manually cleared. We use batch updates (`updateMany`) for performance.

## 7. Limitations & Future Improvements

- **Scalability**: Currently runs on a single node. The database locking strategy works for multiple API instances, but the Cron job would run on all of them. For horizontal scaling, we'd need a distributed lock (e.g., Redis) or a dedicated worker service to ensure only one expiration job runs.
- **Authentication**: The API is currently public. Adding JWT authentication/guards would be the next step.
- **Real-time Updates**: Using WebSockets to notify clients when their token expires would improve UX.