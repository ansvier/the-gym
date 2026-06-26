# Strength Tracker PWA Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local-first open-source PWA for personal strength tracking with workout entry, dashboard metrics, charts, and import/export.

**Architecture:** Create a Vite React TypeScript app with focused modules for domain types, calculations, persistence, import/export, and UI screens. IndexedDB via Dexie stores local data; derived metrics are calculated in pure functions that are covered by Vitest tests.

**Tech Stack:** Vite, React, TypeScript, Dexie, Recharts, Lucide React, Vitest, CSS modules via plain CSS files.

---

## File Structure

- `package.json`: scripts and dependencies.
- `index.html`: Vite entry HTML.
- `vite.config.ts`: React/Vitest config.
- `tsconfig.json`, `tsconfig.node.json`: TypeScript config.
- `public/manifest.webmanifest`: PWA metadata.
- `public/sw.js`: simple offline shell service worker.
- `src/main.tsx`: React entry point and service worker registration.
- `src/App.tsx`: top-level app state and navigation.
- `src/styles.css`: global app styling.
- `src/domain/types.ts`: core domain types.
- `src/domain/metrics.ts`: pure metric calculations.
- `src/domain/seed.ts`: default exercises and demo data.
- `src/domain/exportImport.ts`: JSON and CSV serialization/parsing.
- `src/db/database.ts`: Dexie schema and CRUD helpers.
- `src/hooks/useTrainingData.ts`: data loading and mutation hook.
- `src/components/BottomNav.tsx`: mobile navigation.
- `src/components/MetricCard.tsx`: reusable metric display.
- `src/components/LineMetricChart.tsx`: reusable line chart.
- `src/screens/Dashboard.tsx`: dashboard metrics and charts.
- `src/screens/TrainingLog.tsx`: workout history.
- `src/screens/AddWorkout.tsx`: manual workout entry.
- `src/screens/ExerciseDetail.tsx`: exercise-focused analytics.
- `src/screens/DataSettings.tsx`: export/import/reset controls.
- `src/domain/metrics.test.ts`: calculation tests.
- `src/domain/exportImport.test.ts`: JSON/CSV tests.

### Task 1: Project Skeleton

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `public/manifest.webmanifest`
- Create: `public/sw.js`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles.css`

- [ ] **Step 1: Create the Vite React TypeScript skeleton**

Create the files listed above with scripts `dev`, `build`, `test`, and `preview`.

- [ ] **Step 2: Install dependencies**

Run: `npm install`
Expected: dependencies install and `package-lock.json` is created.

- [ ] **Step 3: Verify the empty app builds**

Run: `npm run build`
Expected: Vite build exits with code 0.

### Task 2: Domain Model And Metrics

**Files:**
- Create: `src/domain/types.ts`
- Create: `src/domain/metrics.ts`
- Create: `src/domain/metrics.test.ts`

- [ ] **Step 1: Write tests for e1RM, top set, workout count, and history**

Tests should cover:
- e1RM for `100 kg x 3` equals `110`.
- highest top set wins by weight.
- equal weight ties prefer more reps.
- completed workout count counts unique dates, not set rows.
- top weight history groups by date and exercise.

- [ ] **Step 2: Run tests and confirm they fail before implementation**

Run: `npm test -- --run src/domain/metrics.test.ts`
Expected: tests fail because implementation is missing.

- [ ] **Step 3: Implement types and metric functions**

Implement `calculateE1rm`, `getTopSetByExercise`, `getCompletedWorkoutCount`, `getLatestCompletedWorkoutDate`, `buildExerciseHistory`, and `buildDashboardMetrics`.

- [ ] **Step 4: Run tests and confirm they pass**

Run: `npm test -- --run src/domain/metrics.test.ts`
Expected: all metric tests pass.

### Task 3: Persistence And Seed Data

**Files:**
- Create: `src/domain/seed.ts`
- Create: `src/db/database.ts`
- Create: `src/hooks/useTrainingData.ts`

- [ ] **Step 1: Implement default exercises and demo workouts**

Include bench press, squat, deadlift, and sample June 2026 workouts matching the sheet's core shape.

- [ ] **Step 2: Implement Dexie schema and data helpers**

Create tables for exercises, workouts, and workoutSets with helpers to load all data, add a workout with sets, clear all data, and seed demo data.

- [ ] **Step 3: Implement React data hook**

Expose `data`, `loading`, `addWorkout`, `seedDemo`, `resetAll`, and `replaceAll`.

### Task 4: Import And Export

**Files:**
- Create: `src/domain/exportImport.ts`
- Create: `src/domain/exportImport.test.ts`

- [ ] **Step 1: Write tests for JSON roundtrip and CSV output**

Tests should check that JSON export/import preserves exercises, workouts, and sets, and CSV includes headers for workout and set fields.

- [ ] **Step 2: Implement JSON and CSV helpers**

Implement `serializeBackup`, `parseBackup`, `exportSetsCsv`, and browser download helpers.

- [ ] **Step 3: Run import/export tests**

Run: `npm test -- --run src/domain/exportImport.test.ts`
Expected: tests pass.

### Task 5: UI Components

**Files:**
- Create: `src/components/BottomNav.tsx`
- Create: `src/components/MetricCard.tsx`
- Create: `src/components/LineMetricChart.tsx`
- Modify: `src/styles.css`

- [ ] **Step 1: Create reusable navigation, cards, and charts**

Implement mobile-friendly components with accessible buttons and readable chart legends.

- [ ] **Step 2: Run build**

Run: `npm run build`
Expected: TypeScript and Vite build pass.

### Task 6: Screens And App Wiring

**Files:**
- Modify: `src/App.tsx`
- Create: `src/screens/Dashboard.tsx`
- Create: `src/screens/TrainingLog.tsx`
- Create: `src/screens/AddWorkout.tsx`
- Create: `src/screens/ExerciseDetail.tsx`
- Create: `src/screens/DataSettings.tsx`
- Modify: `src/styles.css`

- [ ] **Step 1: Implement Dashboard**

Show completed workout count, latest workout date, top sets, best e1RM cards, top-weight line chart, and e1RM line chart.

- [ ] **Step 2: Implement Training Log**

Show workouts grouped by date with set summaries.

- [ ] **Step 3: Implement Add Workout**

Allow date, training day, wellness, notes, and multiple set rows with exercise, intensity, sets, reps, weight, RPE, status, and notes.

- [ ] **Step 4: Implement Exercise Detail**

Allow selecting an exercise and show top set, best e1RM, and exercise-specific charts.

- [ ] **Step 5: Implement Data Settings**

Allow demo reset, full reset, JSON export/import, and CSV export.

- [ ] **Step 6: Run full verification**

Run: `npm test -- --run`
Expected: tests pass.

Run: `npm run build`
Expected: production build succeeds.

### Task 7: Browser Verification

**Files:**
- No source file changes unless verification reveals an issue.

- [ ] **Step 1: Start dev server**

Run: `npm run dev -- --host 127.0.0.1`
Expected: app serves on a local URL.

- [ ] **Step 2: Verify in browser**

Open the local URL and confirm:
- Dashboard renders.
- Add Workout form saves a workout.
- Charts render as non-empty line charts.
- Data export buttons download files.
- Mobile viewport has no overlapping text.

- [ ] **Step 3: Fix any verification issues and rerun build**

Run: `npm run build`
Expected: production build succeeds.
