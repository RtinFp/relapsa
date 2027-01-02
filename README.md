# Relapsa

Health, nutrition and fitness tracker for a university Software Engineering lab.

Fall off the plan → log it → get back on.

> **Status:** All features work end to end. The client has a Persian (RTL) interface and runs in the browser or on a phone.

## Deliverables

| | |
|---|---|
| SRS | [docs/01-SRS.md](docs/01-SRS.md) |
| Use cases | [docs/02-use-cases.md](docs/02-use-cases.md) |
| Activity diagrams | [docs/03-activity-diagrams.md](docs/03-activity-diagrams.md) |
| Class diagram | [docs/04-class-diagram.md](docs/04-class-diagram.md) |
| DB tables | [docs/05-database-tables.md](docs/05-database-tables.md) |

## What works

| Feature | API | Client |
|---|---|---|
| Register / login (JWT + auto refresh) | Yes | Yes |
| Health profile + BMI | Yes | Yes |
| Goals | Yes (separate CRUD) | Yes |
| Meals + food items | Yes | Yes |
| Activity log | Yes | Yes |
| Progress + hints | Yes (live, no saved snapshots) | Yes, with a 7-day chart |
| Admin | Django Admin | — |

![System use cases](https://raw.githubusercontent.com/RtinFp/relapsa/main/docs/images/uc-00-system-overview.png)

## Stack

![Architecture](https://raw.githubusercontent.com/RtinFp/relapsa/main/docs/images/architecture-stack.png)

- Backend: Django 5 + DRF + SimpleJWT
- Mobile: Expo 58 + Expo Router + SecureStore
- DB: SQLite by default; Postgres via `docker compose`
- Tests: Django test runner, DRF APITestCase, coverage.py, Jest
- Apps: accounts, profiles, nutrition, fitness, insights

```text
apps/api/       Django API
apps/mobile/    Expo client
docs/           specs, diagrams, research
```

![ER](https://raw.githubusercontent.com/RtinFp/relapsa/main/docs/images/database-domain.png)

Models: User, HealthProfile, Goal, Meal, FoodItem, Activity, ProgressReport.  
`UserManager` is not a table. Live progress does not write `ProgressReport` rows. Meal totals sum item calories (each item holds its row total, so portion is not multiplied).

## Run

### API

```powershell
cd apps/api
py -3 -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
Copy-Item .env.example .env
.\.venv\Scripts\python manage.py migrate
.\.venv\Scripts\python manage.py seed_demo   # optional demo account
.\.venv\Scripts\python manage.py runserver
```

`http://127.0.0.1:8000` · API prefix `/api/v1/` · demo login `demo@relapsa.test` / `relapsa123`

### Client

```powershell
cd apps/mobile
npm ci
npm run web
```

Opens `http://localhost:8081`. Use `npm start` for Expo Go.  
`EXPO_PUBLIC_API_URL` defaults to `http://127.0.0.1:8000/api/v1` (Android emulator: `http://10.0.2.2:8000/api/v1`).

### Optional Postgres

```bash
docker compose up -d
```

Then set `DATABASE_URL=postgres://relapsa:relapsa@127.0.0.1:5432/relapsa` in `apps/api/.env` and migrate again.

## Tests

Backend (from `apps/api`):

```powershell
.\.venv\Scripts\python manage.py test
.\.venv\Scripts\python -m coverage run manage.py test
.\.venv\Scripts\python -m coverage report
```

Frontend (from `apps/mobile`):

```powershell
npm test
```

| Area | Tests |
|---|---|
| Auth + admin | [accounts/tests.py](apps/api/accounts/tests.py) |
| Profile, BMI, goals | [profiles/tests.py](apps/api/profiles/tests.py) |
| Meals | [nutrition/tests.py](apps/api/nutrition/tests.py) |
| Activities | [fitness/tests.py](apps/api/fitness/tests.py) |
| Progress + hints | [insights/tests.py](apps/api/insights/tests.py) |
| Client logic + token refresh | [apps/mobile/__tests__/](apps/mobile/__tests__/) |

Mapping to requirements: [docs/sessions/04-testing.md](docs/sessions/04-testing.md)

## More docs

[docs/INDEX.md](docs/INDEX.md) · [research](docs/research/) · [sessions](docs/sessions/) · [ADRs](docs/adr/)

## Known gaps

- No weight-history chart
- Progress doesn't compare against goals
- Reports are live-only (no saved snapshots)
- No automated UI tests
