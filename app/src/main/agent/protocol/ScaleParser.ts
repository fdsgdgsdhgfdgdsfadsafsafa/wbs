import { EventEmitter } from 'events'

export interface WeightReading {
  weight: number
  unit: string
  isNet: boolean
  isDynamic: boolean
  raw: string
}

/** 所有协议解析器的抽象基�?*/
export abstract class ScaleParser extends EventEmitter {
  abstract push(chunk: Buffer): void
}
