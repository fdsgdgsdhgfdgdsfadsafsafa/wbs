# 保存成功提示及成品产出信息弹窗 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 点击保存数据按钮后，先显示"保存成功"提示弹窗，用户确认后再弹出成品产出信息弹窗。接口请求部分暂时留空。

**Architecture:** 
1. 创建 `SaveSuccessModal.vue` - 保存成功提示弹窗（支持点击确认或按Enter关闭）
2. 创建 `ProductOutputDialog.vue` - 成品产出信息弹窗（38个字段，两列布局）
3. 修改现有表单组件（SheetWeighForm、CoilWeighForm、MultiCoilWeighForm、MultiCoilPackForm），在保存成功后依次打开两个弹窗

**Tech Stack:** Vue 3 + TypeScript

---

## 文件结构

- **Create:** `app/src/renderer/components/dialogs/SaveSuccessModal.vue` - 保存成功提示弹窗
- **Create:** `app/src/renderer/components/dialogs/ProductOutputDialog.vue` - 成品产出信息弹窗
- **Modify:** `app/src/renderer/components/forms/SheetWeighForm.vue` - 修改保存逻辑
- **Modify:** `app/src/renderer/components/forms/CoilWeighForm.vue` - 修改保存逻辑
- **Modify:** `app/src/renderer/components/forms/MultiCoilWeighForm.vue` - 修改保存逻辑
- **Modify:** `app/src/renderer/components/forms/MultiCoilPackForm.vue` - 修改保存逻辑

---

## Task 1: 创建保存成功提示弹窗组件

**Files:**
- Create: `app/src/renderer/components/dialogs/SaveSuccessModal.vue`

- [ ] **Step 1: 创建弹窗组件**

```vue
<template>
  <div v-if="visible" class="modal-overlay" @click.self="close">
    <div class="modal-content">
      <div class="modal-icon">✓</div>
      <div class="modal-message">保存成功</div>
      <div class="modal-hint">按 Enter 或点击确认关闭</div>
      <button class="btn-confirm" @click="close">确 认</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  confirm: []
}>()

const close = () => {
  emit('confirm')
}

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter' && props.visible) {
    e.preventDefault()
    close()
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.modal-overlay {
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

.modal-content {
  background: #fff;
  border-radius: 8px;
  padding: 32px 48px;
  text-align: center;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  min-width: 280px;
}

.modal-icon {
  width: 60px;
  height: 60px;
  background: #67c23a;
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  margin: 0 auto 16px;
}

.modal-message {
  font-size: 18px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

.modal-hint {
  font-size: 12px;
  color: #909399;
  margin-bottom: 20px;
}

.btn-confirm {
  padding: 10px 32px;
  background: #409eff;
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
}

.btn-confirm:hover {
  background: #66b1ff;
}
</style>
```

---

## Task 2: 创建设备产出信息弹窗组件

**Files:**
- Create: `app/src/renderer/components/dialogs/ProductOutputDialog.vue`

- [ ] **Step 1: 创建基础弹窗框架和类型定义**

