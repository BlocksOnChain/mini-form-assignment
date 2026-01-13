# Multi-stage Dockerfile for NestJS Microservices

# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

# Enable corepack and install pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

# Copy package files
COPY package.json pnpm-lock.yaml ./

# Install dependencies
RUN pnpm install

# Copy source code
COPY . .

# Build all applications
RUN pnpm build:all

# Stage 2: Production - API Gateway
FROM node:20-alpine AS api-gateway

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@latest --activate

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --prod

COPY --from=builder /app/dist/apps/api-gateway ./dist

CMD ["node", "dist/apps/api-gateway/src/main.js"]

# Stage 2: Production - Core Processor
FROM node:20-alpine AS core-processor

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@latest --activate

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --prod

COPY --from=builder /app/dist/apps/core-processor ./dist

CMD ["node", "dist/apps/core-processor/src/main.js"]

# Stage 2: Production - Notification Worker
FROM node:20-alpine AS notification-worker

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@latest --activate

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --prod

COPY --from=builder /app/dist/apps/notification-worker ./dist

CMD ["node", "dist/apps/notification-worker/src/main.js"]

# Stage 2: Production - Analytics Worker
FROM node:20-alpine AS analytics-worker

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@latest --activate

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --prod

COPY --from=builder /app/dist/apps/analytics-worker ./dist

CMD ["node", "dist/apps/analytics-worker/src/main.js"]
