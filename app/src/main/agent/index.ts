import { EventEmitter } from 'events'
import { SerialService } from './serial/SerialService'
import { createParser, ScaleParser } from './protocol/index'
import { RabbitMqService } from './rabbitmq/RabbitMqService'
import { ConfigService, AppConfig, Scale, SerialSource, RabbitMqSource } from './config/ConfigService'
import { BackendReporter } from './backend/BackendReporter'

export class WeighBarcodeAgent extends EventEmitter {
  private configService: ConfigService
  private serials: SerialService[] = []
  private parsers: ScaleParser[] = []
  private rabbitmqs: RabbitMqService[] = []
  private backendReporter: BackendReporter | null = null
  private serialConnected = false
  private serialPort = ''
  private scaleWeights = new Map<number, number>()
  private logsDir: string

  constructor(appHome: string, logsDir: string) {
    super()
    this.configService = new ConfigService(appHome)
    this.logsDir = logsDir
  }

  async start(): Promise<void> {
    await this.startBackendReporter()
    await this.startSources()
  }

  async reload(): Promise<void> {
    this.backendReporter?.stop()
    await this.stopSources()
    await this.startBackendReporter()
    await this.startSources()
  }

  private async startBackendReporter(): Promise<void> {
    const cfg = this.configService.get()
    this.backendReporter = new BackendReporter(cfg.serverBaseUrl, cfg.clientCode, this.logsDir, () => ({
      serialConnected: this.serialConnected,
      serialPort: this.serialPort,
      lastWeight: [...this.scaleWeights.entries()]
        .sort(([a], [b]) => a - b)
        .map(([, w]) => String(w))
        .join(' | ')
    }))
    await this.backendReporter.start()
  }

  private async stopSources(): Promise<void> {
    await Promise.all(this.serials.map(s => s.close()))
    await Promise.all(this.rabbitmqs.map(r => r.close()))
    this.serials = []
    this.parsers = []
    this.rabbitmqs = []
    this.serialConnected = false
    this.serialPort = ''
    this.scaleWeights.clear()
  }

  private async startSources(): Promise<void> {
    const cfg = this.configService.get()
    const enabledScales = cfg.scales.filter(s => s.enabled)

    enabledScales.forEach((scale, scaleIndex) => {
      if (scale.type === 'serial') {
        const serialScale = scale as Scale & SerialSource
        const parser = createParser(serialScale.scaleModel)
        const serial = new SerialService({
          port: serialScale.port,
          baudRate: serialScale.baudRate,
          dataBits: serialScale.dataBits as any,
          stopBits: serialScale.stopBits as any,
          parity: serialScale.parity as any
        })

        serial.on('data', (chunk: Buffer) => parser.push(chunk))
        parser.on('reading', (reading: { weight: number; unit: string }) =>
          this.onReading(reading, scaleIndex)
        )
        serial.on('connected', (info: any) => {
          this.serialConnected = true
          if (scaleIndex === 0) this.serialPort = info?.port ?? serialScale.port
          this.emit('connected', { ...info, scaleIndex })
        })
        serial.on('error', (err: Error) => {
          this.emit('error', err)
        })

        this.parsers.push(parser)
        this.serials.push(serial)
      } else if (scale.type === 'rabbitmq') {
        const mqScale = scale as Scale & RabbitMqSource
        const mq = new RabbitMqService({
          host: mqScale.host,
          port: mqScale.port,
          virtualHost: mqScale.virtualHost,
          username: mqScale.username,
          password: mqScale.password,
          exchange: mqScale.exchange
        })

        mq.on('reading', (reading: { weight: number; unit: string }) =>
          this.onReading(reading, scaleIndex)
        )
        mq.on('connected', (info: any) => {
          this.emit('connected', { ...info, scaleIndex })
        })
        mq.on('error', (err: Error) => {
          this.emit('error', err)
        })

        this.rabbitmqs.push(mq)
      }
    })

    await Promise.all([
      ...this.serials.map(s => s.open()),
      ...this.rabbitmqs.map(r => r.open())
    ])
  }

  private onReading(reading: { weight: number; unit: string }, scaleIndex: number): void {
    this.scaleWeights.set(scaleIndex, reading.weight)
    this.emit('weight', { ...reading, scaleIndex })
  }

  getConfig(): AppConfig { return this.configService.get() }
  getConfigPath(): string { return this.configService.getPath() }
  saveConfig(partial: Partial<AppConfig>): void { this.configService.save(partial) }

  getStatus(): { online: boolean; serialConnected: boolean; backendConnected: boolean } {
    return {
      online: true,
      serialConnected: this.serialConnected,
      backendConnected: this.backendReporter?.isBackendConnected() ?? false
    }
  }

  stop(): void {
    this.backendReporter?.stop()
    void this.stopSources()
  }
}

export type { AppConfig }
