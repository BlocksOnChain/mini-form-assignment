# Mini Form Submission System

A microservice architecture for handling form creation and submissions asynchronously using NestJS, RabbitMQ, and MongoDB.

## Architecture Overview

```
                                    ┌─────────────────────────────────────────┐
                                    │           WORKERS (Background)          │
                                    │                                         │
┌─────────────────────┐            │  ┌─────────────────┐                    │
│    API Gateway      │            │  │  Core Processor │                    │
│    (Port 3000)      │            │  │   (Service B)   │                    │
│                     │            │  │                 │                    │
│  ┌───────────────┐  │            │  │ SubmissionQueue │                    │
│  │ POST /forms   │  │  MongoDB   │  │ Consumer        │                    │
│  │ GET  /forms   │──┼────────────│  │ Saves to DB     │                    │
│  │ GET  /forms/:id│  │            │  │                 │                    │
│  └───────────────┘  │            │  └────────┬────────┘                    │
│                     │            │           │                             │
│  ┌───────────────┐  │  RabbitMQ  │           ▼                             │
│  │ POST /submit  │──┼────────────│  ┌─────────────────────────────────┐   │
│  │ Returns 202   │  │            │  │      Side-Effect Workers        │   │
│  └───────────────┘  │            │  │  ┌─────────────┐ ┌────────────┐ │   │
│                     │            │  │  │Notification │ │ Analytics  │ │   │
│  ┌───────────────┐  │            │  │  │   Worker    │ │   Worker   │ │   │
│  │ Swagger /api  │  │            │  │  │ Email Logs  │ │ Count Stats│ │   │
│  └───────────────┘  │            │  │  └─────────────┘ └────────────┘ │   │
└─────────────────────┘            │  └─────────────────────────────────┘   │
                                    └─────────────────────────────────────────┘
```

## Services

### 1. API Gateway (Port 3000)
The single entry point for all HTTP requests.

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api` | GET | Swagger UI Documentation |
| `/forms` | POST | Create a new form |
| `/forms` | GET | Get all forms |
| `/forms/:formId` | GET | Get a specific form |
| `/submit` | POST | Submit form response (async, returns 202) |

### 2. Core Processor (Worker)
- Listens to `SubmissionQueue`
- Saves submission data to MongoDB
- Triggers notification and analytics workers

### 3. Side-Effect Workers
- **NotificationWorker**: Listens to `NotificationQueue`, simulates email sending (1-2s delay)
- **AnalyticsWorker**: Listens to `AnalyticsQueue`, tracks answer counts per form (in-memory)

## Prerequisites

- Node.js 18+
- pnpm
- Docker & Docker Compose

## Quick Start

### Option 1: Docker Compose (Recommended)

Run everything with a single command:

```bash
docker-compose up -d --build
```

This starts:
- RabbitMQ (ports 5672, 15672)
- MongoDB (port 27017)
- API Gateway (port 3000)
- Core Processor
- Notification Worker
- Analytics Worker

### Option 2: Local Development

#### 1. Start Infrastructure Only

```bash
pnpm docker:infra
```

- RabbitMQ Management UI: http://localhost:15672 (admin/admin)
- MongoDB: localhost:27017

#### 2. Install Dependencies

```bash
pnpm install
```

#### 3. Run All Services

```bash
pnpm start:all
```

Or run each service individually:

```bash
pnpm start:api-gateway          # HTTP API (port 3000)
pnpm start:core-processor       # Submission processor
pnpm start:notification-worker  # Email notifications
pnpm start:analytics-worker     # Analytics tracking
```

## API Documentation

📖 **Swagger UI**: http://localhost:3000/api

## API Examples

### 1. Create a Form

```bash
curl -X POST http://localhost:3000/forms \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Customer Satisfaction Survey",
    "description": "Please share your feedback",
    "createdBy": "admin-001",
    "questions": [
      {
        "questionId": "q1",
        "text": "How satisfied are you with our service?",
        "type": "single-choice",
        "options": ["Very Satisfied", "Satisfied", "Neutral", "Dissatisfied"],
        "required": true
      },
      {
        "questionId": "q2",
        "text": "Rate your experience from 1-10",
        "type": "number",
        "required": true
      },
      {
        "questionId": "q3",
        "text": "Any additional comments?",
        "type": "text",
        "required": false
      }
    ]
  }'
