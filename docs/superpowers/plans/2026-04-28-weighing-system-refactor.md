# 成品称重系统重构 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 重构成品称重系统，统一字段命名规范，实现可配置的界面布局和字段显示控制

**Architecture:** 
- 使用 Pinia Store 管理全局配置状态，支持从本地配置文件读取
- 表单字段通过配置动态渲染，支持字段级显示控制
- 主界面采用三栏布局：左侧按钮区、中间表单区、右侧记录区
- Tab 栏和记录表格联动切换

**Tech Stack:** Vue3 + TypeScript + Pinia + Element Plus 风格

---

## 文件结构

```
app/src/renderer/
├── types/
│   └── weighing.ts              # 称重系统类型定义
├── stores/
│   └── weighingConfig.ts        # 称重配置 Store
├── config/
│   └── weighing.config.json     # 本地配置文件
├── components/
│   ├── layout/
│   │   ├── MainHeader.vue       # 顶部标题栏（含厂区切换）
│   │   ├── SideActionBar.vue    # 侧边操作按钮栏
│   │   └── TabContainer.vue     # Tab 内容容器
│   ├── forms/
│   │   ├── SheetWeighForm.vue   # 铝板称重表单
│   │   ├── CoilWeighForm.vue    # 铝卷称重表单
│   │   ├── MultiCoilWeighForm.vue      # 多卷铝卷称重表单
│   │   └── MultiCoilPackForm.vue       # 多卷铝卷包装表单
│   └── tables/
│       ├── SheetIncompleteTable.vue    # 铝板未完记录表
│       ├── CoilIncompleteTable.vue     # 铝卷未完记录表
│       ├── MultiCoilIncompleteTable.vue # 多卷未完记录表
│       └── CompletedTable.vue          # 已完成记录表
├── views/
│   └── WeighingView.vue         # 主称重页面
└── composables/
    └── useWeighingConfig.ts     # 配置加载组合式函数
```

---

## Task 1: 类型定义文件

**Files:**
- Create: `app/src/renderer/types/weighing.ts`

**说明:** 统一定义所有字段类型，按照用户提供的字段映射表

- [ ] **Step 1: 创建类型定义文件**

