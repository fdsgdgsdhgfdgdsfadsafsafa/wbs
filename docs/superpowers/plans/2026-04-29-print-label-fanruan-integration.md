# 成品信息打印标签对接帆软 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 成品信息弹窗添加"打印标签"下拉框选择模板，点击打印按钮后打开帆软报表预览弹窗，支持后续对接帆软平台。

**Architecture:** 
1. 在 ProductOutputDialog 中添加"打印标签"下拉框字段
2. 创建 PrintLabelPreview 弹窗组件，作为帆软报表的容器
3. 点击打印时传递表单数据和模板编码到预览弹窗
4. 预览弹窗拼接帆软URL（目前使用占位显示，待帆软模板完成后启用iframe）

**Tech Stack:** Vue 3 + TypeScript

---

## 文件结构

- **Modify:** `app/src/renderer/components/dialogs/ProductOutputDialog.vue` - 添加打印标签下拉框
- **Create:** `app/src/renderer/components/dialogs/PrintLabelPreview.vue` - 打印标签预览弹窗（帆软容器）
- **Modify:** `app/src/renderer/types/productOutput.ts` - 添加打印标签模板类型

---

## Task 1: 添加打印标签模板类型定义

**Files:**
- Modify: `app/src/renderer/types/productOutput.ts`

- [ ] **Step 1: 在 ProductOutputForm 接口中添加打印标签字段**

```typescript
/** 打印标签模板编码 */
export type PrintLabelTemplate = 
  | 'group_domestic_detail'    // 组包-内贸卷材-带明细
  | 'group_domestic_simple'    // 组包-内贸卷材-简版
  | 'group_export_detail'      // 组包-出口卷材-带明细
  | 'group_export_simple'      // 组包-出口卷材-简版
  | 'single_domestic'          // 单卷-内贸
  | 'single_export'            // 单卷-出口

/** 打印标签模板选项 */
export const PRINT_LABEL_OPTIONS: { value: PrintLabelTemplate; label: string }[] = [
  { value: 'group_domestic_detail', label: '组包-内贸卷材-带明细' },
  { value: 'group_domestic_simple', label: '组包-内贸卷材-简版' },
  { value: 'group_export_detail', label: '组包-出口卷材-带明细' },
  { value: 'group_export_simple', label: '组包-出口卷材-简版' },
  { value: 'single_domestic', label: '单卷-内贸' },
  { value: 'single_export', label: '单卷-出口' },
]

// 在 ProductOutputForm 接口中添加：
printLabelTemplate: PrintLabelTemplate  // 打印标签模板
```

---

## Task 2: 在 ProductOutputDialog 中添加打印标签下拉框

**Files:**
- Modify: `app/src/renderer/components/dialogs/ProductOutputDialog.vue`

- [ ] **Step 1: 在右列添加打印标签下拉框（在打印规格下方）**

```vue
<!-- 在右列，打印规格下方添加 -->
<div class="form-row">
  <label>打印规格：</label>
  <input v-model="form.printSpecification" type="text" />
</div>
<div class="form-row">
  <label>打印标签：</label>
  <select v-model="form.printLabelTemplate">
    <option v-for="opt in PRINT_LABEL_OPTIONS" :key="opt.value" :value="opt.value">
      {{ opt.label }}
    </option>
  </select>
</div>
```

- [ ] **Step 2: 在 script 中导入 PRINT_LABEL_OPTIONS**

```typescript
import { PRINT_LABEL_OPTIONS } from '../../types/productOutput'

// 在 setup 中使用
const printLabelOptions = PRINT_LABEL_OPTIONS
```

- [ ] **Step 3: 在 form 初始化时设置默认值**

```typescript
const form = reactive<ProductOutputForm>({
  // ... 其他字段
  printLabelTemplate: 'group_domestic_detail',  // 默认选中带明细
  // ... 其他字段
})
```

- [ ] **Step 4: 修改 handlePrint 方法，传递模板信息**

```typescript
const handlePrint = () => {
  emit('print', { 
    data: { ...form }, 
    template: form.printLabelTemplate 
  })
}
```

---

## Task 3: 创建打印标签预览弹窗组件

**Files:**
- Create: `app/src/renderer/components/dialogs/PrintLabelPreview.vue`

- [ ] **Step 1: 创建完整的弹窗组件**