```vue
<template>
  <div v-if="visible" class="dialog-overlay" @click.self="handleClose">
    <div class="dialog-content">
      <div class="dialog-header">
        <h3>成品信息</h3>
        <button class="btn-close" @click="handleClose">×</button>
      </div>
      
      <div class="dialog-body">
        <div class="form-grid">
          <!-- 左列 -->
          <div class="form-column">
            <!-- 生产批号 -->
            <div class="form-row">
              <label>生产批号：</label>
              <input v-model="form.batchNo" type="text" readonly />
            </div>
            <!-- 用途 -->
            <div class="form-row">
              <label>用途：</label>
              <select v-model="form.productUse">
                <option value="普通卷材">普通卷材</option>
                <option value="其他">其他</option>
              </select>
            </div>
            <!-- 合同号 -->
            <div class="form-row">
              <label>合同号：</label>
              <input v-model="form.productionOrderNo" type="text" />
            </div>
            <!-- 订单号 -->
            <div class="form-row">
              <label>订单号：</label>
              <input v-model="form.orderNo" type="text" />
            </div>
            <!-- 入库规格 -->
            <div class="form-row">
              <label>入库规格：</label>
              <input v-model="form.labelSpecification" type="text" />
            </div>
            <!-- 英寸规格 -->
            <div class="form-row">
              <label>英寸规格：</label>
              <input v-model="form.inchSpecification" type="text" />
            </div>
            <!-- 卡片号 -->
            <div class="form-row">
              <label>卡片号：</label>
              <input v-model="form.subBatchNo" type="text" />
            </div>
            <!-- 合金状态 -->
            <div class="form-row">
              <label>合金状态：</label>
              <input v-model="form.alloyTemper" type="text" />
            </div>
            <!-- 实厚 -->
            <div class="form-row">
              <label>实厚(mm)：</label>
              <input v-model.number="form.thickness" type="number" />
              <span class="required">*</span>
            </div>
            <!-- 实长 -->
            <div class="form-row">
              <label>实长(mm)：</label>
              <input v-model="form.length" type="text" />
              <span class="required">*</span>
            </div>
            <!-- 净重 -->
            <div class="form-row">
              <label>净重：</label>
              <input v-model.number="form.netWeight" type="number" />
            </div>
            <!-- 皮重 -->
            <div class="form-row">
              <label>皮重：</label>
              <input v-model.number="form.tareWeight" type="number" />
              <span class="required">*</span>
            </div>
            <!-- 套筒种类 -->
            <div class="form-row">
              <label>套筒种类：</label>
              <select v-model="form.sleeveType">
                <option value="505纸">505纸</option>
                <option value="其他">其他</option>
              </select>
            </div>
            <!-- 称重时间 -->
            <div class="form-row">
              <label>称重时间：</label>
              <input v-model="form.weighingTime" type="text" />
            </div>
            <!-- 包装方式 -->
            <div class="form-row">
              <label>包装方式：</label>
              <select v-model="form.packagingMethod">
                <option value="一级立式包装">一级立式包装</option>
                <option value="其他">其他</option>
              </select>
            </div>
            <!-- 木托长度 -->
            <div class="form-row">
              <label>木托长度：</label>
              <input v-model.number="form.palletLength" type="number" />
            </div>
            <!-- 客户名称 -->
            <div class="form-row">
              <label>客户名称：</label>
              <input v-model="form.customerName" type="text" />
            </div>
            <!-- 外包装 -->
            <div class="form-row">
              <label>外包装：</label>
              <div class="dimension-inputs">
                <span>长</span><input v-model.number="form.packageLength" type="number" class="small" />
                <span>宽</span><input v-model.number="form.packageWidth" type="number" class="small" />
                <span>高</span><input v-model.number="form.packageHeight" type="number" class="small" />
              </div>
            </div>
          </div>

          <!-- 右列 -->
          <div class="form-column">
            <!-- 包装批号 -->
            <div class="form-row">
              <label>包装批号：</label>
              <input v-model="form.packageBatchNo" type="text" />
            </div>
            <!-- 产品名称 -->
            <div class="form-row">
              <label>产品名称：</label>
              <input v-model="form.productName" type="text" />
            </div>
            <!-- 业务员 -->
            <div class="form-row">
              <label>业务员：</label>
              <input v-model="form.salesPerson" type="text" />
            </div>
            <!-- 到岸港 -->
            <div class="form-row">
              <label>到岸港：</label>
              <select v-model="form.destinationPort">
                <option value="">请选择</option>
              </select>
            </div>
            <!-- 打印规格 -->
            <div class="form-row">
              <label>打印规格：</label>
              <input v-model="form.printSpecification" type="text" />
            </div>
            <!-- 打印标签 -->
            <div class="form-row">
              <label>打印标签：</label>
              <select v-model="form.printLabelType">
                <option value="内贸-卷材">内贸-卷材</option>
                <option value="其他">其他</option>
              </select>
            </div>
            <!-- 生产分厂 -->
            <div class="form-row">
              <label>生产分厂：</label>
              <input v-model="form.productionFactory" type="text" />
            </div>
            <!-- 合金牌号 -->
            <div class="form-row">
              <label>合金牌号：</label>
              <input v-model="form.alloyGrade" type="text" />
            </div>
            <!-- 实宽 -->
            <div class="form-row">
              <label>实宽(mm)：</label>
              <input v-model.number="form.width" type="number" />
              <span class="required">*</span>
            </div>
            <!-- 片/卷数 -->
            <div class="form-row">
              <label>片/卷数：</label>
              <input v-model.number="form.packageQuantity" type="number" />
              <span class="required">*</span>
            </div>
            <!-- 毛重 -->
            <div class="form-row">
              <label>毛重：</label>
              <input v-model.number="form.grossWeight" type="number" />
            </div>
            <!-- 加纸覆膜 -->
            <div class="form-row">
              <label>加纸覆膜：</label>
              <select v-model="form.paperFilmCoating">
                <option value="无">无</option>
                <option value="有">有</option>
              </select>
            </div>
            <!-- 是否熏蒸 -->
            <div class="form-row">
              <label>是否熏蒸：</label>
              <select v-model="form.fumigationRequired">
                <option :value="false">否</option>
                <option :value="true">是</option>
              </select>
            </div>
            <!-- 生产日期 -->
            <div class="form-row">
              <label>生产日期：</label>
              <input v-model="form.productionDate" type="text" />
            </div>
            <!-- 包装人员 -->
            <div class="form-row">
              <label>包装人员：</label>
              <input v-model="form.operator" type="text" />
            </div>
            <!-- 客户要求 -->
            <div class="form-row">
              <label>客户要求：</label>
              <input v-model="form.customerRequirements" type="text" />
            </div>
            <!-- 其它 -->
            <div class="form-row">
              <label>其它：</label>
              <input v-model="form.otherRemarks" type="text" />
            </div>
            <!-- 包装备注 -->
            <div class="form-row">
              <label>包装备注：</label>
              <input v-model="form.packagingRemarks" type="text" />
            </div>
          </div>
        </div>

        <!-- 底部复选框 -->
        <div class="checkbox-row">
          <label><input v-model="form.packageSurfaceQualified" type="checkbox" /> 外包装表面合格</label>
          <label><input v-model="form.woodenBoxQualified" type="checkbox" /> 木制包装箱合格</label>
        </div>
      </div>

      <!-- 底部按钮 -->
      <div class="dialog-footer">
        <button class="btn btn-secondary" @click="handleSave">保存(S)</button>
        <button class="btn btn-secondary" @click="handlePrint">打印(P)</button>
        <button class="btn btn-secondary" @click="handleClose">关闭(C)</button>
        <button class="btn btn-primary" @click="handleLinkContract">关联合同>></button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue'
import type { ProductOutputForm } from '../../types/productOutput'

const props = defineProps<{
  visible: boolean
  initialData?: Partial<ProductOutputForm>
}>()

const emit = defineEmits<{
  close: []
  save: [data: ProductOutputForm]
  print: [data: ProductOutputForm]
  linkContract: [data: ProductOutputForm]
}>()

const form = reactive<ProductOutputForm>({
  // 左列
  batchNo: '',
  productUse: '',
  productionOrderNo: '',
  orderNo: '',
  labelSpecification: '',
  inchSpecification: '',
  subBatchNo: '',
  alloyTemper: '',
  thickness: null,
  length: '',
  netWeight: null,
  tareWeight: null,
  sleeveType: '',
  weighingTime: '',
  packagingMethod: '',
  palletLength: null,
  customerName: '',
  packageLength: null,
  packageWidth: null,
  packageHeight: null,
  // 右列
  packageBatchNo: '',
  productName: '',
  salesPerson: '',
  destinationPort: '',
  printSpecification: '',
  printLabelType: '',
  productionFactory: '',
  alloyGrade: '',
  width: null,
  packageQuantity: null,
  grossWeight: null,
  paperFilmCoating: '无',
  fumigationRequired: false,
  productionDate: '',
  operator: '',
  customerRequirements: '',
  otherRemarks: '',
  packagingRemarks: '',
  // 底部
  packageSurfaceQualified: false,
  woodenBoxQualified: false,
})

// 当弹窗打开时，填充初始数据
watch(() => props.visible, (newVal) => {
  if (newVal && props.initialData) {
    Object.assign(form, props.initialData)
  }
})

const handleClose = () => {
  emit('close')
}

const handleSave = () => {
  // TODO: 接口请求暂时留空
  // const response = await api.saveProductOutput(form)
  emit('save', { ...form })
  handleClose()
}

const handlePrint = () => {
  emit('print', { ...form })
}

const handleLinkContract = () => {
  emit('linkContract', { ...form })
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
  z-index: 1000;
}

.dialog-content {
  background: #fff;
  border-radius: 4px;
  width: 900px;
  max-height: 90vh;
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

.dialog-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.btn-close {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
}

.dialog-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.form-column {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.form-row label {
  min-width: 80px;
  text-align: right;
  font-size: 13px;
  color: #333;
}

.form-row input,
.form-row select {
  flex: 1;
  padding: 4px 8px;
  border: 1px solid #ccc;
  border-radius: 3px;
  font-size: 13px;
}

.form-row input[readonly] {
  background: #f5f5f5;
}

.form-row .required {
  color: #f56c6c;
}

.dimension-inputs {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 1;
}

.dimension-inputs span {
  font-size: 12px;
  color: #666;
}

.dimension-inputs input.small {
  width: 50px;
  padding: 4px;
}

.checkbox-row {
  display: flex;
  gap: 24px;
  padding: 16px 0;
  border-top: 1px solid #e0e0e0;
  margin-top: 16px;
}

.checkbox-row label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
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

## Task 3: 创建成品产出信息类型定义

**Files:**
- Create: `app/src/renderer/types/productOutput.ts`

- [ ] **Step 1: 创建类型定义文件**

```typescript
/**
 * 成品产出信息弹窗类型定义
 */

