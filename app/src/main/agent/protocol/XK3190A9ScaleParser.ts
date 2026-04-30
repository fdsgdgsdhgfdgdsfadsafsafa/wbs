import { ScaleParser, WeightReading } from './ScaleParser'

/**
 * 耀�?XK3190-A9 协议解析器（scaleModel: XK3190_A9�?
 *
 * 连续方式（tF=0�?2 字节帧：
 *   STX(02H) | SGN | D1 | D2 | D3 | D4 | D5 | D6 | DEC | CKH | CKL | ETX(03H)
 *
 *   frame[0]    = STX 0x02
 *   frame[1]    = 符号�?'+' (0x2B) �?'-' (0x2D)
 *   frame[2..7] = 6 �?ASCII 重量数字（高位→低位，无小数点字符）
 *   frame[8]    = 小数点位�?ASCII '0'~'4'（从右数�?=无小数）
 *   frame[9]    = 异或校验高四�?ASCII hex
 *   frame[10]   = 异或校验低四�?ASCII hex
 *   frame[11]   = ETX 0x03
 *
 * 异或校验 = frame[1] �?frame[2] �?�?�?frame[8]
 * 重量     = parseInt(frame[2..7]) / 10^frame[8]，符号由 frame[1] 决定
 */
export class XK3190A9ScaleParser extends ScaleParser {
  private static readonly STX = 0x02
  private static readonly ETX = 0x03
  private static readonly FRAME_LEN = 12

  private buf = Buffer.alloc(0)

  push(chunk: Buffer): void {
    this.buf = Buffer.concat([this.buf, chunk])
    this.extractFrames()
  }

  private extractFrames(): void {
    while (this.buf.length >= XK3190A9ScaleParser.FRAME_LEN) {
      const stxIdx = this.buf.indexOf(XK3190A9ScaleParser.STX)
      if (stxIdx === -1) { this.buf = Buffer.alloc(0); return }
      if (stxIdx > 0)    { this.buf = this.buf.subarray(stxIdx); continue }

      if (this.buf.length < XK3190A9ScaleParser.FRAME_LEN) return

      if (this.buf[11] !== XK3190A9ScaleParser.ETX) {
        this.buf = this.buf.subarray(1)
        continue
      }

      const frame = this.buf.subarray(0, XK3190A9ScaleParser.FRAME_LEN)
      this.buf = this.buf.subarray(XK3190A9ScaleParser.FRAME_LEN)

      const reading = XK3190A9ScaleParser.parseFrame(frame)
      if (reading) this.emit('reading', reading)
    }
  }

  private static parseFrame(frame: Buffer): WeightReading | null {
    // 校验异或：frame[1..8]
    const xorExpected = parseInt(
      String.fromCharCode(frame[9], frame[10]), 16
    )
    let xorActual = 0
    for (let i = 1; i <= 8; i++) xorActual ^= frame[i]
    if (xorActual !== xorExpected) return null

    const sign = frame[1] === 0x2D ? -1 : 1

    const digitsStr = frame.subarray(2, 8).toString('ascii')
    if (!/^\d{6}$/.test(digitsStr)) return null

    const decimalPlaces = frame[8] - 0x30  // ASCII '0'~'4' �?0~4
    if (decimalPlaces < 0 || decimalPlaces > 4) return null

    const rawInt    = parseInt(digitsStr, 10)
    const absWeight = rawInt / Math.pow(10, decimalPlaces)

    return {
      weight:    sign * absWeight,
      unit:      'kg',
      isNet:     false,
      isDynamic: false,
      raw:       frame.toString('hex'),
    }
  }
}
