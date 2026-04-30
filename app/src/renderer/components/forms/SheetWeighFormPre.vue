<template>
  <div class="weigh-form">
    <!-- 预称重提示 -->
    <div class="pre-weigh-notice" v-if="showPreWeighNotice">
      <span class="notice-icon">!</span>
      <span>请先称好木托+包装重量，再进行产品称重</span>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label class="required">批 号：</label>
        <input v-model="form.batchNo" type="text" class="form-input" placeholder="请输入批号" />
      </div>
      <div class="form-group">
        <label>小 批 号：</label>
        <input v-model="form.subBatchNo" type="text" class="form-input" placeholder="请输入小批号" />
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label>合 同 号：</label>
        <input v-model="form.contractNo" type="text" class="form-input" placeholder="请输入合同号" />
      </div>
      <div class="form-group">
        <label>包装片数：</label>
        <input v-model.number="form.packageCount" type="number" class="form-input" placeholder="0" />
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label>标签规格：</label>
        <input v-model="form.labelSpec" type="text" class="form-input" placeholder="请输入标签规格" />
      </div>
      <div class="form-group">
        <label class="required">预称重：</label>
        <input 
          v-model.number="form.preWeight" 
          type="number" 
          class="form-input pre-weight-input" 
          placeholder="木托+包装重"
        />
        <span class="unit">kg</span>
        <button class="btn-record" @click="showPreWeightDialog = true">记录</button>
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label>合金牌号：</label>
        <input v-model="form.alloyGrade" type="text" class="form-input" placeholder="请输入合金牌号" />
      </div>
      <div class="form-group">
        <label>合 金 状 态：</label>
        <input v-model="form.alloyStatus" type="text" class="form-input" placeholder="请输入合金状态" />
      </div>
    </div>

    <!-- 计算结果显示 -->
    <div class="calc-result" v-if="calcNetWeight > 0">
      <div class="result-item">
        <label>毛 重：</label>
        <span class="value">{{ formatNumber(form.grossWeight) }} kg</span>
      </div>
      <div class="result-item">
        <label>皮 重：</label>
        <span class="value">{{ formatNumber(form.preWeight || 0) }} kg</span>
        <span class="hint">(预称重)</span>
      </div>
      <div class="result-item highlight">
        <label>净 重：</label>
        <span class="value">{{ formatNumber(calcNetWeight) }} kg</span>
      </div>
    </div>

    <div class="form-actions">
      <button class="btn btn-primary" @click="handleWeigh">
        <span class="shortcut">W</span>
        称取重量
      </button>
      <button class="btn btn-success" @click="handleSave" :disabled="!isValid">
        <span class="shortcut">S</span>
        保存数据
      </button>
      <button class="btn btn-default" @click="handleReset">
        <span class="shortcut">R</span>
        重置
      </button>
    </div>

    <!-- 预称重记录对话框 -->
    <div class="dialog-overlay" v-if="showPreWeightDialog" @click.self="showPreWeightDialog = false">
      <div class="dialog">
        <h3>记录预称重</h3>
        <div class="dialog-content">
          <div class="form-group">
            <label>木托重量：</label>
            <input v-model.number="preWeightForm.woodWeight" type="number" class="form-input" placeholder="0" />
            <span class="unit">kg</span>
          </div>
          <div class="form-group">
            <label>包装重量：</label>
            <input v-model.number="preWeightForm.packageWeight" type="number" class="form-input" placeholder="0" />
            <span class="unit">kg</span>
          </div>
          <div class="pre-weight-total">
            合计：<strong>{{ formatNumber((preWeightForm.woodWeight || 0) + (preWeightForm.packageWeight || 0)) }}</strong> kg
          </div>
        </div>
        <div class="dialog-actions">
          <button class="btn btn-primary" @click="confirmPreWeight">确定</button>
          <button class="btn btn-default" @click="showPreWeightDialog = false">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed } from 'vue'

interface SheetPreForm {
  batchNo: string
  subBatchNo: string
  contractNo: string
  packageCount: number | null
  labelSpec: string
  preWeight: number | null  // 预称重 = 木托+包装
  alloyGrade: string
  alloyStatus: string
  grossWeight: number  // 毛重（从秤读取）
}

const form = reactive<SheetPreForm>({
  batchNo: '',
  subBatchNo: '',
  contractNo: '',
  packageCount: null,
  labelSpec: '',
  preWeight: null,
  alloyGrade: '',
  alloyStatus: '',
  grossWeight: 0
})

