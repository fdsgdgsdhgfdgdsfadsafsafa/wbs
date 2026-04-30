<template>
  <div class="weigh-form">
    <!-- 叉车称流程指示器 -->
    <div class="process-indicator">
      <div class="step" :class="{ active: currentStep === 1, completed: currentStep > 1 }">
        <span class="step-num">1</span>
        <span class="step-label">称净重</span>
      </div>
      <div class="step-arrow">→</div>
      <div class="step" :class="{ active: currentStep === 2, completed: currentStep > 2 }">
        <span class="step-num">2</span>
        <span class="step-label">包装</span>
      </div>
      <div class="step-arrow">→</div>
      <div class="step" :class="{ active: currentStep === 3, completed: currentStep > 3 }">
        <span class="step-num">3</span>
        <span class="step-label">打印内标签</span>
      </div>
      <div class="step-arrow">→</div>
      <div class="step" :class="{ active: currentStep === 4 }">
        <span class="step-num">4</span>
        <span class="step-label">叉车称扫描</span>
      </div>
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
        <label>包装卷数：</label>
        <input v-model.number="form.coilCount" type="number" class="form-input" placeholder="0" />
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label>标签规格：</label>
        <input v-model="form.labelSpec" type="text" class="form-input" placeholder="请输入标签规格" />
      </div>
      <div class="form-group">
        <label>卷 桶 重：</label>
        <input v-model.number="form.barrelWeight" type="number" class="form-input" placeholder="0" />
        <span class="unit">kg</span>
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label>合金牌号：</label>
        <input v-model="form.alloyGrade" type="text" class="form-input" placeholder="请输入合金牌号" />
      </div>
      <div class="form-group">
        <label>合金状态：</label>
        <input v-model="form.alloyStatus" type="text" class="form-input" placeholder="请输入合金状态" />
      </div>
    </div>

    <!-- 称重区域 -->
    <div class="weight-section">
      <div class="weight-box">
        <label>净 重</label>
        <div class="weight-value">{{ formatNumber(form.netWeight) }}</div>
        <span class="unit">kg</span>
        <button class="btn-weigh" @click="handleNetWeight">称重</button>
      </div>

      <div class="weight-arrow">→</div>

      <div class="weight-box">
        <label>毛 重</label>
        <div class="weight-value">{{ formatNumber(form.grossWeight) }}</div>
        <span class="unit">kg</span>
        <button class="btn-weigh" @click="handleGrossWeight" :disabled="!form.netWeight">称重</button>
      </div>

      <div class="weight-arrow">=</div>

      <div class="weight-box result">
        <label>皮 重</label>
        <div class="weight-value">{{ formatNumber(calcTareWeight) }}</div>
        <span class="unit">kg</span>
        <span class="calc-hint">(自动计算)</span>
      </div>
    </div>

    <!-- 叉车称操作区 -->
    <div class="forklift-section" v-if="currentStep >= 3">
      <h4>叉车称操作</h4>
      <div class="forklift-actions">
        <button class="btn btn-info" @click="printInnerLabel">
          <span class="icon">🖨️</span>
          打印内标签
        </button>
        <button class="btn btn-warning" @click="scanWithForklift">
          <span class="icon">📷</span>
          叉车称扫描
        </button>
        <button class="btn btn-success" @click="returnTareWeight" :disabled="!scannedNetWeight">
          <span class="icon">📤</span>
          回传皮重
        </button>
      </div>
      <div class="scan-result" v-if="scannedNetWeight">
        <span>扫描净重: <strong>{{ formatNumber(scannedNetWeight) }}</strong> kg</span>
        <span>计算皮重: <strong>{{ formatNumber(calcTareWeight) }}</strong> kg</span>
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
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed } from 'vue'

interface CoilForkliftForm {
  batchNo: string
  subBatchNo: string
  contractNo: string
  coilCount: number | null
  labelSpec: string
  barrelWeight: number | null
  alloyGrade: string
  alloyStatus: string
  netWeight: number
  grossWeight: number
}

const form = reactive<CoilForkliftForm>({
  batchNo: '',
  subBatchNo: '',
  contractNo: '',
  coilCount: null,
  labelSpec: '',
  barrelWeight: null,
  alloyGrade: '',
  alloyStatus: '',
  netWeight: 0,
  grossWeight: 0
})

const currentStep = ref(1)
const scannedNetWeight = ref(0)
const innerLabelPrinted = ref(false)

// 计算皮重
const calcTareWeight = computed(() => {
  if (!form.grossWeight || !form.netWeight) return 0
  return Math.max(0, form.grossWeight - form.netWeight)
})

// 表单验证
const isValid = computed(() => {
  return form.batchNo && form.netWeight > 0 && form.grossWeight > 0
})

