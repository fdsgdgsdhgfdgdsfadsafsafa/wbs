# 多卷铝卷包装表单优化计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 优化多卷铝卷包装表单布局，字段改为单列显示，并修复双击添加批号功能。

**Architecture:** 
- 表单布局：左侧批号列表 → 中间字段（单列）→ 右侧按钮
- 字段只保留：批号、合同号、规格、合金牌号、合金状态
- 双击表格记录时传递完整数据给表单

**Tech Stack:** Vue 3 + TypeScript

---

## 文件结构

| 文件 | 职责 |
|------|------|
| `components/forms/MultiCoilPackForm.vue` | 多卷包装表单（单列布局）|
| `components/tables/MultiCoilPackTable.vue` | 多卷包装表格（含模拟数据）|
| `views/WeighingView.vue` | 处理双击事件 |

---

## Task 1: 修改表单布局为单列

**Files:**
- Modify: `app/src/renderer/components/forms/MultiCoilPackForm.vue`

- [ ] **Step 1: 调整表单布局**

布局结构：
```
+----------+------------------+--------+
| 批号列表 | 批号：[    ]     | 称取重量|
| [-批号1] | 合同号：[    ]   | 保存数据|
| [-批号2] | 规格：[    ]     | 重 置  |
| [-批号3] | 合金牌号：[    ] |        |
|          | 合金状态：[    ] |        |
+----------+------------------+--------+
```

字段单列显示，每个字段一行。

---

## Task 2: 修复双击添加批号功能

**Files:**
- Modify: `app/src/renderer/components/tables/MultiCoilPackTable.vue`
- Modify: `app/src/renderer/views/WeighingView.vue`

- [ ] **Step 1: 确认表格发出正确的双击事件**

表格需要发出包含完整字段的对象。

- [ ] **Step 2: 确认WeighingView正确调用表单方法**

`handleMultiPackDblClick` 需要调用 `addRecord` 方法。

---

## Task 3: 添加更多模拟数据

**Files:**
- Modify: `app/src/renderer/components/tables/MultiCoilPackTable.vue`

- [ ] **Step 1: 添加5条以上模拟数据**

包含不同的批号、合同号、规格、合金牌号、合金状态。

---

## 完成状态

- [x] Task 1: 表单布局改为单列 - 字段单行显示
- [x] Task 2: 修复双击添加功能 - 绑定到正确的表格组件
- [x] Task 3: 添加模拟数据 - 5条记录，包含规格字段
