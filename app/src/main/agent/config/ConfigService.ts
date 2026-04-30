import * as fs from 'fs'
import * as path from 'path'

export interface SerialSource {
  type: 'serial'
  port: string
  baudRate: number
  dataBits: number
  stopBits: number
  parity: string
}

export interface MqttSource {
  type: 'mqtt'
  host: string
  port: number
  topic: string
  username?: string
  password?: string
}

export interface WebSocketSource {
  type: 'websocket'
  url: string
  token?: string
}

export interface RabbitMqSource {
  type: 'rabbitmq'
  host: string
  port: number
  virtualHost: string
  username: string
  password: string
  exchange: string
}

export type ScaleSource = SerialSource | MqttSource | WebSocketSource | RabbitMqSource

export type Scale = {
  scaleModel: string
  enabled: boolean
} & ScaleSource

export interface AppConfig {
  clientName: string
  clientCode: string
  scales: Scale[]
  serverBaseUrl: string
  updateBaseUrl: string
  logging: {
    level: string
    retainDays: number
  }
}

const DEFAULT_CONFIG: AppConfig = {
  clientName: '',
  clientCode: '',
  scales: [],
  serverBaseUrl: '',
  updateBaseUrl: '',
  logging: { level: 'INFO', retainDays: 30 }
}

export class ConfigService {
  private configPath: string
  private config: AppConfig

  constructor(appHome: string) {
    this.configPath = path.join(appHome, 'config', 'app-config.json')
    this.config = this.load()
  }

  private load(): AppConfig {
    try {
      if (fs.existsSync(this.configPath)) {
        const raw: any = JSON.parse(fs.readFileSync(this.configPath, 'utf-8'))
        if (raw.serial && !raw.scales) {
          raw.scales = [{ type: 'serial', ...raw.serial }]
          raw.clientCode = raw.clientId ?? DEFAULT_CONFIG.clientCode
          raw.clientName = raw.clientId ?? DEFAULT_CONFIG.clientName
          delete raw.serial
          delete raw.clientId
        }
        if (Array.isArray(raw.scales)) {
          raw.scales = raw.scales.map((s: any) => ({
            scaleModel: '',
            enabled: true,
            ...s,
          }))
        }
        if (typeof raw.frontendUrl === 'string' && !raw.updateBaseUrl) {
          raw.updateBaseUrl = raw.frontendUrl
        }
        delete raw.frontendUrl
        delete raw.localWebSocketPort
        delete raw.localWebSocketToken
        return { ...DEFAULT_CONFIG, ...raw }
      }
    } catch {
      // use default
    }
    return { ...DEFAULT_CONFIG, scales: [...DEFAULT_CONFIG.scales] }
  }

  get(): AppConfig { return this.config }
  getPath(): string { return this.configPath }

  save(config: Partial<AppConfig>): void {
    this.config = {
      ...this.config,
      ...config,
      scales: config.scales ?? this.config.scales,
      logging: config.logging
        ? { ...this.config.logging, ...config.logging }
        : this.config.logging,
    }
    fs.mkdirSync(path.dirname(this.configPath), { recursive: true })
    fs.writeFileSync(this.configPath, JSON.stringify(this.config, null, 2))
  }
}
