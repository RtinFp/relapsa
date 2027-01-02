# ADR-001 — SimpleJWT

- Status: accepted
- Date: 2026-11-03

## Context

Need mobile-friendly auth without SMS cost (TFIT OTP deferred).

## Decision

Email + password with `djangorestframework-simplejwt` (access + refresh tokens).

## Consequences

- Expo stores tokens in SecureStore (localStorage on web).
- `apps/mobile/lib/api.ts` refreshes the access token when it expires.
- No phone OTP in MVP.
