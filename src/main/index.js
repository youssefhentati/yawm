const { app } = require('electron')
const { createWindow } = require('./window')
const { registerIpcHandlers } = require('./ipc')

app.whenReady().then(() => {
  registerIpcHandlers()
  createWindow()
  app.on('activate', () => {
    const { BrowserWindow } = require('electron')
    if (!BrowserWindow.getAllWindows().length) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
