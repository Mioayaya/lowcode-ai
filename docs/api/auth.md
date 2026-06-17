# Auth API

Auth endpoints are implemented under `/api/auth`.

For the full backend API reference, read:

- `docs/api/backend-api.md`

## Common Response

```json
{
  "code": "OK",
  "message": "ok",
  "data": {},
  "requestId": "..."
}
```

## Register

`POST /api/auth/register`

Request:

```json
{
  "username": "admin",
  "displayName": "Administrator",
  "email": "admin@example.com",
  "password": "password123"
}
```

Success response data includes:

- `accessToken`
- `tokenType`
- `expiresIn`
- `user`

## Login

`POST /api/auth/login`

Request:

```json
{
  "account": "admin@example.com",
  "password": "password123"
}
```

`account` can be either username or email address. Wrong account or password returns:

```json
{
  "code": "INVALID_CREDENTIALS",
  "message": "account or password is incorrect"
}
```

## Reset Password

`POST /api/auth/reset-password`

Demo stage endpoint. It resets password directly by username or email without SMS or email verification.

Request:

```json
{
  "account": "admin@example.com",
  "password": "newPassword123"
}
```

## Current User

`GET /api/auth/profile`

Header:

```text
Authorization: Bearer <accessToken>
```

## Current User Permissions

`GET /api/auth/permissions`

Header:

```text
Authorization: Bearer <accessToken>
```

Returns permissions aggregated from RBAC tables. New users have no roles by default, so this endpoint usually returns an empty array for newly registered accounts.

## Config

See `backend/.env.example`:

- `JWT_SECRET`: HS256 signing secret. Use a strong random value outside local development.
- `JWT_ISSUER`: JWT issuer.
- `JWT_EXPIRATION_MINUTES`: access token lifetime. Default is 120 minutes.
- `PASSWORD_COST`: bcrypt cost. Default is 12.
