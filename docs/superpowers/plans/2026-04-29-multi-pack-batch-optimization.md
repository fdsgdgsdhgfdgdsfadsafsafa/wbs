# 多卷铝卷包装批号功能优化 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 多卷铝卷包装表单中，批号字段支持手动修改；双击添加批号时以最后一个为准，不要累加列表。

**Architecture:** 修改 MultiCoilPackForm.vue 组件：1) 移除批号输入框的 readonly 属性；2) 修改 addRecord 方法使其清空列表后再添加新批号，实现"以最后一个为准"的效果。

**Tech Stack:** Vue 3 + TypeScript

---

## 文件结构

- **Modify:** `app/src/renderer/components/forms/MultiCoilPackForm.vue` - 包含需要修改的表单组件

---

## Task 1: 移除批号输入框的 readonly 属性

**Files:**
- Modify: `app/src/renderer/components/forms/MultiCoilPackForm.vue:34`

- [ ] **Step 1: 移除 readonly 属性**

```vue
<!-- 修改前 -->
<input v-model="form.batchNo" type="text" class="form-input" placeholder="双击记录添加" readonly />

<!-- 修改后 -->
<input v-model="form.batchNo" type="text" class="form-input" placeholder="双击记录添加，或手动输入" />
```

---

## Task 2: 双击添加批号时以最后一个为准（不累加）

**Files:**
- Modify: `app/src/renderer/components/forms/MultiCoilPackForm.vue:134-145`

- [ ] **Step 1: 修改 addRecord 方法，清空列表后再添加**

```typescript
// 修改前
const addRecord = (record: BatchItem) => {
  if (!record.batchNo) return
  if (!batchList.value.find((b) => b.batchNo === record.batchNo)) {
    batchList.value.push({ ...record })
  }
  form.productionOrderNo = record.productionOrderNo || ''
  form.specification = record.specification || ''
  form.alloyGrade = record.alloyGrade || ''
  form.alloyTemper = record.alloyTemper || ''
  form.batchNo = batchList.value.map((b) => b.batchNo).join(', ')
}

// 修改后
const addRecord = (record: BatchItem) => {
  if (!record.batchNo) return
  // 清空列表，只保留最新的记录（以最后一个为准）
  batchList.value = [{ ...record }]
  form.productionOrderNo = record.productionOrderNo || ''
  form.specification = record.specification || ''
  form.alloyGrade = record.alloyGrade || ''
  form.alloyTemper = record.alloyTemper || ''
  form.batchNo = record.batchNo
}
```

- [ ] **Step 2: 验证构建通过**

Run: `cd app && npm run build 2>&1 | tail -20`
Expected: `✓ built in XXXms` 且无错误

---

## 测试验证清单

1. [ ] 批号输入框可以手动输入文字
2. [ ] 双击多卷未完记录时，批号列表只显示最新的一条记录
3. [ ] 双击多条不同的记录后，批号列表始终只有最后双击的那条记录
4. [ ] 其他字段（合同号、规格、合金牌号、合金状态）随双击记录自动更新
5. [ ] 构建成功无报错
