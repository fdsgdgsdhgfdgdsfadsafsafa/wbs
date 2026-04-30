# 多卷未完记录双击带入多卷包装 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在「多卷铝卷未完记录」表格中双击一行时，将批号加入多卷铝卷包装的批号列表，并把该行的合同号、规格、合金等信息写入包装表单；无论当前是在「多卷铝卷称重」还是「多卷铝卷包装」页签，行为一致且可感知。

**Architecture:** 未完记录表在 `multiCoil` 与 `multiPack` 两个 Tab 下复用同一组件 `MultiCoilIncompleteTable`。包装表单 `MultiCoilPackForm` 仅在 `currentTab === 'multiPack'` 时挂载。若在称重 Tab 双击，父级原本只调用 `multiCoilFormRef.addRecord`，不会操作未挂载的包装表单，表现为「双击无反应」（用户期望的批号列表在包装页）。在父视图 `WeighingView` 中统一双击处理：必要时 `switchTab('multiPack')` + `nextTick` 后对 `multiPackFormRef` 调用 `addRecord`。在 `MultiCoilPackForm.addRecord` 中，每次双击都同步「其它字段」到表单（不仅限于列表第一项）。

**Tech Stack:** Vue 3、Pinia、TypeScript

---

### Task 1: 父视图双击逻辑（WeighingView）

**Files:**
- Modify: `app/src/renderer/views/WeighingView.vue`

- [ ] **Step 1:** `import { nextTick } from 'vue'`
- [ ] **Step 2:** 抽取 `fillMultiPackFromIncompleteRow(record)`：校验 `batchNo`、`store.isTabVisible('multiPack')`；若当前不是 `multiPack` 则 `store.switchTab('multiPack')` 后 `await nextTick()`；调用 `multiPackFormRef.value?.addRecord({ batchNo, productionOrderNo, specification, alloyGrade, alloyTemper })`
- [ ] **Step 3:** `handleMultiCoilDblClick` 与 `handleMultiPackDblClick` 均改为调用上述异步函数（`void fillMultiPackFromIncompleteRow(record)` 或 `async` 包装）
- [ ] **Step 4:** 移除仅用于排查的 `console.log`（若仍存在）

**Manual test:** 在「多卷铝卷称重」下双击未完表格一行 → 自动切换到「多卷铝卷包装」，左侧批号列表增加一行，右侧字段显示该行信息。在「多卷铝卷包装」下双击 → 不切换 Tab，同样填充。

---

### Task 2: 包装表单 addRecord 行为（MultiCoilPackForm）

**Files:**
- Modify: `app/src/renderer/components/forms/MultiCoilPackForm.vue`

- [ ] **Step 1:** `addRecord`：若 `batchNo` 不在 `batchList` 则 `push`；**无论是否新批号**，都将 `productionOrderNo`、`specification`、`alloyGrade`、`alloyTemper` 写入 `form`；`form.batchNo` 始终为列表批号逗号拼接
- [ ] **Step 2:** 删除或精简 `addRecord` 内调试用 `console.log`

**Manual test:** 连续双击两行不同记录 → 列表两条；右侧字段为**最后一次**双击行的合同号/规格/合金。

---

### Task 3: 可选清理（MultiCoilIncompleteTable）

**Files:**
- Modify: `app/src/renderer/components/tables/MultiCoilIncompleteTable.vue`

- [ ] **Step 1:** 将 `defineEmits` 移到 script 前部（`emit` 早于 `handleDblClick` 定义，避免阅读顺序歧义）；`handleDblClick` 内移除调试 `console.log`（可选：`@dblclick` 去掉无必要的 `.prevent`）

---

### 自检（Spec coverage）

| 需求 | 对应 Task |
|------|-----------|
| 批号进入批号列表 | Task 2 push + Task 1 调用 addRecord |
| 其它字段写入包装表单 | Task 2 每次同步 |
| 双击当前不生效 | Task 1 称重 Tab 下切换到包装并挂载 ref |

**验证命令（在 `app` 目录）：** `npm run build` 或通过现有脚本确认 TypeScript/构建无报错。
