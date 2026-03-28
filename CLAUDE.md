# yawm

A daily productivity tracker built with Electron. Tracks habits, prayers, and diet/nutrition — all stored locally as JSON.

## Project Structure

```
yawm-clean/
├── main.js              # Electron entry point → requires src/main/index.js
├── preload.js           # Context bridge — exposes window.yawm API to renderer
├── package.json         # Electron + electron-builder config
├── setup.bat            # Windows one-click build script
├── icon.png             # App icon (required for builds)
│
├── src/
│   ├── main/            # ── BACKEND (Node.js / Electron main process) ──
│   │   ├── index.js     # App lifecycle: app.whenReady, window-all-closed
│   │   ├── window.js    # BrowserWindow creation and config
│   │   └── ipc.js       # IPC handler registration (load/save/get-path)
│   │
│   ├── database/        # ── DATABASE LAYER ──
│   │   ├── db.js        # File I/O: load(), save(data), getPath()
│   │   └── schema.js    # Default data: getDefaultDB(), buildDefaultSections(), initDietDefaults()
│   │
│   └── renderer/        # ── FRONTEND (Chromium renderer, ES Modules) ──
│       ├── index.html   # HTML shell (sidebar, mount points, script type=module)
│       ├── app.js       # Init, nav(), render(), applySettings(), window globals
│       ├── state.js     # Shared state: { db, currentOffset, currentPage, openSections, timers, dietTab }
│       ├── api.js       # window.yawm bridge + localStorage fallback
│       ├── constants.js # DAYS, MONTHS, HABIT_TYPES, PRAYER_DEF, ACTIVITY_LEVELS, MEAL_DEFS, etc.
│       ├── utils.js     # Pure helpers: dateKey, getLog, setLog, persist, findHabit, isHabitDone, etc.
│       │
│       ├── pages/
│       │   ├── today.js     # Today page: habits, week strip, stat cards, day nav
│       │   ├── analytics.js # Heatmap, bar chart, category breakdown
│       │   ├── diet.js      # Macro calculator, food log, weight tracker, meal timing
│       │   ├── manage.js    # Add/edit/delete habits and sections
│       │   └── settings.js  # Theme, accent color, data export/reset
│       │
│       ├── components/
│       │   ├── habitControls.js # All habit type renders + handlers (checkbox, counter, timer, etc.)
│       │   ├── prayer.js        # Prayer section render + togglePrayer()
│       │   ├── modal.js         # openModal, closeModal, colorRow, pickColor
│       │   ├── toast.js         # toast(msg) — 1.5s bottom notification
│       │   └── weekStrip.js     # buildWeekStrip(), buildStatCards()
│       │
│       └── styles/
│           └── styles.css   # All CSS — theme tokens, component styles
```

## Architecture

### Backend (`src/main/` + `src/database/`)
- CommonJS (`require`/`module.exports`)
- `db.js` reads/writes `%APPDATA%/yawm/yawm-v3.json` (or equivalent per OS)
- `schema.js` defines default data — used on first launch and after reset
- IPC channel: renderer → `window.yawm.*` → `preload.js` → `ipcRenderer` → `ipc.js` → `db.js`

### Frontend (`src/renderer/`)
- ES Modules (`import`/`export`) — no bundler, loaded natively by Electron's Chromium
- `app.js` is the entry (`<script type="module" src="app.js">`)
- Since HTML templates use inline `onclick="..."` handlers, `app.js` explicitly exposes all handler functions on `window` via `Object.assign(window, {...})`
- Circular import prevention: `today.js` / `prayer.js` need each other's updaters — resolved via `window._updateTopRing`, `window._updateStatCardsInline`, etc. set in `app.js`

### Data Flow
```
User action
  → handler (habitControls / prayer / pages)
  → mutate state.db
  → persist() [utils.js]
  → api.saveData(state.db)
  → window.yawm.saveData()  [preload.js]
  → ipcRenderer → ipcMain   [ipc.js]
  → db.save()               [db.js → yawm-v3.json]
```

### Data Model (`yawm-v3.json`)
```json
{
  "sections": [{ "id": "...", "title": "...", "color": "#hex", "habits": [...] }],
  "logs": { "YYYY-MM-DD": { "habit-id": value } },
  "settings": { "theme": "dark", "accent": "#7ecb8f", ... },
  "diet": { "profile": {...}, "foodLogs": {...}, "waterLogs": {...}, "weightLog": [...] }
}
```

## Running Locally

```bash
npm install
npm start
```

## Building

```bash
npm run build-win    # Windows portable .exe
npm run build-mac    # macOS .dmg
npm run build-linux  # Linux AppImage
```

## Key Edit Locations

| Task | File |
|------|------|
| Add a new habit type | `src/renderer/components/habitControls.js` → `buildHabitRow()` + `isHabitDone()` in `utils.js` |
| Change a theme | `src/renderer/styles/styles.css` → `[data-theme="..."]` block |
| Add a new page | `src/renderer/pages/` new file + `render()` in `app.js` + sidebar button in `index.html` |
| Change default habits | `src/renderer/app.js` → `buildDefaultSections()` (also mirrored in `src/database/schema.js`) |
| Change IPC / file I/O | `src/database/db.js` + `src/main/ipc.js` |
| Change window config | `src/main/window.js` |

## Habit Types

`checkbox`, `checkbox_round`, `yesno`, `counter`, `slider`, `stars`, `mood`, `timer`, `checklist`, `note`, `progress`

## Themes

`dark`, `light`, `midnight`, `sand`, `forest`, `rose`, `slate`, `cream`
