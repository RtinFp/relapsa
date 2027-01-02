# Session 04 — Testing

**Homework:** Add test tools to the project.

| Tool | Used for | Where |
|------|----------|-------|
| Django test runner + DRF `APITestCase` | Unit and API tests | `apps/api/*/tests.py` |
| coverage.py | Backend test coverage | `apps/api/.coveragerc` |
| Jest (`jest-expo`) | Frontend unit tests | `apps/mobile/__tests__/` |

## Run

```powershell
cd apps/api
.\.venv\Scripts\python manage.py test

cd ../mobile
npm test
```

## Coverage of requirements

| Requirements | Tests |
|---|---|
| FR-1, FR-2, FR-10, NFR-1 | [accounts/tests.py](../../apps/api/accounts/tests.py) |
| FR-3, FR-4, FR-9, NFR-5 | [profiles/tests.py](../../apps/api/profiles/tests.py) |
| FR-5, FR-9, NFR-4, NFR-5 | [nutrition/tests.py](../../apps/api/nutrition/tests.py) |
| FR-6, FR-9, NFR-5 | [fitness/tests.py](../../apps/api/fitness/tests.py) |
| FR-7, FR-8, FR-9 | [insights/tests.py](../../apps/api/insights/tests.py) |
| FR-2 (client refresh) | [api.test.ts](../../apps/mobile/__tests__/api.test.ts) |
| Client BMI, streaks, dates | [protocol.test.ts](../../apps/mobile/__tests__/protocol.test.ts), [jalali.test.ts](../../apps/mobile/__tests__/jalali.test.ts) |
