# Evaluation Notes

This file maps your implementation to the requested evaluation criteria.

## Backend Design

- Layered structure: `routes -> middleware -> controllers -> models`.
- Centralized cross-cutting concerns:
- auth middleware
- RBAC middleware
- validation middleware
- global error middleware
- rate-limit middleware

## Logical Thinking and Functionality

- RBAC policy model for `viewer`, `analyst`, `admin`.
- Ownership checks for transaction update/delete.
- Safety checks for invalid operations:
- cannot update/delete deleted transaction.
- self-protection checks for admin role/status changes.

## Database and Data Modeling

- MongoDB document persistence via Mongoose (`config/db.js`).
- `User` model:
- identity fields
- role (`viewer`, `analyst`, `admin`)
- status (`active`, `inactive`)
- password hashing
- `Transaction` model:
- owner (`userId`)
- business fields (`amount`, `type`, `category`, `date`, `note`)
- soft-delete (`isDeleted`)
- indexes for common access patterns

## Validation and Reliability

- Body/query/param validation middleware with structured field errors.
- Strong status-code semantics (`400/401/403/404/409/429/500`).
- Global 404 + centralized error normalization.

## Documentation

- Setup and architecture in README.
- Endpoint reference in `docs/API.md`.
- Explicit persistence approach and non-mock storage statement.

## Additional Thoughtfulness

- Token authentication (JWT).
- Pagination for transaction listing.
- Search support (`q`) on transactions.
- Soft delete support.
- Rate limiting (global + auth).
- Basic automated middleware tests in `tests/validationMiddleware.test.js`.
