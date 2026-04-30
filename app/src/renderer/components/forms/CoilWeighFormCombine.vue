<template>
  <div class="weigh-form">
    <!-- 称重方式切换 -->
    <div class="weigh-mode-tabs">
      <button 
        :class="['mode-tab', { active: weighMode === 'floor' }]"
        @click="weighMode = 'floor'"
      >
        地磅称重
      </button>
      <button 
        :class="['mode-tab', { active: weighMode === 'forklift' }]"
        @click="weighMode = 'forklift'"
      >
        叉车称称重
      </button>
      <button 
        :class="['mode-tab', { active: weighMode === 'combine' }]"
        @click="weighMode = 'combine'"
      >
        组合称重
      </button>
    </div>

    <!-- 组合称重提示 -->
    <div class="combine-notice" v-if="weighMode === 'combine'">
      <span class="notice-icon">+</span>
      <span>组合称重模式：叉车称 + 地磅合计 = 总重量</span>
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

    <!-- 称重区域 - 地磅模式 -->
    <div class="weight-section" v-if="weighMode === 'floor'">
      <div class="weight-box">
        <label>净 重</label>
        <div class="weight-value">{{ formatNumber(form.netWeight) }}</div>
        <span class="unit">kg</span>
        <button class="btn-weigh" @click="readNetWeight">称重</button>
      </div>

      <div class="weight-arrow">→</div>

      <div class="weight-box">
        <label>毛 重</label>
        <div class="weight-value">{{ formatNumber(form.grossWeight) }}</div>
        <span class="unit">kg</span>
        <button class="btn-weigh" @click="readGrossWeight" :disabled="!form.netWeight">称重</button>
      </div>

      <div class="weight-arrow">=</div>

      <div class="weight-box result">
        <label>皮 重</label>
        <div class="weight-value">{{ formatNumber(calcTareWeight) }}</div>
        <span class="unit">kg</span>
      </div>
    </div>

    <!-- 称重区域 - 叉车称模式 -->
    <div class="weight-section forklift-mode" v-if="weighMode === 'forklift'">
      <div class="forklift-scan">
        <div class="scan-area">
          <span class="scan-icon">📷</span>
          <p>请使用叉车称扫描包装标签</p>
          <button class="btn-scan" @click="simulateScan">模拟扫描</button>
        </div>
        <div class="scan-data" v-if="scannedData">
          <div class="data-item">
            <label>扫描净重:</label>
            <span class="value">{{ formatNumber(scannedData.netWeight) }} kg</span>
          </div>
          <div class="data-item">
            <label>扫描毛重:</label>
            <span class="value">{{ formatNumber(scannedData.grossWeight) }} kg</span>
          </div>
          <div class="data-item result">
            <label>计算皮重:</label>
            <span class="value">{{ formatNumber(scannedData.grossWeight - scannedData.netWeight) }} kg</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 称重区域 - 组合模式 -->
    <div class="weight-section combine-mode" v-if="weighMode === 'combine'">
      <div class="combine-inputs">
        <div class="combine-item">
          <label>叉车称重</label>
          <input 
            v-model.number="combineWeight.forklift" 
            type="number" 
            class="form-input"
            placeholder="0.00"
          />
          <span class="unit">kg</span>
          <button class="btn-weigh" @click="readCombineWeight('forklift')">称重</button>
        </div>
        <div class="combine-plus">+</div>
        <div class="combine-item">
          <label>地磅称重</label>
          <input 
            v-model.number="combineWeight.floor" 
            type="number" 
            class="form-input"
            placeholder="0.00"
          />
          <span class="unit">kg</span>
          <button class="btn-weigh" @click="readCombineWeight('floor')">称重</button>
        </div>
        <div class="combine-equals">=</div>
        <div class="combine-item total">
          <label>合计重量</label>
          <div class="total-value">{{ formatNumber(combineTotal) }}</div>
          <span class="unit">kg</span>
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

type WeighMode = 'floor' | 'forklift' | 'combine'