```typescript
/**
 * 成品称重系统类型定义
 * 字段命名规范: camelCase
 * 界面显示: 中文
 */

// ============================================
// 基础字段类型
// ============================================

/** 批号 */
export type BatchNo = string

/** 小批号 - 产品批次流水号 */
export type SubBatchNo = string

/** 生产订单号（界面显示为"合同号"） */
export type ProductionOrderNo = string

/** 标签规格 */
export type LabelSpecification = string

/** 厚度 */
export type Thickness = number | null

/** 宽度 */
export type Width = number | null

/** 长度 */
export type Length = number | null

/** 合金牌号 */
export type AlloyGrade = string

/** 合金状态 */
export type AlloyTemper = string

/** 用途 */
export type ProductUse = string

/** 包装数量（片数/卷数） */
export type PackageQuantity = number | null

/** 木托重/托盘重 */
export type PalletWeight = number | null

/** 卷筒重 */
export type CoilWeight = number | null

/** 包装材料重 */
export type PackagingWeight = number | null

/** 皮重 */
export type TareWeight = number | null

/** 毛重 */
export type GrossWeight = number | null

/** 净重 */
export type NetWeight = number | null

/** 称重时间 */
export type WeighingTime = string

/** 班组 */
export type ProductionTeam = string

/** 操作员 */
export type Operator = string

/** 称重设备 */
export type WeighingDevice = string

// ============================================
// 表单数据接口
// ============================================

/** 铝板称重表单数据 */
export interface SheetWeighFormData {
  batchNo: BatchNo
  subBatchNo: SubBatchNo
  productionOrderNo: ProductionOrderNo
  labelSpecification: LabelSpecification
  thickness: Thickness
  width: Width
  length: Length
  alloyGrade: AlloyGrade
  alloyTemper: AlloyTemper
  productUse: ProductUse
  packageQuantity: PackageQuantity
  palletWeight: PalletWeight
  packagingWeight: PackagingWeight
  tareWeight: TareWeight
  grossWeight: GrossWeight
  netWeight: NetWeight
  weighingTime: WeighingTime
  productionTeam: ProductionTeam
  operator: Operator
  weighingDevice: WeighingDevice
}

/** 铝卷称重表单数据 */
export interface CoilWeighFormData {
  batchNo: BatchNo
  subBatchNo: SubBatchNo
  productionOrderNo: ProductionOrderNo
  labelSpecification: LabelSpecification
  thickness: Thickness
  width: Width
  alloyGrade: AlloyGrade
  alloyTemper: AlloyTemper
  productUse: ProductUse
  packageQuantity: PackageQuantity
  coilWeight: CoilWeight
  packagingWeight: PackagingWeight
  tareWeight: TareWeight
  grossWeight: GrossWeight
  netWeight: NetWeight
  weighingTime: WeighingTime
  productionTeam: ProductionTeam
  operator: Operator
  weighingDevice: WeighingDevice
}

/** 多卷称重表单数据 */
export interface MultiCoilWeighFormData {
  batchNo: BatchNo
  productionOrderNo: ProductionOrderNo
  alloyGrade: AlloyGrade
  alloyTemper: AlloyTemper
  productUse: ProductUse
  coilCount: number
  coils: Array<{
    subBatchNo: SubBatchNo
    netWeight: NetWeight
    grossWeight: GrossWeight
    tareWeight: TareWeight
  }>
  totalNetWeight: NetWeight
  totalGrossWeight: GrossWeight
  weighingTime: WeighingTime
  productionTeam: ProductionTeam
  operator: Operator
  weighingDevice: WeighingDevice
}

/** 多卷包装表单数据 */
export interface MultiCoilPackFormData {
  batchNo: BatchNo
  productionOrderNo: ProductionOrderNo
  alloyGrade: AlloyGrade
  alloyTemper: AlloyTemper
  coils: Array<{
    subBatchNo: SubBatchNo
    netWeight: NetWeight
    specification: string
  }>
  packageQuantity: PackageQuantity
  palletWeight: PalletWeight
  packagingWeight: PackagingWeight
  totalWeight: GrossWeight
  weighingTime: WeighingTime
  productionTeam: ProductionTeam
  operator: Operator
  weighingDevice: WeighingDevice
}

// ============================================
// 配置类型
// ============================================

/** 称重类型 Tab */
export type WeighingTabType = 'sheet' | 'coil' | 'multiCoil' | 'multiPack'

/** Tab 配置项 */
export interface TabConfig {
  key: WeighingTabType
  label: string
  visible: boolean
}

/** 表单字段配置 */
export interface FormFieldConfig {
  fieldName: string
  label: string
  visible: boolean
  required?: boolean
  type: 'text' | 'number' | 'select' | 'datetime'
  unit?: string
}

/** 铝板称重字段配置 */
export interface SheetWeighFieldConfig {
  batchNo: FormFieldConfig
  subBatchNo: FormFieldConfig
  productionOrderNo: FormFieldConfig
  labelSpecification: FormFieldConfig
  thickness: FormFieldConfig
  width: FormFieldConfig
  length: FormFieldConfig
  alloyGrade: FormFieldConfig
  alloyTemper: FormFieldConfig
  productUse: FormFieldConfig
  packageQuantity: FormFieldConfig
  palletWeight: FormFieldConfig
  packagingWeight: FormFieldConfig
  tareWeight: FormFieldConfig
  grossWeight: FormFieldConfig
  netWeight: FormFieldConfig
}

/** 厂区配置 */
export interface FactoryConfig {
  factoryId: string
  factoryName: string
  factoryCode: string
  tabs: TabConfig[]
  sheetFields: SheetWeighFieldConfig
  // 铝卷、多卷等后续扩展
}

/** 称重系统配置 */
export interface WeighingSystemConfig {
  version: string
  currentFactoryId: string
  factories: FactoryConfig[]
}

// ============================================
// 记录类型
// ============================================

/** 记录状态 */
export type RecordStatus = 'incomplete' | 'completed'

/** 基础记录 */
export interface BaseWeighingRecord {
  id: string
  batchNo: BatchNo
  subBatchNo: SubBatchNo
  productionOrderNo: ProductionOrderNo
  alloyGrade: AlloyGrade
  alloyTemper: AlloyTemper
  productUse: ProductUse
  netWeight: NetWeight
  grossWeight: GrossWeight
  tareWeight: TareWeight
  weighingDevice: WeighingDevice
  operator: Operator
  productionTeam: ProductionTeam
  weighingTime: WeighingTime
  status: RecordStatus
}

/** 铝板记录 */
export interface SheetWeighingRecord extends BaseWeighingRecord {
  type: 'sheet'
  thickness: Thickness
  width: Width
  length: Length
  packageQuantity: PackageQuantity
  palletWeight: PalletWeight
  packagingWeight: PackagingWeight
}

/** 铝卷记录 */
export interface CoilWeighingRecord extends BaseWeighingRecord {
  type: 'coil'
  coilWeight: CoilWeight
  packagingWeight: PackagingWeight
}

// ============================================
// 默认配置导出
// ============================================

/** 创建默认表单字段配置 */
export function createDefaultSheetFieldConfig(): SheetWeighFieldConfig {
  return {
    batchNo: { fieldName: 'batchNo', label: '批号', visible: true, required: true, type: 'text' },
    subBatchNo: { fieldName: 'subBatchNo', label: '小批号', visible: true, required: false, type: 'text' },
    productionOrderNo: { fieldName: 'productionOrderNo', label: '合同号', visible: true, required: false, type: 'text' },
    labelSpecification: { fieldName: 'labelSpecification', label: '标签规格', visible: true, required: false, type: 'text' },
    thickness: { fieldName: 'thickness', label: '厚', visible: true, required: false, type: 'number', unit: 'mm' },
    width: { fieldName: 'width', label: '宽', visible: true, required: false, type: 'number', unit: 'mm' },
    length: { fieldName: 'length', label: '长', visible: true, required: false, type: 'number', unit: 'mm' },
    alloyGrade: { fieldName: 'alloyGrade', label: '合金牌号', visible: true, required: false, type: 'text' },
    alloyTemper: { fieldName: 'alloyTemper', label: '合金状态', visible: true, required: false, type: 'text' },
    productUse: { fieldName: 'productUse', label: '用途', visible: true, required: false, type: 'text' },
    packageQuantity: { fieldName: 'packageQuantity', label: '包装片数/卷数', visible: true, required: false, type: 'number', unit: '片/卷' },
    palletWeight: { fieldName: 'palletWeight', label: '木托重', visible: true, required: false, type: 'number', unit: 'kg' },
    packagingWeight: { fieldName: 'packagingWeight', label: '包装材料重', visible: true, required: false, type: 'number', unit: 'kg' },
    tareWeight: { fieldName: 'tareWeight', label: '皮重', visible: true, required: false, type: 'number', unit: 'kg' },
    grossWeight: { fieldName: 'grossWeight', label: '毛重', visible: true, required: false, type: 'number', unit: 'kg' },
    netWeight: { fieldName: 'netWeight', label: '净重', visible: true, required: false, type: 'number', unit: 'kg' },
  }
}

/** 创建默认 Tab 配置 */
export function createDefaultTabConfig(): TabConfig[] {
  return [
    { key: 'sheet', label: '铝板称重', visible: true },
    { key: 'coil', label: '铝卷称重', visible: true },
    { key: 'multiCoil', label: '多卷铝卷称重', visible: true },
    { key: 'multiPack', label: '多卷铝卷包装', visible: true },
  ]
}

/** 创建默认厂区配置 */
export function createDefaultFactoryConfig(): FactoryConfig {
  return {
    factoryId: 'default',
    factoryName: '默认厂区',
    factoryCode: 'DEFAULT',
    tabs: createDefaultTabConfig(),
    sheetFields: createDefaultSheetFieldConfig(),
  }
}

/** 创建默认系统配置 */
export function createDefaultSystemConfig(): WeighingSystemConfig {
  return {
    version: '1.0.0',
    currentFactoryId: 'default',
    factories: [createDefaultFactoryConfig()],
  }
}
```

