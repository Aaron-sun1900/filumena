const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('filumena', {
  getBootstrap: () => ipcRenderer.invoke('app:bootstrap'),
  setLocale: (lng) => ipcRenderer.invoke('app:set-locale', lng),
  setTheme: (theme) => ipcRenderer.invoke('app:set-theme', theme),
  setStartupPage: (page) => ipcRenderer.invoke('app:set-startup-page', page),
  onLocaleChanged: (cb) => {
    const listener = (_event, payload) => cb(payload);
    ipcRenderer.on('locale:changed', listener);
    return () => ipcRenderer.removeListener('locale:changed', listener);
  },
  onNavigate: (cb) => {
    const listener = (_event, page) => cb(page);
    ipcRenderer.on('navigate', listener);
    return () => ipcRenderer.removeListener('navigate', listener);
  },
});
