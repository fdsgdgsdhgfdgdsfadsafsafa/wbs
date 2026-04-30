import { app, BrowserWindow, ipcMain, shell } from 'electron'
import { SerialPort } from 'serialport'
import { WeighBarcodeAgent } from './agent/index'

export function registerIpcHandlers(
  agent: WeighBarcodeAgent,
  getWin: () => BrowserWindow | null,
  onConfigReloaded?: () => void
): void {
  let lastWeight: any = null

  agent.on('weight', (data: any) => {
    lastWeight = data
    const w = getWin()
    if (w && !w.isDestroyed()) w.webContents.send('agent:weight', data)
  })

  ipcMain.handle('agent:getStatus', () => agent.getStatus())
  ipcMain.handle('agent:getCurrentWeight', () => lastWeight)
  ipcMain.handle('agent:loadConfig', () => agent.getConfig())
  ipcMain.handle('agent:saveConfig', (_event: any, config: any) => { agent.saveConfig(config) })
  ipcMain.handle('agent:openConfigDir', () => shell.showItemInFolder(agent.getConfigPath()))
  ipcMain.handle('agent:exportLogs', () => ({ message: 'Log export not implemented' }))
  ipcMain.handle('agent:listSerialPorts', () => SerialPort.list())
  ipcMain.handle('agent:reloadConfig', async () => {
    await agent.reload()
    onConfigReloaded?.()
  })
  ipcMain.handle('agent:quitApp', () => {
    app.quit()
  })
}