- [ ] **Step 2: Commit 类型定义**

```bash
git add app/src/renderer/types/weighing.ts
git commit -m "feat: add weighing system type definitions with configurable fields"
```

---

## Task 2: 本地配置文件

**Files:**
- Create: `app/src/renderer/config/weighing.config.json`

**说明:** 创建默认配置文件，该文件在首次启动时加载，可通过设置界面修改

- [ ] **Step 1: 创建默认配置文件**

```json
{
  "version": "1.0.0",
  "currentFactoryId": "default",
  "factories": [
    {
      "factoryId": "default",
      "factoryName": "默认厂区",
      "factoryCode": "DEFAULT",
      "tabs": [
        { "key": "sheet", "label": "铝板称重", "visible": true },
        { "key": "coil", "label": "铝卷称重", "visible": true },
        { "key": "multiCoil", "label": "多卷铝卷称重", "visible": true },
        { "key": "multiPack", "label": "多卷铝卷包装", "visible": true }
      ],
      "sheetFields": {
        "batchNo": { "fieldName": "batchNo", "label": "批号", "visible": true, "required": true, "type": "text" },
        "subBatchNo": { "fieldName": "subBatchNo", "label": "小批号", "visible": true, "required": false, "type": "text" },
        "productionOrderNo": { "fieldName": "productionOrderNo", "label": "合同号", "visible": true, "required": false, "type": "text" },
        "labelSpecification": { "fieldName": "labelSpecification", "label": "标签规格", "visible": true, "required": false, "type": "text" },
        "thickness": { "fieldName": "thickness", "label": "厚", "visible": true, "required": false, "type": "number", "unit": "mm" },
        "width": { "fieldName": "width", "label": "宽", "visible": true, "required": false, "type": "number", "unit": "mm" },
        "length": { "fieldName": "length", "label": "长", "visible": true, "required": false, "type": "number", "unit": "mm" },
        "alloyGrade": { "fieldName": "alloyGrade", "label": "合金牌号", "visible": true, "required": false, "type": "text" },
        "alloyTemper": { "fieldName": "alloyTemper", "label": "合金状态", "visible": true, "required": false, "type": "text" },
        "productUse": { "fieldName": "productUse", "label": "用途", "visible": true, "required": false, "type": "text" },
        "packageQuantity": { "fieldName": "packageQuantity", "label": "包装片数/卷数", "visible": true, "required": false, "type": "number", "unit": "片/卷" },
        "palletWeight": { "fieldName": "palletWeight", "label": "木托重", "visible": true, "required": false, "type": "number", "unit": "kg" },
        "packagingWeight": { "fieldName": "packagingWeight", "label": "包装材料重", "visible": true, "required": false, "type": "number", "unit": "kg" },
        "tareWeight": { "fieldName": "tareWeight", "label": "皮重", "visible": true, "required": false, "type": "number", "unit": "kg" },
        "grossWeight": { "fieldName": "grossWeight", "label": "毛重", "visible": true, "required": false, "type": "number", "unit": "kg" },
        "netWeight": { "fieldName": "netWeight", "label": "净重", "visible": true, "required": false, "type": "number", "unit": "kg" }
      }
    }
  ]
}
```

- [ ] **Step 2: Commit 配置文件**

```bash
git add app/src/renderer/config/weighing.config.json
git commit -m "feat: add default weighing system configuration file"
```

---

## Task 3: 配置加载 Composable

**Files:**
- Create: `app/src/renderer/composables/useWeighingConfig.ts`

**说明:** 提供配置加载、保存、验证功能，配置文件生成时机：
1. 首次启动时，如果不存在配置文件，从默认配置生成
2. 通过设置界面修改后保存
3. 支持从本地文件系统读取（Electron 环境）

- [ ] **Step 1: 创建配置加载 Composable**

```typescript
/**
 * 称重配置管理 Composable
 * 配置文件路径: app/src/renderer/config/weighing.config.json
 * 生成时机:
 * 1. 首次启动 - 复制默认配置
 * 2. 设置界面修改后保存
 * 3. 支持导入/导出配置
 */

import { ref, computed } from 'vue'
import type {
  WeighingSystemConfig,
  FactoryConfig,
  TabConfig,
  SheetWeighFieldConfig,
  WeighingTabType,
} from '../types/weighing'
import {
  createDefaultSystemConfig,
  createDefaultFactoryConfig,
} from '../types/weighing'

// 配置文件名（相对于 public 或 userData 目录）
const CONFIG_FILE_NAME = 'weighing.config.json'
const STORAGE_KEY = 'weighing-system-config'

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
   * 1. 尝试从 localStorage 加载
   * 2. 如果不存在，使用默认配置并保存
   */
  function initConfig(): void {
    isLoading.value = true
    error.value = null

    try {
      const loaded = loadFromStorage()
      if (!loaded) {
        // 首次启动，保存默认配置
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
```

- [ ] **Step 2: Commit composable**

```bash
git add app/src/renderer/composables/useWeighingConfig.ts
git commit -m "feat: add useWeighingConfig composable for configuration management"
```

---

## Task 4: Pinia Store

**Files:**
- Create: `app/src/renderer/stores/weighingConfig.ts`

**说明:** 创建全局状态管理的 Pinia Store，包装 composable 的功能

- [ ] **Step 1: 创建 Pinia Store**

```typescript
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
    currentFactoryName,
    visibleTabs,
    availableTabs,
    visibleSheetFields,
    // Actions
    init,
    switchTab,
    switchFactory,
    updateTabVisibility,
    updateSheetFieldVisibility,
    isSheetFieldVisible,
    isTabVisible,
    saveFactoryConfig,
  }
})
```

- [ ] **Step 2: Commit Store**

```bash
git add app/src/renderer/stores/weighingConfig.ts
git commit -m "feat: add weighingConfig Pinia store for global state management"
```

---

