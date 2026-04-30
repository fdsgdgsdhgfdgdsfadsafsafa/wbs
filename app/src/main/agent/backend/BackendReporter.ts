import * as fs from 'fs'
import * as http from 'http'
import * as https from 'https'
import * as os from 'os'
import * as path from 'path'
import { URL } from 'url'

export interface ClientSnapshot {
  serialConnected: boolean
  serialPort: string
  lastWeight: string
}

interface RegisterPayload {
  clientId: string
  clientType: string
  appVersion: string
  ip: string
}

interface HeartbeatPayload {
  clientId: string
  clientType: string
  appVersion: string
  serialConnected: boolean
  serialPort: string
  backendConnected: boolean
  lastWeight: string
}

export class BackendReporter {
  private readonly serverBaseUrl: string
  private readonly clientId: string
  private readonly getSnapshot: () => ClientSnapshot
  private readonly appVersion: string
  private readonly logPath: string
  private timer: NodeJS.Timeout | null = null
  private inFlight = false
  private started = false
  private backendConnected = false

  constructor(serverBaseUrl: string, clientId: string, logsDir: string, getSnapshot: () => ClientSnapshot) {
    this.serverBaseUrl = normalizeServerBaseUrl(serverBaseUrl)
    this.clientId = clientId
    this.getSnapshot = getSnapshot
    this.appVersion = readAppVersion()
    this.logPath = path.join(logsDir, 'electron-agent.log')
  }

  async start(): Promise<void> {
    if (this.started) return
    this.started = true
    this.log(`start serverBaseUrl=${this.serverBaseUrl} clientId=${this.clientId} appVersion=${this.appVersion}`)

    await this.register()
    await this.sendHeartbeat()

    this.timer = setInterval(() => {
      void this.sendHeartbeat()
    }, 5000)
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer)
    this.timer = null
    this.started = false
    this.log('stop')
  }

  isBackendConnected(): boolean {
    return this.backendConnected
  }

  private async register(): Promise<void> {
    const payload: RegisterPayload = {
      clientId: this.clientId,
      clientType: 'ELECTRON',
      appVersion: this.appVersion,
      ip: resolveLocalIp()
    }

    this.log(`register payload=${JSON.stringify(payload)}`)
    const ok = await this.postJson('/api/clients/register', payload)
    this.backendConnected = ok
    this.log(`register result=${ok}`)
  }

  private async sendHeartbeat(): Promise<void> {
    if (this.inFlight) return
    this.inFlight = true

    try {
      const snapshot = this.getSnapshot()
      const payload: HeartbeatPayload = {
        clientId: this.clientId,
        clientType: 'ELECTRON',
        appVersion: this.appVersion,
        serialConnected: snapshot.serialConnected,
        serialPort: snapshot.serialPort,
        backendConnected: this.backendConnected,
        lastWeight: snapshot.lastWeight
      }

      this.log(`heartbeat payload=${JSON.stringify(payload)}`)
      const ok = await this.postJson('/api/clients/heartbeat', payload)
      this.backendConnected = ok
      this.log(`heartbeat result=${ok}`)
    } finally {
      this.inFlight = false
    }
  }

  private async postJson(endpoint: string, payload: RegisterPayload | HeartbeatPayload): Promise<boolean> {
    const target = new URL(endpoint, `${this.serverBaseUrl}/`)
    const body = JSON.stringify(payload)
    const transport = target.protocol === 'https:' ? https : http

    return new Promise(resolve => {
      const req = transport.request({
        protocol: target.protocol,
        hostname: target.hostname,
        port: target.port,
        path: `${target.pathname}${target.search}`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body)
        },
        timeout: 4000
      }, res => {
        res.resume()
        this.log(`post ${endpoint} status=${res.statusCode ?? 0}`)
        resolve((res.statusCode ?? 500) >= 200 && (res.statusCode ?? 500) < 300)
      })

      req.on('timeout', () => {
        req.destroy(new Error('Request timed out'))
      })
      req.on('error', error => {
        console.warn(`BackendReporter: failed to POST ${endpoint}`, error)
        this.log(`post ${endpoint} error=${String(error)}`)
        resolve(false)
      })

      req.write(body)
      req.end()
    })
  }

  private log(message: string): void {
    try {
      fs.mkdirSync(path.dirname(this.logPath), { recursive: true })
      fs.appendFileSync(this.logPath, `[${new Date().toISOString()}] ${message}\n`)
    } catch {
      // ignore logging failures
    }
  }
}

function normalizeServerBaseUrl(input: string): string {
  try {
    const url = new URL(input)
    if (url.hostname === 'localhost') url.hostname = '127.0.0.1'
    return url.toString().replace(/\/$/, '')
  } catch {
    return input.replace(/\/$/, '')
  }
}

function resolveLocalIp(): string {
  const interfaces = os.networkInterfaces()
  for (const entries of Object.values(interfaces)) {
    for (const entry of entries ?? []) {
      if (entry.family === 'IPv4' && !entry.internal) return entry.address
    }
  }
  return '127.0.0.1'
}

function readAppVersion(): string {
  try {
    const packageJsonPath = path.join(__dirname, '../../package.json')
    const raw = fs.readFileSync(packageJsonPath, 'utf-8')
    const parsed = JSON.parse(raw) as { version?: string }
    return parsed.version ?? '1.0.0'
  } catch {
    return '1.0.0'
  }
}
