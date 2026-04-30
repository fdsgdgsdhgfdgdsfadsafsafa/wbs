/**
 * 厂区类型定义
 * 支持7个厂区的差异化配置
 */

// 厂区类型枚举
export type FactoryType =
  | 'HENAN_MINGTAI'           // 河南明泰（含CTP分厂）- 标准流程
  | 'YIRUI_NEW_MATERIAL'      // 义瑞新材（含板二分厂）- 外派包装
  | 'MINGTAI_TECH'            // 明泰科技（科技铝箔）- 叉车称程序
  | 'TAIHONG_NEW_MATERIAL'    // 泰鸿新材（高精板带）- 无地磅合并称重
  | 'MINGSHENG_NO1'           // 明晟新材一分厂 - 无地磅合并称重
  | 'MINGSHENG_NO2'           // 明晟新材二分厂 - 无地磅合并称重，无套筒
  | 'MINGSHENG_ALUMINUM_FOIL' // 明晟铝箔 - 叉车称+地磅合计称重

// 铝板称重模式
export type SheetWeighMode =
  | 'standard'   // 标准流程：毛重 - 卷筒重 - 皮重 = 净重
  | 'preWeigh'   // 预称重模式：提前称好木托+包装重
  | 'netFirst'   // 净重优先：直接录入净重

// 铝卷称重模式
export type CoilWeighMode =
  | 'standard'   // 标准流程：第一次称净重（含卷筒重），第二次称毛重
  | 'forklift'   // 叉车称模式：称净重→包装→叉车称扫描回传皮重
  | 'noSleeve'   // 无套筒模式：直接称净重
  | 'combine'    // 组合模式：支持叉车称+地磅切换

// 多卷称重模式
export type MultiWeighMode =
  | 'standard'          // 标准流程：平均分配重量
  | 'forkliftCombine'   // 叉车地磅组合：支持多磅重合计

// 功能开关配置
export interface FactoryFeatures {
  enableForkliftScale: boolean      // 启用叉车称程序
  enableInnerLabelPrint: boolean    // 启用内标签打印
  enableWeightModify: boolean       // 允许修改重量/规格
  enableTareReturn: boolean         // 支持皮重回传
  enablePreWeigh: boolean           // 启用预称重模式
  enableNoSleeve: boolean           // 无套筒模式
  enableForkliftCombine: boolean    // 叉车地磅组合称重
}

// 称重模式配置
export interface WeighingModeConfig {
  sheet: SheetWeighMode
  coil: CoilWeighMode
  multi: MultiWeighMode
}

// 默认值配置
export interface FactoryDefaults {
  woodWeight: number        // 默认木托重(kg)
  packageWeight: number     // 默认包装重(kg)
  barrelWeight: number      // 默认卷桶重(kg)
  woodPackageWeight: number // 默认木托+包装重(kg) - 用于预称重模式
}

// 厂区配置接口
export interface FactorySettings {
  factoryType: FactoryType
  factoryName: string
  description: string
  features: FactoryFeatures
  weighingMode: WeighingModeConfig
  defaults: FactoryDefaults
}

