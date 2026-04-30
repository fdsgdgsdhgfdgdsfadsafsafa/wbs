/**
 * 厂区配置 Pinia Store
 * 用于全局状态管理
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  FactoryType,
  FactorySettings,
  FactoryFeatures,
  WeighingModeConfig,
  FactoryDefaults
} from '../types/factory'
import { getFactoryConfig, FACTORY_CONFIG_MAP } from '../types/factory'

const STORAGE_KEY = 'factory-store-config'

export const useFactoryStore = defineStore('factory', () => {
  // State
  const currentFactoryType = ref<FactoryType>('HENAN_MINGTAI')
  const customSettings = ref<Partial<FactorySettings>>({})
  const isLoading = ref(false)

  // Getters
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

  const factoryType = computed(() => config.value.factoryType)
  const factoryName = computed(() => config.value.factoryName)
  const description = computed(() => config.value.description)
  const features = computed<FactoryFeatures>(() => config.value.features)
  const weighingMode = computed<WeighingModeConfig>(() => config.value.weighingMode)
  const defaults = computed<FactoryDefaults>(() => config.value.defaults)

  // 功能开关便捷访问
  const enableForkliftScale = computed(() => features.value.enableForkliftScale)
  const enableInnerLabelPrint = computed(() => features.value.enableInnerLabelPrint)
  const enableWeightModify = computed(() => features.value.enableWeightModify)
  const enableTareReturn = computed(() => features.value.enableTareReturn)
  const enablePreWeigh = computed(() => features.value.enablePreWeigh)
  const enableNoSleeve = computed(() => features.value.enableNoSleeve)
  const enableForkliftCombine = computed(() => features.value.enableForkliftCombine)

  // 称重模式便捷访问
  const sheetMode = computed(() => weighingMode.value.sheet)
  const coilMode = computed(() => weighingMode.value.coil)
  const multiMode = computed(() => weighingMode.value.multi)

  // Actions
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
   * 切换厂区
   */
  function switchFactory(type: FactoryType): void {
    if (FACTORY_CONFIG_MAP[type]) {
      isLoading.value = true
      currentFactoryType.value = type
      // 切换厂区时清空自定义设置
      customSettings.value = {}
      saveToStorage()
      isLoading.value = false
    }
  }

  /**
   * 更新功能开关
   */
  function updateFeatures(newFeatures: Partial<FactoryFeatures>): void {
    customSettings.value = {
      ...customSettings.value,
      features: {
        ...features.value,
        ...newFeatures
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
        ...weighingMode.value,
        ...mode
      }
    }
    saveToStorage()
  }

  /**
   * 更新默认值
   */
  function updateDefaults(newDefaults: Partial<FactoryDefaults>): void {
    customSettings.value = {
      ...customSettings.value,
      defaults: {
        ...defaults.value,
        ...newDefaults
      }
    }
    saveToStorage()
  }

  /**
   * 重置为默认配置
   */
  function resetToDefault(): void {
    isLoading.value = true
    customSettings.value = {}
    currentFactoryType.value = 'HENAN_MINGTAI'
    saveToStorage()
    isLoading.value = false
  }

  /**
   * 初始化 Store
   */
  function init(): void {
    loadFromStorage()
  }

  return {
    // State
    currentFactoryType,
    customSettings,
    isLoading,

    // Getters
    config,
    factoryType,
    factoryName,
    description,
    features,
    weighingMode,
    defaults,

    // 功能开关
    enableForkliftScale,
    enableInnerLabelPrint,
    enableWeightModify,
    enableTareReturn,
    enablePreWeigh,
    enableNoSleeve,
    enableForkliftCombine,

    // 称重模式
    sheetMode,
    coilMode,
    multiMode,

    // Actions
    init,
    loadFromStorage,
    saveToStorage,
    switchFactory,
    updateFeatures,
    updateWeighingMode,
    updateDefaults,
    resetToDefault
  }
})
