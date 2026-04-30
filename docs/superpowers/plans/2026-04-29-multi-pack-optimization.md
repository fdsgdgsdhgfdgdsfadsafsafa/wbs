# 多卷铝卷包装功能优化实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 优化多卷铝卷包装功能：修正表格标题、修复双击事件传递、调整删除按钮位置为方框外部右边

**Architecture:**
- 表格组件：`MultiCoilIncompleteTable.vue` 发出双击事件
- 父组件：`WeighingView.vue` 监听并处理双击事件
- 表单组件：`MultiCoilPackForm.vue` 删除按钮移到批号列表方框外部右边，从下往上删除

**Tech Stack:** Vue 3 Composition API, TypeScript

---

## Task 1: 修正表格标题名称

**Files:**
- Modify: `app/src/renderer/components/tables/MultiCoilIncompleteTable.vue:4`

- [ ] **Step 1: 确认并修正表格标题**

检查当前代码，确保标题显示为"多卷铝卷未完记录"（包含"卷"字）

```vue
<h3 class="table-title">多卷铝卷未完记录</h3>
```

---

## Task 2: 修复双击事件传递

**Files:**
- Modify: `app/src/renderer/views/WeighingView.vue:71-76`

- [ ] **Step 1: 在 multiCoil tab 添加 dblclickRow 事件监听**

当前代码：
```vue
<!-- 多卷未完记录 -->
<MultiCoilIncompleteTable
  v-else-if="store.currentTab === 'multiCoil'"
  @continue="handleContinueMultiCoilRecord"
  @detail="handleViewMultiCoilDetail"
/>
```

修改为：
```vue
<!-- 多卷铝卷未完记录 -->
<MultiCoilIncompleteTable
  v-else-if="store.currentTab === 'multiCoil'"
  @continue="handleContinueMultiCoilRecord"
  @detail="handleViewMultiCoilDetail"
  @dblclickRow="handleMultiCoilDblClick"
/>
```

- [ ] **Step 2: 添加 handleMultiCoilDblClick 方法**

在 `WeighingView.vue` 中添加新方法，将双击记录传递给多卷称重表单：

```typescript
// 多卷称重双击事件
function handleMultiCoilDblClick(record: { batchNo: string; productionOrderNo: string; specification: string; alloyGrade: string; alloyTemper: string }) {
  if (multiCoilFormRef.value && record.batchNo) {
    multiCoilFormRef.value.addRecord({
      batchNo: record.batchNo,
      productionOrderNo: record.productionOrderNo || '',
      specification: record.specification || '',
      alloyGrade: record.alloyGrade || '',
      alloyTemper: record.alloyTemper || ''
    })
  }
}
```

---

## Task 3: 调整删除按钮位置和功能

**Files:**
- Modify: `app/src/renderer/components/forms/MultiCoilPackForm.vue`

- [ ] **Step 1: 修改模板结构 - 删除按钮移到方框外部右边**

当前代码：
```vue
<div class="batch-list">
  <div 
    v-for="(batch, index) in batchList" 
    :key="index" 
    class="batch-item"
  >
    <span class="batch-no">{{ batch.batchNo }}</span>
    <button class="btn-remove" @click="removeBatch(index)">-</button>
  </div>
  <div v-if="batchList.length === 0" class="empty-hint">
    双击右侧记录添加批号
  </div>
</div>
```

修改为：
```vue
<div class="batch-list">
  <div 
    v-for="(batch, index) in batchList" 
    :key="index" 
    class="batch-item"
  >
    <span class="batch-no">{{ batch.batchNo }}</span>
  </div>
  <div v-if="batchList.length === 0" class="empty-hint">
    双击右侧记录添加批号
  </div>
</div>
<div class="batch-list-actions" v-if="batchList.length > 0">
  <button class="btn-remove-item" @click="removeLastBatch" title="删除最后一个批号">
    <span class="remove-icon">-</span>
  </button>
</div>
```

- [ ] **Step 2: 修改脚本 - 添加从下往上删除方法**

当前 `removeBatch` 方法保留，添加 `removeLastBatch` 方法：

```typescript
const removeLastBatch = () => {
  if (batchList.value.length > 0) {
    removeBatch(batchList.value.length - 1)
  }
}
```

- [ ] **Step 3: 修改样式 - 调整删除按钮位置**

删除原有 `.btn-remove` 样式，添加新样式：

```css
.batch-list-panel {
  width: 200px;
  display: flex;
  flex-direction: column;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  background: #fafafa;
}

.batch-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
  min-height: 120px;
}

.batch-item {
  display: flex;
  align-items: center;
  padding: 8px 10px;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 3px;
  margin-bottom: 6px;
}

.batch-no {
  flex: 1;
  font-size: 13px;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.batch-list-actions {
  display: flex;
  justify-content: flex-end;
  padding: 8px;
  border-top: 1px solid #e4e7ed;
}

.btn-remove-item {
  width: 32px;
  height: 32px;
  padding: 0;
  background: #f56c6c;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}

.btn-remove-item:hover {
  background: #f78989;
}

.remove-icon {
  font-size: 20px;
  font-weight: bold;
  line-height: 1;
}

.empty-hint {
  text-align: center;
  color: #909399;
  font-size: 12px;
  padding: 20px 10px;
}
```

---

## 执行顺序

1. **Task 1** - 修正表格标题（确保显示"多卷铝卷未完记录"）
2. **Task 2** - 修复双击事件传递
3. **Task 3** - 调整删除按钮位置到方框外部右边

## 自检清单

- [ ] 表格标题显示为"多卷铝卷未完记录"（包含"卷"字）
- [ ] 双击记录后，批号添加到批号列表
- [ ] 双击记录后，其他字段自动填充到表单
- [ ] 删除按钮位于批号列表方框外部右边
- [ ] 点击删除按钮，从列表末尾删除最后一个批号（从下往上删除）
- [ ] 删除后表单字段正确更新