// 厂区配置映射表
export const FACTORY_CONFIG_MAP: Record<FactoryType, FactorySettings> = {
  HENAN_MINGTAI: {
    factoryType: 'HENAN_MINGTAI',
    factoryName: '河南明泰',
    description: '标准流程，支持铝板、铝卷、多卷称重',
    features: {
      enableForkliftScale: false,
      enableInnerLabelPrint: false,
      enableWeightModify: false,
      enableTareReturn: false,
      enablePreWeigh: false,
      enableNoSleeve: false,
      enableForkliftCombine: false
    },
    weighingMode: {
      sheet: 'standard',
      coil: 'standard',
      multi: 'standard'
    },
    defaults: { woodWeight: 0, packageWeight: 0, barrelWeight: 0, woodPackageWeight: 0 }
  },
  YIRUI_NEW_MATERIAL: {
    factoryType: 'YIRUI_NEW_MATERIAL',
    factoryName: '义瑞新材',
    description: '外派包装，木片+包装重约5+1Kg',
    features: {
      enableForkliftScale: false,
      enableInnerLabelPrint: false,
      enableWeightModify: false,
      enableTareReturn: false,
      enablePreWeigh: false,
      enableNoSleeve: false,
      enableForkliftCombine: false
    },
    weighingMode: {
      sheet: 'standard',
      coil: 'standard',
      multi: 'standard'
    },
    defaults: { woodWeight: 5, packageWeight: 1, barrelWeight: 0, woodPackageWeight: 6 }
  },
  MINGTAI_TECH: {
    factoryType: 'MINGTAI_TECH',
    factoryName: '明泰科技',
    description: '叉车称程序，支持多卷组包、修改规格、打印小卷内签',
    features: {
      enableForkliftScale: true,
      enableInnerLabelPrint: true,
      enableWeightModify: true,
      enableTareReturn: true,
      enablePreWeigh: false,
      enableNoSleeve: false,
      enableForkliftCombine: false
    },
    weighingMode: {
      sheet: 'standard',
      coil: 'forklift',
      multi: 'standard'
    },
    defaults: { woodWeight: 0, packageWeight: 0, barrelWeight: 0, woodPackageWeight: 0 }
  },
  TAIHONG_NEW_MATERIAL: {
    factoryType: 'TAIHONG_NEW_MATERIAL',
    factoryName: '泰鸿新材',
    description: '无地磅合并称重，铝板提前称好木托+包装重',
    features: {
      enableForkliftScale: false,
      enableInnerLabelPrint: false,
      enableWeightModify: false,
      enableTareReturn: false,
      enablePreWeigh: true,
      enableNoSleeve: false,
      enableForkliftCombine: false
    },
    weighingMode: {
      sheet: 'preWeigh',
      coil: 'standard',
      multi: 'standard'
    },
    defaults: { woodWeight: 0, packageWeight: 0, barrelWeight: 0, woodPackageWeight: 0 }
  },
  MINGSHENG_NO1: {
    factoryType: 'MINGSHENG_NO1',
    factoryName: '明晟一分厂',
    description: '无地磅合并称重，铝板先记录木托+板箱重',
    features: {
      enableForkliftScale: false,
      enableInnerLabelPrint: false,
      enableWeightModify: false,
      enableTareReturn: false,
      enablePreWeigh: true,
      enableNoSleeve: false,
      enableForkliftCombine: false
    },
    weighingMode: {
      sheet: 'preWeigh',
      coil: 'standard',
      multi: 'standard'
    },
    defaults: { woodWeight: 0, packageWeight: 0, barrelWeight: 0, woodPackageWeight: 0 }
  },
  MINGSHENG_NO2: {
    factoryType: 'MINGSHENG_NO2',
    factoryName: '明晟二分厂',
    description: '无地磅合并称重，铝板/铝卷均从净重开始称，无套筒',
    features: {
      enableForkliftScale: false,
      enableInnerLabelPrint: false,
      enableWeightModify: false,
      enableTareReturn: false,
      enablePreWeigh: true,
      enableNoSleeve: true,
      enableForkliftCombine: false
    },
    weighingMode: {
      sheet: 'netFirst',
      coil: 'noSleeve',
      multi: 'standard'
    },
    defaults: { woodWeight: 0, packageWeight: 0, barrelWeight: 0, woodPackageWeight: 0 }
  },
  MINGSHENG_ALUMINUM_FOIL: {
    factoryType: 'MINGSHENG_ALUMINUM_FOIL',
    factoryName: '明晟铝箔',
    description: '支持叉车称+地磅合计称重，支持多卷组包、内标签打印、毛重回传',
    features: {
      enableForkliftScale: true,
      enableInnerLabelPrint: true,
      enableWeightModify: true,
      enableTareReturn: true,
      enablePreWeigh: false,
      enableNoSleeve: false,
      enableForkliftCombine: true
    },
    weighingMode: {
      sheet: 'standard',
      coil: 'combine',
      multi: 'forkliftCombine'
    },
    defaults: { woodWeight: 0, packageWeight: 0, barrelWeight: 0, woodPackageWeight: 0 }
  }
}

// 厂区列表（用于选择器）
export const FACTORY_LIST: { type: FactoryType; name: string }[] = [
  { type: 'HENAN_MINGTAI', name: '河南明泰' },
  { type: 'YIRUI_NEW_MATERIAL', name: '义瑞新材' },
  { type: 'MINGTAI_TECH', name: '明泰科技' },
  { type: 'TAIHONG_NEW_MATERIAL', name: '泰鸿新材' },
  { type: 'MINGSHENG_NO1', name: '明晟一分厂' },
  { type: 'MINGSHENG_NO2', name: '明晟二分厂' },
  { type: 'MINGSHENG_ALUMINUM_FOIL', name: '明晟铝箔' }
]

// 获取厂区配置
export function getFactoryConfig(factoryType: FactoryType): FactorySettings {
  return FACTORY_CONFIG_MAP[factoryType] || FACTORY_CONFIG_MAP.HENAN_MINGTAI
}

// 获取默认厂区配置
export function getDefaultFactoryConfig(): FactorySettings {
  return FACTORY_CONFIG_MAP.HENAN_MINGTAI
}
