# Token Manager API

A token management system API built with NestJS and PostgreSQL that handles a fixed pool of 100 unique tokens, managing their lifecycle from allocation to automatic expiration, maintaining usage history, and ensuring concurrent operations are handled safely.

## Table of Contents
- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Database Schema](#database-schema)
- [Development](#development)
- [Testing](#testing)
- [Docker Setup](#docker-setup)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

## Overview

The Token Manager API provides a robust solution for managing a fixed pool of 100 unique tokens. It ensures safe concurrent access, automatic token expiration, and comprehensive usage tracking. The system is designed to handle high-concurrency scenarios while maintaining data integrity.

## Features

- **Token Pool Management**: Manages a fixed pool of 100 unique tokens
- **Safe Concurrent Access**: Uses database transactions and row-level locking to prevent race conditions
- **Automatic Expiration**: Tokens automatically expire after 2 minutes of being claimed
- **Token History**: Maintains complete audit trail of token usage
- **Admin Operations**: Administrative endpoint to clear all active tokens
- **Flexible Filtering**: Filter tokens by status (AVAILABLE/ACTIVE)
- **Comprehensive Logging**: Professional logging with Pino
- **Health Checks**: Built-in health check endpoints
- **Environment Configuration**: Flexible environment-based configuration

## Architecture

### Tech Stack
- **Framework**: NestJS (v10+)
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Logging**: Pino
- **Scheduling**: @nestjs/schedule
- **Validation**: class-validator, class-transformer

### Project Structure
```
src/
├── app.module.ts              # Main application module
├── main.ts                    # Application bootstrap
├── common/                    # Shared utilities
│   ├── filters/              # Global exception filters
│   ├── pipes/                # Global pipes
│   ├── services/             # Shared services
│   └── dto/                  # Shared DTOs
└── tokens/                   # Token management feature
    ├── tokens.module.ts      # Token feature module
    ├── tokens.service.ts     # Business logic
    ├── tokens.controller.ts  # API endpoints
    ├── tokens.repository.ts  # Database operations
    └── dto/                  # Token-specific DTOs
        └── claim-token.dto.ts
```

### Key Components
- **TokensService**: Core business logic for token management
- **TokensRepository**: Database abstraction layer
- **TokensController**: REST API endpoints
- **PrismaService**: Database connection management
- **HttpExceptionFilter**: Global error handling
- **ValidationPipe**: Global input validation

## Prerequisites

- Node.js (v18 or higher)
- npm (v8 or higher)
- PostgreSQL (v12 or higher)
- Docker and Docker Compose (for containerized deployment)

## Installation

### Manual Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd token-manager/back
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your database configuration
```

4. Generate Prisma client:
```bash
npx prisma generate
```

5. Run database migrations:
```bash
npx prisma migrate dev
```

6. Seed the database (optional):
```bash
npx prisma db seed
```

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Application port | 3000 |
| `DATABASE_URL` | PostgreSQL connection string | - |
| `NODE_ENV` | Environment mode | development |

### Example .env file
```env
PORT=3000
DATABASE_URL="postgresql://user:password@localhost:5432/token_manager_db"
NODE_ENV=development
```

## Running the Application

### Development Mode
```bash
# Start in development mode with hot reload
npm run start:dev

# The application will be available at http://localhost:3000
```

### Production Mode
```bash
# Build the application
npm run build

# Start the built application
npm run start:prod
```

### Using PM2 (Production)
```bash
# Install PM2 globally
npm install -g pm2

# Start with PM2
pm2 start dist/main.js --name "token-manager"

# Monitor the application
pm2 monit
```

## API Endpoints

### Token Management

#### Claim a Token
- **Endpoint**: `POST /tokens/claim`
- **Description**: Claims an available token for the given user
- **Request Body**:
```json
{
  "userId": "uuid-v4-string"
}
```
- **Response**: Token object with status and user information
- **Status Codes**: 
  - 200: Successfully claimed
  - 400: Invalid userId format
  - 409: No available tokens (all are active)

#### List All Tokens
- **Endpoint**: `GET /tokens`
- **Description**: Lists all tokens with optional status filtering
- **Query Parameters**:
  - `status` (optional): Filter by status (AVAILABLE/ACTIVE)
- **Response**: Array of token objects
- **Status Codes**: 200

#### Get Token Detail
- **Endpoint**: `GET /tokens/:tokenId`
- **Description**: Gets details of a specific token
- **Path Parameter**: `tokenId` (UUID)
- **Response**: Token object
- **Status Codes**:
  - 200: Success
  - 400: Invalid tokenId format
  - 404: Token not found

#### Get Token History
- **Endpoint**: `GET /tokens/:tokenId/history`
- **Description**: Gets usage history for a specific token
- **Path Parameter**: `tokenId` (UUID)
- **Response**: Array of history entries
- **Status Codes**:
  - 200: Success
  - 400: Invalid tokenId format
  - 404: Token not found

#### Clear Active Tokens (Admin)
- **Endpoint**: `POST /tokens/clear-active`
- **Description**: Releases all active tokens (administrative operation)
- **Response**:
```json
{
  "message": "X active tokens have been released."
}
```
- **Status Codes**: 200

## Database Schema

### Tables

#### Token Table
| Column | Type | Description |
|--------|------|-------------|
| `tokenId` | UUID | Primary key, unique token identifier |
| `state` | Enum (AVAILABLE/AUTO) | Current state of the token |
| `currentUserId` | UUID (nullable) | User currently holding the token |
| `claimedAt` | DateTime (nullable) | Time when token was claimed |
| `expiresAt` | DateTime (nullable) | Time when token expires |

#### TokenHistoryEntry Table
| Column | Type | Description |
|--------|------|-------------|
| `historyId` | UUID | Primary key, unique history entry identifier |
| `tokenId` | UUID | Foreign key referencing Token |
| `userId` | UUID | User who activated the token |
| `activationTimestamp` | DateTime | Time when token was activated |
| `releaseTimestamp` | DateTime (nullable) | Time when token was released |

### Indexes
- `tokens.state`: For efficient filtering by status
- `tokens.tokenId`: Primary key index
- `token_history_entry.tokenId`: For efficient history queries
- `token_history_entry.activationTimestamp DESC`: For chronological history retrieval

## Development

### Project Setup
1. Fork and clone the repository
2. Install dependencies: `npm install`
3. Set up PostgreSQL database
4. Configure environment variables
5. Generate Prisma client: `npx prisma generate`
6. Run migrations: `npx prisma migrate dev`

### Code Structure
- **Services**: Business logic goes in service files
- **Controllers**: HTTP request/response handling
- **Repositories**: Database operations abstraction
- **DTOs**: Data Transfer Objects for validation
- **Filters**: Global exception handling
- **Pipes**: Input validation and transformation

### Naming Conventions
- **Services**: `serviceName.service.ts`
- **Controllers**: `controllerName.controller.ts`
- **Repositories**: `entityName.repository.ts`
- **DTOs**: `entityName.dto.ts`
- **Modules**: `featureName.module.ts`

### Code Quality
- Follow TypeScript best practices
- Use meaningful variable and function names
- Write comprehensive JSDoc comments for public methods
- Maintain consistent code formatting
- Follow SOLID principles

## Testing

### Running Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:cov

# Run end-to-end tests
npm run test:e2e
```

### Test Structure
- **Unit Tests**: Test individual service methods
- **Integration Tests**: Test service-controller interactions
- **API Tests**: Test actual API endpoints

### Test Coverage
- Target: 80%+ coverage for service layer
- Focus on business logic and edge cases
- Mock external dependencies appropriately

## Docker Setup

### Production Deployment
```bash
# Build and start production containers
docker-compose up --build

# Or run in detached mode
docker-compose up --build -d
```

### Development Deployment
```bash
# Build and start development containers with hot-reload
docker-compose -f docker-compose.dev.yml up --build

# Or run in detached mode
docker-compose -f docker-compose.dev.yml up --build -d
```

### Docker Compose Services
- **api**: NestJS application (port 3000)
- **db**: PostgreSQL database (port 5432)
- **pgadmin**: Database administration tool (port 5050, optional)

## Deployment

### Production Deployment Checklist
- [ ] Set `NODE_ENV=production`
- [ ] Configure proper database connection
- [ ] Set up monitoring and logging
- [ ] Configure SSL/TLS certificates
- [ ] Set up backup strategy
- [ ] Configure reverse proxy (nginx, Apache)
- [ ] Set up health checks
- [ ] Configure environment-specific settings

### Environment-Specific Configurations
- **Development**: Hot reload, detailed logging, no minification
- **Staging**: Similar to production but with more verbose logging
- **Production**: Optimized builds, minimal logging, security hardening

## Troubleshooting

### Common Issues

#### Database Connection Issues
- Verify `DATABASE_URL` is correctly configured
- Ensure PostgreSQL is running and accessible
- Check firewall settings if connecting remotely

#### Migration Issues
- Run `npx prisma migrate reset` to reset the database
- Check migration files for syntax errors
- Ensure database user has proper permissions

#### Token Claim Race Conditions
- The system uses row-level locking to prevent race conditions
- If experiencing issues, verify database transaction isolation level
- Check that the cron job for expiration isn't interfering

#### Memory Issues
- Monitor application memory usage
- Consider increasing Node.js heap size if needed
- Implement proper cleanup for temporary data

### Debugging Tips
- Enable detailed logging in development
- Use Prisma Studio for database inspection: `npx prisma studio`
- Monitor application performance with PM2
- Check Docker container logs: `docker-compose logs -f`

## Contributing

### Getting Started
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Add tests if applicable
5. Run the test suite: `npm test`
6. Commit your changes: `git commit -m 'Add amazing feature'`
7. Push to the branch: `git push origin feature/amazing-feature`
8. Open a Pull Request

### Code Guidelines
- Write tests for new features
- Follow existing code style
- Document public APIs
- Update documentation as needed
- Keep commits small and focused

### Pull Request Process
- Describe the changes and why they're needed
- Reference any related issues
- Ensure all tests pass
- Include screenshots if UI changes are involved
- Request reviews from maintainers

## License

MIT License

Copyright (c) 2026 Token Manager Team

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.