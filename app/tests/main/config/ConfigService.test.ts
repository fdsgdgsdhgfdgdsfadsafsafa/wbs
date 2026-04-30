import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import * as fs from 'fs'
import * as path from 'path'
import * as os from 'os'
import { ConfigService } from '../../../src/main/agent/config/ConfigService'

let tmpDir: string

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'weigh-barcode-test-'))
})

afterEach(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true })
})

describe('ConfigService - new install', () => {
  it('returns default config with clientName, clientCode, scales', () => {
    const svc = new ConfigService(tmpDir)
    const cfg = svc.get()
    expect(cfg.clientName).toBeDefined()
    expect(cfg.clientCode).toBeDefined()
    expect(Array.isArray(cfg.scales)).toBe(true)
    expect(cfg.scales.length).toBeGreaterThan(0)
    expect(cfg.scales[0].type).toBe('serial')
  })

  it('default config does not include frontendUrl or localWebSocketPort', () => {
    const svc = new ConfigService(tmpDir)
    const cfg = svc.get() as any
    expect(cfg.frontendUrl).toBeUndefined()
    expect(cfg.localWebSocketPort).toBeUndefined()
    expect(cfg.localWebSocketToken).toBeUndefined()
  })
})

describe('ConfigService - migration', () => {
  it('migrates old config with serial field to scales[]', () => {
    const oldConfig = {
      clientId: 'OLD-CLIENT',
      serverBaseUrl: 'http://localhost:8080',
      localWebSocketPort: 17891,
      localWebSocketToken: 'token',
      serial: { port: 'COM3', baudRate: 9600, dataBits: 8, stopBits: 1, parity: 'none' },
      logging: { level: 'INFO', retainDays: 30 }
    }
    const cfgDir = path.join(tmpDir, 'config')
    fs.mkdirSync(cfgDir, { recursive: true })
    fs.writeFileSync(path.join(cfgDir, 'app-config.json'), JSON.stringify(oldConfig))

    const svc = new ConfigService(tmpDir)
    const cfg = svc.get()

    expect(cfg.clientCode).toBe('OLD-CLIENT')
    expect(cfg.clientName).toBe('OLD-CLIENT')
    expect(cfg.scales).toHaveLength(1)
    expect(cfg.scales[0].type).toBe('serial')
    expect((cfg.scales[0] as any).port).toBe('COM3')
    expect((cfg as any).localWebSocketPort).toBeUndefined()
    expect((cfg as any).localWebSocketToken).toBeUndefined()
  })
})

describe('ConfigService - save', () => {
  it('replaces scales array entirely on save', () => {
    const svc = new ConfigService(tmpDir)
    const newScales = [
      { type: 'mqtt' as const, host: 'broker.test', port: 1883, topic: '/weight' }
    ]
    svc.save({ scales: newScales })
    expect(svc.get().scales).toHaveLength(1)
    expect(svc.get().scales[0].type).toBe('mqtt')
  })

  it('persists config to disk', () => {
    const svc = new ConfigService(tmpDir)
    svc.save({ clientName: '2#绉?, clientCode: 'SCALE-02' })
    const svc2 = new ConfigService(tmpDir)
    expect(svc2.get().clientName).toBe('2#绉?)
    expect(svc2.get().clientCode).toBe('SCALE-02')
  })
})

