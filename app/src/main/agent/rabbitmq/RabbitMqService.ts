import { EventEmitter } from 'events'
import * as amqp from 'amqplib'
import { randomUUID } from 'crypto'

export interface RabbitMqConfig {
  host: string
  port: number
  virtualHost: string
  username: string
  password: string
  exchange: string
}

/**
 * RabbitMQ 数据源服�?
 *
 * 连接�?fanout 类型交换机，创建独占临时队列（UUID 命名）接收重量数据�?
 * 消息体为字符串类型的重量数值（kg），例如�?1234.5"
 *
 * 事件�?
 *   'connected'  连接并开始消�?
 *   'reading'    { weight: number, unit: 'kg' }
 *   'error'      Error
 */
export class RabbitMqService extends EventEmitter {
  private config: RabbitMqConfig
  private connection: amqp.ChannelModel | null = null
  private channel: amqp.Channel | null = null

  constructor(config: RabbitMqConfig) {
    super()
    this.config = config
  }

  async open(): Promise<void> {
    const { host, port, virtualHost, username, password, exchange } = this.config
    const url = `amqp://${username}:${password}@${host}:${port}/${encodeURIComponent(virtualHost)}`

    const conn = await amqp.connect(url)
    this.connection = conn
    const ch = await conn.createChannel()
    this.channel = ch

    // 确保交换机存在（fanout 类型，持久化�?
    await ch.assertExchange(exchange, 'fanout', { durable: false })

    // 创建独占临时队列，连接断开�?broker 自动删除
    const queueName = randomUUID()
    await ch.assertQueue(queueName, { exclusive: true, autoDelete: true })

    // fanout 不需�?routingKey，传空字符串即可
    await ch.bindQueue(queueName, exchange, '')

    ch.consume(queueName, (msg: amqp.ConsumeMessage | null) => {
      if (!msg) return
      const weight = parseFloat(msg.content.toString().trim())
      if (!isNaN(weight)) this.emit('reading', { weight, unit: 'kg' })
      ch.ack(msg)
    })

    conn.on('error', (err: Error) => this.emit('error', err))
    conn.on('close', () => this.emit('error', new Error('RabbitMQ connection closed')))

    this.emit('connected', { exchange })
  }

  async close(): Promise<void> {
    try { await this.channel?.close() } catch { /* ignore */ }
    try { await this.connection?.close() } catch { /* ignore */ }
    this.channel = null
    this.connection = null
  }
}
