# Stack

**Product:** Relapsa

| Layer | Choice | Status |
|-------|--------|--------|
| API | Django 5 + Django REST Framework | Working |
| DB | SQLite (default) or PostgreSQL 16 via docker-compose | Working |
| Auth | SimpleJWT (access + refresh) | ADR-001 |
| Mobile | Expo + Expo Router | ADR-002 |
| HTTP (mobile) | fetch helper with token refresh | Working |
| Charts | Simple bar chart built with React Native views | Working |
| Tests | Django test runner + DRF APITestCase, coverage, Jest | Working |

See [../adr/](../adr/).
