const {contextBridge, ipcRenderer} = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  append: (data) => ipcRenderer.invoke('clipboard-append', data),
  replace: (text) => ipcRenderer.invoke('clipboard-replace', text),
  onNewCopy: (callback) => ipcRenderer.on('new-copy', (event, text) => callback(text)) 
})