```vue
<template>
  <div v-if="visible" class="dialog-overlay" @click.self="handleClose">
    <div class="dialog-content">
      <!-- 标题栏 -->
      <div class="dialog-header">
        <div class="header-left">
          <h3>打印标签</h3>
          <span class="template-name">{{ templateLabel }}</span>
        </div>
        <button class="btn-close" @click="handleClose">×</button>
      </div>

      <!-- 分页工具栏 -->
      <div class="toolbar">
        <button class="btn-tool" @click="goFirst">|◀ 首页</button>
        <button class="btn-tool" @click="goPrev">◀ 上一页</button>
        <input v-model.number="currentPage" type="number" class="page-input" min="1" :max="totalPages" />
        <span class="page-info">/ {{ totalPages }}</span>
        <button class="btn-tool" @click="goNext">下一页 ▶</button>
        <button class="btn-tool" @click="goLast">末页 ▶|</button>
        <button class="btn-print" @click="printViaClient">
          <span class="print-icon">🖨️</span> 打印客户端
        </button>
      </div>

      <!-- 报表预览区域 -->
      <div class="preview-container">
        <!-- 帆软未对接时显示占位信息 -->
        <div v-if="!fanruanConfigured" class="placeholder">
          <div class="placeholder-content">
            <h4>打印预览区域</h4>
            <p>帆软模板: <code>{{ templateCode }}.cpt</code></p>
            <p>状态: 待对接帆软平台</p>
            <div class="params-preview">
              <p>将要传递的参数:</p>
              <pre>{{ JSON.stringify(reportParams, null, 2) }}</pre>
            </div>
          </div>
        </div>

        <!-- 帆软对接后启用iframe -->
        <iframe
          v-else
          :src="fanruanUrl"
          class="report-frame"
          frameborder="0"
          scrolling="auto"
        />
      </div>

      <!-- 底部按钮 -->
      <div class="dialog-footer">
        <button class="btn btn-secondary" @click="handleSave">保存(S)</button>
        <button class="btn btn-primary" @click="printViaClient">打印(P)</button>
        <button class="btn btn-secondary" @click="handleClose">关闭(C)</button>
        <button class="btn btn-secondary" @click="linkContract">关联合同>></button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ProductOutputForm, PrintLabelTemplate } from '../../types/productOutput'
import { PRINT_LABEL_OPTIONS } from '../../types/productOutput'

const props = defineProps<{
  visible: boolean
  reportData: ProductOutputForm
  templateCode: PrintLabelTemplate
}>()

const emit = defineEmits<{
  close: []
  save: [data: ProductOutputForm]
  linkContract: [data: ProductOutputForm]
}>()

// 帆软配置（暂时false，对接后改为true）
const fanruanConfigured = ref(false)
const fanruanBaseUrl = 'http://localhost:8080/webroot/decision/view/report'

// 分页状态
const currentPage = ref(1)
const totalPages = ref(2)  // 默认2页，实际从帆软获取

// 计算模板显示名称
const templateLabel = computed(() => {
  const opt = PRINT_LABEL_OPTIONS.find(o => o.value === props.templateCode)
  return opt?.label || props.templateCode
})

// 计算帆软URL
const fanruanUrl = computed(() => {
  if (!fanruanConfigured.value) return ''
  
  const params = new URLSearchParams({
    viewlet: `${props.templateCode}.cpt`,
    __bypageselector__: 'false',
    op: 'view',
    // 传递报表参数
    batchNo: props.reportData.batchNo || '',
    packageBatchNo: props.reportData.packageBatchNo || '',
    productName: props.reportData.productName || '',
    alloyGrade: props.reportData.alloyGrade || '',
    alloyTemper: props.reportData.alloyTemper || '',
    specification: props.reportData.labelSpecification || '',
    coilCount: String(props.reportData.packageQuantity || ''),
    netWeight: String(props.reportData.netWeight || ''),
    grossWeight: String(props.reportData.grossWeight || ''),
    packingDate: props.reportData.productionDate || '',
  })
  
  return `${fanruanBaseUrl}?${params.toString()}`
})

// 报表参数预览（用于调试）
const reportParams = computed(() => ({
  viewlet: `${props.templateCode}.cpt`,
  batchNo: props.reportData.batchNo,
  packageBatchNo: props.reportData.packageBatchNo,
  productName: props.reportData.productName,
  alloyGrade: props.reportData.alloyGrade,
  alloyTemper: props.reportData.alloyTemper,
  specification: props.reportData.labelSpecification,
  coilCount: props.reportData.packageQuantity,
  netWeight: props.reportData.netWeight,
  grossWeight: props.reportData.grossWeight,
  packingDate: props.reportData.productionDate,
}))

// 分页操作
const goFirst = () => { currentPage.value = 1 }
const goPrev = () => { if (currentPage.value > 1) currentPage.value-- }
const goNext = () => { if (currentPage.value < totalPages.value) currentPage.value++ }
const goLast = () => { currentPage.value = totalPages.value }

// 打印客户端（调用帆软打印或浏览器打印）
const printViaClient = () => {
  if (fanruanConfigured.value) {
    // 帆软方式：调用帆软打印接口
    console.log('调用帆软打印客户端:', fanruanUrl.value)
  } else {
    // 临时方式：浏览器打印
    console.log('浏览器打印预览')
    window.print()
  }
}

const handleClose = () => {
  emit('close')
}

const handleSave = () => {
  emit('save', props.reportData)
}

const linkContract = () => {
  emit('linkContract', props.reportData)
}
</script>

<style scoped>
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.dialog-content {
  background: #fff;
  border-radius: 4px;
  width: 800px;
  height: 700px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #e0e0e0;
  background: #f5f5f5;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.dialog-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.template-name {
  font-size: 13px;
  color: #666;
}

.btn-close {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: #f0f0f0;
  border-bottom: 1px solid #e0e0e0;
}

.btn-tool {
  padding: 4px 12px;
  font-size: 12px;
  border: 1px solid #ccc;
  background: #fff;
  cursor: pointer;
  border-radius: 3px;
}

.btn-tool:hover {
  background: #e6e6e6;
}

.page-input {
  width: 40px;
  padding: 4px;
  text-align: center;
  border: 1px solid #ccc;
  border-radius: 3px;
}

.page-info {
  font-size: 13px;
  color: #666;
}

.btn-print {
  margin-left: auto;
  padding: 4px 12px;
  font-size: 12px;
  border: 1px solid #ccc;
  background: #fff;
  cursor: pointer;
  border-radius: 3px;
  color: #c00;
  display: flex;
  align-items: center;
  gap: 4px;
}

.print-icon {
  font-size: 14px;
}

.preview-container {
  flex: 1;
  overflow: auto;
  padding: 16px;
  background: #fafafa;
}

.placeholder {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.placeholder-content {
  text-align: center;
  padding: 40px;
  background: #fff;
  border: 2px dashed #ccc;
  border-radius: 8px;
}

.placeholder-content h4 {
  margin: 0 0 16px 0;
  color: #333;
}

.placeholder-content p {
  margin: 8px 0;
  color: #666;
}

.placeholder-content code {
  background: #f0f0f0;
  padding: 2px 6px;
  border-radius: 3px;
  font-family: monospace;
}

.params-preview {
  margin-top: 20px;
  text-align: left;
}

.params-preview pre {
  background: #f5f5f5;
  padding: 12px;
  border-radius: 4px;
  font-size: 12px;
  max-height: 200px;
  overflow: auto;
  text-align: left;
}

.report-frame {
  width: 100%;
  height: 100%;
  min-height: 500px;
}

.dialog-footer {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding: 16px;
  border-top: 1px solid #e0e0e0;
  background: #f5f5f5;
}

.btn {
  padding: 8px 20px;
  border: 1px solid #ccc;
  border-radius: 3px;
  cursor: pointer;
  font-size: 13px;
}

.btn-secondary {
  background: #fff;
  color: #333;
}

.btn-secondary:hover {
  background: #f5f5f5;
}

.btn-primary {
  background: #409eff;
  color: #fff;
  border-color: #409eff;
}

.btn-primary:hover {
  background: #66b1ff;
}
</style>
```

