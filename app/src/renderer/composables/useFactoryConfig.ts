/**
 * 厂区配置组合式函数
 * 提供厂区配置的读取、切换和持久化功能
 */

import { ref, computed, watch } from 'vue'
import type {
  FactoryType,
  FactorySettings,
  FactoryFeatures,
  WeighingModeConfig,
  FactoryDefaults
} from '../types/factory'
import { getFactoryConfig, getDefaultFactoryConfig, FACTORY_CONFIG_MAP } from '../types/factory'

const STORAGE_KEY = 'weighing-factory-config'

// 全局状态
const currentFactoryType = ref<FactoryType>('HENAN_MINGTAI')
const customSettings = ref<Partial<FactorySettings>>({})

/**
 * 从 localStorage 加载配置
 */
function loadFromStorage(): void {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      if (parsed.factoryType && FACTORY_CONFIG_MAP[parsed.factoryType]) {
        currentFactoryType.value = parsed.factoryType
      }
      if (parsed.customSettings) {
        customSettings.value = parsed.customSettings
      }
    }
  } catch (error) {
    console.error('加载厂区配置失败:', error)
  }
}

/**
 * 保存配置到 localStorage
 */
function saveToStorage(): void {
  try {
    const data = {
      factoryType: currentFactoryType.value,
      customSettings: customSettings.value
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error('保存厂区配置失败:', error)
  }
}

/**
 * 初始化配置
 */
let isInitialized = false
function init(): void {
  if (isInitialized) return
  loadFromStorage()
  isInitialized = true
}

/**
 * 厂区配置组合式函数
 */
export function useFactoryConfig() {
  init()

  // 当前厂区完整配置（合并默认配置和自定义设置）
  const config = computed<FactorySettings>(() => {
    const baseConfig = getFactoryConfig(currentFactoryType.value)
    return {
      ...baseConfig,
      ...customSettings.value,
      features: {
        ...baseConfig.features,
        ...(customSettings.value.features || {})
      },
      weighingMode: {
        ...baseConfig.weighingMode,
        ...(customSettings.value.weighingMode || {})
      },
      defaults: {
        ...baseConfig.defaults,
        ...(customSettings.value.defaults || {})
      }
    }
  })

  // 便捷访问属性
  const factoryType = computed(() => config.value.factoryType)
  const factoryName = computed(() => config.value.factoryName)
  const features = computed<FactoryFeatures>(() => config.value.features)
  const weighingMode = computed<WeighingModeConfig>(() => config.value.weighingMode)
  const defaults = computed<FactoryDefaults>(() => config.value.defaults)

  // 各称重模式判断
  const isSheetStandard = computed(() => weighingMode.value.sheet === 'standard')
  const isSheetPreWeigh = computed(() => weighingMode.value.sheet === 'preWeigh')
  const isSheetNetFirst = computed(() => weighingMode.value.sheet === 'netFirst')

  const isCoilStandard = computed(() => weighingMode.value.coil === 'standard')
  const isCoilForklift = computed(() => weighingMode.value.coil === 'forklift')
  const isCoilNoSleeve = computed(() => weighingMode.value.coil === 'noSleeve')
  const isCoilCombine = computed(() => weighingMode.value.coil === 'combine')

  const isMultiStandard = computed(() => weighingMode.value.multi === 'standard')
  const isMultiForkliftCombine = computed(() => weighingMode.value.multi === 'forkliftCombine')

  /**
   * 切换厂区
   */
  function switchFactory(type: FactoryType): void {
    if (FACTORY_CONFIG_MAP[type]) {
      currentFactoryType.value = type
      // 切换厂区时清空自定义设置
      customSettings.value = {}
      saveToStorage()
    }
  }

  /**
   * 更新功能开关
   */
  function updateFeatures(features: Partial<FactoryFeatures>): void {
    customSettings.value = {
      ...customSettings.value,
      features: {
        ...config.value.features,
        ...features
      }
    }
    saveToStorage()
  }

  /**
   * 更新称重模式
   */
  function updateWeighingMode(mode: Partial<WeighingModeConfig>): void {
    customSettings.value = {
      ...customSettings.value,
      weighingMode: {
        ...config.value.weighingMode,
        ...mode
      }
    }
    saveToStorage()
  }

  /**
   * 更新默认值
   */
  function updateDefaults(defaults: Partial<FactoryDefaults>): void {
    customSettings.value = {
      ...customSettings.value,
      defaults: {
        ...config.value.defaults,
        ...defaults
      }
    }
    saveToStorage()
  }

  /**
   * 重置为默认配置
   */
  function resetToDefault(): void {
    customSettings.value = {}
    currentFactoryType.value = 'HENAN_MINGTAI'
    saveToStorage()
  }

  /**
   * 获取表单组件名称
   */
  function getSheetFormComponent(): string {
    switch (weighingMode.value.sheet) {
      case 'preWeigh':
        return 'SheetWeighFormPre'
      case 'netFirst':
        return 'SheetWeighFormNetFirst'
      case 'standard':
      default:
        return 'SheetWeighForm'
    }
  }

  /**
   * 获取铝卷表单组件名称
   */
  function getCoilFormComponent(): string {
    switch (weighingMode.value.coil) {
      case 'forklift':
        return 'CoilWeighFormForklift'
      case 'noSleeve':
        return 'CoilWeighFormNoSleeve'
      case 'combine':
        return 'CoilWeighFormCombine'
      case 'standard':
      default:
        return 'CoilWeighForm'
    }
  }

  /**
   * 获取多卷表单组件名称
   */
  function getMultiFormComponent(): string {
    switch (weighingMode.value.multi) {
      case 'forkliftCombine':
        return 'MultiCoilWeighFormCombine'
      case 'standard':
      default:
        return 'MultiCoilWeighForm'
    }
  }

  // 监听配置变化自动保存
  watch(
    () => customSettings.value,
    () => {
      saveToStorage()
    },
    { deep: true }
  )

  return {
    // 配置对象
    config,
    factoryType,
    factoryName,
    features,
    weighingMode,
    defaults,

    // 称重模式判断
    isSheetStandard,
    isSheetPreWeigh,
    isSheetNetFirst,
    isCoilStandard,
    isCoilForklift,
    isCoilNoSleeve,
    isCoilCombine,
    isMultiStandard,
    isMultiForkliftCombine,

    // 方法
    switchFactory,
    updateFeatures,
    updateWeighingMode,
    updateDefaults,
    resetToDefault,
    getSheetFormComponent,
    getCoilFormComponent,
    getMultiFormComponent
  }
}