/** 成品产出信息表单数据 */
export interface ProductOutputForm {
  // 左列 - 已有字段
  batchNo: string                          // 生产批号
  productUse: string                       // 用途
  productionOrderNo: string                // 合同号
  labelSpecification: string               // 入库规格
  subBatchNo: string                       // 卡片号
  alloyTemper: string                      // 合金状态
  thickness: number | null                 // 实厚(mm)
  length: string | number | null           // 实长(mm)
  netWeight: number | null                 // 净重
  tareWeight: number | null                // 皮重
  weighingTime: string                     // 称重时间
  operator: string                         // 包装人员

  // 左列 - 新增字段
  orderNo: string                          // 订单号
  inchSpecification: string                // 英寸规格
  sleeveType: string                       // 套筒种类
  packagingMethod: string                  // 包装方式
  palletLength: number | null              // 木托长度
  customerName: string                     // 客户名称
  packageLength: number | null             // 外包装-长
  packageWidth: number | null              // 外包装-宽
  packageHeight: number | null             // 外包装-高

  // 右列 - 已有字段
  alloyGrade: string                       // 合金牌号
  width: number | null                     // 实宽(mm)
  packageQuantity: number | null           // 片/卷数
  grossWeight: number | null               // 毛重

  // 右列 - 新增字段
  packageBatchNo: string                   // 包装批号
  productName: string                      // 产品名称
  salesPerson: string                      // 业务员
  destinationPort: string                  // 到岸港
  printSpecification: string               // 打印规格
  printLabelType: string                   // 打印标签
  productionFactory: string                // 生产分厂
  paperFilmCoating: string                 // 加纸覆膜
  fumigationRequired: boolean              // 是否熏蒸
  productionDate: string                   // 生产日期
  customerRequirements: string             // 客户要求
  otherRemarks: string                     // 其它
  packagingRemarks: string                 // 包装备注

