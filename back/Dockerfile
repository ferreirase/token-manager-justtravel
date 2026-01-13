# Stage 1: Builder
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package.json and yarn.lock to install dependencies
COPY package.json yarn.lock ./

# Install dependencies
RUN yarn install --frozen-lockfile

# Copy the rest of the application code
COPY . .

# Build the NestJS application
RUN yarn build

# Stage 2: Production
FROM node:20-alpine AS production

WORKDIR /app

# Copy package.json and yarn.lock (only if production dependencies differ substantially from dev dependencies)
# For NestJS, often devDependencies are needed for the build step, but not runtime.
# Here, we will copy only production dependencies as defined by yarn install --prod.
COPY package.json yarn.lock ./

# Install only production dependencies
RUN yarn install --frozen-lockfile --prod --ignore-optional

# Copy build artifacts from the builder stage
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/.env.example ./

# Expose the port the app runs on
EXPOSE 3000

# Set environment variables
ENV NODE_ENV=production

# Command to run the application
CMD [ "node", "dist/main" ]
