import { EventEmitter } from 'events'
import { SerialPort } from 'serialport'

export interface SerialConfig {
  port: string
  baudRate: number
  dataBits?: 5 | 6 | 7 | 8
  stopBits?: 1 | 1.5 | 2
  parity?: 'none' | 'even' | 'odd' | 'mark' | 'space'
}

export class SerialService extends EventEmitter {
  private config: SerialConfig
  private port: any = null

  constructor(config: SerialConfig) {
    super()
    this.config = config
  }

  async open(): Promise<void> {
    this.port = new SerialPort({
      path: this.config.port,
      baudRate: this.config.baudRate,
      dataBits: this.config.dataBits ?? 8,
      stopBits: this.config.stopBits ?? 1,
      parity: this.config.parity ?? 'none',
      autoOpen: false
    })
    await new Promise<void>((resolve, reject) => {
      this.port.open((err: Error | null) => err ? reject(err) : resolve())
    })
    this.port.on('data', (chunk: Buffer) => this.emit('data', chunk))
    this.port.on('error', (err: Error) => this.emit('error', err))
    this.emit('connected', { port: this.config.port })
  }

  close(): Promise<void> {
    return new Promise(resolve => {
      if (this.port?.isOpen) this.port.close(() => resolve())
      else resolve()
    })
  }
}
