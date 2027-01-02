# Relapsa mobile (Expo)

Expo Router client for Relapsa against `apps/api` using SimpleJWT auth and the Relapsa brand kit (Ink `#0C0D0A`, Citron `#E4F63E`, Ivory `#F5F2E9`).

## Run

1. Start the API (`apps/api`)
2. Then:

```powershell
cd apps/mobile
npm run web
```

`npm run web` opens the browser; `npm start` is for Expo Go. API base: `EXPO_PUBLIC_API_URL` in `.env` (default `http://127.0.0.1:8000/api/v1`).

Android emulator: `http://10.0.2.2:8000/api/v1`.

## Screens

| Screen | Route | Status |
|--------|-------|--------|
| Login / Register | `app/(auth)/login.tsx`, `register.tsx` | Connected |
| Onboarding | `app/onboarding.tsx` | Connected (profile + live BMI + optional goal) |
| Home | `app/(tabs)/index.tsx` | Connected (today totals, 7-day consistency, quick actions, weight check-in, hint) |
| Meals | `app/(tabs)/meals.tsx` | Connected (CRUD, nested food items, presets, delete confirm) |
| Activities | `app/(tabs)/activities.tsx` | Connected (CRUD, duration presets, delete confirm) |
| Progress | `app/(tabs)/progress.tsx` | Connected (live 7-day in-vs-out summary, BMI scale, suggestions) |
| Profile | `app/(tabs)/profile.tsx` | Connected (metrics editor, BMI, Goals CRUD, logout) |

Auth + onboarding gate (`app/index.tsx`) routes visitors to login, incomplete profiles to onboarding, and returning users straight to tabs. Tokens live in SecureStore on native and localStorage on web and are refreshed automatically.

## Tests

```powershell
npm test
```

Jest unit tests live in `__tests__/`.