```

**Response:**
```json
{
  "status": "created",
  "message": "Form created successfully",
  "data": {
    "formId": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Customer Satisfaction Survey",
    "questionCount": 3,
    "createdAt": "2026-01-11T10:30:00.000Z"
  }
}
```

### 2. Get All Forms

```bash
curl http://localhost:3000/forms
```

### 3. Submit a Form Response

```bash
curl -X POST http://localhost:3000/submit \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-123",
    "formId": "YOUR_FORM_ID_HERE",
    "answers": [
      { "questionId": "q1", "value": "Very Satisfied" },
      { "questionId": "q2", "value": 9 },
      { "questionId": "q3", "value": "Great service!" }
    ]
  }'
```

**Response (202 Accepted):**
```json
{
  "status": "accepted",
  "message": "Form submission received and queued for processing",
  "submissionId": "550e8400-e29b-41d4-a716-446655440000",
  "timestamp": "2026-01-11T10:30:00.000Z"
}
```

## Project Structure

```
mini-form-assignment/
├── apps/
│   ├── api-gateway/           # HTTP API Gateway (all endpoints)
│   │   └── src/
│   │       ├── form/          # Form CRUD endpoints
│   │       └── submission/    # Form submission endpoint
│   ├── core-processor/        # Queue consumer worker
│   ├── notification-worker/   # Email notification worker
│   └── analytics-worker/      # Analytics tracking worker
├── libs/
│   └── shared/                # Shared DTOs, schemas, constants
│       └── src/
│           ├── dto/           # Data Transfer Objects
│           ├── schemas/       # MongoDB schemas
│           └── constants/     # Queue names, URLs
├── docker-compose.yml         # RabbitMQ & MongoDB
├── nest-cli.json              # NestJS monorepo config
└── package.json
```

## Environment Variables

| Variable    | Default                                      | Description        |
|-------------|----------------------------------------------|--------------------|
| API_PORT    | 3000                                         | API Gateway port   |
| RMQ_URL     | amqp://admin:admin@localhost:5672            | RabbitMQ URL       |
| MONGODB_URI | mongodb://admin:admin@localhost:27017/formdb | MongoDB URL        |

## Message Flow

1. **Form Submission** → API Gateway receives POST `/submit`
2. **Queue** → Message pushed to `SubmissionQueue`
3. **Process** → Core Processor saves to MongoDB
4. **Side Effects** → Triggers `NotificationQueue` and `AnalyticsQueue`
5. **Workers** → Notification and Analytics workers process in parallel

## Features

- ✅ Single API Gateway for all HTTP endpoints
- ✅ Swagger/OpenAPI documentation
- ✅ Asynchronous processing with RabbitMQ
- ✅ Data persistence with MongoDB
- ✅ Manual message acknowledgment for reliability
- ✅ Message requeuing on failure (no data loss)
- ✅ Input validation with class-validator
- ✅ Monorepo structure with shared libraries
- ✅ Docker Compose for infrastructure

## Scripts

| Script | Description |
|--------|-------------|
| `pnpm docker:up` | Build and start everything (infra + apps) |
| `pnpm docker:infra` | Start only RabbitMQ and MongoDB |
| `pnpm docker:down` | Stop all containers |
| `pnpm docker:logs` | View logs from all containers |
| `pnpm docker:rebuild` | Rebuild and restart everything |
| `pnpm start:all` | Run all NestJS services locally |
| `pnpm build:all` | Build all services |

## Docker Services

| Container | Port | Description |
|-----------|------|-------------|
| api-gateway | 3000 | HTTP API + Swagger |
| core-processor | - | Submission queue consumer |
| notification-worker | - | Email notification worker |
| analytics-worker | - | Analytics tracking worker |
| rabbitmq | 5672, 15672 | Message broker + Management UI |
| mongodb | 27017 | Database |
