import { ScaleParser } from './ScaleParser'
import { ToledoScaleParser } from './ToledoScaleParser'
import { XK3190A9ScaleParser } from './XK3190A9ScaleParser'

export { ScaleParser } from './ScaleParser'
export type { WeightReading } from './ScaleParser'

/** 根据磅秤型号编码选择对应的协议解析器 */
export function createParser(scaleModelCode: string): ScaleParser {
  if (scaleModelCode === 'XK3190-A9') {
    return new XK3190A9ScaleParser()
  }
  // TOLEDO、GENERIC 及其他未知型号均使用托利多协�?
  return new ToledoScaleParser()
}
