# THE GYM

Local-first strength tracking PWA for lifters: real top sets, e1RM, top weight charts, workout log, and backups without a server.

## Screenshots

![THE GYM desktop dashboard](docs/screenshots/dashboard-desktop.png)

<p>
  <img src="docs/screenshots/dashboard-mobile.png" alt="THE GYM mobile dashboard" width="280" />
  <img src="docs/screenshots/add-workout-mobile.png" alt="THE GYM mobile workout entry" width="280" />
</p>

## Features

- Local IndexedDB storage. Your data stays in the browser.
- Dashboard with workout count, top set, e1RM, and top weight.
- Line charts for top weight and e1RM by exercise.
- Workout log where one date counts as one workout even when the day has different set intensities.
- Workout entry with multiple set rows and optional VBT fields.
- Custom exercise creation.
- JSON backup and CSV import/export.
- PWA manifest and service worker for an offline app shell.

## Run Locally

```bash
npm install
npm run dev
```

Open the local URL from the terminal, usually `http://127.0.0.1:5173/`.

## Verify

```bash
npm test -- --run
npm run build
npm audit --audit-level=moderate
```

## Spreadsheet Import

The app can import CSV files exported from THE GYM. Use the CSV export as the spreadsheet template.

## Next Steps

Likely roadmap: accounts and sync, coach roles, Telegram Mini App shell, and VBT device imports.
