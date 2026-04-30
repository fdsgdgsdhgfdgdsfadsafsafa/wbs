import { describe, it, expect } from 'vitest'
import { ToledoScaleParser } from '../../../src/main/agent/protocol/ToledoScaleParser'
import { createParser } from '../../../src/main/agent/protocol/index'

/**
 * Build a valid 17-byte Toledo frame:
 *   [0]    STX = 0x02
 *   [1]    statusA (unused by parser)
 *   [2]    statusB: bit0=net, bit1=neg, bit2=overload, bit3=dynamic, bit4=kg
 *   [3]    statusC (unused)
 *   [4-9]  weight ASCII string with embedded decimal point (e.g. "012.35")
 *   [10-15] tare ASCII string
 *   [16]   CR = 0x0D
 */
function makeFrame(weightStr: string, statusB: number): Buffer {
  const buf = Buffer.alloc(17)
  buf[0] = 0x02
  buf[1] = 0x00
  buf[2] = statusB
  buf[3] = 0x00
  Buffer.from(weightStr.padStart(6, ' ').slice(0, 6), 'ascii').copy(buf, 4)
  Buffer.from('000000', 'ascii').copy(buf, 10)
  buf[16] = 0x0D
  return buf
}

describe('ToledoScaleParser', () => {
  it('parses a frame with positive kg weight', () => {
    const parser = new ToledoScaleParser()
    const readings: any[] = []
    parser.on('reading', (r) => readings.push(r))

    // weightStr "012.35" 鈫?parseFloat 鈫?12.35, statusB bit4=1 鈫?kg, bit1=0 鈫?positive
    const frame = makeFrame('012.35', 0x10)
    parser.push(frame)

    expect(readings).toHaveLength(1)
    expect(readings[0].weight).toBeCloseTo(12.35)
    expect(readings[0].unit).toBe('kg')
  })

  it('parses a frame with negative weight', () => {
    const parser = new ToledoScaleParser()
    const readings: any[] = []
    parser.on('reading', (r) => readings.push(r))

    // statusB bit1=1 鈫?negative, bit4=1 鈫?kg
    const frame = makeFrame(' 01.50', 0x12)
    parser.push(frame)

    expect(readings).toHaveLength(1)
    expect(readings[0].weight).toBeCloseTo(-1.5)
    expect(readings[0].unit).toBe('kg')
  })

  it('returns no reading for invalid frame (non-numeric weight)', () => {
    const parser = new ToledoScaleParser()
    const readings: any[] = []
    parser.on('reading', (r) => readings.push(r))

    const buf = Buffer.alloc(17)
    buf[0] = 0x02
    buf[2] = 0x10
    Buffer.from('XXXXXX', 'ascii').copy(buf, 4)
    Buffer.from('000000', 'ascii').copy(buf, 10)
    buf[16] = 0x0D
    parser.push(buf)

    expect(readings).toHaveLength(0)
  })

  it('handles chunked input across multiple pushes', () => {
    const parser = new ToledoScaleParser()
    const readings: any[] = []
    parser.on('reading', (r) => readings.push(r))

    const frame = makeFrame('012.35', 0x10)
    parser.push(frame.subarray(0, 8))
    expect(readings).toHaveLength(0)
    parser.push(frame.subarray(8))
    expect(readings).toHaveLength(1)
  })

  it('parses lb unit when bit4 is not set', () => {
    const parser = new ToledoScaleParser()
    const readings: any[] = []
    parser.on('reading', (r) => readings.push(r))

    const frame = makeFrame('027.20', 0x00)
    parser.push(frame)

    expect(readings).toHaveLength(1)
    expect(readings[0].weight).toBeCloseTo(27.2)
    expect(readings[0].unit).toBe('lb')
  })
})

describe('createParser factory', () => {
  it('returns ToledoScaleParser for unknown model', () => {
    const parser = createParser('UNKNOWN')
    expect(parser).toBeInstanceOf(ToledoScaleParser)
  })

  it('returns ToledoScaleParser for empty model string', () => {
    const parser = createParser('')
    expect(parser).toBeInstanceOf(ToledoScaleParser)
  })
})

