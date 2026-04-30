import { ScaleParser, WeightReading } from './ScaleParser'

/**
 * 托利多地磅协议解析器（scaleModel: TOLEDO�?
 *
 * 17 字节帧：STX(02H) | A | B | C | X*6 | Y*6 | CR(0DH)
 *
 * �?GENERIC 协议的区别：
 *   - 重量 ASCII 字符串中直接含小数点（如 "012.34"），无需通过状态字 A 换算
 *   - 状态字 B bit1: �?0 / �?1（同 GENERIC�?
 *   - 状态字 B 其余位与 GENERIC 相同
 */
export class ToledoScaleParser extends ScaleParser {
  private static readonly STX = 0x02
  private static readonly CR  = 0x0D
  private static readonly FRAME_LEN = 17

  private buf = Buffer.alloc(0)

  push(chunk: Buffer): void {
    this.buf = Buffer.concat([this.buf, chunk])
    this.extractFrames()
  }

  private extractFrames(): void {
    while (this.buf.length >= ToledoScaleParser.FRAME_LEN) {
      const stxIdx = this.buf.indexOf(ToledoScaleParser.STX)
      if (stxIdx === -1) { this.buf = Buffer.alloc(0); return }
      if (stxIdx > 0)    { this.buf = this.buf.subarray(stxIdx); continue }

      if (this.buf.length < ToledoScaleParser.FRAME_LEN) return

      if (this.buf[16] !== ToledoScaleParser.CR) {
        this.buf = this.buf.subarray(1)
        continue
      }

      const frame = this.buf.subarray(0, ToledoScaleParser.FRAME_LEN)
      this.buf = this.buf.subarray(ToledoScaleParser.FRAME_LEN)

      const reading = ToledoScaleParser.parseFrame(frame)
      if (reading) this.emit('reading', reading)
    }
  }

  private static parseFrame(frame: Buffer): WeightReading | null {
    const statusB = frame[2]

    const weightStr = frame.subarray(4, 10).toString('ascii').trim()
    const absWeight = parseFloat(weightStr)
    if (isNaN(absWeight)) return null

    return {
      weight:    (statusB & 0x02) ? -absWeight : absWeight,
      unit:      (statusB & 0x10) ? 'kg' : 'lb',
      isNet:     (statusB & 0x01) !== 0,
      isDynamic: (statusB & 0x08) !== 0,
      raw:       frame.toString('hex'),
    }
  }
}
