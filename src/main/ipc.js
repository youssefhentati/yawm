const { ipcMain } = require('electron')
const { load, save, getPath } = require('../database/db')

function registerIpcHandlers() {
  ipcMain.handle('load-data', () => load())
  ipcMain.handle('save-data', (_, d) => { save(d); return true })
  ipcMain.handle('get-data-path', () => getPath())
}

module.exports = { registerIpcHandlers }