## Task 5: 顶部标题栏组件

**Files:**
- Create: `app/src/renderer/components/layout/MainHeader.vue`

**说明:** 显示"成品称重系统"标题和厂区切换下拉框

- [ ] **Step 1: 创建 MainHeader 组件**

```vue
<template>
  <header class="main-header">
    <div class="header-left">
      <h1 class="system-title">成品称重系统</h1>
      <div class="factory-selector">
        <span class="label">当前厂区：</span>
        <select
          class="factory-select"
          :value="store.currentFactoryId"
          @change="handleFactoryChange"
        >
          <option
            v-for="factory in store.config.factories"
            :key="factory.factoryId"
            :value="factory.factoryId"
          >
            {{ factory.factoryName }}
          </option>
        </select>
      </div>
    </div>
    <div class="header-right">
      <button class="btn-settings" @click="goToSettings">
        <span class="icon">⚙️</span>
        配置
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useWeighingConfigStore } from '../../stores/weighingConfig'

const router = useRouter()
const store = useWeighingConfigStore()

function handleFactoryChange(event: Event) {
  const select = event.target as HTMLSelectElement
  store.switchFactory(select.value)
}

function goToSettings() {
  router.push('/settings')
}
</script>

<style scoped>
.main-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 24px;
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 32px;
}

.system-title {
  font-size: 20px;
  font-weight: 600;
  margin: 0;
  letter-spacing: 1px;
}

.factory-selector {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.factory-selector .label {
  opacity: 0.9;
}

.factory-select {
  padding: 6px 12px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  min-width: 140px;
}

.factory-select:focus {
  outline: none;
  border-color: rgba(255, 255, 255, 0.6);
}

.factory-select option {
  background: #fff;
  color: #333;
}

.header-right {
  display: flex;
  align-items: center;
}

.btn-settings {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 4px;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-settings:hover {
  background: rgba(255, 255, 255, 0.3);
}

.btn-settings .icon {
  font-size: 16px;
}
</style>
```

- [ ] **Step 2: Commit 组件**

```bash
git add app/src/renderer/components/layout/MainHeader.vue
git commit -m "feat: add MainHeader component with factory switcher"
```

---

## Task 6: 侧边操作栏组件

**Files:**
- Create: `app/src/renderer/components/layout/SideActionBar.vue`

**说明:** 放置称取重量、保存、重置按钮

- [ ] **Step 1: 创建 SideActionBar 组件**

```vue
<template>
  <aside class="side-action-bar">
    <div class="action-group">
      <h3 class="group-title">操作</h3>
      <button class="action-btn btn-weigh" @click="$emit('weigh')">
        <span class="btn-icon">⚖️</span>
        <span class="btn-text">称取重量</span>
        <span class="shortcut">W</span>
      </button>
      <button class="action-btn btn-save" @click="$emit('save')">
        <span class="btn-icon">💾</span>
        <span class="btn-text">保存</span>
        <span class="shortcut">S</span>
      </button>
      <button class="action-btn btn-reset" @click="$emit('reset')">
        <span class="btn-icon">↺</span>
        <span class="btn-text">重置</span>
        <span class="shortcut">R</span>
      </button>
    </div>

    <div class="action-group">
      <h3 class="group-title">功能</h3>
      <button class="action-btn btn-secondary" @click="$emit('print')">
        <span class="btn-icon">🖨️</span>
        <span class="btn-text">打印标签</span>
      </button>
      <button class="action-btn btn-secondary" @click="$emit('query')">
        <span class="btn-icon">🔍</span>
        <span class="btn-text">查询记录</span>
      </button>
    </div>

    <div class="action-group device-info">
      <h3 class="group-title">设备信息</h3>
      <div class="info-item">
        <span class="info-label">称重设备：</span>
        <span class="info-value">{{ currentDevice || '未连接' }}</span>
      </div>
      <div class="info-item">
        <span class="info-label">连接状态：</span>
        <span class="info-value" :class="{ connected: isConnected }">
          {{ isConnected ? '已连接' : '未连接' }}
        </span>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
defineProps<{
  currentDevice?: string
  isConnected?: boolean
}>()

defineEmits<{
  weigh: []
  save: []
  reset: []
  print: []
  query: []
}>()
</script>

<style scoped>
.side-action-bar {
  width: 160px;
  background: #f5f7fa;
  border-right: 1px solid #e4e7ed;
  padding: 16px 12px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.action-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.group-title {
  font-size: 12px;
  color: #909399;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 0 0 4px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid #e4e7ed;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  text-align: left;
  position: relative;
}

.action-btn:hover {
  transform: translateX(2px);
}

.btn-icon {
  font-size: 16px;
  width: 20px;
  text-align: center;
}

.btn-text {
  flex: 1;
}

.shortcut {
  font-size: 11px;
  padding: 2px 6px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 3px;
  border: 1px solid rgba(255, 255, 255, 0.4);
}

/* 主要按钮 - 称取重量 */
.btn-weigh {
  background: #409eff;
  color: #fff;
}

.btn-weigh:hover {
  background: #66b1ff;
}

/* 成功按钮 - 保存 */
.btn-save {
  background: #67c23a;
  color: #fff;
}

.btn-save:hover {
  background: #85ce61;
}

/* 默认按钮 - 重置 */
.btn-reset {
  background: #fff;
  color: #606266;
  border: 1px solid #dcdfe6;
}

.btn-reset:hover {
  background: #f5f7fa;
}

/* 次要按钮 */
.btn-secondary {
  background: #f4f4f5;
  color: #606266;
  border: 1px solid #e4e7ed;
}

.btn-secondary:hover {
  background: #e9e9eb;
}

/* 设备信息 */
.device-info {
  margin-top: auto;
  padding-top: 16px;
  border-top: 1px solid #e4e7ed;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  padding: 4px 0;
}

.info-label {
  color: #909399;
}

.info-value {
  color: #606266;
  font-weight: 500;
}

.info-value.connected {
  color: #67c23a;
}
</style>
```

- [ ] **Step 2: Commit 组件**

