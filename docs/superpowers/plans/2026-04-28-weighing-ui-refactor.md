# 称重系统UI重构实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 重构称重系统UI布局，实现本地/用户配置分离，以及Tab与表格联动

**Architecture:** 
1. 移除表单底部按钮，统一到侧边栏
2. 表单字段宽度自适应（批号、规格较宽，其他较窄）
3. 建立本地配置文件机制，分离本地配置与用户配置
4. 配置界面支持每个Tab的字段可见性配置

**Tech Stack:** Vue 3 + TypeScript + Pinia + Electron

---

## 文件结构

### 需要修改的文件
```
app/src/renderer/
├── components/
│   ├── forms/
│   │   ├── SheetWeighForm.vue      # 移除底部按钮，调整字段宽度
│   │   ├── CoilWeighForm.vue      # 同上
│   │   ├── MultiCoilWeighForm.vue # 同上
│   │   └── MultiCoilPackForm.vue  # 同上
│   ├── layout/
│   │   ├── SideActionBar.vue      # 添加操作按钮
│   │   └── MainHeader.vue         # 已有厂区选择，需调整样式
│   └── tables/
│       └── *.vue                   # 表头字段可见性配置
├── composables/
│   └── useWeighingConfig.ts       # 配置加载逻辑调整
├── settings/
│   └── WeighingSettings.vue        # 配置界面增强
├── stores/
│   └── weighingConfig.ts          # 状态管理增强
├── types/
│   └── weighing.ts                # 类型定义更新
└── utils/
    └── configInit.ts              # 配置初始化调整
```

### 需要创建的文件
```
app/src/renderer/
├── config/
│   └── local.config.json         # 本地配置文件模板
├── composables/
│   └── useLocalConfig.ts         # 本地配置管理
└── stores/
    └── localConfig.ts            # 本地配置状态
```

---

## Task 1: 移除表单底部按钮

**Files:**
- Modify: `app/src/renderer/components/forms/SheetWeighForm.vue`
- Modify: `app/src/renderer/components/forms/CoilWeighForm.vue`
- Modify: `app/src/renderer/components/forms/MultiCoilWeighForm.vue`
- Modify: `app/src/renderer/components/forms/MultiCoilPackForm.vue`

- [ ] **Step 1: 移除 SheetWeighForm.vue 中的按钮区域**

删除模板中的 `form-actions` div 及其内容：

```vue
<!-- 删除这部分 -->
<div class="form-actions">
  <button class="btn btn-primary" @click="handleWeigh">
    <span class="shortcut">W</span>
    称取重量
  </button>
  <button class="btn btn-success" @click="handleSave">
    <span class="shortcut">S</span>
    保存数据
  </button>
  <button class="btn btn-default" @click="handleReset">
    <span class="shortcut">R</span>
    重置
  </button>
</div>
```

删除相关CSS样式。

- [ ] **Step 2: 移除 CoilWeighForm.vue 中的按钮区域**

同上操作。

- [ ] **Step 3: 移除 MultiCoilWeighForm.vue 中的按钮区域**

同上操作。

- [ ] **Step 4: 移除 MultiCoilPackForm.vue 中的按钮区域**

同上操作。

- [ ] **Step 5: 为表单添加暴露方法**

在每个表单组件中确保暴露以下方法供父组件调用：

```typescript
defineExpose({
  getFormData: () => ({ ...form }),
  setWeight: (field: string, value: number) => { /* ... */ },
  resetForm: handleReset
})
```

---

## Task 2: 调整表单字段宽度

**需求说明：**
- 所有表单字段宽度样式保持**一致**
- 输入框需要足够宽，能容纳最长的内容（如批号 `MSD2401N00528`、规格等长字符串）
- 通过 `flex: 1` 让字段自动填充可用空间

**Files:**
- Modify: `app/src/renderer/components/forms/SheetWeighForm.vue`
- Modify: `app/src/renderer/components/forms/CoilWeighForm.vue`
- Modify: `app/src/renderer/components/forms/MultiCoilWeighForm.vue`
- Modify: `app/src/renderer/components/forms/MultiCoilPackForm.vue`

- [ ] **Step 1: 更新表单CSS，统一字段宽度**

修改所有表单组件的 `.form-input` 样式：

```css
.form-input {
  flex: 1;
  padding: 6px 10px;
  border: 1px solid #ccc;
  border-radius: 3px;
  font-size: 14px;
  min-width: 120px;  /* 统一最小宽度，确保能显示长内容 */
}
```

所有输入框使用相同的样式，无需区分宽度class。

