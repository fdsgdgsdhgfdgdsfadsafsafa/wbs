<template>
  <div class="weigh-form-container">
    <div class="weigh-form">
      <div v-if="isRowVisible(['batchNo', 'subBatchNo'])" class="form-row">
        <div v-if="isFieldVisible('batchNo')" class="form-group">
          <label class="required">批 号：</label>
          <input v-model="form.batchNo" type="text" class="form-input" placeholder="请输入批号" />
        </div>
        <div v-if="isFieldVisible('subBatchNo')" class="form-group">
          <label>小 批 号：</label>
          <input v-model="form.subBatchNo" type="text" class="form-input" placeholder="请输入小批号" />
        </div>
      </div>
      <div v-if="isRowVisible(['productionOrderNo', 'packageQuantity'])" class="form-row">
        <div v-if="isFieldVisible('productionOrderNo')" class="form-group">
          <label>合 同 号：</label>
          <input v-model="form.productionOrderNo" type="text" class="form-input" placeholder="请输入合同号" />
        </div>
        <div v-if="isFieldVisible('packageQuantity')" class="form-group">
          <label>包装片数/卷数：</label>
          <input v-model.number="form.packageQuantity" type="number" class="form-input" placeholder="0" />
        </div>
      </div>
      <div v-if="isRowVisible(['labelSpecification', 'coilWeight'])" class="form-row">
        <div v-if="isFieldVisible('labelSpecification')" class="form-group">
          <label>标签规格：</label>
          <input v-model="form.labelSpecification" type="text" class="form-input" placeholder="请输入标签规格" />
        </div>
        <div v-if="isFieldVisible('coilWeight')" class="form-group">
          <label>卷 筒 重：</label>
          <input v-model.number="form.coilWeight" type="number" class="form-input" placeholder="0" />
          <span class="unit">kg</span>
        </div>
      </div>
      <div v-if="isRowVisible(['alloyGrade', 'alloyTemper'])" class="form-row">
        <div v-if="isFieldVisible('alloyGrade')" class="form-group">
          <label>合金牌号：</label>
          <input v-model="form.alloyGrade" type="text" class="form-input" placeholder="请输入合金牌号" />
        </div>
        <div v-if="isFieldVisible('alloyTemper')" class="form-group">
          <label>合金状态：</label>
          <input v-model="form.alloyTemper" type="text" class="form-input" placeholder="请输入合金状态" />
        </div>
      </div>
    </div>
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

function isFieldVisible(fieldName: string): boolean {
  return localConfigStore.isFieldVisible('multiCoil', fieldName)
}

function isRowVisible(fieldNames: string[]): boolean {
  return fieldNames.some(name => isFieldVisible(name))
}

interface MultiCoilForm {
  batchNo: string
  subBatchNo: string
  productionOrderNo: string
  labelSpecification: string
  thickness: number | null
  width: number | null
  alloyGrade: string
  alloyTemper: string
  productUse: string
  packageQuantity: number | null
  coilWeight: number | null
  packagingWeight: number | null
  tareWeight: number | null
  grossWeight: number | null
  netWeight: number | null
}

const form = reactive<MultiCoilForm>({
  batchNo: '',
  subBatchNo: '',
  productionOrderNo: '',
  labelSpecification: '',
  thickness: null,
  width: null,
  alloyGrade: '',
  alloyTemper: '',
  productUse: '',
  packageQuantity: null,
  coilWeight: null,
  packagingWeight: null,
  tareWeight: null,
  grossWeight: null,
  netWeight: null
})

const showSaveSuccess = ref(false)
const showProductDialog = ref(false)
const productDialogData = ref<Partial<ProductOutputForm>>({})

const emit = defineEmits<{
  weigh: []
  save: [data: MultiCoilForm]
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
  productDialogData.value = convertWeighFormToProductOutput(form, 'multiCoil')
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
  form.subBatchNo = ''
  form.productionOrderNo = ''
  form.labelSpecification = ''
  form.thickness = null
  form.width = null
  form.alloyGrade = ''
  form.alloyTemper = ''
  form.productUse = ''
  form.packageQuantity = null
  form.coilWeight = null
  form.packagingWeight = null
  form.tareWeight = null
  form.grossWeight = null
  form.netWeight = null
  emit('reset')
}

defineExpose({
  getFormData: () => ({ ...form }),
  setWeight: (field: string, value: number) => {
    if (field === 'gross' || field === 'net' || field === 'tare') {
      form[`${field}Weight`] = value
    }
  },
  resetForm: handleReset,
  addRecord: (record: { batchNo: string; productionOrderNo: string; specification: string; alloyGrade: string; alloyTemper: string }) => {
    form.batchNo = record.batchNo || ''
    form.productionOrderNo = record.productionOrderNo || ''
    form.labelSpecification = record.specification || ''
    form.alloyGrade = record.alloyGrade || ''
    form.alloyTemper = record.alloyTemper || ''
  }
})
</script>

<style scoped>
.weigh-form-container {
  display: flex;
  flex: 1;
  gap: 16px;
  padding: 16px;
}

.weigh-form {
  flex: 1;
  min-width: 0;
}

.form-row {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

.form-group {
  flex: 1;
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

.form-group label.required::before {
  content: '*';
  color: #f56c6c;
  margin-right: 4px;
}

.form-input {
  flex: 1;
  padding: 6px 10px;
  border: 1px solid #ccc;
  border-radius: 3px;
  font-size: 14px;
  min-width: 120px;
  max-width: 300px;
}

.form-input:focus {
  outline: none;
  border-color: #409eff;
}

.unit {
  font-size: 13px;
  color: #666;
  margin-left: 4px;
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
