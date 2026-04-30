<template>
  <div class="weigh-form">
    <!-- 多卷组合称重提示 -->
    <div class="combine-notice">
      <span class="notice-icon">+</span>
      <span>多卷组合称重：支持叉车称 + 地磅合计，可灵活选择称重方式</span>
    </div>

    <!-- 称重方式选择 -->
    <div class="weigh-mode-section">
      <label>称重方式：</label>
      <div class="mode-options">
        <label class="mode-radio">
          <input type="radio" v-model="weighMode" value="floor" />
          <span>地磅</span>
        </label>
        <label class="mode-radio">
          <input type="radio" v-model="weighMode" value="forklift" />
          <span>叉车称</span>
        </label>
        <label class="mode-radio">
          <input type="radio" v-model="weighMode" value="combine" />
          <span>组合</span>
        </label>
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
        <input 
          v-model.number="form.coilCount" 
          type="number" 
          class="form-input" 
          placeholder="0"
          @change="updateCoilList"
        />
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label>合同规格：</label>
        <input v-model="form.contractSpec" type="text" class="form-input" placeholder="请输入合同规格" />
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

    <!-- 多卷称重区域 -->
    <div class="multi-weigh-section">
      <div class="section-header">
        <h4>各卷称重信息</h4>
        <div class="weigh-summary" v-if="coilList.length > 0">
          <span>总净重: <strong>{{ formatNumber(totalNetWeight) }}</strong> kg</span>
          <span>总毛重: <strong>{{ formatNumber(totalGrossWeight) }}</strong> kg</span>
          <span>平均每卷: <strong>{{ formatNumber(avgWeight) }}</strong> kg</span>
        </div>
      </div>

      <!-- 地磅称重模式 -->
      <div class="coil-list" v-if="weighMode === 'floor'">
        <div class="coil-item" v-for="(coil, index) in coilList" :key="index">
          <span class="coil-no">第 {{ index + 1 }} 卷</span>
          <div class="coil-weights">
            <div class="weight-field">
              <label>净重</label>
              <input 
                v-model.number="coil.netWeight" 
                type="number" 
                class="form-input"
                placeholder="0.00"
              />
            </div>
            <div class="weight-arrow">→</div>
            <div class="weight-field">
              <label>毛重</label>
              <input 
                v-model.number="coil.grossWeight" 
                type="number" 
                class="form-input"
                placeholder="0.00"
                @change="calcCoilTare(index)"
              />
            </div>
            <div class="weight-arrow">=</div>
            <div class="weight-field result">
              <label>皮重</label>
              <span class="tare-value">{{ formatNumber(coil.tareWeight) }}</span>
            </div>
          </div>
          <button class="btn-weigh-single" @click="weighSingleCoil(index)">称重</button>
        </div>
      </div>

      <!-- 叉车称模式 -->
      <div class="forklift-mode" v-if="weighMode === 'forklift'">
        <div class="scan-instruction">
          <span class="scan-icon">📷</span>
          <p>请使用叉车称扫描各卷内标签进行称重</p>
        </div>
        <div class="scanned-coils" v-if="scannedCoils.length > 0">
          <div class="scanned-item" v-for="(coil, index) in scannedCoils" :key="index">
            <span class="coil-tag">卷 {{ index + 1 }}</span>
            <span class="scan-weight">{{ formatNumber(coil.weight) }} kg</span>
            <button class="btn-remove" @click="removeScannedCoil(index)">×</button>
          </div>
        </div>
        <button class="btn-scan-simulate" @click="simulateForkliftScan">模拟扫描</button>
      </div>

      <!-- 组合称重模式 -->
      <div class="combine-mode" v-if="weighMode === 'combine'">
        <div class="combine-inputs">
          <div class="combine-item">
            <label>叉车称总重</label>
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
            <label>地磅总重</label>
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
            <span class="total-value">{{ formatNumber(combineTotal) }}</span>
            <span class="unit">kg</span>
          </div>
        </div>
        <div class="distribute-hint" v-if="combineTotal > 0 && coilList.length > 0">
          将自动平均分配到 {{ coilList.length }} 卷，每卷约 <strong>{{ formatNumber(avgWeight) }}</strong> kg
          <span class="distribute-note">(最后一卷自动调整)</span>
        </div>
      </div>
    </div>

    <!-- 组包操作 -->
    <div class="packaging-section" v-if="canPackage">
      <h4>组包操作</h4>
      <div class="packaging-info">
        <div class="info-item">
          <label>包装批号:</label>
          <span>{{ form.batchNo || '-' }}</span>
        </div>
        <div class="info-item">
          <label>卷数:</label>
          <span>{{ coilList.length }} 卷</span>
        </div>
        <div class="info-item">
          <label>总重量:</label>
          <span><strong>{{ formatNumber(totalGrossWeight) }}</strong> kg</span>
        </div>
      </div>
      <div class="packaging-actions">
        <button class="btn btn-info" @click="printInnerLabels">
          <span class="icon">🖨️</span>
          打印内标签
        </button>
        <button class="btn btn-success" @click="confirmPackaging">
          <span class="icon">📦</span>
          确认组包
        </button>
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