```bash
git add app/src/renderer/components/layout/SideActionBar.vue
git commit -m "feat: add SideActionBar component with action buttons"
```

---

## Task 7: 铝板称重表单

**Files:**
- Create: `app/src/renderer/components/forms/SheetWeighForm.vue`

**说明:** 铝板称重表单，支持根据配置动态显示/隐藏字段

- [ ] **Step 1: 创建 SheetWeighForm 组件**

```vue
<template>
  <div class="sheet-weigh-form">
    <div
      v-for="(row, rowIndex) in formRows"
      :key="rowIndex"
      class="form-row"
    >
      <div
        v-for="field in row"
        :key="field.fieldName"
        class="form-group"
      >
        <label :class="{ required: field.required }">
          {{ field.label }}：
        </label>
        <input
          v-if="field.type === 'text'"
          v-model="formData[field.fieldName as keyof SheetWeighFormData]"
          type="text"
          class="form-input"
          :placeholder="`请输入${field.label}`"
        />
        <input
          v-else-if="field.type === 'number'"
          v-model.number="formData[field.fieldName as keyof SheetWeighFormData]"
          type="number"
          class="form-input"
          :placeholder="'0'"
        />
        <span v-if="field.unit" class="unit">{{ field.unit }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue'
import { useWeighingConfigStore } from '../../stores/weighingConfig'
import type { SheetWeighFormData, FormFieldConfig } from '../../types/weighing'

const store = useWeighingConfigStore()

// 表单数据
const formData = reactive<SheetWeighFormData>({
  batchNo: '',
  subBatchNo: '',
  productionOrderNo: '',
  labelSpecification: '',
  thickness: null,
  width: null,
  length: null,
  alloyGrade: '',
  alloyTemper: '',
  productUse: '',
  packageQuantity: null,
  palletWeight: null,
  packagingWeight: null,
  tareWeight: null,
  grossWeight: null,
  netWeight: null,
  weighingTime: '',
  productionTeam: '',
  operator: '',
  weighingDevice: '',
})

// 获取可见字段列表
const visibleFields = computed(() => {
  const fields = store.currentFactory.sheetFields
  return Object.values(fields).filter((f) => f.visible)
})

// 将字段分组为每行2个
const formRows = computed(() => {
  const rows: FormFieldConfig[][] = []
  const fields = visibleFields.value
  for (let i = 0; i < fields.length; i += 2) {
    rows.push(fields.slice(i, i + 2))
  }
  return rows
})

// 重置表单
function resetForm() {
  formData.batchNo = ''
  formData.subBatchNo = ''
  formData.productionOrderNo = ''
  formData.labelSpecification = ''
  formData.thickness = null
  formData.width = null
  formData.length = null
  formData.alloyGrade = ''
  formData.alloyTemper = ''
  formData.productUse = ''
  formData.packageQuantity = null
  formData.palletWeight = null
  formData.packagingWeight = null
  formData.tareWeight = null
  formData.grossWeight = null
  formData.netWeight = null
  formData.weighingTime = ''
  formData.productionTeam = ''
  formData.operator = ''
  formData.weighingDevice = ''
}

// 获取表单数据
function getFormData(): SheetWeighFormData {
  return { ...formData }
}

// 设置重量值（从秤读取）
function setWeight(type: 'gross' | 'tare' | 'net', value: number) {
  if (type === 'gross') formData.grossWeight = value
  if (type === 'tare') formData.tareWeight = value
  if (type === 'net') formData.netWeight = value

  // 自动计算
  calculateWeight(type)
}

// 计算重量
function calculateWeight(changedField: 'gross' | 'tare' | 'net') {
  const { grossWeight, tareWeight, netWeight } = formData

  if (changedField === 'gross' && grossWeight !== null && tareWeight !== null) {
    formData.netWeight = parseFloat((grossWeight - tareWeight).toFixed(2))
  } else if (changedField === 'tare' && grossWeight !== null && tareWeight !== null) {
    formData.netWeight = parseFloat((grossWeight - tareWeight).toFixed(2))
  } else if (changedField === 'net' && grossWeight !== null && netWeight !== null) {
    formData.tareWeight = parseFloat((grossWeight - netWeight).toFixed(2))
  }
}

// 暴露方法给父组件
defineExpose({
  resetForm,
  getFormData,
  setWeight,
})
</script>

<style scoped>
.sheet-weigh-form {
  padding: 20px;
}

.form-row {
  display: flex;
  gap: 32px;
  margin-bottom: 16px;
}

.form-group {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 280px;
}

.form-group label {
  min-width: 90px;
  text-align: right;
  font-size: 14px;
  color: #333;
  white-space: nowrap;
}

.form-group label.required::before {
  content: '*';
  color: #f56c6c;
  margin-right: 4px;
}

.form-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  min-width: 120px;
  transition: border-color 0.2s;
}

.form-input:focus {
  outline: none;
  border-color: #409eff;
}

.form-input::placeholder {
  color: #c0c4cc;
}

.unit {
  font-size: 13px;
  color: #909399;
  margin-left: 4px;
  min-width: 30px;
}
</style>
```

- [ ] **Step 2: Commit 组件**

```bash
git add app/src/renderer/components/forms/SheetWeighForm.vue
git commit -m "feat: add SheetWeighForm with configurable fields"
```

---

## Task 8: 铝板未完记录表

**Files:**
- Create: `app/src/renderer/components/tables/SheetIncompleteTable.vue`

**说明:** 显示铝板未完成称重记录

- [ ] **Step 1: 创建 SheetIncompleteTable 组件**

