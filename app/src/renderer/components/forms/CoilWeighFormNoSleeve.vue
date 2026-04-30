<template>
  <div class="weigh-form">
    <!-- 无套筒提示 -->
    <div class="no-sleeve-notice">
      <span class="notice-icon">ⓘ</span>
      <span>无套筒模式：直接称净重（不含卷筒重），皮重 = 毛重 - 净重</span>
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
        <label>合金牌号：</label>
        <input v-model="form.alloyGrade" type="text" class="form-input" placeholder="请输入合金牌号" />
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label>合金状态：</label>
        <input v-model="form.alloyStatus" type="text" class="form-input" placeholder="请输入合金状态" />
      </div>
      <div class="form-group">
        <label>包 装 重：</label>
        <input v-model.number="form.packageWeight" type="number" class="form-input" placeholder="0" />
        <span class="unit">kg</span>
      </div>
    </div>

    <!-- 称重区域 -->
    <div class="weight-section">
      <div class="weigh-step">
        <div class="step-header">
          <span class="step-badge">1</span>
          <label class="required">称净重（无套筒）</label>
        </div>
        <div class="weight-input-group">
          <input 
            v-model.number="form.netWeight" 
            type="number" 
            class="form-input weight-input"
            placeholder="0.00"
          />
          <span class="unit">kg</span>
          <button class="btn-weigh" @click="readNetWeight">称重</button>
        </div>
      </div>

      <div class="weigh-arrow">↓</div>

      <div class="weigh-step">
        <div class="step-header">
          <span class="step-badge">2</span>
          <label>包装后称毛重</label>
        </div>
        <div class="weight-input-group">
          <input 
            v-model.number="form.grossWeight" 
            type="number" 
            class="form-input weight-input"
            placeholder="0.00"
            @change="calcTareWeight"
          />
          <span class="unit">kg</span>
          <button class="btn-weigh" @click="readGrossWeight" :disabled="!form.netWeight">称重</button>
        </div>
      </div>

      <div class="tare-result" v-if="calcTareWeight > 0">
        <div class="result-item">
          <label>皮 重：</label>
          <span class="value">{{ formatNumber(calcTareWeight) }} kg</span>
          <span class="formula">(毛重 - 净重)</span>
        </div>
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

interface CoilNoSleeveForm {
  batchNo: string
  subBatchNo: string
  contractNo: string
  coilCount: number | null
  labelSpec: string
  alloyGrade: string
  alloyStatus: string
  packageWeight: number | null
  netWeight: number | null  // 净重（无套筒，直接称重）
  grossWeight: number | null // 毛重
  tareWeight: number | null  // 皮重（计算）
}

const form = reactive<CoilNoSleeveForm>({
  batchNo: '',
  subBatchNo: '',
  contractNo: '',
  coilCount: null,
  labelSpec: '',
  alloyGrade: '',
  alloyStatus: '',
  packageWeight: null,
  netWeight: null,
  grossWeight: null,
  tareWeight: null
})

const currentStep = ref(1)

// 计算皮重
const calcTareWeight = computed(() => {
  if (!form.grossWeight || !form.netWeight) return 0
  return Math.max(0, form.grossWeight - form.netWeight)
})

// 表单验证
const isValid = computed(() => {
  return form.batchNo && form.netWeight && form.netWeight > 0 && form.grossWeight && form.grossWeight > 0
})

const emit = defineEmits<{
  weigh: []
  save: [data: CoilNoSleeveForm]
  reset: []
}>()

const formatNumber = (val: number | null) => {
  if (val === null) return '0.00'
  return val.toFixed(2)
}

const readNetWeight = () => {
  form.netWeight = Math.random() * 1500 + 500
  currentStep.value = 2
  emit('weigh')
}

const readGrossWeight = () => {
  form.grossWeight = (form.netWeight || 0) + (Math.random() * 50 + 20)
  form.tareWeight = calcTareWeight.value
}

const handleWeigh = () => {
  if (currentStep.value === 1) {
    readNetWeight()
  } else {
    readGrossWeight()
  }
}

const handleSave = () => {
  if (!isValid.value) return
  form.tareWeight = calcTareWeight.value
  emit('save', { ...form })
}

const handleReset = () => {
  form.batchNo = ''
  form.subBatchNo = ''
  form.contractNo = ''
  form.coilCount = null
  form.labelSpec = ''
  form.alloyGrade = ''
  form.alloyStatus = ''
  form.packageWeight = null
  form.netWeight = null
  form.grossWeight = null
  form.tareWeight = null
  currentStep.value = 1
  emit('reset')
}
</script>

<style scoped>
.weigh-form {
  padding: 16px;
}

/* 无套筒提示 */
.no-sleeve-notice {
  background: #e7f3ff;
  border: 1px solid #409eff;
  border-radius: 4px;
  padding: 10px 16px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #096dd9;
  font-size: 13px;
}

.notice-icon {
  width: 18px;
  height: 18px;
  background: #409eff;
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

.unit {
  font-size: 13px;
  color: #666;
  margin-left: 4px;
}

/* 称重区域 */
.weight-section {
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 24px;
  margin: 20px 0;
}

.weigh-step {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.step-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.step-badge {
  width: 24px;
  height: 24px;
  background: #409eff;
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
}

.step-header label {
  font-size: 14px;
  color: #333;
}

.step-header label.required::before {
  content: '*';
  color: #f56c6c;
  margin-right: 4px;
}

.weight-input-group {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-left: 32px;
}

.weight-input {
  width: 150px;
  height: 40px;
  font-size: 18px;
  font-weight: bold;
  text-align: center;
}

.btn-weigh {
  padding: 8px 20px;
  background: #409eff;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  margin-left: 8px;
}

.btn-weigh:hover:not(:disabled) {
  background: #66b1ff;
}

.btn-weigh:disabled {
  background: #adb5bd;
  cursor: not-allowed;
}

.weigh-arrow {
  text-align: center;
  font-size: 24px;
  color: #adb5bd;
  padding: 12px 0;
}

/* 皮重结果 */
.tare-result {
  margin-top: 16px;
  padding: 16px;
  background: #fff;
  border-radius: 8px;
  border: 2px solid #67c23a;
}

.result-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.result-item label {
  font-size: 14px;
  color: #666;
}

.result-item .value {
  font-size: 24px;
  font-weight: bold;
  color: #67c23a;
}

.result-item .formula {
  font-size: 12px;
  color: #999;
  margin-left: 8px;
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