interface CoilItem {
  netWeight: number | null
  grossWeight: number | null
  tareWeight: number | null
}

interface ScannedCoil {
  weight: number
  barcode: string
}

interface MultiCombineForm {
  batchNo: string
  subBatchNo: string
  contractNo: string
  coilCount: number | null
  contractSpec: string
  barrelWeight: number | null
  alloyGrade: string
  alloyStatus: string
}

const form = reactive<MultiCombineForm>({
  batchNo: '',
  subBatchNo: '',
  contractNo: '',
  coilCount: null,
  contractSpec: '',
  barrelWeight: null,
  alloyGrade: '',
  alloyStatus: ''
})

const weighMode = ref<WeighMode>('floor')
const coilList = ref<CoilItem[]>([])
const scannedCoils = ref<ScannedCoil[]>([])

const combineWeight = reactive({
  forklift: null as number | null,
  floor: null as number | null
})

// 计算属性
const totalNetWeight = computed(() => {
  if (weighMode.value === 'forklift') {
    return scannedCoils.value.reduce((sum, c) => sum + c.weight, 0)
  }
  return coilList.value.reduce((sum, c) => sum + (c.netWeight || 0), 0)
})

const totalGrossWeight = computed(() => {
  return coilList.value.reduce((sum, c) => sum + (c.grossWeight || 0), 0)
})

const combineTotal = computed(() => {
  return (combineWeight.forklift || 0) + (combineWeight.floor || 0)
})

const avgWeight = computed(() => {
  const total = weighMode.value === 'combine' ? combineTotal.value : totalNetWeight.value
  if (coilList.value.length === 0) return 0
  return total / coilList.value.length
})

const canPackage = computed(() => {
  return coilList.value.length > 0 && totalNetWeight.value > 0
})

const isValid = computed(() => {
  return form.batchNo && coilList.value.length > 0 && totalNetWeight.value > 0
})

const emit = defineEmits<{
  weigh: []
  save: [data: any]
  reset: []
  printInnerLabels: [coils: CoilItem[]]
  confirmPackaging: [data: any]
}>()

const formatNumber = (val: number | null) => {
  if (val === null) return '0.00'
  return val.toFixed(2)
}

const updateCoilList = () => {
  const count = form.coilCount || 0
  const currentLength = coilList.value.length
  
  if (count > currentLength) {
    // 添加新卷
    for (let i = currentLength; i < count; i++) {
      coilList.value.push({
        netWeight: null,
        grossWeight: null,
        tareWeight: null
      })
    }
  } else if (count < currentLength) {
    // 移除多余卷
    coilList.value = coilList.value.slice(0, count)
  }
}

const calcCoilTare = (index: number) => {
  const coil = coilList.value[index]
  if (coil.grossWeight && coil.netWeight) {
    coil.tareWeight = Math.max(0, coil.grossWeight - coil.netWeight)
  }
}

