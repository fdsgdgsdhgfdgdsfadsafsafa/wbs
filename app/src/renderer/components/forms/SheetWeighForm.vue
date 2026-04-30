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
      <div v-if="isRowVisible(['labelSpecification', 'palletWeight'])" class="form-row">
        <div v-if="isFieldVisible('labelSpecification')" class="form-group">
          <label>标签规格：</label>
          <input v-model="form.labelSpecification" type="text" class="form-input" placeholder="请输入标签规格" />
        </div>
        <div v-if="isFieldVisible('palletWeight')" class="form-group">
          <label>木 托 重：</label>
          <input v-model.number="form.palletWeight" type="number" class="form-input" placeholder="0" />
          <span class="unit">kg</span>
        </div>
      </div>
      <div v-if="isRowVisible(['alloyGrade', 'packagingWeight'])" class="form-row">
        <div v-if="isFieldVisible('alloyGrade')" class="form-group">
          <label>合金牌号：</label>
          <input v-model="form.alloyGrade" type="text" class="form-input" placeholder="请输入合金牌号" />
        </div>
        <div v-if="isFieldVisible('packagingWeight')" class="form-group">
          <label>包装材料重：</label>
          <input v-model.number="form.packagingWeight" type="number" class="form-input" placeholder="0" />
          <span class="unit">kg</span>
        </div>
      </div>
      <div v-if="isRowVisible(['alloyTemper', 'tareWeight'])" class="form-row">
        <div v-if="isFieldVisible('alloyTemper')" class="form-group">
          <label>合金状态：</label>
          <input v-model="form.alloyTemper" type="text" class="form-input" placeholder="请输入合金状态" />
        </div>
        <div v-if="isFieldVisible('tareWeight')" class="form-group">
          <label>皮 重：</label>
          <input v-model.number="form.tareWeight" type="number" class="form-input" placeholder="0" />
          <span class="unit">kg</span>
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

  <PrintLabelPreview
    :visible="showPrintPreview"
    :report-data="printPreviewData"
    :template-code="printTemplateCode"
    @close="handlePrintPreviewClose"
    @save="handlePrintPreviewSave"
    @link-contract="handlePrintPreviewLinkContract"
  />
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { useLocalConfig } from '../../composables/useLocalConfig'
import SaveSuccessModal from '../dialogs/SaveSuccessModal.vue'
import ProductOutputDialog from '../dialogs/ProductOutputDialog.vue'
import { convertWeighFormToProductOutput } from '../../types/productOutput'
import type { ProductOutputForm, PrintLabelTemplate } from '../../types/productOutput'
import PrintLabelPreview from '../dialogs/PrintLabelPreview.vue'

const localConfigStore = useLocalConfig()

onMounted(() => {
  localConfigStore.loadLocalConfig()
})

function isFieldVisible(fieldName: string): boolean {
  return localConfigStore.isFieldVisible('sheet', fieldName)
}

function isRowVisible(fieldNames: string[]): boolean {
  return fieldNames.some(name => isFieldVisible(name))
}

interface SheetForm {
  batchNo: string
  subBatchNo: string
  productionOrderNo: string
  labelSpecification: string
  thickness: number | null
  width: number | null
  length: number | null
  alloyGrade: string
  alloyTemper: string
  productUse: string
  packageQuantity: number | null
  palletWeight: number | null
  packagingWeight: number | null
  tareWeight: number | null
  grossWeight: number | null
  netWeight: number | null
}

const form = reactive<SheetForm>({
  batchNo: '',
  subBatchNo: '',
  productionOrderNo: '',
  labelSpecification: '',
  thickness: null,
  width: null,
  length: null,
  alloyGrade: '',
  alloyTemper: '',
  productUse: '',
  packageQuantity: null,
  palletWeight: null,
  packagingWeight: null,
  tareWeight: null,
  grossWeight: null,
  netWeight: null
})

const showSaveSuccess = ref(false)
const showProductDialog = ref(false)
const productDialogData = ref<Partial<ProductOutputForm>>({})

const showPrintPreview = ref(false)
const printPreviewData = ref<ProductOutputForm | null>(null)
const printTemplateCode = ref<PrintLabelTemplate>('group_domestic_detail')

const emit = defineEmits<{
  weigh: []
  save: [data: SheetForm]
  reset: []
}>()

const handleWeigh = () => {
  emit('weigh')
}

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

const handleProductPrint = (payload: { data: ProductOutputForm; template: PrintLabelTemplate }) => {
  printPreviewData.value = payload.data
  printTemplateCode.value = payload.template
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
  form.length = null
  form.alloyGrade = ''
  form.alloyTemper = ''
  form.productUse = ''
  form.packageQuantity = null
  form.palletWeight = null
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
  resetForm: handleReset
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