- [ ] **Step 2: 确保表单行布局合理**

```css
.form-row {
  display: flex;
  gap: 16px;  /* 行间距 */
  margin-bottom: 16px;
}

.form-group {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
}

.form-group label {
  min-width: 80px;  /* 标签宽度统一 */
  text-align: right;
}
```

这样每行两个字段会均匀分配空间，输入框自动填充剩余空间。

---

## Task 3: 增强侧边栏操作按钮

**Files:**
- Modify: `app/src/renderer/components/layout/SideActionBar.vue`

- [ ] **Step 1: 确认侧边栏已有按钮**

当前 SideActionBar 已有：
- 称取重量 (W)
- 保存 (S)  
- 重置 (R)
- 打印标签
- 查询记录

需要确保这些按钮的点击事件正确传递到父组件。

- [ ] **Step 2: 确保样式一致性**

确认按钮样式与之前表单按钮一致。

---

## Task 4: 创建本地配置文件机制

**Files:**
- Create: `app/src/renderer/config/local.config.json`
- Create: `app/src/renderer/composables/useLocalConfig.ts`
- Create: `app/src/renderer/stores/localConfig.ts`

- [ ] **Step 1: 创建本地配置文件模板**

`local.config.json`:
```json
{
  "version": "1.0.0",
  "deviceId": "",
  "factoryId": "",
  "deviceName": "",
  "supportedProductTypes": ["sheet", "coil"],
  "localSettings": {
    "enableFinancialIntegration": false,
    "defaultProductType": "sheet",
    "printOnSave": true,
    "autoWeighOnConnect": false
  },
  "tabVisibility": {
    "sheet": true,
    "coil": true,
    "multiCoil": true,
    "multiPack": true
  },
  "fieldVisibility": {
    "sheet": {
      "batchNo": true,
      "subBatchNo": true,
      "productionOrderNo": true,
      "labelSpecification": true,
      "thickness": true,
      "width": true,
      "length": true,
      "alloyGrade": true,
      "alloyTemper": true,
      "productUse": true,
      "packageQuantity": true,
      "palletWeight": true,
      "packagingWeight": true,
      "tareWeight": true,
      "grossWeight": true,
      "netWeight": true
    },
    "coil": {
      "batchNo": true,
      "subBatchNo": true,
      "productionOrderNo": true,
      "labelSpecification": true,
      "thickness": true,
      "width": true,
      "alloyGrade": true,
      "alloyTemper": true,
      "productUse": true,
      "packageQuantity": true,
      "coilWeight": true,
      "packagingWeight": true,
      "tareWeight": true,
      "grossWeight": true,
      "netWeight": true
    },
    "multiCoil": {
      "batchNo": true,
      "productionOrderNo": true,
      "alloyGrade": true,
      "alloyTemper": true,
      "productUse": true
    },
    "multiPack": {
      "batchNo": true,
      "productionOrderNo": true,
      "alloyGrade": true,
      "alloyTemper": true,
      "packageQuantity": true,
      "palletWeight": true,
      "packagingWeight": true
    }
  }
}
```

- [ ] **Step 2: 创建本地配置 composable**

`useLocalConfig.ts`:
```typescript
import { ref, computed } from 'vue'
import type { LocalConfig } from '../types/config'

const LOCAL_CONFIG_KEY = 'weighing-local-config'

export function useLocalConfig() {
  const config = ref<LocalConfig | null>(null)
  const isLoaded = ref(false)
  const error = ref<string | null>(null)

  // 加载本地配置
  async function loadLocalConfig(): Promise<LocalConfig> {
    // Electron环境：从文件读取
    // Web环境：从localStorage读取
    const stored = localStorage.getItem(LOCAL_CONFIG_KEY)
    if (stored) {
      config.value = JSON.parse(stored)
    } else {
      // 使用默认配置
      config.value = getDefaultLocalConfig()
      saveLocalConfig()
    }
    isLoaded.value = true
    return config.value!
  }

  // 保存本地配置
  function saveLocalConfig(): boolean {
    try {
      localStorage.setItem(LOCAL_CONFIG_KEY, JSON.stringify(config.value))
      return true
    } catch (e) {
      error.value = '保存本地配置失败'
      return false
    }
  }

  // 获取默认本地配置
  function getDefaultLocalConfig(): LocalConfig {
    return {
      version: '1.0.0',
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
        sheet: getAllFieldsVisible('sheet'),
        coil: getAllFieldsVisible('coil'),
        multiCoil: getAllFieldsVisible('multiCoil'),
        multiPack: getAllFieldsVisible('multiPack')
      }
    }
  }

  return {
    config,
    isLoaded,
    error,
    loadLocalConfig,
    saveLocalConfig
  }
}
```