  // 底部
  packageSurfaceQualified: boolean         // 外包装表面合格
  woodenBoxQualified: boolean              // 木制包装箱合格
}

/** 从称重表单数据转换为成品产出表单数据 */
export function convertWeighFormToProductOutput(
  weighData: Record<string, unknown>,
  productType: 'sheet' | 'coil' | 'multiCoil' | 'multiPack'
): Partial<ProductOutputForm> {
  return {
    // 映射已有字段
    batchNo: weighData.batchNo as string || '',
    productUse: weighData.productUse as string || '',
    productionOrderNo: weighData.productionOrderNo as string || '',
    labelSpecification: weighData.labelSpecification as string || '',
    subBatchNo: weighData.subBatchNo as string || '',
    alloyTemper: weighData.alloyTemper as string || '',
    thickness: weighData.thickness as number || null,
    length: weighData.length as string || '',
    netWeight: weighData.netWeight as number || null,
    tareWeight: weighData.tareWeight as number || null,
    alloyGrade: weighData.alloyGrade as string || '',
    width: weighData.width as number || null,
    packageQuantity: weighData.packageQuantity as number || null,
    grossWeight: weighData.grossWeight as number || null,
    operator: weighData.operator as string || '',
    weighingTime: new Date().toLocaleString('zh-CN'),

    // 默认值
    paperFilmCoating: '无',
    fumigationRequired: false,
    packageSurfaceQualified: false,
    woodenBoxQualified: false,
  }
}
```

---

## Task 4: 修改 SheetWeighForm 表单保存逻辑

**Files:**
- Modify: `app/src/renderer/components/forms/SheetWeighForm.vue`

- [ ] **Step 1: 导入弹窗组件和转换函数**

```typescript
// 在 script setup 顶部添加
import { ref } from 'vue'
import SaveSuccessModal from '../dialogs/SaveSuccessModal.vue'
import ProductOutputDialog from '../dialogs/ProductOutputDialog.vue'
import { convertWeighFormToProductOutput } from '../../types/productOutput'
import type { ProductOutputForm } from '../../types/productOutput'
```

- [ ] **Step 2: 添加弹窗显示状态和初始数据**

```typescript
// 在 script setup 中添加
const showSaveSuccess = ref(false)
const showProductDialog = ref(false)
const productDialogData = ref<Partial<ProductOutputForm>>({})
```

- [ ] **Step 3: 修改 handleSave 方法**

```typescript
const handleSave = () => {
  // TODO: 接口请求暂时留空
  // const response = await api.saveSheetData(form)
  
  // 显示保存成功弹窗
  showSaveSuccess.value = true
}

