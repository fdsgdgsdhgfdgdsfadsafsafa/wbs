<template>
  <div class="weigh-form">
    <!-- 净重优先提示 -->
    <div class="net-first-notice">
      <span class="notice-icon">✓</span>
      <span>净重优先模式：直接录入净重，系统根据毛重反推皮重</span>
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
        <label>合金牌号：</label>
        <input v-model="form.alloyGrade" type="text" class="form-input" placeholder="请输入合金牌号" />
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label>合 金 状 态：</label>
        <input v-model="form.alloyStatus" type="text" class="form-input" placeholder="请输入合金状态" />
      </div>
      <div class="form-group">
        <label>包 装 重：</label>
        <input v-model.number="form.packageWeight" type="number" class="form-input" placeholder="0" />
        <span class="unit">kg</span>
      </div>
    </div>

    <!-- 核心称重区域 -->
    <div class="weight-section">
      <div class="weight-row">
        <div class="weight-item net-weight">
          <label class="required">净 重：</label>
          <input 
            v-model.number="form.netWeight" 
            type="number" 
            class="form-input weight-input" 
            placeholder="0.00"
          />
          <span class="unit">kg</span>
          <button class="btn-read" @click="readNetWeight">读取</button>
        </div>
      </div>

      <div class="weight-row secondary">
        <div class="weight-item">
          <label>毛 重：</label>
          <input 
            v-model.number="form.grossWeight" 
            type="number" 
            class="form-input" 
            placeholder="0.00"
            @change="calcTareWeight"
          />
          <span class="unit">kg</span>
        </div>
        <div class="weight-item">
          <label>皮 重：</label>
          <input 
            :value="calcTareWeightValue"
            type="number" 
            class="form-input"
            readonly
          />
          <span class="unit">kg</span>
          <span class="calc-hint">(自动计算)</span>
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
import { reactive, computed } from 'vue'

interface SheetNetFirstForm {
  batchNo: string
  subBatchNo: string
  contractNo: string
  packageCount: number | null
  labelSpec: string
  alloyGrade: string
  alloyStatus: string
  packageWeight: number | null
  netWeight: number | null  // 净重（直接录入）
  grossWeight: number | null // 毛重
  tareWeight: number | null  // 皮重（计算得出）
}

const form = reactive<SheetNetFirstForm>({
  batchNo: '',
  subBatchNo: '',
  contractNo: '',
  packageCount: null,
  labelSpec: '',
  alloyGrade: '',
  alloyStatus: '',
  packageWeight: null,
  netWeight: null,
  grossWeight: null,
  tareWeight: null
})

// 计算皮重
const calcTareWeightValue = computed(() => {
  if (!form.grossWeight || !form.netWeight) return 0
  return Math.max(0, form.grossWeight - form.netWeight)
})

// 表单验证
const isValid = computed(() => {
  return form.batchNo && form.netWeight && form.netWeight > 0
})

const emit = defineEmits<{
  weigh: []
  save: [data: SheetNetFirstForm]
  reset: []
}>()

const formatNumber = (val: number | null) => {
  if (val === null) return '0.00'
  return val.toFixed(2)
}

const calcTareWeight = () => {
  form.tareWeight = calcTareWeightValue.value
}

const readNetWeight = () => {
  // 模拟从秤读取净重
  form.netWeight = Math.random() * 1500 + 500
  // 同时读取毛重
  form.grossWeight = form.netWeight + (Math.random() * 50 + 20)
  calcTareWeight()
  emit('weigh')
}

const handleWeigh = () => {
  readNetWeight()
}

const handleSave = () => {
  if (!isValid.value) return
  form.tareWeight = calcTareWeightValue.value
  emit('save', { ...form })
}

const handleReset = () => {
  form.batchNo = ''
  form.subBatchNo = ''
  form.contractNo = ''
  form.packageCount = null
  form.labelSpec = ''
  form.alloyGrade = ''
  form.alloyStatus = ''
  form.packageWeight = null
  form.netWeight = null
  form.grossWeight = null
  form.tareWeight = null
  emit('reset')
}
</script>

<style scoped>
.weigh-form {
  padding: 16px;
}

.net-first-notice {
  background: #d4edda;
  border: 1px solid #28a745;
  border-radius: 4px;
  padding: 10px 16px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #155724;
  font-size: 13px;
}

.notice-icon {
  width: 18px;
  height: 18px;
  background: #28a745;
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
  padding: 20px;
  margin: 20px 0;
}

.weight-row {
  display: flex;
  gap: 24px;
}

.weight-row.secondary {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px dashed #dee2e6;
}

.weight-item {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
}

.weight-item label {
  min-width: 70px;
  text-align: right;
  font-size: 14px;
  color: #333;
}

.weight-item.net-weight {
  justify-content: center;
}

.weight-item.net-weight label {
  font-size: 16px;
  font-weight: 500;
  color: #28a745;
}

.weight-input {
  width: 150px;
  height: 40px;
  font-size: 18px;
  font-weight: bold;
  text-align: center;
  border-color: #28a745;
  background: #fff;
}

.btn-read {
  padding: 8px 16px;
  background: #28a745;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  margin-left: 8px;
}

.btn-read:hover {
  background: #218838;
}

.calc-hint {
  font-size: 12px;
  color: #6c757d;
  margin-left: 4px;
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
</style>