```vue
<template>
  <div class="table-container">
    <div class="table-header">
      <h3 class="table-title">铝板未完记录</h3>
      <div class="filter-bar">
        <label>批号：</label>
        <input v-model="filterBatchNo" type="text" class="filter-input" placeholder="输入批号查询" />
        <button class="btn-query" @click="handleQuery">查询</button>
      </div>
    </div>
    <div class="table-wrapper">
      <table class="data-table">
        <thead>
          <tr>
            <th>序号</th>
            <th>批号</th>
            <th>小批号</th>
            <th>合同号</th>
            <th>合金牌号</th>
            <th>合金状态</th>
            <th>厚*宽*长</th>
            <th>净重</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(row, index) in filteredData"
            :key="row.id"
            :class="{ selected: selectedRow === row.id, highlight: index % 2 === 1 }"
            @click="selectRow(row.id)"
          >
            <td>{{ index + 1 }}</td>
            <td>{{ row.batchNo }}</td>
            <td>{{ row.subBatchNo }}</td>
            <td>{{ row.productionOrderNo }}</td>
            <td>{{ row.alloyGrade }}</td>
            <td>{{ row.alloyTemper }}</td>
            <td>{{ formatSpec(row) }}</td>
            <td>{{ formatNumber(row.netWeight) }}</td>
            <td>
              <button class="btn-action" @click.stop="continueWeigh(row)">继续</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { SheetWeighingRecord } from '../../types/weighing'

// 模拟数据 - 未完记录
const mockData: SheetWeighingRecord[] = [
  {
    id: '1',
    batchNo: 'MSH2401N35033',
    subBatchNo: '4',
    productionOrderNo: 'PO202401001',
    alloyGrade: '3004',
    alloyTemper: 'OT',
    productUse: '食品包装',
    thickness: 0.5,
    width: 1200,
    length: 2400,
    packageQuantity: 50,
    palletWeight: 15,
    packagingWeight: 5,
    netWeight: 612.0,
    grossWeight: 632.0,
    tareWeight: 20.0,
    weighingDevice: '80号秤',
    operator: '张林祥',
    productionTeam: '包装甲班',
    weighingTime: '2024/1/18 16:30',
    status: 'incomplete',
    type: 'sheet',
  },
  {
    id: '2',
    batchNo: 'MSH2401N35033',
    subBatchNo: '3',
    productionOrderNo: 'PO202401001',
    alloyGrade: '3004',
    alloyTemper: 'OT',
    productUse: '食品包装',
    thickness: 0.5,
    width: 1200,
    length: 2400,
    packageQuantity: 48,
    palletWeight: 15,
    packagingWeight: 5,
    netWeight: 598.0,
    grossWeight: 618.0,
    tareWeight: 20.0,
    weighingDevice: '80号秤',
    operator: '张林祥',
    productionTeam: '包装甲班',
    weighingTime: '2024/1/18 16:25',
    status: 'incomplete',
    type: 'sheet',
  },
]

const filterBatchNo = ref('')
const selectedRow = ref<string | null>(null)

const filteredData = computed(() => {
  if (!filterBatchNo.value) return mockData
  return mockData.filter((item) =>
    item.batchNo.toLowerCase().includes(filterBatchNo.value.toLowerCase())
  )
})

function formatNumber(value: number | null): string {
  return value !== null ? value.toFixed(2) : '-'
}

function formatSpec(row: SheetWeighingRecord): string {
  const t = row.thickness !== null ? row.thickness : '-'
  const w = row.width !== null ? row.width : '-'
  const l = row.length !== null ? row.length : '-'
  return `${t}*${w}*${l}`
}

function selectRow(id: string) {
  selectedRow.value = id
}

function handleQuery() {
  console.log('查询批号:', filterBatchNo.value)
}

function continueWeigh(row: SheetWeighingRecord) {
  console.log('继续称重:', row)
  emit('continue', row)
}

const emit = defineEmits<{
  continue: [record: SheetWeighingRecord]
}>()
</script>

<style scoped>
.table-container {
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
}

.table-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.filter-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.filter-bar label {
  color: #606266;
}

.filter-input {
  padding: 6px 10px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 13px;
  width: 150px;
}

.filter-input:focus {
  outline: none;
  border-color: #409eff;
}

.btn-query {
  padding: 6px 14px;
  background: #409eff;
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
}

.btn-query:hover {
  background: #66b1ff;
}

.table-wrapper {
  max-height: 300px;
  overflow-y: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.data-table th,
.data-table td {
  padding: 10px 12px;
  text-align: left;
  border-bottom: 1px solid #ebeef5;
}

.data-table th {
  background: #f5f7fa;
  color: #606266;
  font-weight: 600;
  position: sticky;
  top: 0;
}

.data-table tbody tr {
  cursor: pointer;
  transition: background 0.2s;
}

.data-table tbody tr:hover {
  background: #f5f7fa;
}

.data-table tbody tr.highlight {
  background: #fafafa;
}

.data-table tbody tr.selected {
  background: #ecf5ff;
}

.btn-action {
  padding: 4px 10px;
  background: #409eff;
  color: #fff;
  border: none;
  border-radius: 3px;
  font-size: 12px;
  cursor: pointer;
}

.btn-action:hover {
  background: #66b1ff;
}
</style>
```

- [ ] **Step 2: Commit 组件**

```bash
git add app/src/renderer/components/tables/SheetIncompleteTable.vue
git commit -m "feat: add SheetIncompleteTable component"
```

---

## Task 9: 主称重页面

**Files:**
- Create: `app/src/renderer/views/WeighingView.vue`

**说明:** 整合所有组件的主页面，实现 Tab 切换与表格联动

- [ ] **Step 1: 创建 WeighingView 组件**