const handleSaveSuccessConfirm = () => {
  showSaveSuccess.value = false
  
  // 准备成品产出弹窗数据
  productDialogData.value = convertWeighFormToProductOutput(form, 'sheet')
  
  // 打开成品产出信息弹窗
  showProductDialog.value = true
}

const handleProductDialogClose = () => {
  showProductDialog.value = false
}

const handleProductSave = (data: ProductOutputForm) => {
  // TODO: 接口请求暂时留空
  console.log('保存成品产出信息:', data)
}

const handleProductPrint = (data: ProductOutputForm) => {
  console.log('打印成品产出信息:', data)
}

const handleProductLinkContract = (data: ProductOutputForm) => {
  console.log('关联合同:', data)
}
```

- [ ] **Step 4: 在 template 底部添加弹窗组件**

```vue
<!-- 在 template 末尾 </div> 前添加 -->
<SaveSuccessModal
  :visible="showSaveSuccess"
  @confirm="handleSaveSuccessConfirm"
/>

<ProductOutputDialog
  :visible="showProductDialog"
  :initial-data="productDialogData"
  @close="handleProductDialogClose"
  @save="handleProductSave"
  @print="handleProductPrint"
  @link-contract="handleProductLinkContract"
/>
```

---

## Task 5: 修改 CoilWeighForm 表单保存逻辑

**Files:**
- Modify: `app/src/renderer/components/forms/CoilWeighForm.vue`

- [ ] **Step 1-4:** 参考 Task 4 的步骤，修改 CoilWeighForm 组件

**主要修改点：**
- 导入相同的弹窗组件和类型
- 添加相同的 ref 状态
- 修改 handleSave 方法（调用 convertWeighFormToProductOutput 时传入 'coil'）
- 添加相同的弹窗组件到 template

---

## Task 6: 修改 MultiCoilWeighForm 表单保存逻辑

**Files:**
- Modify: `app/src/renderer/components/forms/MultiCoilWeighForm.vue`

- [ ] **Step 1-4:** 参考 Task 4 的步骤，修改 MultiCoilWeighForm 组件

**主要修改点：**
- 导入相同的弹窗组件和类型
- 添加相同的 ref 状态
- 修改 handleSave 方法（调用 convertWeighFormToProductOutput 时传入 'multiCoil'）
- 添加相同的弹窗组件到 template

---

## Task 7: 修改 MultiCoilPackForm 表单保存逻辑

**Files:**
- Modify: `app/src/renderer/components/forms/MultiCoilPackForm.vue`

- [ ] **Step 1-4:** 参考 Task 4 的步骤，修改 MultiCoilPackForm 组件

**主要修改点：**
- 导入相同的弹窗组件和类型
- 添加相同的 ref 状态
- 修改 handleSave 方法（调用 convertWeighFormToProductOutput 时传入 'multiPack'）
- 添加相同的弹窗组件到 template

---

## Task 8: 验证构建通过

**Files:**
- All modified files

- [ ] **Step 1: 运行构建命令**

Run: `cd app && npm run build 2>&1`
Expected: 构建成功，无错误

---

## 测试验证清单

1. [ ] 点击任意称重表单的"保存数据"按钮
2. [ ] 显示"保存成功"提示弹窗，有绿色对勾图标
3. [ ] 按 Enter 键可以关闭保存成功弹窗
4. [ ] 点击"确认"按钮可以关闭保存成功弹窗
5. [ ] 保存成功弹窗关闭后，自动弹出"成品信息"弹窗
6. [ ] 成品信息弹窗显示两列表单，共38个字段
7. [ ] 已有字段自动填充称重表单的数据
8. [ ] 底部有两个复选框：外包装表面合格、木制包装箱合格
9. [ ] 底部有四个按钮：保存(S)、打印(P)、关闭(C)、关联合同>>
10. [ ] 点击关闭按钮可以关闭成品信息弹窗