const weighSingleCoil = (index: number) => {
  const coil = coilList.value[index]
  if (!coil.netWeight) {
    coil.netWeight = Math.random() * 1000 + 300
  } else {
    coil.grossWeight = (coil.netWeight || 0) + (Math.random() * 50 + 20)
    calcCoilTare(index)
  }
  emit('weigh')
}

const simulateForkliftScan = () => {
  const weight = Math.random() * 800 + 200
  scannedCoils.value.push({
    weight,
    barcode: `BC${Date.now()}`
  })
  // 同步更新线圈列表
  if (scannedCoils.value.length > coilList.value.length) {
    updateCoilList()
  }
  coilList.value[scannedCoils.value.length - 1].netWeight = weight
}

const removeScannedCoil = (index: number) => {
  scannedCoils.value.splice(index, 1)
}

const readCombineWeight = (type: 'forklift' | 'floor') => {
  const weight = Math.random() * coilList.value.length * 500 + 200
  if (type === 'forklift') {
    combineWeight.forklift = weight
  } else {
    combineWeight.floor = weight
  }
  // 分配重量到各卷
  distributeCombineWeight()
}

const distributeCombineWeight = () => {
  const total = combineTotal.value
  if (total === 0 || coilList.value.length === 0) return
  
  const avg = total / coilList.value.length
  coilList.value.forEach((coil, index) => {
    // 最后一卷取剩余值
    if (index === coilList.value.length - 1) {
      const used = coilList.value.slice(0, -1).reduce((sum, c) => sum + (c.netWeight || 0), 0)
      coil.netWeight = Math.round((total - used) * 100) / 100
    } else {
      coil.netWeight = Math.round(avg * 100) / 100
    }
    // 模拟毛重
    coil.grossWeight = (coil.netWeight || 0) + (Math.random() * 30 + 15)
    calcCoilTare(index)
  })
}

const handleWeigh = () => {
  if (weighMode.value === 'floor') {
    // 给第一个未称重的卷称重
    const index = coilList.value.findIndex(c => !c.netWeight)
    if (index >= 0) {
      weighSingleCoil(index)
    }
  } else if (weighMode.value === 'forklift') {
    simulateForkliftScan()
  } else {
    if (!combineWeight.forklift) {
      readCombineWeight('forklift')
    } else {
      readCombineWeight('floor')
    }
  }
}

const printInnerLabels = () => {
  emit('printInnerLabels', coilList.value)
}

const confirmPackaging = () => {
  emit('confirmPackaging', {
    batchNo: form.batchNo,
    coilCount: coilList.value.length,
    totalWeight: totalGrossWeight.value,
    coils: coilList.value
  })
}

const handleSave = () => {
  if (!isValid.value) return
  emit('save', {
    ...form,
    coils: coilList.value,
    mode: weighMode.value,
    totalNetWeight: totalNetWeight.value,
    totalGrossWeight: totalGrossWeight.value
  })
}

const handleReset = () => {
  form.batchNo = ''
  form.subBatchNo = ''
  form.contractNo = ''
  form.coilCount = null
  form.contractSpec = ''
  form.barrelWeight = null
  form.alloyGrade = ''
  form.alloyStatus = ''
  weighMode.value = 'floor'
  coilList.value = []
  scannedCoils.value = []
  combineWeight.forklift = null
  combineWeight.floor = null
  emit('reset')
}
</script>

