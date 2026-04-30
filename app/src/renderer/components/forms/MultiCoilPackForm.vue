<template>
  <div class="weigh-form-container">
    <!-- 左侧：批号列表框 -->
    <div class="batch-list-wrapper">
      <div class="batch-list-panel">
        <div class="panel-header">
          <span>批号列表</span>
          <span class="count">({{ batchList.length }}卷)</span>
        </div>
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
      </div>
      <!-- 删除按钮 - 始终显示 -->
      <button class="btn-remove-item" @click="removeLastBatch" title="删除最后一个批号" :disabled="batchList.length === 0">
        <span class="remove-icon">-</span>
      </button>
    </div>

    <!-- 中间：表单字段（单列显示） -->
    <div class="weigh-form">
      <div class="form-row">
        <div class="form-group">
          <label>批 号：</label>
          <input v-model="form.batchNo" type="text" class="form-input" placeholder="双击记录添加，或手动输入" />
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>合同号：</label>
          <input v-model="form.productionOrderNo" type="text" class="form-input" placeholder="请输入合同号" />
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>规 格：</label>
          <input v-model="form.specification" type="text" class="form-input" placeholder="如：0.5×1200" />
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>合金牌号：</label>
          <input v-model="form.alloyGrade" type="text" class="form-input" placeholder="如：1060" />
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>合金状态：</label>
          <input v-model="form.alloyTemper" type="text" class="form-input" placeholder="如：H24" />
        </div>
      </div>
    </div>

    <!-- 右侧：操作按钮 -->
    <div class="form-actions">
      <button class="btn btn-weigh" @click="handleWeigh">称取重量</button>
      <button class="btn btn-save" @click="handleSave">保存数据</button>
      <button class="btn btn-reset" @click="handleReset">重 置</button>
    </div>
  </div>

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
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { useLocalConfig } from '../../composables/useLocalConfig'
import SaveSuccessModal from '../dialogs/SaveSuccessModal.vue'
import ProductOutputDialog from '../dialogs/ProductOutputDialog.vue'
import { convertWeighFormToProductOutput } from '../../types/productOutput'
import type { ProductOutputForm } from '../../types/productOutput'

const localConfigStore = useLocalConfig()

onMounted(() => {
  localConfigStore.loadLocalConfig()
})

// 批号列表项（包含完整记录信息）
interface BatchItem {
  batchNo: string
  productionOrderNo: string
  specification: string
  alloyGrade: string
  alloyTemper: string
}

// 表单数据（只有5个字段）
interface MultiPackForm {
  batchNo: string
  productionOrderNo: string
  specification: string
  alloyGrade: string
  alloyTemper: string
}

const form = reactive<MultiPackForm>({
  batchNo: '',
  productionOrderNo: '',
  specification: '',
  alloyGrade: '',
  alloyTemper: ''
})

const batchList = ref<BatchItem[]>([])

const showSaveSuccess = ref(false)
const showProductDialog = ref(false)
const productDialogData = ref<Partial<ProductOutputForm>>({})

const emit = defineEmits<{
  weigh: []
  save: [data: MultiPackForm & { coilCount: number }]
  reset: []
}>()

const handleWeigh = () => {
  emit('weigh')
}

const handleSave = () => {
  showSaveSuccess.value = true
}

const handleSaveSuccessConfirm = () => {
  showSaveSuccess.value = false
  productDialogData.value = convertWeighFormToProductOutput(form, 'multiPack')
  showProductDialog.value = true
}

const handleProductDialogClose = () => {
  showProductDialog.value = false
}

const handleProductSave = (data: ProductOutputForm) => {
  console.log('保存成品产出信息:', data)
}

const handleProductPrint = (data: ProductOutputForm) => {
  console.log('打印成品产出信息:', data)
}

const handleProductLinkContract = (data: ProductOutputForm) => {
  console.log('关联合同:', data)
}

const handleReset = () => {
  form.batchNo = ''
  form.productionOrderNo = ''
  form.specification = ''
  form.alloyGrade = ''
  form.alloyTemper = ''
  batchList.value = []
  emit('reset')
}

// 添加批号（从双击记录传入完整记录信息）；每次双击以最后一个为准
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

const removeBatch = (index: number) => {
  batchList.value.splice(index, 1)
  form.batchNo = batchList.value.map(b => b.batchNo).join(', ')
  // 如果列表清空，清空表单
  if (batchList.value.length === 0) {
    form.productionOrderNo = ''
    form.specification = ''
    form.alloyGrade = ''
    form.alloyTemper = ''
  }
}

const removeLastBatch = () => {
  if (batchList.value.length > 0) {
    removeBatch(batchList.value.length - 1)
  }
}

defineExpose({
  getFormData: () => ({ ...form, coilCount: batchList.value.length }),
  setWeight: () => { /* 多卷包装不需要称重 */ },
  resetForm: handleReset,
  addRecord
})
</script>

<style scoped>
.weigh-form-container {
  display: flex;
  flex: 1;
  gap: 16px;
  padding: 16px;
}

.batch-list-wrapper {
  display: flex;
  gap: 8px;
  align-items: center;
}

.batch-list-panel {
  width: 200px;
  display: flex;
  flex-direction: column;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  background: #fafafa;
}

.panel-header {
  padding: 10px 12px;
  background: #f0f0f0;
  border-bottom: 1px solid #e0e0e0;
  font-size: 13px;
  font-weight: 500;
  color: #333;
}

.panel-header .count {
  color: #909399;
  font-weight: normal;
}

.batch-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
  min-height: 180px;
}

.batch-item {
  display: flex;
  align-items: center;
  gap: 8px;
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

.btn-remove-item {
  width: 40px;
  height: 40px;
  padding: 0;
  background: #f56c6c;
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
  box-shadow: 0 2px 6px rgba(245,108,108,0.3);
  flex-shrink: 0;
}

.btn-remove-item:hover:not(:disabled) {
  background: #f78989;
}

.btn-remove-item:disabled {
  background: #ccc;
  cursor: not-allowed;
  box-shadow: none;
}

.remove-icon {
  font-size: 24px;
  font-weight: bold;
  line-height: 1;
}

.empty-hint {
  text-align: center;
  color: #909399;
  font-size: 12px;
  padding: 20px 10px;
}

.weigh-form {
  flex: 1;
  min-width: 0;
  max-width: 350px;
}

.form-row {
  margin-bottom: 12px;
}

.form-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.form-group label {
  min-width: 80px;
  text-align: right;
  font-size: 14px;
  color: #333;
  white-space: nowrap;
}

.form-input {
  flex: 1;
  padding: 6px 10px;
  border: 1px solid #ccc;
  border-radius: 3px;
  font-size: 14px;
  min-width: 120px;
  max-width: 220px;
}

.form-input:focus {
  outline: none;
  border-color: #409eff;
}

.form-input[readonly] {
  background: #f5f7fa;
  cursor: not-allowed;
}

.form-actions {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 12px;
  padding: 0 16px;
  border-left: 1px solid #e0e0e0;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s;
}

.btn-weigh {
  background-color: #409eff;
  color: white;
}

.btn-weigh:hover {
  background-color: #66b1ff;
}

.btn-save {
  background-color: #67c23a;
  color: white;
}

.btn-save:hover {
  background-color: #85ce61;
}

.btn-reset {
  background-color: #909399;
  color: white;
}

.btn-reset:hover {
  background-color: #a6a9ad;
}
</style>