- [ ] **Step 3: 更新类型定义**

在 `types/weighing.ts` 或新建 `types/config.ts` 中添加：

```typescript
export interface LocalConfig {
  version: string
  deviceId: string
  factoryId: string
  deviceName: string
  supportedProductTypes: string[]
  localSettings: {
    enableFinancialIntegration: boolean
    defaultProductType: string
    printOnSave: boolean
    autoWeighOnConnect: boolean
  }
  tabVisibility: Record<string, boolean>
  fieldVisibility: Record<string, Record<string, boolean>>
}

export interface UserConfig {
  // 后端返回的用户配置
  userId: string
  userName: string
  factories: FactoryConfig[]
  permissions: string[]
}

export interface MergedConfig {
  local: LocalConfig
  user: UserConfig | null
  currentFactory: FactoryConfig | null
}
```

---

## Task 5: 更新配置初始化逻辑

**Files:**
- Modify: `app/src/renderer/utils/configInit.ts`
- Modify: `app/src/renderer/composables/useWeighingConfig.ts`

- [ ] **Step 1: 更新 configInit.ts 实现配置合并**

```typescript
import { initializeConfig, saveConfig } from './configInit'
import { useLocalConfig } from '../composables/useLocalConfig'
import type { WeighingSystemConfig, LocalConfig, UserConfig } from '../types/config'

/**
 * 初始化合并配置
 * 1. 加载本地配置
 * 2. 从后端获取用户配置（如果有）
 * 3. 合并配置
 */
export async function initializeMergedConfig(): Promise<WeighingSystemConfig> {
  const localConfigStore = useLocalConfig()
  
  // 1. 加载本地配置
  await localConfigStore.loadLocalConfig()
  const localConfig = localConfigStore.config.value!
  
  // 2. 尝试从后端获取用户配置
  let userConfig: UserConfig | null = null
  try {
    // TODO: 调用后端API获取用户配置
    // userConfig = await fetchUserConfig()
  } catch (e) {
    console.warn('Failed to fetch user config, using local only:', e)
  }
  
  // 3. 合并配置
  const mergedConfig = mergeConfigs(localConfig, userConfig)
  
  return mergedConfig
}

/**
 * 合并本地配置与用户配置
 */
function mergeConfigs(
  local: LocalConfig, 
  user: UserConfig | null
): WeighingSystemConfig {
  // 本地配置优先级高于用户配置（对于Tab可见性等）
  // 用户配置提供厂区信息等
  
  const baseConfig = createDefaultSystemConfig()
  
  // 应用本地Tab可见性
  baseConfig.factories = baseConfig.factories.map(factory => {
    const localTabVisibility = local.tabVisibility
    return {
      ...factory,
      tabs: factory.tabs.map(tab => ({
        ...tab,
        visible: localTabVisibility[tab.key] ?? tab.visible
      })),
      // 应用本地字段可见性
      sheetFields: applyFieldVisibility(factory.sheetFields, local.fieldVisibility.sheet)
    }
  })
  
  // 如果有用户配置，合并厂区信息
  if (user && user.factories.length > 0) {
    baseConfig.factories = mergeFactoryLists(baseConfig.factories, user.factories)
  }
  
  // 设置当前厂区（优先本地配置）
  baseConfig.currentFactoryId = local.factoryId || baseConfig.currentFactoryId
  
  return baseConfig
}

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
```

---

## Task 6: 增强设置界面

**Files:**
- Modify: `app/src/renderer/settings/WeighingSettings.vue`

- [ ] **Step 1: 添加Tab字段可见性配置区域**

在设置界面中为每个Tab添加字段可见性配置：

```vue
<!-- 铝板称重字段配置 -->
<div class="setting-section">
  <h3>3. 铝板称重字段配置</h3>
  <p class="section-desc">勾选需要显示的字段</p>
  <div class="field-grid">
    <div v-for="(field, key) in sheetFieldConfig" :key="key" class="field-item">
      <label class="field-label">
        <input type="checkbox" v-model="field.visible" @change="updateFieldVisibility('sheet', key, field.visible)" />
        <span>{{ field.label }}</span>
      </label>
    </div>
  </div>
</div>

<!-- 铝卷称重字段配置 -->
<div class="setting-section">
  <h3>4. 铝卷称重字段配置</h3>
  <!-- 类似结构 -->
</div>

<!-- 多卷称重字段配置 -->
<div class="setting-section">
  <h3>5. 多卷铝卷称重字段配置</h3>
  <!-- 类似结构 -->
</div>

<!-- 多卷包装字段配置 -->
<div class="setting-section">
  <h3>6. 多卷铝卷包装字段配置</h3>
  <!-- 类似结构 -->
</div>
```