---

## Task 4: 在称重表单中集成打印预览弹窗

**Files:**
- Modify: `app/src/renderer/components/forms/SheetWeighForm.vue` (以SheetWeighForm为例，其他表单类似)

- [ ] **Step 1: 导入 PrintLabelPreview 组件**

```typescript
import PrintLabelPreview from '../dialogs/PrintLabelPreview.vue'
```

- [ ] **Step 2: 添加打印预览弹窗状态和引用**

```typescript
const showPrintPreview = ref(false)
const printPreviewData = ref<ProductOutputForm | null>(null)
const printTemplateCode = ref<PrintLabelTemplate>('group_domestic_detail')
```

- [ ] **Step 3: 修改 handleProductPrint 方法**

```typescript
const handleProductPrint = (data: ProductOutputForm & { printLabelTemplate?: PrintLabelTemplate }) => {
  printPreviewData.value = data
  printTemplateCode.value = data.printLabelTemplate || 'group_domestic_detail'
  showPrintPreview.value = true
}

const handlePrintPreviewClose = () => {
  showPrintPreview.value = false
}

const handlePrintPreviewSave = (data: ProductOutputForm) => {
  console.log('保存打印数据:', data)
}

const handlePrintPreviewLinkContract = (data: ProductOutputForm) => {
  console.log('关联合同:', data)
}
```

- [ ] **Step 4: 在 template 底部添加打印预览弹窗**

```vue
<PrintLabelPreview
  :visible="showPrintPreview"
  :report-data="printPreviewData"
  :template-code="printTemplateCode"
  @close="handlePrintPreviewClose"
  @save="handlePrintPreviewSave"
  @link-contract="handlePrintPreviewLinkContract"
/>
```

---

## 测试验证清单

1. [ ] 成品信息弹窗显示"打印标签"下拉框
2. [ ] 下拉框有6个选项，默认选中"组包-内贸卷材-带明细"
3. [ ] 点击打印按钮打开打印预览弹窗
4. [ ] 弹窗标题显示选中的模板名称
5. [ ] 帆软未对接时显示占位信息和参数预览
6. [ ] 分页工具栏按钮可点击（首页/上一页/下一页/末页）
7. [ ] 底部按钮：保存(S)/打印(P)/关闭(C)/关联合同>>
8. [ ] 关闭按钮可以关闭弹窗
9. [ ] 构建成功无报错

---

## 后续帆软对接步骤（待执行）

1. 帆软设计器创建标签模板（.cpt文件）
2. 部署到帆软服务器
3. 修改 `fanruanConfigured = true`
4. 配置正确的 `fanruanBaseUrl`
5. 调整报表参数映射
