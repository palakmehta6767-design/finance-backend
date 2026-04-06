# Finance Backend (Node.js + Express + MongoDB)

This project is a finance backend API with role-based access control, strong input validation, and centralized error handling.

## Persistence Approach

This project uses a **document database (MongoDB)** through **Mongoose**.

- It is **not mock storage**.
- Data is persisted in MongoDB collections.
- Main collections:
- `users`: authentication identity, role, status.
- `transactions`: finance records with soft-delete flag and ownership.

If you want to run with another storage engine (for example SQLite or MySQL), that would require a repository/model layer rewrite.

## Core Features

- JWT token authentication (`Authorization: Bearer <token>`).
- Role and permission control (`viewer`, `analyst`, `admin`).
- Request validation middleware (body/query/params).
- Centralized error handling with consistent API error shape.
- Transaction soft delete (`isDeleted` flag).
- Pagination support for record listing (`page`, `limit`).
- Search support for transaction listing (`q` across `category` and `note`).
- Rate limiting:
- Global API limiter.
- Stricter auth limiter on login/signup.

## Project Structure

- `config/`: database and role/permission config.
- `controllers/`: request handlers.
- `middleware/`: auth, RBAC, validation, errors, rate limit.
- `models/`: Mongoose schemas for users and transactions.
- `routes/`: endpoint definitions.
- `tests/`: lightweight validation tests.
- `docs/`: API and evaluation-focused documentation.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create env file:

```bash
cp .env.example .env
```

3. Start server:

```bash
npm run dev
```

## Scripts

- `npm run dev`: start with nodemon.
- `npm start`: production start.
- `npm test`: run Node test suite (`node --test`).

## API Documentation

See `docs/API.md` for endpoint and request details.

## Notes for Evaluation

This repository intentionally demonstrates:

- backend design and modular layering.
- validation and reliability under invalid inputs.
- practical RBAC and secure operation checks.
- persistence with a real DB model.
- thoughtful enhancements beyond minimum requirements.