```vue
<template>
  <div class="weighing-view">
    <!-- 顶部标题栏 -->
    <MainHeader />

    <!-- 主体内容 -->
    <div class="main-content">
      <!-- 左侧操作栏 -->
      <SideActionBar
        :current-device="currentDevice"
        :is-connected="isConnected"
        @weigh="handleWeigh"
        @save="handleSave"
        @reset="handleReset"
        @print="handlePrint"
        @query="handleQuery"
      />

      <!-- 中间内容区 -->
      <div class="center-area">
        <!-- Tab 栏 -->
        <div class="tab-bar">
          <button
            v-for="tab in store.availableTabs"
            :key="tab.key"
            type="button"
            :class="['tab-btn', { active: store.currentTab === tab.key }]"
            @click="switchTab(tab.key)"
          >
            {{ tab.label }}
          </button>
        </div>

        <!-- 表单内容 -->
        <div class="form-container">
          <SheetWeighForm
            v-if="store.currentTab === 'sheet'"
            ref="sheetFormRef"
          />
          <div v-else-if="store.currentTab === 'coil'" class="placeholder">
            铝卷称重表单开发中...
          </div>
          <div v-else-if="store.currentTab === 'multiCoil'" class="placeholder">
            多卷铝卷称重表单开发中...
          </div>
          <div v-else-if="store.currentTab === 'multiPack'" class="placeholder">
            多卷铝卷包装表单开发中...
          </div>
        </div>

        <!-- 记录表格 -->
        <div class="table-container">
          <SheetIncompleteTable
            v-if="store.currentTab === 'sheet'"
            @continue="handleContinueRecord"
          />
          <div v-else-if="store.currentTab === 'coil'" class="placeholder-table">
            铝卷未完记录开发中...
          </div>
          <div v-else-if="store.currentTab === 'multiCoil'" class="placeholder-table">
            多卷未完记录开发中...
          </div>
          <div v-else-if="store.currentTab === 'multiPack'" class="placeholder-table">
            多卷包装记录开发中...
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useWeighingConfigStore } from '../stores/weighingConfig'
import MainHeader from '../components/layout/MainHeader.vue'
import SideActionBar from '../components/layout/SideActionBar.vue'
import SheetWeighForm from '../components/forms/SheetWeighForm.vue'
import SheetIncompleteTable from '../components/tables/SheetIncompleteTable.vue'
import type { WeighingTabType, SheetWeighingRecord } from '../types/weighing'

const store = useWeighingConfigStore()
const sheetFormRef = ref<InstanceType<typeof SheetWeighForm> | null>(null)

// 设备状态
const currentDevice = ref('80号秤')
const isConnected = ref(true)

// 初始化
onMounted(() => {
  store.init()
})

// 切换 Tab
function switchTab(tabKey: WeighingTabType) {
  store.switchTab(tabKey)
}

// 称取重量
function handleWeigh() {
  console.log('称取重量')
  // 模拟从秤读取数据
  const mockWeight = Math.random() * 1000 + 500
  sheetFormRef.value?.setWeight('gross', parseFloat(mockWeight.toFixed(2)))
}

// 保存数据
function handleSave() {
  const formData = sheetFormRef.value?.getFormData()
  console.log('保存数据:', formData)
  // TODO: 调用 API 保存
}

// 重置表单
function handleReset() {
  console.log('重置表单')
  sheetFormRef.value?.resetForm()
}

// 打印标签
function handlePrint() {
  console.log('打印标签')
}

// 查询记录
function handleQuery() {
  console.log('查询记录')
}

// 继续未完记录
function handleContinueRecord(record: SheetWeighingRecord) {
  console.log('继续记录:', record)
  // TODO: 填充表单数据
}
</script>

<style scoped>
.weighing-view {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f0f2f5;
}

.main-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.center-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 16px;
  gap: 16px;
}

.tab-bar {
  display: flex;
  gap: 4px;
  background: #fff;
  padding: 4px;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
}

.tab-btn {
  padding: 10px 24px;
  border: none;
  background: transparent;
  color: #606266;
  font-size: 14px;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s;
}

.tab-btn:hover {
  background: #f5f7fa;
  color: #409eff;
}

.tab-btn.active {
  background: #409eff;
  color: #fff;
  font-weight: 500;
}

.form-container {
  flex: 1;
  background: #fff;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
  overflow: auto;
}

.table-container {
  height: 280px;
  background: #fff;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
  overflow: hidden;
}

.placeholder,
.placeholder-table {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #909399;
  font-size: 14px;
}

.placeholder-table {
  height: 280px;
}
</style>
```

- [ ] **Step 2: Commit 页面**

```bash
git add app/src/renderer/views/WeighingView.vue
git commit -m "feat: add WeighingView main page with tab switching"
```

---

## Task 10: 配置设置页面

**Files:**
- Create: `app/src/renderer/settings/WeighingSettings.vue`

**说明:** 设置页面，用于配置 Tab 可见性和字段显示

- [ ] **Step 1: 创建 WeighingSettings 组件**

