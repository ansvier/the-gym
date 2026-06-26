# Retro Technical Visual Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle THE GYM into a retro technical dashboard inspired by warm scientific instrument panels while keeping all app logic unchanged.

**Architecture:** This is a presentation-layer refresh. The work updates global CSS tokens, component styling, chart colors, README screenshots, and visual verification only. Data models, persistence, import/export behavior, and metrics calculations remain unchanged.

**Tech Stack:** React, TypeScript, Vite, Recharts, Lucide React, plain CSS.

---

### Task 1: Theme And Layout

**Files:**
- Modify: `src/styles.css`

- [ ] **Step 1: Replace global color tokens**

Use a dark ink background, ivory surfaces, muted taupe panels, coral/red/yellow/blue accents, and squared retro radii.

- [ ] **Step 2: Restyle cards, charts, forms, and bottom nav**

Keep responsive behavior intact. Preserve stable dimensions for metric cards, chart panels, nav buttons, and form controls.

- [ ] **Step 3: Verify no Cyrillic text**

Run: `rg -n -P "\p{Cyrillic}" README.md src public docs --glob '!dist/**' --glob '!node_modules/**'`
Expected: no output.

### Task 2: README Screenshots

**Files:**
- Modify: `docs/screenshots/dashboard-desktop.png`
- Modify: `docs/screenshots/dashboard-mobile.png`
- Modify: `docs/screenshots/add-workout-mobile.png`

- [ ] **Step 1: Capture desktop dashboard**

Use the local dev server and save a 1440px desktop screenshot.

- [ ] **Step 2: Capture mobile dashboard and add workout**

Use a 390px mobile viewport and save both screens.

- [ ] **Step 3: Verify screenshots render English UI**

Browser checks must confirm title `THE GYM`, English nav labels, and no Cyrillic text in visible page state.

### Task 3: Verification And Publish

**Files:**
- No source files beyond style/screenshots unless verification reveals a bug.

- [ ] **Step 1: Run tests**

Run: `npm test -- --run`
Expected: all tests pass.

- [ ] **Step 2: Run production build**

Run: `npm run build`
Expected: build exits 0.

- [ ] **Step 3: Run security audit**

Run: `npm audit --audit-level=moderate`
Expected: `found 0 vulnerabilities`.

- [ ] **Step 4: Verify production artifact has no Cyrillic**

Run: `rg -n -P "\p{Cyrillic}" dist`
Expected: no output.

- [ ] **Step 5: Commit and push**

Commit message: `style: add retro technical dashboard theme`.
