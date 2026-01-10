# Token Manager API - Docker Setup

This project includes Docker configurations for both production and development environments.

## Prerequisites

- Docker Engine (v20.10.0 or later)
- Docker Compose (v2.0.0 or later)

## Production Setup

To run the application in production mode:

```bash
# Navigate to the back directory
cd back

# Build and start the containers
docker-compose up --build

# Or run in detached mode
docker-compose up --build -d
```

The application will be available at `http://localhost:3000`

## Development Setup

To run the application in development mode with hot reloading:

```bash
# Navigate to the back directory
cd back

# Build and start the development containers
docker-compose -f docker-compose.dev.yml up --build

# Or run in detached mode
docker-compose -f docker-compose.dev.yml up --build -d
```

## Database Access

- PostgreSQL: `localhost:5432`
- PgAdmin: `http://localhost:5050` (credentials: admin@example.com / admin)

## Service Details

- **api**: The NestJS application running on port 3000
- **db**: PostgreSQL database running on port 5432
- **pgadmin**: PgAdmin interface running on port 5050 (optional)

## Environment Variables

The following environment variables are configured in the docker-compose files:

- `DATABASE_URL`: Connection string for the PostgreSQL database
- `NODE_ENV`: Environment mode (production/development)

## Useful Commands

```bash
# View logs
docker-compose logs -f api

# Execute commands in the container
docker-compose exec api sh

# Run database migrations (if needed)
docker-compose exec api npx prisma migrate dev

# Stop all services
docker-compose down

# Stop all services and remove volumes
docker-compose down -v
```

## Health Checks

Both the API and database services have health checks configured:
- API: Checks the `/health` endpoint
- Database: Uses `pg_isready` to check PostgreSQL status