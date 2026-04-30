# 修复双击事件传递与批号列表高度

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 修复双击事件从 MultiIncompleteTable 传递到 MultiCoilPackForm，同时增加批号列表的高度。

**Architecture:** 
- 事件链路：`MultiIncompleteTable` → `RecordsPanel` → `WorkbenchPage` → `CenterPanel` → `MultiCoilPackForm`
- 统一使用 `dblclickRow` 作为事件名（kebab-case: `dblclick-row`）
- 批号列表高度从 `min-height: 120px` 调整为 `min-height: 180px`

**Tech Stack:** Vue 3、Pinia、TypeScript

---

### Task 1: 移除调试代码并确保事件正确传递

**Files:**
- Modify: `app/src/renderer/components/tables/MultiIncompleteTable.vue`
- Modify: `app/src/renderer/components/RecordsPanel.vue`
- Modify: `app/src/renderer/pages/WorkbenchPage.vue`
- Modify: `app/src/renderer/components/CenterPanel.vue`

- [ ] **Step 1:** MultiIncompleteTable.vue - 移除 alert 和 console.log，保持纯 emit
- [ ] **Step 2:** RecordsPanel.vue - 移除调试代码，保持事件转发
- [ ] **Step 3:** WorkbenchPage.vue - 移除调试代码，调用 CenterPanel 方法
- [ ] **Step 4:** CenterPanel.vue - 移除调试代码，完成事件处理

### Task 2: 调整批号列表高度

**Files:**
- Modify: `app/src/renderer/components/forms/MultiCoilPackForm.vue`

- [ ] **Step 1:** 将 `.batch-list` 的 `min-height` 从 120px 调整为 180px

### Task 3: 验证构建

- [ ] **Step 1:** 运行 `npm run build` 确认无错误
