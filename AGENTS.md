# Relapsa — agent guide

University Software Engineering lab mono-repo. Keep it looking like a student project: few files, clear folders, Mermaid in markdown. No AI-slop scaffolds.

## Weekly lab loop

The professor assigns work **per session** (جلسه / day 01, 02, 03…).

1. Read `docs/Software-Engineering-Lab-Progress.md` — what this week asks for.
2. Put the **submit/present** page in `docs/sessions/NN-….md` (short, links out).
3. Keep the **five class deliverables** under `docs/01-SRS.md` … `docs/05-database-tables.md` (plus `docs/images/`). Do not recreate parallel copies under `docs/architecture/` or `docs/requirements/`.
4. Do **not** invent homework the professor did not ask for. Match the count/type they said (e.g. 5 use cases, N activity diagrams).
5. Code in `apps/` only after the matching deliverable/docs exist for that piece.

## Where things live

| Kind | Path |
|------|------|
| Week tracker | `docs/Software-Engineering-Lab-Progress.md` |
| Docs map | `docs/INDEX.md` |
| This week’s hand-in | `docs/sessions/` |
| SRS / FR / NFR | `docs/01-SRS.md` |
| Use cases | `docs/02-use-cases.md` |
| Activity diagrams | `docs/03-activity-diagrams.md` |
| Class diagram | `docs/04-class-diagram.md` |
| Database tables / ER | `docs/05-database-tables.md` |
| Diagram images | `docs/images/` |
| Competitive notes | `docs/research/` |
| Product / UI brief | `claude-handout/README.md` |
| Branding master kit | `claude-handout/Relapsa-Branding/` |
| API | `apps/api/` (Django) |
| Mobile | `apps/mobile/` (Expo) |

## Mapping docs → code

When implementing: models follow `docs/04-class-diagram.md` + `docs/05-database-tables.md`; API routes stay aligned with `apps/api/README.md` and the use-case triggers in `docs/02-use-cases.md`; screens follow `apps/mobile/README.md`, `docs/02` / `docs/03`, and `claude-handout/README.md`.

## UI and branding

Read `claude-handout/README.md` before changing the client. Organize production assets from `claude-handout/Relapsa-Branding/` into `apps/mobile/`; keep the master kit in the handout. Do not redraw the logo or keep the Expo starter look.

## Stack (frozen)

Django + DRF · PostgreSQL (optional; SQLite default locally) · **SimpleJWT** · Expo + Expo Router. ADRs in `docs/adr/`.

## Hard limits

- Product name: **Relapsa**.
- Never commit APKs or decompiled source.
- Prefer editing the five deliverables over adding new doc folders.
- No CONTRIBUTING / CODE_OF_CONDUCT / giant README unless the student asks.