<style scoped>
.weigh-form {
  padding: 16px;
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

/* 称重方式选择 */
.weigh-mode-section {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
  padding: 12px;
  background: #f5f5f5;
  border-radius: 4px;
}

.weigh-mode-section label {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.mode-options {
  display: flex;
  gap: 16px;
}

.mode-radio {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-size: 14px;
}

.mode-radio input[type="radio"] {
  cursor: pointer;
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

/* 多卷称重区域 */
.multi-weigh-section {
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 16px;
  margin: 20px 0;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-header h4 {
  margin: 0;
  font-size: 14px;
  color: #333;
}

.weigh-summary {
  display: flex;
  gap: 24px;
  font-size: 13px;
  color: #666;
}

.weigh-summary strong {
  color: #333;
}

/* 地磅模式 - 线圈列表 */
.coil-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.coil-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #fff;
  border-radius: 6px;
  border: 1px solid #dee2e6;
}

.coil-no {
  min-width: 60px;
  font-size: 13px;
  color: #666;
  font-weight: 500;
}

.coil-weights {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
}

.weight-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.weight-field label {
  font-size: 11px;
  color: #999;
}

.weight-field .form-input {
  width: 90px;
  text-align: center;
  padding: 4px 8px;
}

.weight-field.result {
  align-items: center;
}

.tare-value {
  font-size: 16px;
  font-weight: bold;
  color: #67c23a;
}

.weight-arrow {
  color: #adb5bd;
  font-weight: bold;
}

.btn-weigh-single {
  padding: 6px 12px;
  background: #409eff;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.btn-weigh-single:hover {
  background: #66b1ff;
}

/* 叉车称模式 */
.forklift-mode {
  text-align: center;
  padding: 24px;
}

.scan-instruction {
  margin-bottom: 16px;
}

.scan-icon {
  font-size: 48px;
}

.scan-instruction p {
  margin: 8px 0 0;
  color: #666;
  font-size: 14px;
}

.scanned-coils {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
  margin-bottom: 16px;
}

.scanned-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: #fff;
  border: 1px solid #dee2e6;
  border-radius: 4px;
}

.coil-tag {
  font-size: 12px;
  color: #666;
}

.scan-weight {
  font-weight: bold;
  color: #333;
}

.btn-remove {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: none;
  background: #f56c6c;
  color: #fff;
  cursor: pointer;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-scan-simulate {
  padding: 10px 24px;
  background: #ffc107;
  color: #212529;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

/* 组合模式 */
.combine-mode {
  padding: 24px;
}

.combine-inputs {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-bottom: 16px;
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
  min-width: 120px;
}

.combine-item.total {
  border-color: #67c23a;
  background: #f0f9eb;
}

.combine-item label {
  font-size: 12px;
  color: #666;
}

.combine-item .form-input {
  width: 100px;
  text-align: center;
  font-size: 16px;
  font-weight: bold;
}

.total-value {
  font-size: 24px;
  font-weight: bold;
  color: #67c23a;
}

.combine-plus, .combine-equals {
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
  font-size: 12px;
}

.distribute-hint {
  text-align: center;
  padding: 12px;
  background: #fff;
  border-radius: 4px;
  font-size: 13px;
  color: #666;
}

.distribute-hint strong {
  color: #67c23a;
  font-size: 16px;
}

.distribute-note {
  color: #999;
  font-size: 12px;
  margin-left: 8px;
}

/* 组包区域 */
.packaging-section {
  background: #f6ffed;
  border: 1px solid #b7eb8f;
  border-radius: 8px;
  padding: 16px;
  margin: 20px 0;
}

.packaging-section h4 {
  margin: 0 0 12px 0;
  color: #52c41a;
  font-size: 14px;
}

.packaging-info {
  display: flex;
  gap: 32px;
  margin-bottom: 16px;
  padding: 12px;
  background: #fff;
  border-radius: 4px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.info-item label {
  color: #666;
}

.info-item strong {
  color: #333;
  font-size: 16px;
}

.packaging-actions {
  display: flex;
  gap: 12px;
}

.packaging-actions .btn {
  padding: 8px 20px;
  border-radius: 4px;
  border: none;
  cursor: pointer;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.packaging-actions .btn-info {
  background: #1890ff;
  color: #fff;
}

.packaging-actions .btn-success {
  background: #52c41a;
  color: #fff;
}

.icon {
  font-size: 14px;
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

.form-actions .btn {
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

.form-actions .btn:disabled {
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