const preWeightForm = reactive({
  woodWeight: null as number | null,
  packageWeight: null as number | null
})

const showPreWeightDialog = ref(false)
const showPreWeighNotice = ref(true)

// 计算净重
const calcNetWeight = computed(() => {
  if (!form.grossWeight || !form.preWeight) return 0
  return Math.max(0, form.grossWeight - form.preWeight)
})

// 表单验证
const isValid = computed(() => {
  return form.batchNo && form.preWeight && form.grossWeight > 0
})

const emit = defineEmits<{
  weigh: []
  save: [data: SheetPreForm & { netWeight: number }]
  reset: []
}>()

const formatNumber = (val: number) => {
  return val.toFixed(2)
}

const handleWeigh = () => {
  // 模拟从秤读取毛重
  form.grossWeight = Math.random() * 2000 + 1000
  emit('weigh')
}

const handleSave = () => {
  if (!isValid.value) return
  emit('save', {
    ...form,
    netWeight: calcNetWeight.value
  })
}

const handleReset = () => {
  form.batchNo = ''
  form.subBatchNo = ''
  form.contractNo = ''
  form.packageCount = null
  form.labelSpec = ''
  form.preWeight = null
  form.alloyGrade = ''
  form.alloyStatus = ''
  form.grossWeight = 0
  preWeightForm.woodWeight = null
  preWeightForm.packageWeight = null
  emit('reset')
}

const confirmPreWeight = () => {
  const total = (preWeightForm.woodWeight || 0) + (preWeightForm.packageWeight || 0)
  form.preWeight = total
  showPreWeightDialog.value = false
}
</script>

<style scoped>
.weigh-form {
  padding: 16px;
}

.pre-weigh-notice {
  background: #fff3cd;
  border: 1px solid #ffc107;
  border-radius: 4px;
  padding: 10px 16px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #856404;
  font-size: 13px;
}

.notice-icon {
  width: 18px;
  height: 18px;
  background: #ffc107;
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 12px;
}

.form-row {
  display: flex;
  gap: 24px;
  margin-bottom: 16px;
}

.form-group {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
}

.form-group label {
  min-width: 70px;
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
}

.form-input:focus {
  outline: none;
  border-color: #409eff;
}

.pre-weight-input {
  border-color: #67c23a;
  background: #f0f9eb;
}

.unit {
  font-size: 13px;
  color: #666;
  margin-left: 4px;
}

.btn-record {
  padding: 4px 12px;
  background: #67c23a;
  color: #fff;
  border: none;
  border-radius: 3px;
  cursor: pointer;
  font-size: 12px;
  margin-left: 4px;
}

.btn-record:hover {
  background: #85ce61;
}

.calc-result {
  background: #f5f5f5;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  padding: 16px;
  margin: 16px 0;
  display: flex;
  gap: 32px;
}

.result-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.result-item label {
  color: #666;
  font-size: 14px;
}

.result-item .value {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.result-item .hint {
  font-size: 12px;
  color: #999;
}

.result-item.highlight .value {
  color: #67c23a;
  font-size: 18px;
  font-weight: bold;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #e0e0e0;
}

.btn {
  padding: 8px 20px;
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.shortcut {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  padding: 1px 4px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 3px;
  font-size: 12px;
  border: 1px solid rgba(255, 255, 255, 0.4);
}

.btn-primary {
  background: #409eff;
  color: #fff;
  border-color: #409eff;
}

.btn-primary:hover {
  background: #66b1ff;
}

.btn-success {
  background: #67c23a;
  color: #fff;
  border-color: #67c23a;
}

.btn-success:hover:not(:disabled) {
  background: #85ce61;
}

.btn-default {
  background: #f5f5f5;
  color: #606266;
}

.btn-default:hover {
  background: #e4e4e4;
}

/* 对话框样式 */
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

.dialog {
  background: #fff;
  border-radius: 8px;
  width: 400px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.dialog h3 {
  margin: 0;
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  font-size: 16px;
  font-weight: 500;
}

.dialog-content {
  padding: 20px;
}

.dialog-content .form-group {
  margin-bottom: 16px;
}

.pre-weight-total {
  text-align: center;
  padding: 12px;
  background: #f5f5f5;
  border-radius: 4px;
  margin-top: 16px;
  font-size: 14px;
}

.pre-weight-total strong {
  color: #67c23a;
  font-size: 18px;
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 12px 20px;
  border-top: 1px solid #e0e0e0;
}

.dialog-actions .btn {
  padding: 6px 16px;
  font-size: 13px;
}
</style>
