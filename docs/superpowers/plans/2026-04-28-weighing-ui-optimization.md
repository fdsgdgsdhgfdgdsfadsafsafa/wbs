# 称重系统UI优化实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 优化称重系统UI，包括厂区区域点配置、未完成记录删除、多卷铝卷包装界面重构、重量显示宽度调整、全屏时表单字段宽度优化。

**Architecture:** 
- 扩展现有配置系统，增加区域点(包装点)概念
- 修改各表格组件添加删除功能
- 重构多卷铝卷包装表单为左右分栏布局
- 调整SideActionBar中重量显示区域宽度
- 使用CSS max-width限制表单字段最大宽度

**Tech Stack:** Vue 3 + TypeScript + Pinia

---

## 文件结构

| 文件 | 职责 |
|------|------|
| `types/weighing.ts` | 添加区域点类型定义 |
| `config/weighing.config.json` | 扩展厂区配置，添加区域点 |
| `stores/weighingConfig.ts` | 管理当前区域点状态 |
| `components/layout/MainHeader.vue` | 显示"所属厂区: xx厂区 xx包装点" |
| `components/layout/SideActionBar.vue` | 调整重量显示宽度 |
| `components/tables/SheetIncompleteTable.vue` | 添加删除按钮 |
| `components/tables/CoilIncompleteTable.vue` | 添加删除按钮 |
| `components/tables/MultiCoilIncompleteTable.vue` | 添加删除按钮 |
| `components/tables/MultiCoilPackTable.vue` | 添加删除按钮 |
| `components/forms/MultiCoilPackForm.vue` | 重构为左右分栏布局 |
| `views/WeighingView.vue` | 处理多卷包装双击事件 |

---

## Task 1: 扩展类型定义 - 添加区域点

**Files:**
- Modify: `app/src/renderer/types/weighing.ts`

- [ ] **Step 1: 添加区域点相关类型**

在 `weighing.ts` 中添加：

```typescript
/** 区域点/包装点 */
export interface AreaPoint {
  areaId: string
  areaName: string
  areaCode: string
}

/** 厂区配置扩展 */
export interface FactoryConfig {
  factoryId: string
  factoryName: string
  factoryCode: string
  areaPoints: AreaPoint[]  // 新增区域点列表
  tabs: TabConfig[]
  sheetFields: SheetWeighFieldConfig
}
```

---

## Task 2: 扩展配置文件 - 添加区域点数据

**Files:**
- Modify: `app/src/renderer/config/weighing.config.json`

- [ ] **Step 1: 更新配置文件结构**

```json
{
  "version": "1.0.0",
  "currentFactoryId": "default",
  "currentAreaId": "area1",
  "factories": [
    {
      "factoryId": "default",
      "factoryName": "默认厂区",
      "factoryCode": "DEFAULT",
      "areaPoints": [
        { "areaId": "area1", "areaName": "1号包装点", "areaCode": "PACK01" },
        { "areaId": "area2", "areaName": "2号包装点", "areaCode": "PACK02" }
      ],
      "tabs": [...],
      "sheetFields": {...}
    }
  ]
}
```

---

## Task 3: 更新Store - 添加区域点状态管理

**Files:**
- Modify: `app/src/renderer/stores/weighingConfig.ts`

- [ ] **Step 1: 添加区域点状态和方法**

添加 `currentAreaId` 状态和 `switchArea` 方法。

---

## Task 4: 更新MainHeader - 显示厂区和区域点

**Files:**
- Modify: `app/src/renderer/components/layout/MainHeader.vue`

- [ ] **Step 1: 修改厂区选择器显示**

将"当前厂区"改为"所属厂区"，添加区域点下拉选择，显示格式："xx厂区 xx包装点"。

---

## Task 5: 未完成记录表格添加删除功能

**Files:**
- Modify: `app/src/renderer/components/tables/SheetIncompleteTable.vue`
- Modify: `app/src/renderer/components/tables/CoilIncompleteTable.vue`
- Modify: `app/src/renderer/components/tables/MultiCoilIncompleteTable.vue`
- Modify: `app/src/renderer/components/tables/MultiCoilPackTable.vue`

- [ ] **Step 1: 在操作列添加删除按钮**

每个表格的操作列添加删除按钮，点击时弹出确认框。

---

## Task 6: 重构多卷铝卷包装表单

**Files:**
- Modify: `app/src/renderer/components/forms/MultiCoilPackForm.vue`

- [ ] **Step 1: 重构表单布局**

新布局结构：
```
+------------------+----------------------+--------+
| 批号列表框        | 批号 合同号 规格...    | 按钮   |
| (可双击添加)      |                      |        |
| [- 删除按钮]      |                      |        |
+------------------+----------------------+--------+
```

- [ ] **Step 2: 添加双击添加批号功能**

监听双击事件，将未完记录的批号添加到列表框。

---

## Task 7: 调整重量显示宽度

**Files:**
- Modify: `app/src/renderer/components/layout/SideActionBar.vue`

- [ ] **Step 1: 减小重量显示区域宽度**

调整 `.device-info` 区域的宽度，让重量显示更紧凑。

---

## Task 8: 优化全屏时表单字段宽度

**Files:**
- Modify: `app/src/renderer/components/forms/SheetWeighForm.vue`
- Modify: `app/src/renderer/components/forms/CoilWeighForm.vue`
- Modify: `app/src/renderer/components/forms/MultiCoilWeighForm.vue`
- Modify: `app/src/renderer/components/forms/MultiCoilPackForm.vue`

- [ ] **Step 1: 添加表单字段最大宽度限制**

在 `.form-input` 样式中添加 `max-width: 300px`，防止全屏时字段过长。

---

## Task 9: 更新WeighingView处理多卷包装事件

**Files:**
- Modify: `app/src/renderer/views/WeighingView.vue`

- [ ] **Step 1: 添加双击事件处理**

监听 `MultiCoilPackTable` 的双击事件，将记录传递给 `MultiCoilPackForm`。

---

## 完成状态

- [x] Task 1: 扩展类型定义 - 已添加 AreaPoint 接口
- [x] Task 2: 扩展配置文件 - 已添加 areaPoints 数据
- [x] Task 3: 更新Store - 已添加 currentAreaId/switchArea
- [x] Task 4: 更新MainHeader - 已显示厂区和区域点选择
- [x] Task 5: 未完成记录添加删除 - 四个表格均已添加删除按钮
- [x] Task 6: 重构多卷铝卷包装表单 - 已重构为左右分栏布局
- [x] Task 7: 调整重量显示宽度 - 已缩小 SideActionBar 宽度
- [x] Task 8: 优化全屏时表单字段宽度 - 已在 MultiCoilPackForm 添加 max-width
- [x] Task 9: 更新WeighingView事件处理 - 已添加双击事件处理
