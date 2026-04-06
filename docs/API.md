# API Documentation

Base URL: `/api`

All protected routes require:

- `Authorization: Bearer <jwt-token>`

## Auth

### POST `/auth/signup`

Create user account.

Request body:

```json
{
  "name": "Alice",
  "email": "alice@example.com",
  "password": "secret123",
  "role": "viewer"
}
```

### POST `/auth/login`

Login and receive token.

Request body:

```json
{
  "email": "alice@example.com",
  "password": "secret123"
}
```

## Transactions

### GET `/transactions`

List transactions.

Query params:

- `page` (default `1`)
- `limit` (default `10`, max `100`)
- `type` (`income` or `expense`)
- `category` (string)
- `q` (search text in `category` and `note`)
- `meta` (`true/false` or `1/0`, include pagination metadata)
- `userId` (admin only filter)

`meta=true` response shape:

```json
{
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 0,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPrevPage": false
  }
}
```

Without `meta=true`, response is an array of transactions.

### POST `/transactions`

Create transaction.

Request body:

```json
{
  "amount": 99.5,
  "type": "expense",
  "category": "Food",
  "date": "2026-04-05T10:00:00.000Z",
  "note": "Lunch"
}
```

### PUT `/transactions/:id`

Update transaction (partial update allowed for `amount`, `type`, `category`, `date`, `note`).

### DELETE `/transactions/:id`

Soft delete transaction (`isDeleted = true`).

## Dashboard

### GET `/dashboard`

Returns aggregates for the authenticated user.

## Users (Admin)

### GET `/users`

Get all users.

### PATCH `/users/:id/role`

Request body:

```json
{
  "role": "analyst"
}
```

### PATCH `/users/:id/status`

Request body:

```json
{
  "status": "inactive"
}
```

## Error Response Format

```json
{
  "success": false,
  "status": "fail",
  "message": "Validation failed",
  "details": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

Common status codes:

- `400`: validation or invalid operation
- `401`: unauthenticated/invalid token
- `403`: forbidden
- `404`: not found
- `409`: conflict (duplicate value)
- `429`: rate limited
- `500`: unexpected server error
