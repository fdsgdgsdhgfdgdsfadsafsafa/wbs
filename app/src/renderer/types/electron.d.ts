import type { WeightEvent, DeviceStatus, AppConfig } from './index'

export interface SerialPortInfo {
  path: string
  friendlyName?: string
  manufacturer?: string
}

declare global {
  interface Window {
    weighBarcodeAgent: {
      getStatus(): Promise<DeviceStatus>
      getCurrentWeight(): Promise<WeightEvent | null>
      subscribeWeight(cb: (data: WeightEvent) => void): () => void
      loadConfig(): Promise<AppConfig>
      saveConfig(config: Partial<AppConfig>): Promise<void>
      openConfigDir(): Promise<void>
      exportLogs(): Promise<{ message: string }>
      listSerialPorts(): Promise<SerialPortInfo[]>
      reloadConfig(): Promise<void>
      quitApp(): Promise<void>
      onNavigate(cb: (path: string) => void): () => void
    }
  }
}
