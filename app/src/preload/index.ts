import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('weighBarcodeAgent', {
  getStatus: () => ipcRenderer.invoke('agent:getStatus'),
  getCurrentWeight: () => ipcRenderer.invoke('agent:getCurrentWeight'),

  subscribeWeight: (cb: (data: any) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, data: any) => cb(data)
    ipcRenderer.on('agent:weight', handler)
    return () => ipcRenderer.removeListener('agent:weight', handler)
  },

  loadConfig: () => ipcRenderer.invoke('agent:loadConfig'),
  saveConfig: (config: any) => ipcRenderer.invoke('agent:saveConfig', config),
  openConfigDir: () => ipcRenderer.invoke('agent:openConfigDir'),
  exportLogs: () => ipcRenderer.invoke('agent:exportLogs'),
  listSerialPorts: () => ipcRenderer.invoke('agent:listSerialPorts'),
  reloadConfig: () => ipcRenderer.invoke('agent:reloadConfig'),
  quitApp: () => ipcRenderer.invoke('agent:quitApp'),

  onNavigate: (cb: (path: string) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, path: string) => cb(path)
    ipcRenderer.on('navigate', handler)
    return () => ipcRenderer.removeListener('navigate', handler)
  },
})
