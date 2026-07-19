# API Contract

## Support Ticket Management System

**Base URL:** `http://localhost:5000`  
**Base Path:** `/api/tickets`  
**Content-Type:** `application/json`

---

## Common Error Shape

All error responses use a flat JSON object:

```json
{
  "error": "Human-readable error message"
}
```

| Status | When |
|--------|------|
| `400` | Validation failure (Zod or state machine) |
| `404` | Ticket not found |
| `500` | Unhandled server error |

---

## Endpoints

### 1. Create Ticket

```
POST /api/tickets
```

**Request Body:**

```json
{
  "title": "Cannot log in",
  "description": "Login page returns a 500 error after submitting credentials.",
  "created_by": 4,
  "priority": "medium"
}
```

| Field | Type | Required | Default | Values |
|-------|------|----------|---------|--------|
| `title` | string | Yes | — | Min 1 character |
| `description` | string | Yes | — | Min 1 character |
| `created_by` | integer | Yes | — | Must reference existing user |
| `priority` | string | No | `"medium"` | `low`, `medium`, `high`, `urgent` |

**Success Response — `201 Created`:**

```json
{
  "id": 1,
  "title": "Cannot log in",
  "description": "Login page returns a 500 error after submitting credentials.",
  "priority": "medium",
  "status": "open",
  "assigned_to": null,
  "created_by": 4,
  "created_at": "2026-07-19T10:00:00.000Z",
  "updated_at": "2026-07-19T10:00:00.000Z"
}
```

**Error Response — `400 Bad Request`:**

```json
{
  "error": "Invalid input: expected string, received undefined"
}
```

---

### 2. List Tickets

```
GET /api/tickets
GET /api/tickets?keyword=password
GET /api/tickets?status=open
GET /api/tickets?keyword=invoice&status=in_progress
```

**Query Parameters:**

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `keyword` | string | No | Case-insensitive search in `title` and `description` |
| `status` | string | No | Exact status filter |

Valid `status` values: `open`, `in_progress`, `resolved`, `closed`, `cancelled`

**Success Response — `200 OK`:**

```json
[
  {
    "id": 1,
    "title": "Cannot reset password",
    "description": "I am unable to reset my password using the forgot-password link.",
    "priority": "high",
    "status": "open",
    "assigned_to": 2,
    "created_by": 4,
    "created_at": "2026-07-17T10:00:00.000Z",
    "updated_at": "2026-07-17T10:00:00.000Z"
  }
]
```

---

### 3. Update Ticket Status

```
PATCH /api/tickets/:id/status
```

> **Note:** The implementation uses `PATCH` (partial update), not `PUT`. Only the `status` field is modified.

**Path Parameters:**

| Param | Type | Description |
|-------|------|-------------|
| `id` | integer | Ticket ID |

**Request Body:**

```json
{
  "status": "in_progress"
}
```

| Field | Type | Required | Values |
|-------|------|----------|--------|
| `status` | string | Yes | `open`, `in_progress`, `resolved`, `closed`, `cancelled` |

**Success Response — `200 OK`:**

```json
{
  "id": 1,
  "title": "Cannot reset password",
  "description": "I am unable to reset my password using the forgot-password link.",
  "priority": "high",
  "status": "in_progress",
  "assigned_to": 2,
  "created_by": 4,
  "created_at": "2026-07-17T10:00:00.000Z",
  "updated_at": "2026-07-19T19:30:00.000Z"
}
```

**Error Response — `400 Bad Request` (illegal state transition):**

```json
{
  "error": "Invalid status transition from 'open' to 'closed'. Allowed transitions: in_progress, cancelled"
}
```

**Error Response — `400 Bad Request` (terminal state):**

```json
{
  "error": "Cannot change status from 'closed' — ticket is in a terminal state"
}
```

**Error Response — `404 Not Found`:**

```json
{
  "error": "Ticket not found"
}
```

#### Allowed Transitions

| From | Allowed To |
|------|-----------|
| `open` | `in_progress`, `cancelled` |
| `in_progress` | `resolved`, `cancelled` |
| `resolved` | `closed` |
| `closed` | *(none — terminal)* |
| `cancelled` | *(none — terminal)* |

#### Example: Illegal Transition

```bash
# Ticket #1 is currently "open"
curl -X PATCH http://localhost:5000/api/tickets/1/status \
  -H "Content-Type: application/json" \
  -d '{ "status": "closed" }'
```

```json
// 400 Bad Request
{
  "error": "Invalid status transition from 'open' to 'closed'. Allowed transitions: in_progress, cancelled"
}
```

#### Example: Valid Transition

```bash
curl -X PATCH http://localhost:5000/api/tickets/1/status \
  -H "Content-Type: application/json" \
  -d '{ "status": "in_progress" }'
```

```json
// 200 OK
{
  "id": 1,
  "status": "in_progress",
  ...
}
```

---

### 4. Add Comment

```
POST /api/tickets/:id/comments
```

**Path Parameters:**

| Param | Type | Description |
|-------|------|-------------|
| `id` | integer | Ticket ID |

**Request Body:**

```json
{
  "message": "We are investigating the performance issue.",
  "created_by": 2
}
```

| Field | Type | Required |
|-------|------|----------|
| `message` | string | Yes (min 1 character) |
| `created_by` | integer | Yes (must reference existing user) |

**Success Response — `201 Created`:**

```json
{
  "id": 1,
  "ticket_id": 1,
  "message": "We are investigating the performance issue.",
  "created_by": 2,
  "created_at": "2026-07-19T19:30:00.000Z"
}
```

**Error Response — `404 Not Found`:**

```json
{
  "error": "Ticket not found"
}
```

---

### 5. List Comments

```
GET /api/tickets/:id/comments
```

**Path Parameters:**

| Param | Type | Description |
|-------|------|-------------|
| `id` | integer | Ticket ID |

**Success Response — `200 OK`:**

```json
[
  {
    "id": 1,
    "ticket_id": 1,
    "message": "Thanks for reporting this. We are looking into the password reset flow.",
    "created_by": 2,
    "created_at": "2026-07-18T10:00:00.000Z"
  }
]
```

**Error Response — `404 Not Found`:**

```json
{
  "error": "Ticket not found"
}
```

---

## Ticket Object Schema

| Field | Type | Nullable | Description |
|-------|------|----------|-------------|
| `id` | integer | No | Auto-incrementing primary key |
| `title` | string | No | Ticket subject |
| `description` | string | No | Full issue description |
| `priority` | string | No | `low`, `medium`, `high`, `urgent` |
| `status` | string | No | Current state-machine status |
| `assigned_to` | integer | Yes | Assigned agent user ID |
| `created_by` | integer | No | Creator user ID |
| `created_at` | ISO 8601 | No | Creation timestamp |
| `updated_at` | ISO 8601 | No | Last modification timestamp |

## Comment Object Schema

| Field | Type | Nullable | Description |
|-------|------|----------|-------------|
| `id` | integer | No | Auto-incrementing primary key |
| `ticket_id` | integer | No | Parent ticket ID |
| `message` | string | No | Comment text |
| `created_by` | integer | No | Author user ID |
| `created_at` | ISO 8601 | No | Creation timestamp |