const emit = defineEmits<{
  weigh: []
  save: [data: CoilForkliftForm & { tareWeight: number }]
  reset: []
  printLabel: [data: { batchNo: string; netWeight: number }]
  scanForklift: []
  returnTare: [data: { netWeight: number; tareWeight: number }]
}>()

const formatNumber = (val: number) => {
  return val.toFixed(2)
}

const handleNetWeight = () => {
  form.netWeight = Math.random() * 1500 + 500
  currentStep.value = 2
  emit('weigh')
}

const handleGrossWeight = () => {
  form.grossWeight = form.netWeight + (Math.random() * 50 + 20)
  currentStep.value = 3
}

const handleWeigh = () => {
  if (currentStep.value === 1) {
    handleNetWeight()
  } else if (currentStep.value === 2) {
    handleGrossWeight()
  }
}

const printInnerLabel = () => {
  innerLabelPrinted.value = true
  emit('printLabel', { batchNo: form.batchNo, netWeight: form.netWeight })
}

const scanWithForklift = () => {
  scannedNetWeight.value = form.netWeight
  currentStep.value = 4
  emit('scanForklift')
}

const returnTareWeight = () => {
  emit('returnTare', {
    netWeight: scannedNetWeight.value,
    tareWeight: calcTareWeight.value
  })
}

const handleSave = () => {
  if (!isValid.value) return
  emit('save', {
    ...form,
    tareWeight: calcTareWeight.value
  })
}

const handleReset = () => {
  form.batchNo = ''
  form.subBatchNo = ''
  form.contractNo = ''
  form.coilCount = null
  form.labelSpec = ''
  form.barrelWeight = null
  form.alloyGrade = ''
  form.alloyStatus = ''
  form.netWeight = 0
  form.grossWeight = 0
  currentStep.value = 1
  scannedNetWeight.value = 0
  innerLabelPrinted.value = false
  emit('reset')
}
</script>

<style scoped>
.weigh-form {
  padding: 16px;
}

/* 流程指示器 */
.process-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 20px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
}

.step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px 16px;
  border-radius: 4px;
  background: #e9ecef;
  color: #6c757d;
  transition: all 0.3s;
}

.step.active {
  background: #409eff;
  color: #fff;
}

.step.completed {
  background: #67c23a;
  color: #fff;
}

.step-num {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 12px;
}

.step-label {
  font-size: 12px;
  white-space: nowrap;
}

.step-arrow {
  color: #adb5bd;
  font-size: 20px;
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

.unit {
  font-size: 13px;
  color: #666;
  margin-left: 4px;
}

/* 称重区域 */
.weight-section {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 24px;
  background: #f8f9fa;
  border-radius: 8px;
  margin: 20px 0;
}

.weight-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 24px;
  background: #fff;
  border-radius: 8px;
  border: 2px solid #dee2e6;
  min-width: 120px;
}

.weight-box.result {
  border-color: #67c23a;
  background: #f0f9eb;
}

.weight-box label {
  font-size: 12px;
  color: #6c757d;
  text-transform: uppercase;
}

.weight-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
}

.weight-box.result .weight-value {
  color: #67c23a;
}

.calc-hint {
  font-size: 11px;
  color: #67c23a;
}

.weight-arrow {
  font-size: 24px;
  color: #adb5bd;
  font-weight: bold;
}

.btn-weigh {
  padding: 6px 16px;
  background: #409eff;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
}

.btn-weigh:hover:not(:disabled) {
  background: #66b1ff;
}

.btn-weigh:disabled {
  background: #adb5bd;
  cursor: not-allowed;
}

/* 叉车称区域 */
.forklift-section {
  background: #fff3cd;
  border: 1px solid #ffc107;
  border-radius: 8px;
  padding: 16px;
  margin: 20px 0;
}

.forklift-section h4 {
  margin: 0 0 12px 0;
  color: #856404;
  font-size: 14px;
}

.forklift-actions {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.forklift-actions .btn {
  padding: 8px 16px;
  border-radius: 4px;
  border: none;
  cursor: pointer;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.forklift-actions .btn-info {
  background: #17a2b8;
  color: #fff;
}

.forklift-actions .btn-warning {
  background: #ffc107;
  color: #212529;
}

.forklift-actions .btn-success {
  background: #28a745;
  color: #fff;
}

.forklift-actions .btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.icon {
  font-size: 14px;
}

.scan-result {
  display: flex;
  gap: 24px;
  padding: 10px;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 4px;
  font-size: 13px;
  color: #856404;
}

.scan-result strong {
  color: #333;
  font-size: 16px;
}

/* 底部按钮 */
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
</style>
