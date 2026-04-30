/**
 * 称重配置管理 Composable
 * 配置文件路径: app/src/renderer/config/weighing.config.json
 * 生成时机:
 * 1. 首次启动 - 复制默认配置
 * 2. 设置界面修改后保存
 * 3. 支持导入/导出配置
 *
 * 配置合并优先级：本地配置 > 用户配置 > 默认配置
 * - Tab可见性：本地配置决定
 * - 字段可见性：本地配置决定
 * - 厂区信息：用户配置优先
 */

import { ref, computed } from 'vue'
import type {
  WeighingSystemConfig,
  FactoryConfig,
  TabConfig,
  SheetWeighFieldConfig,
  WeighingTabType,
  LocalConfig,
} from '../types/weighing'
import {
  createDefaultSystemConfig,
  createDefaultFactoryConfig,
} from '../types/weighing'
import { useLocalConfig } from './useLocalConfig'

// 配置文件名（相对于 public 或 userData 目录）
const CONFIG_FILE_NAME = 'weighing.config.json'
const STORAGE_KEY = 'weighing-system-config'

// ============================================
// 配置合并辅助函数
// ============================================

/**
 * 应用字段可见性到铝板字段配置
 */
function applyFieldVisibility(
  fields: SheetWeighFieldConfig,
  visibility: Record<string, boolean>
): SheetWeighFieldConfig {
  const result = { ...fields }
  for (const key of Object.keys(visibility) as Array<keyof SheetWeighFieldConfig>) {
    if (result[key]) {
      result[key] = {
        ...result[key],
        visible: visibility[key] ?? result[key].visible
      }
    }
  }
  return result
}

/**
 * 应用本地配置到系统配置
 * 用于首次启动（无用户配置）的情况
 */
function applyLocalConfig(
  systemConfig: WeighingSystemConfig,
  localConfig: LocalConfig
): WeighingSystemConfig {
  return {
    ...systemConfig,
    currentFactoryId: localConfig.factoryId || systemConfig.currentFactoryId,
    factories: systemConfig.factories.map(factory => ({
      ...factory,
      tabs: factory.tabs.map(tab => ({
        ...tab,
        visible: localConfig.tabVisibility[tab.key] ?? tab.visible
      })),
      sheetFields: applyFieldVisibility(factory.sheetFields, localConfig.fieldVisibility.sheet)
    }))
  }
}

/**
 * 合并本地配置和用户配置
 * 本地配置优先级最高
 */
function mergeConfigs(
  localConfig: LocalConfig,
  userConfig: WeighingSystemConfig
): WeighingSystemConfig {
  const merged: WeighingSystemConfig = { ...userConfig }

  // 应用本地Tab可见性（优先级最高）
  merged.factories = merged.factories.map(factory => ({
    ...factory,
    tabs: factory.tabs.map(tab => ({
      ...tab,
      visible: localConfig.tabVisibility[tab.key] ?? tab.visible
    })),
    sheetFields: applyFieldVisibility(factory.sheetFields, localConfig.fieldVisibility.sheet)
  }))

  // 使用本地配置的厂区ID（如果本地配置有指定）
  merged.currentFactoryId = localConfig.factoryId || merged.currentFactoryId

  return merged
}

