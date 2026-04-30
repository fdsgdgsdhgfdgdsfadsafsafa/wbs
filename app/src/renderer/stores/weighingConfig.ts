/**
 * 称重系统配置 Store
 * 全局状态管理
 */

import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useWeighingConfig } from '../composables/useWeighingConfig'
import type {
  WeighingSystemConfig,
  FactoryConfig,
  TabConfig,
  WeighingTabType,
  SheetWeighFieldConfig,
  AreaPoint,
} from '../types/weighing'

export const useWeighingConfigStore = defineStore('weighingConfig', () => {
  // 使用 composable 获取核心功能
  const weighingConfig = useWeighingConfig()

  // 本地状态（用于响应式）
  const currentTab = ref<WeighingTabType>('sheet')

  // ============================================
  // Getters
  // ============================================

  const config = computed(() => weighingConfig.config.value)
  const currentFactory = computed(() => weighingConfig.currentFactory.value)
  const visibleTabs = computed(() => weighingConfig.visibleTabs.value)
  const visibleSheetFields = computed(() => weighingConfig.visibleSheetFields.value)
  const isLoading = computed(() => weighingConfig.isLoading.value)
  const error = computed(() => weighingConfig.error.value)

  // 当前厂区名称
  const currentFactoryName = computed(() => currentFactory.value.factoryName)
  const currentFactoryId = computed(() => config.value.currentFactoryId)
  
  // 当前区域点
  const currentAreaId = computed(() => config.value.currentAreaId || 'area1')
  const currentArea = computed<AreaPoint | undefined>(() => {
    const areas = currentFactory.value.areaPoints || []
    return areas.find(a => a.areaId === currentAreaId.value)
  })
  const currentAreaName = computed(() => currentArea.value?.areaName || '')

  // 可用的 Tab 列表（用于 Tab 栏渲染）
  const availableTabs = computed(() => {
    return currentFactory.value.tabs.filter((tab) => tab.visible)
  })

  // ============================================
  // Actions
  // ============================================

  /**
   * 初始化配置
   */
  function init() {
    weighingConfig.initConfig()
    // 设置默认选中第一个可见 tab
    const firstVisible = weighingConfig.visibleTabs.value[0]
    if (firstVisible) {
      currentTab.value = firstVisible.key
    }
  }

  /**
   * 切换 Tab
   */
  function switchTab(tabKey: WeighingTabType) {
    if (weighingConfig.isTabVisible(tabKey)) {
      currentTab.value = tabKey
    }
  }

  /**
   * 切换厂区
   */
  function switchFactory(factoryId: string): boolean {
    const result = weighingConfig.switchFactory(factoryId)
    if (result) {
      // 切换厂区后，重置到第一个可见 tab
      const firstVisible = weighingConfig.visibleTabs.value[0]
      if (firstVisible) {
        currentTab.value = firstVisible.key
      }
    }
    return result
  }

  /**
   * 切换区域点
   */
  function switchArea(areaId: string): boolean {
    const factory = currentFactory.value
    if (!factory.areaPoints || factory.areaPoints.length === 0) {
      return false
    }
    const area = factory.areaPoints.find(a => a.areaId === areaId)
    if (!area) {
      return false
    }
    weighingConfig.config.value.currentAreaId = areaId
    return true
  }

  /**
   * 更新 Tab 可见性
   */
  function updateTabVisibility(tabKey: WeighingTabType, visible: boolean) {
    weighingConfig.updateTabVisibility(tabKey, visible)
  }

  /**
   * 更新铝板字段可见性
   */
  function updateSheetFieldVisibility(
    fieldName: keyof SheetWeighFieldConfig,
    visible: boolean
  ) {
    weighingConfig.updateSheetFieldVisibility(fieldName, visible)
  }

  /**
   * 检查字段是否可见（铝板）
   */
  function isSheetFieldVisible(fieldName: keyof SheetWeighFieldConfig): boolean {
    return weighingConfig.isSheetFieldVisible(fieldName)
  }

  /**
   * 检查 Tab 是否可见
   */
  function isTabVisible(tabKey: WeighingTabType): boolean {
    return weighingConfig.isTabVisible(tabKey)
  }

  /**
   * 保存厂区配置
   */
  function saveFactoryConfig(factoryId: string, factoryConfig: FactoryConfig): boolean {
    return weighingConfig.updateFactoryConfig(factoryId, factoryConfig)
  }

  return {
    // State
    config,
    currentTab,
    isLoading,
    error,
    // Getters
    currentFactory,
    currentFactoryId,
    currentFactoryName,
    currentAreaId,
    currentArea,
    currentAreaName,
    visibleTabs,
    availableTabs,
    visibleSheetFields,
    // Actions
    init,
    switchTab,
    switchFactory,
    switchArea,
    updateTabVisibility,
    updateSheetFieldVisibility,
    isSheetFieldVisible,
    isTabVisible,
    saveFactoryConfig,
  }
})