```vue
<template>
  <div class="weighing-settings">
    <h2>称重系统配置</h2>

    <!-- 厂区选择 -->
    <div class="setting-section">
      <h3>1. 选择厂区</h3>
      <div class="factory-select">
        <label class="required">当前厂区：</label>
        <select v-model="selectedFactoryId" @change="onFactoryChange">
          <option
            v-for="factory in store.config.factories"
            :key="factory.factoryId"
            :value="factory.factoryId"
          >
            {{ factory.factoryName }}
          </option>
        </select>
      </div>
    </div>

    <!-- Tab 可见性配置 -->
    <div class="setting-section">
      <h3>2. 功能模块配置</h3>
      <div class="toggle-list">
        <div v-for="tab in currentFactory.tabs" :key="tab.key" class="toggle-item">
          <label class="toggle-label">
            <input type="checkbox" v-model="tab.visible" @change="updateTabConfig" />
            <span>{{ tab.label }}</span>
          </label>
        </div>
      </div>
    </div>

    <!-- 铝板称重字段配置 -->
    <div class="setting-section">
      <h3>3. 铝板称重字段配置</h3>
      <p class="section-desc">勾选需要显示的字段</p>
      <div class="field-grid">
        <div
          v-for="(field, key) in currentFactory.sheetFields"
          :key="key"
          class="field-item"
        >
          <label class="field-label">
            <input type="checkbox" v-model="field.visible" @change="updateFieldConfig" />
            <span>{{ field.label }}</span>
          </label>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="setting-actions">
      <button class="btn btn-primary" @click="saveSettings">
        <span class="icon">💾</span>
        保存配置
      </button>
      <button class="btn btn-warning" @click="resetToDefault">
        <span class="icon">↺</span>
        恢复默认
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useWeighingConfigStore } from '../stores/weighingConfig'
import { createDefaultFactoryConfig } from '../types/weighing'

const store = useWeighingConfigStore()

const selectedFactoryId = ref(store.currentFactoryId)

const currentFactory = computed(() => {
  return (
    store.config.factories.find((f) => f.factoryId === selectedFactoryId.value) ||
    createDefaultFactoryConfig()
  )
})

function onFactoryChange() {
  // 切换选中的厂区显示
}

function updateTabConfig() {
  // Tab 配置自动同步
}

function updateFieldConfig() {
  // 字段配置自动同步
}

function saveSettings() {
  store.saveFactoryConfig(currentFactory.value.factoryId, currentFactory.value)
  alert('配置已保存')
}

function resetToDefault() {
  if (confirm('确定要恢复默认配置吗？')) {
    const defaultConfig = createDefaultFactoryConfig()
    store.saveFactoryConfig(currentFactory.value.factoryId, {
      ...defaultConfig,
      factoryId: currentFactory.value.factoryId,
      factoryName: currentFactory.value.factoryName,
      factoryCode: currentFactory.value.factoryCode,
    })
    alert('已恢复默认配置')
  }
}
</script>

<style scoped>
.weighing-settings {
  padding: 24px;
  max-width: 800px;
}

.weighing-settings h2 {
  margin: 0 0 24px 0;
  color: #303133;
  font-size: 20px;
  border-bottom: 2px solid #409eff;
  padding-bottom: 12px;
}

.setting-section {
  margin-bottom: 24px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 6px;
}

.setting-section h3 {
  margin: 0 0 16px 0;
  color: #303133;
  font-size: 15px;
}

.section-desc {
  margin: -8px 0 12px 0;
  color: #909399;
  font-size: 13px;
}

.factory-select {
  display: flex;
  align-items: center;
  gap: 8px;
}

.factory-select label {
  font-size: 14px;
  color: #606266;
}

.factory-select label.required::before {
  content: '*';
  color: #f56c6c;
  margin-right: 4px;
}

.factory-select select {
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  min-width: 200px;
}

.toggle-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.toggle-item {
  display: flex;
  align-items: center;
}

.toggle-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
}

.toggle-label input[type='checkbox'] {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.field-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 12px;
}

.field-item {
  display: flex;
  align-items: center;
}

.field-label {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-size: 13px;
}

.field-label input[type='checkbox'] {
  width: 14px;
  height: 14px;
}

.setting-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #e4e7ed;
}

.btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  border-radius: 4px;
  border: 1px solid;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background: #409eff;
  color: #fff;
  border-color: #409eff;
}

.btn-primary:hover {
  background: #66b1ff;
}

.btn-warning {
  background: #e6a23c;
  color: #fff;
  border-color: #e6a23c;
}

.btn-warning:hover {
  background: #ebb563;
}

.btn .icon {
  font-size: 14px;
}
</style>
```

- [ ] **Step 2: Commit 设置页面**

```bash
git add app/src/renderer/settings/WeighingSettings.vue
git commit -m "feat: add WeighingSettings page for configuration"
```

---

## Task 11: 路由配置

**Files:**
- Modify: `app/src/renderer/router/index.ts` (如果存在) 或创建路由文件

**说明:** 添加称重页面和设置页面的路由

- [ ] **Step 1: 更新路由配置**

```typescript
// 在路由配置中添加
import { createRouter, createWebHashHistory } from 'vue-router'
import WeighingView from '../views/WeighingView.vue'
import WeighingSettings from '../settings/WeighingSettings.vue'

const routes = [
  {
    path: '/',
    name: 'Weighing',
    component: WeighingView,
  },
  {
    path: '/settings',
    name: 'Settings',
    component: WeighingSettings,
  },
  // ... 其他路由
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

export default router
```

- [ ] **Step 2: Commit 路由**

```bash
git add app/src/renderer/router/index.ts
git commit -m "feat: add routes for weighing view and settings"
```

---

## Task 12: 配置文件初始化时机

**Files:**
- Create: `app/src/renderer/utils/configInit.ts`
- Modify: `app/src/renderer/main.ts` (初始化时调用)

**说明:** 定义配置文件生成时机：
1. 首次启动时从默认配置生成
2. 应用更新时保留用户配置
3. 支持配置导入/导出

- [ ] **Step 1: 创建配置初始化工具**

```typescript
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
```

- [ ] **Step 2: 在 main.ts 中初始化配置**

```typescript
// 在应用启动时调用
import { initializeConfig } from './utils/configInit'

// 在 createApp 之前
const config = initializeConfig()
console.log('Configuration initialized:', config)
```

- [ ] **Step 3: Commit 配置初始化**

```bash
git add app/src/renderer/utils/configInit.ts
git commit -m "feat: add config initialization with version control"
```

---

## 验证清单

所有任务完成后，验证以下功能：

1. **首次启动**
   - [ ] 自动从默认配置生成配置文件
   - [ ] 显示默认厂区和所有 Tab
   - [ ] 铝板称重显示所有默认字段

2. **界面布局**
   - [ ] 顶部显示"成品称重系统"标题
   - [ ] 标题旁显示厂区选择下拉框
   - [ ] 左侧显示操作按钮（称取重量、保存、重置）
   - [ ] 中间显示表单
   - [ ] 底部显示记录表格

3. **Tab 切换**
   - [ ] 点击铝板称重显示铝板表单和铝板未完记录
   - [ ] 点击铝卷称重显示铝卷相关内容

4. **配置功能**
   - [ ] 在设置页面可隐藏/显示 Tab
   - [ ] 在设置页面可隐藏/显示铝板字段
   - [ ] 保存配置后刷新页面生效
   - [ ] 恢复默认配置正常工作

5. **字段命名**
   - [ ] 界面显示"合同号"对应字段 productionOrderNo
   - [ ] 界面显示"小批号"对应字段 subBatchNo
   - [ ] 所有字段命名符合规范

---

**Plan complete and saved to `docs/superpowers/plans/2026-04-28-weighing-system-refactor.md`.**

**Two execution options:**

**1. Subagent-Driven (recommended)** - Dispatch a fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints for review

**Which approach would you like to use?**