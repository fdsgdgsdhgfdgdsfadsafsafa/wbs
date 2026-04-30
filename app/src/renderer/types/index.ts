export interface WeightEvent {
  scaleIndex: number
  weight: number
  unit: string
  sequence: number
  ts: string
}

export interface DeviceStatus {
  online: boolean
  serialConnected: boolean
  usingMock?: boolean
  lastWeight?: number
}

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
  logging: { level: string; retainDays: number }
}

export interface PackagingOrder {
  id: number
  productName: string
  targetWeight: number
  actualWeight: number
  status: string
  createdAt: string
}

export interface LoginResponse {
  token: string
}
