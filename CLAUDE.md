# yawm

A daily productivity tracker built with Electron. Tracks habits, prayers, and diet/nutrition — all stored locally.

## Project Structure

```
yawm-clean/
├── index.html        # Main renderer HTML (lean shell)
├── main.js           # Electron main process — creates BrowserWindow, handles IPC (load/save data)
├── preload.js        # Context bridge — exposes window.yawm API to renderer
├── package.json      # Electron + electron-builder config
├── setup.bat         # Windows one-click build script
├── icon.png          # App icon (required for builds)
└── assets/
    ├── styles.css    # All CSS — theme tokens, component styles
    └── app.js        # All renderer JavaScript — state, pages, habit logic
```

## Architecture

- **Single-page app** rendered in Electron's BrowserWindow with `contextIsolation: true`
- **No build step** for the renderer — plain HTML/CSS/JS, no bundler
- **Data persistence** via IPC: `window.yawm.saveData(obj)` / `window.yawm.loadData()` — saved to `%APPDATA%/yawm/yawm-v3.json`
- **Themes**: 8 themes (dark, light, midnight, sand, forest, rose, slate, cream) via `data-theme` attribute on `<html>`

## Pages

| Page | Description |
|------|-------------|
| Today | Daily habit tracking — check off habits by section |
| Analytics | Heatmap + bar charts of completion over time |
| Diet & Health | Macro targets, food log, supplement tracker |
| Manage Habits | Add/edit/delete habits and sections |
| Settings | Theme, accent color, notification preferences |

## Habit Types

`checkbox`, `round` (round checkbox), `star` (1–5 rating), `slider`, `counter`, `timer`, `mood`, `yesno`, `checklist`, `note`, `progress`

## Running Locally

```bash
npm install
npm start
```

## Building

```bash
# Windows portable .exe
npm run build-win

# macOS .dmg
npm run build-mac

# Linux AppImage
npm run build-linux
```

Or on Windows, just double-click `setup.bat`.

## Key Files to Edit

- **Add a new habit type**: `assets/app.js` — look for `renderHabitControl()` and `getHabitValue()`
- **Change a theme**: `assets/styles.css` — find the `[data-theme="..."]` block
- **Add a new page**: `assets/app.js` — add to `PAGES` map and sidebar in `index.html`
- **IPC / file I/O**: `main.js`
