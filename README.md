# yawm

A local-first daily productivity tracker built with Electron. Track habits, prayers, and nutrition — all stored on your machine, no account required.

---

## Features

- **Habit tracking** — 11 input types: checkbox, counter, timer, slider, stars, mood, yes/no, checklist, note, progress bar
- **Prayer tracker** — fard and sunnah for all 6 daily prayers
- **Diet & health** — macro calculator (Mifflin-St Jeor), food log, water tracker, weight log
- **Analytics** — yearly heatmap, weekly bar chart, per-category streaks
- **8 themes** — dark, light, midnight, sand, forest, rose, slate, cream
- **Fully offline** — data lives in a single JSON file on your machine

---

## Software Architecture

The app is split into three distinct layers following a clean separation of concerns.

```
yawm/
├── main.js              # Entry point (delegates to src/main/)
├── preload.js           # IPC bridge exposed to renderer
├── package.json
│
└── src/
    ├── main/            # Backend — Electron main process (Node.js)
    ├── database/        # Database layer — file I/O and schema
    └── renderer/        # Frontend — Chromium renderer (ES Modules)
```

### Backend — `src/main/`

Runs in Node.js as the Electron main process. Handles the app lifecycle and inter-process communication.

| File | Responsibility |
|------|---------------|
| `index.js` | App lifecycle: `app.whenReady`, `window-all-closed` |
| `window.js` | Creates the `BrowserWindow` with security settings |
| `ipc.js` | Registers IPC handlers: `load-data`, `save-data`, `get-data-path` |

### Database — `src/database/`

A dedicated data layer. The backend never touches data directly — it goes through this layer.

| File | Responsibility |
|------|---------------|
| `db.js` | File I/O: `load()`, `save(data)`, `getPath()` — reads/writes `yawm-v3.json` |
| `schema.js` | Default data: `getDefaultDB()`, `buildDefaultSections()`, `initDietDefaults()` |

Data is stored as a single JSON file at:
- **Windows:** `%APPDATA%\yawm\yawm-v3.json`
- **macOS:** `~/Library/Application Support/yawm/yawm-v3.json`
- **Linux:** `~/.config/yawm/yawm-v3.json`

### Frontend — `src/renderer/`

Runs in Chromium as the Electron renderer process. Uses native ES Modules — no build step, no bundler.

```
src/renderer/
├── index.html           # HTML shell (sidebar + mount points)
├── app.js               # App entry: init, navigation, exposes handlers on window
├── state.js             # Shared singleton state object
├── api.js               # Calls window.yawm (IPC) with localStorage fallback
├── constants.js         # DAYS, HABIT_TYPES, PRAYER_DEF, ACTIVITY_LEVELS, etc.
├── utils.js             # Pure helpers: dateKey, persist, findHabit, isHabitDone, etc.
│
├── pages/
│   ├── today.js         # Daily habit view, week strip, stat cards, day navigation
│   ├── analytics.js     # Yearly heatmap, weekly bar chart, category breakdown
│   ├── diet.js          # Macro calculator, food log, water & weight tracking
│   ├── manage.js        # Add / edit / delete habits and sections
│   └── settings.js      # Theme, accent color, data export and reset
│
├── components/
│   ├── habitControls.js # Renders all 11 habit types + their event handlers
│   ├── prayer.js        # Prayer section render and toggle
│   ├── modal.js         # Modal system: open, close, color picker
│   ├── toast.js         # Bottom toast notification
│   └── weekStrip.js     # 7-day strip and stat cards (streak, prayers, week score)
│
└── styles/
    └── styles.css       # All CSS — theme tokens, layout, component styles
```

### Data Flow

```
User interaction
    │
    ▼
Handler function (habitControls / prayer / pages)
    │  mutates
    ▼
state.db  (src/renderer/state.js)
    │  via persist()
    ▼
api.saveData()  (src/renderer/api.js)
    │  via window.yawm.saveData()
    ▼
preload.js  →  ipcRenderer.invoke('save-data')
    │
    ▼
ipc.js  →  db.save()  (src/database/db.js)
    │
    ▼
yawm-v3.json  (disk)
```

### IPC Bridge

`preload.js` exposes a safe `window.yawm` API to the renderer using Electron's context bridge:

```js
window.yawm.loadData()    // → Promise<object|null>
window.yawm.saveData(obj) // → Promise<true>
window.yawm.getDataPath() // → Promise<string>
```

### Data Schema

```json
{
  "sections": [
    {
      "id": "fitness",
      "title": "Fitness",
      "color": "#7ecb8f",
      "habits": [
        {
          "id": "h-train",
          "name": "Training session",
          "note": "2–3 hrs",
          "type": "timer",
          "config": { "goal": 120 }
        }
      ]
    }
  ],
  "logs": {
    "2025-03-28": {
      "h-train": 4320,
      "h-stretch": true,
      "fard-fajr": true
    }
  },
  "settings": {
    "theme": "dark",
    "accent": "#7ecb8f",
    "showNotes": true
  },
  "diet": {
    "profile": { "weight": 75, "height": 175, "age": 20, "sex": "male", "activityIndex": 2, "goal": "bulk" },
    "foodLogs": { "2025-03-28": [{ "name": "Oats", "kcal": 350, "protein": 12, "carbs": 60, "fat": 6 }] },
    "waterLogs": { "2025-03-28": 6 },
    "weightLog": [{ "date": "2025-03-28", "weight": 75.5 }]
  }
}
```

---

## Prerequisites

- [Node.js](https://nodejs.org) v18 or later
- npm (bundled with Node.js)

---

## Running Locally

```bash
# 1. Clone the repo
git clone https://github.com/youssefhentati/yawm.git
cd yawm

# 2. Install dependencies
npm install

# 3. Start the app
npm start
```

---

## Building a Distributable

```bash
# Windows — produces a portable .exe in dist/
npm run build-win

# macOS — produces a .dmg in dist/
npm run build-mac

# Linux — produces an AppImage in dist/
npm run build-linux
```

On Windows you can also double-click `setup.bat` — it installs dependencies and builds automatically.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | [Electron](https://electronjs.org) v28 |
| Frontend | Vanilla JS (ES Modules), HTML, CSS |
| Fonts | Instrument Serif, DM Sans (Google Fonts) |
| Persistence | JSON file via Node.js `fs` |
| Build | [electron-builder](https://www.electron.build) v24 |
| Bundler | None — ES Modules load natively in Chromium |