interface CoilCombineForm {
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

interface ScannedData {
  netWeight: number
  grossWeight: number
}

const form = reactive<CoilCombineForm>({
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

const weighMode = ref<WeighMode>('floor')
const scannedData = ref<ScannedData | null>(null)

const combineWeight = reactive({
  forklift: null as number | null,
  floor: null as number | null
})

// 计算皮重
const calcTareWeight = computed(() => {
  if (!form.grossWeight || !form.netWeight) return 0
  return Math.max(0, form.grossWeight - form.netWeight)
})

// 组合称重合计
const combineTotal = computed(() => {
  return (combineWeight.forklift || 0) + (combineWeight.floor || 0)
})

// 表单验证
const isValid = computed(() => {
  if (weighMode.value === 'floor') {
    return form.batchNo && form.netWeight > 0 && form.grossWeight > 0
  } else if (weighMode.value === 'forklift') {
    return form.batchNo && scannedData.value !== null
  } else {
    return form.batchNo && combineTotal.value > 0
  }
})

const emit = defineEmits<{
  weigh: []
  save: [data: CoilCombineForm & { tareWeight: number; mode: WeighMode }]
  reset: []
  scan: []
}>()

const formatNumber = (val: number | null) => {
  if (val === null) return '0.00'
  return val.toFixed(2)
}

const readNetWeight = () => {
  form.netWeight = Math.random() * 1500 + 500
  emit('weigh')
}

const readGrossWeight = () => {
  form.grossWeight = form.netWeight + (Math.random() * 50 + 20)
}

const simulateScan = () => {
  const netWeight = Math.random() * 1000 + 300
  scannedData.value = {
    netWeight,
    grossWeight: netWeight + (Math.random() * 40 + 15)
  }
  form.netWeight = scannedData.value.netWeight
  form.grossWeight = scannedData.value.grossWeight
  emit('scan')
}

const readCombineWeight = (type: 'forklift' | 'floor') => {
  const weight = Math.random() * 800 + 200
  if (type === 'forklift') {
    combineWeight.forklift = weight
  } else {
    combineWeight.floor = weight
  }
  // 更新表单数据
  form.grossWeight = combineTotal.value
  form.netWeight = form.grossWeight - (form.barrelWeight || 0)
}

const handleWeigh = () => {
  if (weighMode.value === 'floor') {
    if (!form.netWeight) {
      readNetWeight()
    } else {
      readGrossWeight()
    }
  } else if (weighMode.value === 'forklift') {
    simulateScan()
  } else {
    if (!combineWeight.forklift) {
      readCombineWeight('forklift')
    } else {
      readCombineWeight('floor')
    }
  }
}

const handleSave = () => {
  if (!isValid.value) return
  emit('save', {
    ...form,
    tareWeight: calcTareWeight.value,
    mode: weighMode.value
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
  weighMode.value = 'floor'
  scannedData.value = null
  combineWeight.forklift = null
  combineWeight.floor = null
  emit('reset')
}
</script>

<style scoped>
.weigh-form {
  padding: 16px;
}

/* 称重方式切换 */
.weigh-mode-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  background: #f5f5f5;
  padding: 4px;
  border-radius: 6px;
}

.mode-tab {
  flex: 1;
  padding: 8px 16px;
  border: none;
  background: transparent;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  color: #666;
  transition: all 0.2s;
}

.mode-tab:hover {
  background: rgba(255, 255, 255, 0.5);
}

.mode-tab.active {
  background: #fff;
  color: #409eff;
  font-weight: 500;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

/* 组合提示 */
.combine-notice {
  background: #e6f7ff;
  border: 1px solid #91d5ff;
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
  background: #1890ff;
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 14px;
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

/* 称重区域 - 通用 */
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

/* 叉车称模式 */
.forklift-mode {
  flex-direction: column;
}

.forklift-scan {
  display: flex;
  gap: 24px;
  align-items: center;
  width: 100%;
}

.scan-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 32px;
  border: 2px dashed #adb5bd;
  border-radius: 8px;
}

.scan-icon {
  font-size: 48px;
}

.scan-area p {
  margin: 0;
  color: #6c757d;
  font-size: 14px;
}

.btn-scan {
  padding: 8px 24px;
  background: #ffc107;
  color: #212529;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.scan-data {
  min-width: 200px;
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  border: 1px solid #dee2e6;
}

.data-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.data-item:last-child {
  border-bottom: none;
}

.data-item label {
  color: #666;
  font-size: 13px;
}

.data-item .value {
  font-weight: 500;
  color: #333;
}

.data-item.result {
  margin-top: 8px;
  padding-top: 12px;
  border-top: 2px solid #67c23a;
}

.data-item.result .value {
  color: #67c23a;
  font-size: 18px;
  font-weight: bold;
}

/* 组合模式 */
.combine-mode {
  flex-direction: column;
}

.combine-inputs {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  justify-content: center;
}

.combine-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px;
  background: #fff;
  border-radius: 8px;
  border: 2px solid #dee2e6;
  min-width: 140px;
}

.combine-item.total {
  border-color: #67c23a;
  background: #f0f9eb;
}

.combine-item label {
  font-size: 12px;
  color: #6c757d;
}

.combine-item .form-input {
  width: 100px;
  text-align: center;
  font-size: 18px;
  font-weight: bold;
}

.total-value {
  font-size: 28px;
  font-weight: bold;
  color: #67c23a;
}

.combine-plus, .combine-equals {
  font-size: 24px;
  color: #adb5bd;
  font-weight: bold;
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
