/**
 * 本地配置管理 Composable
 * 
 * 本地配置特性：
 * - 与设备/厂区绑定
 * - 线下配置，无法线上修改
 * - 存储在 localStorage（Web环境）或 userData（Electron环境）
 */

import { ref } from 'vue'
import type { LocalConfig, WeighingTabType } from '../types/weighing'

const LOCAL_CONFIG_KEY = 'weighing-local-config'
const CONFIG_VERSION_KEY = 'weighing-local-config-version'

function getAppVersion(): string {
  return import.meta.env.VITE_APP_VERSION || '1.0.0'
}

function createAllFieldsVisible(tabType: string): Record<string, boolean> {
  const fields: Record<string, string[]> = {
    sheet: ['batchNo', 'subBatchNo', 'productionOrderNo', 'labelSpecification', 'thickness', 'width', 'length', 'alloyGrade', 'alloyTemper', 'productUse', 'packageQuantity', 'palletWeight', 'packagingWeight', 'tareWeight', 'grossWeight', 'netWeight'],
    coil: ['batchNo', 'subBatchNo', 'productionOrderNo', 'labelSpecification', 'thickness', 'width', 'alloyGrade', 'alloyTemper', 'productUse', 'packageQuantity', 'coilWeight', 'packagingWeight', 'tareWeight', 'grossWeight', 'netWeight'],
    multiCoil: ['batchNo', 'productionOrderNo', 'alloyGrade', 'alloyTemper', 'productUse'],
    multiPack: ['batchNo', 'productionOrderNo', 'alloyGrade', 'alloyTemper', 'packageQuantity', 'palletWeight', 'packagingWeight']
  }
  const result: Record<string, boolean> = {}
  for (const field of fields[tabType] || []) {
    result[field] = true
  }
  return result
}

function getDefaultLocalConfig(): LocalConfig {
  return {
    version: getAppVersion(),
    deviceId: '',
    factoryId: 'default',
    deviceName: '',
    supportedProductTypes: ['sheet', 'coil', 'multiCoil', 'multiPack'],
    localSettings: {
      enableFinancialIntegration: false,
      defaultProductType: 'sheet',
      printOnSave: true,
      autoWeighOnConnect: false
    },
    tabVisibility: {
      sheet: true,
      coil: true,
      multiCoil: true,
      multiPack: true
    },
    fieldVisibility: {
      sheet: createAllFieldsVisible('sheet'),
      coil: createAllFieldsVisible('coil'),
      multiCoil: createAllFieldsVisible('multiCoil'),
      multiPack: createAllFieldsVisible('multiPack')
    }
  }
}

export function useLocalConfig() {
  const config = ref<LocalConfig | null>(null)
  const isLoaded = ref(false)
  const error = ref<string | null>(null)

  // 加载本地配置
  function loadLocalConfig(): LocalConfig {
    try {
      const stored = localStorage.getItem(LOCAL_CONFIG_KEY)
      if (stored) {
        const parsed = JSON.parse(stored) as LocalConfig
        // 版本检查，合并新字段
        config.value = { ...getDefaultLocalConfig(), ...parsed }
      } else {
        config.value = getDefaultLocalConfig()
      }
      isLoaded.value = true
      return config.value
    } catch (e) {
      console.error('Failed to load local config:', e)
      error.value = '加载本地配置失败'
      config.value = getDefaultLocalConfig()
      isLoaded.value = true
      return config.value
    }
  }

  // 保存本地配置
  function saveLocalConfig(): boolean {
    try {
      if (config.value) {
        config.value.version = getAppVersion()
        localStorage.setItem(LOCAL_CONFIG_KEY, JSON.stringify(config.value))
        localStorage.setItem(CONFIG_VERSION_KEY, config.value.version)
      }
      return true
    } catch (e) {
      console.error('Failed to save local config:', e)
      error.value = '保存本地配置失败'
      return false
    }
  }

  // 更新Tab可见性
  function updateTabVisibility(tabKey: WeighingTabType, visible: boolean): void {
    if (config.value) {
      config.value.tabVisibility[tabKey] = visible
      saveLocalConfig()
    }
  }

  // 更新字段可见性
  function updateFieldVisibility(tabType: string, fieldName: string, visible: boolean): void {
    if (config.value && config.value.fieldVisibility[tabType as keyof typeof config.value.fieldVisibility]) {
      config.value.fieldVisibility[tabType as keyof typeof config.value.fieldVisibility][fieldName] = visible
      saveLocalConfig()
    }
  }

  // 检查Tab是否可见
  function isTabVisible(tabKey: WeighingTabType): boolean {
    return config.value?.tabVisibility[tabKey] ?? true
  }

  // 检查字段是否可见
  function isFieldVisible(tabType: string, fieldName: string): boolean {
    const fieldConfig = config.value?.fieldVisibility[tabType as keyof typeof config.value.fieldVisibility]
    return fieldConfig?.[fieldName] ?? true
  }

  // 重置为默认配置
  function resetToDefault(): LocalConfig {
    config.value = getDefaultLocalConfig()
    saveLocalConfig()
    return config.value
  }

  return {
    config,
    isLoaded,
    error,
    loadLocalConfig,
    saveLocalConfig,
    updateTabVisibility,
    updateFieldVisibility,
    isTabVisible,
    isFieldVisible,
    resetToDefault
  }
}
