# Task Management API (Backend)

REST API for the Task Management Application built with **Node.js**, **TypeScript**, **Express**, **PostgreSQL**, and **JWT**.

## Features

### Required
- Task CRUD (`POST`, `GET`, `PATCH`, `DELETE /api/tasks`)
- PostgreSQL persistence
- Input validation (Zod) on all write endpoints
- Consistent error responses and HTTP status codes
- JWT authentication (signup, login, protected routes)
- Password hashing with bcrypt
- User-scoped task access (users only see/edit their own tasks)
- Task filtering by status, pagination, search by title, and sorting by due date / priority / created date

### Bonus (implemented)
- **Admin role**: admins can list and access all users' tasks
- **Real-time updates**: Server-Sent Events at `GET /api/events`
- **Activity log**: per-task and user-wide activity history

### Not included (by design for now)
- Task attachments
- Docker / docker-compose
- CI/CD pipeline

## Architecture

Function-based layered structure — each file exports plain functions:

| Layer | Responsibility |
|-------|----------------|
| `routes/` | HTTP routing and middleware wiring |
| `controllers/` | Request/response handler functions |
| `services/` | Business rules and authorization |
| `repositories/` | Database query functions |
| `validators/` | Input validation schemas |
| `middleware/` | Cross-cutting concerns (auth, errors) |
| `events/` | SSE publish/subscribe functions |
| `utils/` | JWT, password hashing, helpers |

**Flow:** `route → controller handler → service function → repository function → PostgreSQL`

## Prerequisites

- Node.js 20+
- PostgreSQL 14+

## Setup

1. Install dependencies:

```bash
cd backend
npm install
```

2. Create the database:

```sql
CREATE DATABASE task_management;
```

3. Copy environment variables:

```bash
cp .env.example .env
```

4. Update `.env` with your PostgreSQL credentials and JWT secret.

5. Start the development server (runs migrations automatically):

```bash
npm run dev
```

API base URL: `http://localhost:8000/api`

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with hot reload |
| `npm run build` | Compile TypeScript |
| `npm start` | Run production build |
| `npm test` | Run tests |
| `npm run typecheck` | Type-check without emit |

## Environment Variables

See `.env.example` for all required variables.

## API Endpoints

### Auth
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/signup` | No | Register a new user |
| POST | `/api/auth/login` | No | Login and receive JWT |
| GET | `/api/auth/me` | Yes | Current user profile |

### Tasks
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/tasks` | Yes | Create a task |
| GET | `/api/tasks` | Yes | List tasks (filter, search, sort, paginate) |
| GET | `/api/tasks/:id` | Yes | Get one task |
| PATCH | `/api/tasks/:id` | Yes | Update a task |
| DELETE | `/api/tasks/:id` | Yes | Delete a task |
| GET | `/api/tasks/:id/activity` | Yes | Activity log for a task |

### Activity & Real-time
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/activity` | Yes | User activity (all activity for admin) |
| GET | `/api/events` | Yes | SSE stream for live task updates |

### Health
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/health` | No | Health check |

## Query Parameters (`GET /api/tasks`)

| Param | Type | Description |
|-------|------|-------------|
| `status` | `todo` \| `in_progress` \| `completed` | Filter by status |
| `search` | string | Search by title |
| `sortBy` | `due_date` \| `priority` \| `created_at` | Sort field |
| `sortOrder` | `asc` \| `desc` | Sort direction |
| `page` | number | Page number (default: 1) |
| `limit` | number | Page size (default: 10, max: 100) |

## Auth Header

Protected routes require:

```
Authorization: Bearer <token>
```

## Admin Role

Seed the default admin account:

```bash
npm run seed:admin
```

**Default admin credentials:**

| Field | Value |
|-------|-------|
| Email | `admin@taskmanager.com` |
| Password | `Admin@12345` |

Admins can:
- View and manage **all users' tasks**
- List all users via `GET /api/users`
- Filter tasks by user: `GET /api/tasks?userId=<uuid>`
- See all activity via `GET /api/activity`

Re-run `npm run seed:admin` anytime to reset the admin password.

## Assumptions & Trade-offs

- Schema is applied via idempotent SQL on startup instead of a migration tool (simpler local setup).
- SSE is used instead of WebSockets for one-way real-time updates (lighter, HTTP-native).
- JWT is stateless; no refresh-token flow (can be added later).
- Task `description` is optional; `dueDate` is optional.
- API is prefixed with `/api` to align with the frontend hooks.

## Tests

At least 3 meaningful tests cover validators and service-layer authorization/business logic:

```bash
npm test
```