export function useWeighingConfig() {
  // 配置状态
  const config = ref<WeighingSystemConfig>(createDefaultSystemConfig())
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // 当前厂区配置
  const currentFactory = computed<FactoryConfig>(() => {
    const factory = config.value.factories.find(
      (f) => f.factoryId === config.value.currentFactoryId
    )
    return factory || createDefaultFactoryConfig()
  })

  // 可见的 Tabs
  const visibleTabs = computed<TabConfig[]>(() => {
    return currentFactory.value.tabs.filter((tab) => tab.visible)
  })

  // 检查 Tab 是否可见
  function isTabVisible(tabKey: WeighingTabType): boolean {
    const tab = currentFactory.value.tabs.find((t) => t.key === tabKey)
    return tab?.visible ?? false
  }

  // 获取铝板称重可见字段
  const visibleSheetFields = computed(() => {
    const fields = currentFactory.value.sheetFields
    const result: Partial<SheetWeighFieldConfig> = {}
    for (const [key, field] of Object.entries(fields)) {
      if (field.visible) {
        result[key as keyof SheetWeighFieldConfig] = field
      }
    }
    return result
  })

  // 检查铝板字段是否可见
  function isSheetFieldVisible(fieldName: keyof SheetWeighFieldConfig): boolean {
    return currentFactory.value.sheetFields[fieldName]?.visible ?? false
  }

  // ============================================
  // 配置加载
  // ============================================

  /**
   * 从 localStorage 加载配置
   * 适用于 Web/开发环境
   */
  function loadFromStorage(): boolean {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored) as WeighingSystemConfig
        config.value = { ...createDefaultSystemConfig(), ...parsed }
        return true
      }
    } catch (e) {
      console.error('Failed to load config from storage:', e)
      error.value = '加载配置失败，使用默认配置'
    }
    return false
  }

  /**
   * 保存配置到 localStorage
   */
  function saveToStorage(): boolean {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config.value))
      return true
    } catch (e) {
      console.error('Failed to save config to storage:', e)
      error.value = '保存配置失败'
      return false
    }
  }

  /**
   * 初始化配置
   * 1. 先加载本地配置
   * 2. 从 localStorage 加载用户配置
   * 3. 合并配置：本地配置 > 用户配置 > 默认配置
   */
  function initConfig(): void {
    isLoading.value = true
    error.value = null

    try {
      // 1. 先加载本地配置
      const localConfigStore = useLocalConfig()
      const localConfig = localConfigStore.loadLocalConfig()

      // 2. 加载用户配置（localStorage）
      const loaded = loadFromStorage()

      // 3. 合并配置
      if (loaded) {
        // 有用户配置，合并本地和用户配置
        config.value = mergeConfigs(localConfig, config.value)
      } else {
        // 无用户配置，应用本地配置到默认配置
        config.value = applyLocalConfig(createDefaultSystemConfig(), localConfig)
        // 首次启动，保存合并后的配置
        saveToStorage()
      }
    } finally {
      isLoading.value = false
    }
  }

  // ============================================
  // 厂区切换
  // ============================================

  /**
   * 切换当前厂区
   */
  function switchFactory(factoryId: string): boolean {
    const factory = config.value.factories.find((f) => f.factoryId === factoryId)
    if (!factory) {
      error.value = `厂区 ${factoryId} 不存在`
      return false
    }
    config.value.currentFactoryId = factoryId
    saveToStorage()
    return true
  }

  // ============================================
  // 配置更新
  // ============================================

  /**
   * 更新 Tab 可见性
   */
  function updateTabVisibility(tabKey: WeighingTabType, visible: boolean): void {
    const tab = currentFactory.value.tabs.find((t) => t.key === tabKey)
    if (tab) {
      tab.visible = visible
      saveToStorage()
    }
  }

  /**
   * 更新铝板字段可见性
   */
  function updateSheetFieldVisibility(
    fieldName: keyof SheetWeighFieldConfig,
    visible: boolean
  ): void {
    const field = currentFactory.value.sheetFields[fieldName]
    if (field) {
      field.visible = visible
      saveToStorage()
    }
  }

  /**
   * 更新整个厂区配置
   */
  function updateFactoryConfig(factoryId: string, factoryConfig: FactoryConfig): boolean {
    const index = config.value.factories.findIndex((f) => f.factoryId === factoryId)
    if (index >= 0) {
      config.value.factories[index] = factoryConfig
    } else {
      config.value.factories.push(factoryConfig)
    }
    return saveToStorage()
  }

  return {
    // State
    config,
    isLoading,
    error,
    // Computed
    currentFactory,
    visibleTabs,
    visibleSheetFields,
    // Methods
    initConfig,
    loadFromStorage,
    saveToStorage,
    switchFactory,
    isTabVisible,
    isSheetFieldVisible,
    updateTabVisibility,
    updateSheetFieldVisibility,
    updateFactoryConfig,
  }
}
