import type { SerialPortInfo } from '../types/electron'

export type { SerialPortInfo }

export function useAgent() {
  return window.weighBarcodeAgent
}