- [ ] **Step 2: 添加配置保存到本地逻辑**

```typescript
import { useLocalConfig } from '../composables/useLocalConfig'

const localConfigStore = useLocalConfig()

function updateFieldVisibility(tabType: string, fieldName: string, visible: boolean) {
  if (!localConfigStore.config.value) return
  
  if (!localConfigStore.config.value.fieldVisibility[tabType]) {
    localConfigStore.config.value.fieldVisibility[tabType] = {}
  }
  localConfigStore.config.value.fieldVisibility[tabType][fieldName] = visible
  localConfigStore.saveLocalConfig()
}
```

---

## Task 7: 表单字段根据配置动态显示

**Files:**
- Modify: `app/src/renderer/components/forms/SheetWeighForm.vue`
- Modify: `app/src/renderer/components/forms/CoilWeighForm.vue`
- Modify: `app/src/renderer/components/forms/MultiCoilWeighForm.vue`
- Modify: `app/src/renderer/components/forms/MultiCoilPackForm.vue`

- [ ] **Step 1: 添加字段可见性判断**

```vue
<script setup lang="ts">
import { useLocalConfig } from '../../composables/useLocalConfig'

const localConfigStore = useLocalConfig()

function isFieldVisible(fieldName: string): boolean {
  return localConfigStore.config.value?.fieldVisibility.sheet?.[fieldName] ?? true
}
</script>

<template>
  <div class="weigh-form">
    <div v-if="isFieldVisible('batchNo')" class="form-row">
      <!-- 批号字段 -->
    </div>
    <!-- 其他字段类似 -->
  </div>
</template>
```

---

## Task 8: 表格字段根据配置动态显示

**Files:**
- Modify: `app/src/renderer/components/tables/SheetIncompleteTable.vue`
- Modify: `app/src/renderer/components/tables/CoilIncompleteTable.vue`
- Modify: `app/src/renderer/components/tables/MultiCoilIncompleteTable.vue`
- Modify: `app/src/renderer/components/tables/MultiCoilPackTable.vue`
- Modify: `app/src/renderer/components/tables/CompletedTable.vue`

- [ ] **Step 1: 表头动态显示**

```vue
<script setup lang="ts">
import { useLocalConfig } from '../../composables/useLocalConfig'

const localConfigStore = useLocalConfig()

function isColumnVisible(fieldName: string): boolean {
  return localConfigStore.config.value?.fieldVisibility.sheet?.[fieldName] ?? true
}
</script>

<template>
  <table class="data-table">
    <thead>
      <tr>
        <th>序号</th>
        <th v-if="isColumnVisible('weighingTime')">称重时间</th>
        <th v-if="isColumnVisible('batchNo')">批号</th>
        <!-- 其他列类似 -->
      </tr>
    </thead>
    <!-- tbody类似处理 -->
  </table>
</template>
```

---

## Task 9: 验证Tab与表格联动

**Files:**
- Modify: `app/src/renderer/views/WeighingView.vue`

- [ ] **Step 1: 确认现有联动逻辑正确**

当前 `WeighingView.vue` 中，Tab切换和表格显示已经通过 `store.currentTab` 同步：

```vue
<!-- Tab 栏 -->
<button @click="switchTab(tab.key)">{{ tab.label }}</button>

<!-- 表单内容 -->
<SheetWeighForm v-if="store.currentTab === 'sheet'" />
<CoilWeighForm v-else-if="store.currentTab === 'coil'" />

<!-- 记录表格 -->
<SheetIncompleteTable v-if="store.currentTab === 'sheet'" />
<CoilIncompleteTable v-else-if="store.currentTab === 'coil'" />
```

确认此联动逻辑正确，无需修改。

---

## 实施注意事项

1. **配置优先级**：本地配置 > 用户配置 > 默认配置
2. **本地配置文件位置**：
   - Electron生产环境：`app.getPath('userData')/local.config.json`
   - 开发环境：localStorage
3. **字段可见性配置**：每个Tab页独立的字段配置
4. **向后兼容**：需要处理旧版本配置文件迁移

---

## 测试要点

1. 侧边栏按钮功能正确
2. 表单字段宽度合适
3. 本地配置加载/保存正确
4. 配置合并逻辑正确
5. 字段可见性配置生效
6. Tab与表格联动正确
