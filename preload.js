const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('yawm', {
  loadData: () => ipcRenderer.invoke('load-data'),
  saveData: (d) => ipcRenderer.invoke('save-data', d),
  getDataPath: () => ipcRenderer.invoke('get-data-path'),
})
