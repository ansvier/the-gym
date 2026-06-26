# Strength Tracker PWA Design

## Product Goal

Build an open-source personal strength tracking PWA based on the existing Google Sheet workflow. The first version is for one user on one device, with local-first data storage, import/export, manual workout entry, and clear strength metrics.

## MVP Scope

- One local user, no accounts, no coaches, no cloud sync.
- Mobile-first PWA that also works on desktop.
- Manual workout logging with date, exercise, training day, intensity, sets, reps, weight, RPE, status, wellness, and notes.
- Automatic e1RM calculation using `weight * (1 + reps / 30)`.
- Dashboard with completed workout count by unique dates, latest workout, top set per core lift, best e1RM, and line charts.
- Exercise detail page with top weight and e1RM history.
- Local data persistence in IndexedDB.
- JSON export/import for backup and migration.
- CSV export/import for spreadsheet compatibility.
- Optional VBT fields in the data model: average velocity, peak velocity, ROM, average power, peak power, and TPV. These fields are hidden in the MVP UI.

## Non-Goals

- Accounts, authentication, cloud database, multi-device sync.
- Coach/team roles.
- Telegram Mini App wrapper.
- Native iOS/Android app.
- Automatic sensor or barbell velocity integration.

## UX Direction

Use a dark, mobile-first interface inspired by strength/VBT apps: compact controls, large metric cards, clear line charts, and fast workout entry. The UI should not copy third-party branding.

Primary navigation:

- Dashboard
- Log
- Add
- Exercises
- Data

## Data Model

- `Exercise`: id, name, category, archived flag.
- `Workout`: id, date, trainingDay, wellness, notes, createdAt, updatedAt.
- `WorkoutSet`: id, workoutId, exerciseId, intensity, sets, reps, weightKg, rpe, status, notes, optional VBT metrics, createdAt.

Derived metrics:

- `e1rm = weightKg * (1 + reps / 30)`
- top set per exercise = highest weight, tie-broken by reps, then date.
- completed workout count = unique workout dates that contain at least one completed set.

## Technical Design

- Vite + React + TypeScript.
- Dexie for IndexedDB persistence.
- Recharts for charts.
- Lucide React for icons.
- Plain CSS with CSS variables for a lightweight custom UI.
- Vitest for calculation/import-export tests.
- PWA manifest and service worker for installability and offline shell.

## Acceptance Criteria

- A user can add a workout and multiple set rows.
- Dashboard updates after saving a workout.
- Top set and e1RM metrics match the spreadsheet logic.
- Charts show lines over dates for top weight and e1RM.
- User can export all local data to JSON and CSV.
- User can import a JSON backup.
- App builds with `npm run build`.
