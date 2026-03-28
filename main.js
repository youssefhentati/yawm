const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
const fs = require('fs')

const DATA_PATH = path.join(app.getPath('userData'), 'yawm-v3.json')

function loadData() {
  try { if (fs.existsSync(DATA_PATH)) return JSON.parse(fs.readFileSync(DATA_PATH, 'utf8')) } catch(e){}
  return null
}
function saveData(data) { fs.writeFileSync(DATA_PATH, JSON.stringify(data), 'utf8') }

function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 860, minWidth: 900, minHeight: 600,
    title: 'yawm', backgroundColor: '#0e0f0d',
    webPreferences: { nodeIntegration: false, contextIsolation: true, preload: path.join(__dirname, 'preload.js') },
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    icon: path.join(__dirname, 'icon.png'),
  })
  win.loadFile('index.html')
  win.setMenuBarVisibility(false)
}

app.whenReady().then(() => { createWindow(); app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow() }) })
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
ipcMain.handle('load-data', () => loadData())
ipcMain.handle('save-data', (_, d) => { saveData(d); return true })
ipcMain.handle('get-data-path', () => DATA_PATH)
