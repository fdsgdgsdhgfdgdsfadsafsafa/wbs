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
            <div class="form-row">
              <label>生产批号：</label>
              <input v-model="form.batchNo" type="text" readonly />
            </div>
            <div class="form-row">
              <label>用途：</label>
              <select v-model="form.productUse">
                <option value="普通卷材">普通卷材</option>
                <option value="其他">其他</option>
              </select>
            </div>
            <div class="form-row">
              <label>合同号：</label>
              <input v-model="form.productionOrderNo" type="text" />
            </div>
            <div class="form-row">
              <label>订单号：</label>
              <input v-model="form.orderNo" type="text" />
            </div>
            <div class="form-row">
              <label>入库规格：</label>
              <input v-model="form.labelSpecification" type="text" />
            </div>
            <div class="form-row">
              <label>英寸规格：</label>
              <input v-model="form.inchSpecification" type="text" />
            </div>
            <div class="form-row">
              <label>卡片号：</label>
              <input v-model="form.subBatchNo" type="text" />
            </div>
            <div class="form-row">
              <label>合金状态：</label>
              <input v-model="form.alloyTemper" type="text" />
            </div>
            <div class="form-row">
              <label>实厚(mm)：</label>
              <input v-model.number="form.thickness" type="number" />
              <span class="required">*</span>
            </div>
            <div class="form-row">
              <label>实长(mm)：</label>
              <input v-model="form.length" type="text" />
              <span class="required">*</span>
            </div>
            <div class="form-row">
              <label>净重：</label>
              <input v-model.number="form.netWeight" type="number" />
            </div>
            <div class="form-row">
              <label>皮重：</label>
              <input v-model.number="form.tareWeight" type="number" />
              <span class="required">*</span>
            </div>
            <div class="form-row">
              <label>套筒种类：</label>
              <select v-model="form.sleeveType">
                <option value="505纸">505纸</option>
                <option value="其他">其他</option>
              </select>
            </div>
            <div class="form-row">
              <label>称重时间：</label>
              <input v-model="form.weighingTime" type="text" />
            </div>
            <div class="form-row">
              <label>包装方式：</label>
              <select v-model="form.packagingMethod">
                <option value="一级立式包装">一级立式包装</option>
                <option value="其他">其他</option>
              </select>
            </div>
            <div class="form-row">
              <label>木托长度：</label>
              <input v-model.number="form.palletLength" type="number" />
            </div>
            <div class="form-row">
              <label>客户名称：</label>
              <input v-model="form.customerName" type="text" />
            </div>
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
            <div class="form-row">
              <label>包装批号：</label>
              <input v-model="form.packageBatchNo" type="text" />
            </div>
            <div class="form-row">
              <label>产品名称：</label>
              <input v-model="form.productName" type="text" />
            </div>
            <div class="form-row">
              <label>业务员：</label>
              <input v-model="form.salesPerson" type="text" />
            </div>
            <div class="form-row">
              <label>到岸港：</label>
              <select v-model="form.destinationPort">
                <option value="">请选择</option>
              </select>
            </div>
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
            <div class="form-row">
              <label>生产分厂：</label>
              <input v-model="form.productionFactory" type="text" />
            </div>
            <div class="form-row">
              <label>合金牌号：</label>
              <input v-model="form.alloyGrade" type="text" />
            </div>
            <div class="form-row">
              <label>实宽(mm)：</label>
              <input v-model.number="form.width" type="number" />
              <span class="required">*</span>
            </div>
            <div class="form-row">
              <label>片/卷数：</label>
              <input v-model.number="form.packageQuantity" type="number" />
              <span class="required">*</span>
            </div>
            <div class="form-row">
              <label>毛重：</label>
              <input v-model.number="form.grossWeight" type="number" />
            </div>
            <div class="form-row">
              <label>加纸覆膜：</label>
              <select v-model="form.paperFilmCoating">
                <option value="无">无</option>
                <option value="有">有</option>
              </select>
            </div>
            <div class="form-row">
              <label>是否熏蒸：</label>
              <select v-model="form.fumigationRequired">
                <option :value="false">否</option>
                <option :value="true">是</option>
              </select>
            </div>
            <div class="form-row">
              <label>生产日期：</label>
              <input v-model="form.productionDate" type="text" />
            </div>
            <div class="form-row">
              <label>包装人员：</label>
              <input v-model="form.operator" type="text" />
            </div>
            <div class="form-row">
              <label>客户要求：</label>
              <input v-model="form.customerRequirements" type="text" />
            </div>
            <div class="form-row">
              <label>其它：</label>
              <input v-model="form.otherRemarks" type="text" />
            </div>
            <div class="form-row">
              <label>包装备注：</label>
              <input v-model="form.packagingRemarks" type="text" />
            </div>
          </div>
        </div>

        <div class="checkbox-row">
          <label><input v-model="form.packageSurfaceQualified" type="checkbox" /> 外包装表面合格</label>
          <label><input v-model="form.woodenBoxQualified" type="checkbox" /> 木制包装箱合格</label>
        </div>
      </div>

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
import { PRINT_LABEL_OPTIONS } from '../../types/productOutput'

const props = defineProps<{
  visible: boolean
  initialData?: Partial<ProductOutputForm>
}>()

const emit = defineEmits<{
  close: []
  save: [data: ProductOutputForm]
  print: [{ data: ProductOutputForm; template: string }]
  linkContract: [data: ProductOutputForm]
}>()

const form = reactive<ProductOutputForm>({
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
  packageBatchNo: '',
  productName: '',
  salesPerson: '',
  destinationPort: '',
  printSpecification: '',
  printLabelType: '',
  printLabelTemplate: 'group_domestic_detail',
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
  packageSurfaceQualified: false,
  woodenBoxQualified: false,
})

watch(() => props.visible, (newVal) => {
  if (newVal && props.initialData) {
    Object.assign(form, props.initialData)
  }
})

const handleClose = () => {
  emit('close')
}

const handleSave = () => {
  emit('save', { ...form })
  handleClose()
}

const handlePrint = () => {
  emit('print', { 
    data: { ...form }, 
    template: form.printLabelTemplate 
  })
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
