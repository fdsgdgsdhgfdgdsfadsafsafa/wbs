/**
 * 配置文件初始化工具
 *
 * 配置文件生成时机：
 * 1. 首次启动 - 从 defaultConfig 生成并保存到 localStorage
 * 2. 版本升级 - 合并用户配置与新版本的默认配置
 * 3. 手动重置 - 用户通过设置页面恢复默认
 * 4. 配置导入 - 从文件导入完整配置
 */

import type { WeighingSystemConfig } from '../types/weighing'
import { createDefaultSystemConfig } from '../types/weighing'

const CONFIG_KEY = 'weighing-system-config'
const CONFIG_VERSION_KEY = 'weighing-config-version'

/**
 * 获取应用版本（用于配置版本控制）
 */
function getAppVersion(): string {
  return import.meta.env.VITE_APP_VERSION || '1.0.0'
}

/**
 * 初始化配置
 *
 * 流程：
 * 1. 检查 localStorage 中是否存在配置
 * 2. 检查配置版本是否匹配
 * 3. 如果不存在或版本不匹配，生成默认配置
 */
export function initializeConfig(): WeighingSystemConfig {
  const storedConfig = localStorage.getItem(CONFIG_KEY)
  const storedVersion = localStorage.getItem(CONFIG_VERSION_KEY)
  const currentVersion = getAppVersion()

  if (storedConfig && storedVersion === currentVersion) {
    // 配置存在且版本匹配，直接加载
    try {
      return JSON.parse(storedConfig) as WeighingSystemConfig
    } catch (e) {
      console.error('Failed to parse stored config:', e)
    }
  }

  // 首次启动或版本升级，创建默认配置
  const defaultConfig = createDefaultSystemConfig()
  defaultConfig.version = currentVersion

  // 如果是版本升级，尝试合并用户配置
  if (storedConfig && storedVersion) {
    try {
      const userConfig = JSON.parse(storedConfig) as WeighingSystemConfig
      // 保留用户的厂区配置，但使用新的字段结构
      if (userConfig.factories && userConfig.factories.length > 0) {
        defaultConfig.factories = mergeFactoryConfigs(
          defaultConfig.factories,
          userConfig.factories
        )
        defaultConfig.currentFactoryId = userConfig.currentFactoryId || 'default'
      }
    } catch (e) {
      console.error('Failed to merge user config:', e)
    }
  }

  // 保存配置
  saveConfig(defaultConfig)
  return defaultConfig
}

/**
 * 合并厂区配置
 * 保留用户自定义的厂区，但更新字段结构
 */
function mergeFactoryConfigs(
  defaultFactories: WeighingSystemConfig['factories'],
  userFactories: WeighingSystemConfig['factories']
): WeighingSystemConfig['factories'] {
  const merged = [...defaultFactories]

  for (const userFactory of userFactories) {
    const existingIndex = merged.findIndex((f) => f.factoryId === userFactory.factoryId)
    if (existingIndex >= 0) {
      // 更新现有厂区配置，保留用户设置
      merged[existingIndex] = {
        ...merged[existingIndex],
        ...userFactory,
        // 确保字段配置完整
        sheetFields: mergeFieldConfig(
          merged[existingIndex].sheetFields,
          userFactory.sheetFields
        ),
      }
    } else {
      // 添加用户自定义厂区
      merged.push(userFactory)
    }
  }

  return merged
}

/**
 * 合并字段配置
 */
function mergeFieldConfig(
  defaultFields: WeighingSystemConfig['factories'][0]['sheetFields'],
  userFields?: WeighingSystemConfig['factories'][0]['sheetFields']
): WeighingSystemConfig['factories'][0]['sheetFields'] {
  if (!userFields) return defaultFields

  const merged = { ...defaultFields }
  for (const key of Object.keys(defaultFields) as Array<keyof typeof defaultFields>) {
    if (userFields[key]) {
      merged[key] = {
        ...defaultFields[key],
        visible: userFields[key].visible,
        required: userFields[key].required ?? defaultFields[key].required,
      }
    }
  }
  return merged
}

/**
 * 保存配置
 */
export function saveConfig(config: WeighingSystemConfig): void {
  config.version = getAppVersion()
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config))
  localStorage.setItem(CONFIG_VERSION_KEY, config.version)
}

/**
 * 导出配置为文件
 */
export function exportConfig(): string {
  const config = localStorage.getItem(CONFIG_KEY)
  if (!config) {
    throw new Error('No configuration to export')
  }
  return config
}

/**
 * 从文件导入配置
 */
export function importConfig(configJson: string): WeighingSystemConfig {
  try {
    const config = JSON.parse(configJson) as WeighingSystemConfig
    // 验证配置结构
    if (!config.factories || !Array.isArray(config.factories)) {
      throw new Error('Invalid configuration structure')
    }
    saveConfig(config)
    return config
  } catch (e) {
    throw new Error('Failed to import configuration: ' + (e as Error).message)
  }
}

/**
 * 重置为默认配置
 */
export function resetToDefault(): WeighingSystemConfig {
  const defaultConfig = createDefaultSystemConfig()
  defaultConfig.version = getAppVersion()
  saveConfig(defaultConfig)
  return defaultConfig
}
