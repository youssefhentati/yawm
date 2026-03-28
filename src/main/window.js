const { BrowserWindow } = require('electron')
const path = require('path')

function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 860, minWidth: 900, minHeight: 600,
    title: 'yawm', backgroundColor: '#0e0f0d',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, '../../preload.js')
    },
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    icon: path.join(__dirname, '../../icon.png'),
  })
  win.loadFile(path.join(__dirname, '../renderer/index.html'))
  win.setMenuBarVisibility(false)
  return win
}

module.exports = { createWindow }
