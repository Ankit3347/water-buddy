const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('dewyBridge', {
  moveWindow: (x, y) => ipcRenderer.send('move-window', { x, y }),
  getScreenInfo: () => ipcRenderer.invoke('get-screen-info'),
  requestHide: () => ipcRenderer.send('request-hide'),
  requestShow: () => ipcRenderer.send('request-show'),
  onForceReminder: (cb) => ipcRenderer.on('force-reminder', () => cb()),
});
