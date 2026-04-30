import { app, BrowserWindow, dialog } from 'electron'
import * as fs from 'fs'
import * as os from 'os'
import * as path from 'path'
import { autoUpdater } from 'electron-updater'
import { WeighBarcodeAgent } from './agent/index'
import { registerIpcHandlers } from './ipc-handlers'
import { setApplicationMenu } from './menu'

const startupLogPath = path.join(os.homedir(), 'weigh-barcode-startup.log')

function writeLog(msg: string): void {
  try {
    fs.appendFileSync(startupLogPath, `[${new Date().toISOString()}] ${msg}\n`)
  } catch {
    // ignore
  }
}

function normalizeUpdateBaseUrl(input: string): string {
  return input.trim().replace(/\/+$/, '')
}

function isConfigComplete(cfg: {
  clientName?: string
  clientCode?: string
  serverBaseUrl?: string
  updateBaseUrl?: string
}): boolean {
  return Boolean(
    cfg.clientName?.trim() &&
    cfg.clientCode?.trim() &&
    cfg.serverBaseUrl?.trim() &&
    cfg.updateBaseUrl?.trim()
  )
}

function configureAutoUpdater(updateBaseUrl: string): void {
  const normalized = normalizeUpdateBaseUrl(updateBaseUrl)

  if (!normalized) {
    writeLog('autoUpdater skipped: updateBaseUrl is empty')
    return
  }

  autoUpdater.setFeedURL({
    provider: 'generic',
    url: `${normalized}/`,
  })
  writeLog(`autoUpdater feed configured: ${normalized}/`)
}

process.on('uncaughtException', (err) => {
  writeLog(`CRASH uncaughtException: ${err.stack ?? err.message}`)
})

process.on('unhandledRejection', (reason) => {
  writeLog(`CRASH unhandledRejection: ${String(reason)}`)
})

writeLog(`=== startup pid=${process.pid} arch=${process.arch} platform=${process.platform} exe=${process.execPath}`)

let mainWindow: BrowserWindow | null = null
let agent: WeighBarcodeAgent | null = null

function createMainWindow(initialRoute = '/'): BrowserWindow {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (process.env.ELECTRON_RENDERER_URL) {
    const url = new URL(process.env.ELECTRON_RENDERER_URL)
    url.hash = initialRoute
    win.loadURL(url.toString())
  } else {
    win.loadFile(path.join(__dirname, '../renderer/index.html'), { hash: initialRoute })
  }

  win.on('closed', () => { mainWindow = null })
  return win
}

app.whenReady().then(async () => {
  writeLog('app ready')

  try {
    const appHome = app.isPackaged
      ? path.dirname(app.getPath('exe'))
      : app.getPath('userData')
    const logsDir = app.getPath('logs')
    writeLog(`appHome=${appHome} logsDir=${logsDir} isPackaged=${app.isPackaged}`)

    agent = new WeighBarcodeAgent(appHome, logsDir)
    writeLog('WeighBarcodeAgent created')

    setApplicationMenu(() => mainWindow)
    registerIpcHandlers(agent, () => mainWindow, () => {
      const cfg = agent?.getConfig()
      if (cfg) configureAutoUpdater(cfg.updateBaseUrl)
    })

    const config = agent.getConfig()
    const configComplete = isConfigComplete(config)
    writeLog(`configComplete=${configComplete}`)

    if (configComplete) {
      writeLog('starting agent')
      await agent.start()
      writeLog('agent started')
      configureAutoUpdater(config.updateBaseUrl)
    } else {
      writeLog('agent start skipped: configuration incomplete')
    }

    mainWindow = createMainWindow(configComplete ? '/' : '/settings')
    writeLog(`window created route=${configComplete ? '/' : '/settings'}`)

    if (configComplete && app.isPackaged && normalizeUpdateBaseUrl(config.updateBaseUrl)) {
      autoUpdater.checkForUpdatesAndNotify()
    }
  } catch (err) {
    const detail = err instanceof Error ? (err.stack ?? err.message) : String(err)
    writeLog(`STARTUP FAILED: ${detail}`)
    dialog.showErrorBox(
      '\u79f0\u91cd\u6761\u7801\u7cfb\u7edf - \u542f\u52a8\u5931\u8d25',
      `${detail}\n\n\u8be6\u7ec6\u65e5\u5fd7\uff1a${startupLogPath}`
    )
    app.quit()
  }
})

app.on('window-all-closed', () => {
  writeLog('window-all-closed')
  agent?.stop()
  if (process.platform !== 'darwin') app.quit()
})
