<template>
  <div class="weighing-view">
    <!-- 顶部标题栏 -->
    <MainHeader />

    <!-- 主体内容 -->
    <div class="main-content">
      <!-- 左侧操作栏 -->
      <SideActionBar
        :current-device="currentDevice"
        :is-connected="isConnected"
        @weigh="handleWeigh"
        @save="handleSave"
        @reset="handleReset"
        @print="handlePrint"
        @query="handleQuery"
      />

      <!-- 中间内容区 -->
      <div class="center-area">
        <!-- Tab 栏 -->
        <div class="tab-bar">
          <button
            v-for="tab in store.availableTabs"
            :key="tab.key"
            type="button"
            :class="['tab-btn', { active: store.currentTab === tab.key }]"
            @click="switchTab(tab.key)"
          >
            {{ tab.label }}
          </button>
        </div>

        <!-- 表单内容 -->
        <div class="form-container">
          <!-- 铝板称重 -->
          <SheetWeighForm
            v-if="store.currentTab === 'sheet'"
            ref="sheetFormRef"
          />
          <!-- 铝卷称重 -->
          <CoilWeighForm
            v-else-if="store.currentTab === 'coil'"
            ref="coilFormRef"
          />
          <!-- 多卷铝卷称重 -->
          <MultiCoilWeighForm
            v-else-if="store.currentTab === 'multiCoil'"
            ref="multiCoilFormRef"
          />
          <!-- 多卷铝卷包装 -->
          <MultiCoilPackForm
            v-else-if="store.currentTab === 'multiPack'"
            ref="multiPackFormRef"
          />
        </div>

        <!-- 记录表格 -->
        <div class="table-container">
          <!-- 铝板未完记录 -->
          <SheetIncompleteTable
            v-if="store.currentTab === 'sheet'"
            @continue="handleContinueRecord"
          />
          <!-- 铝卷未完记录 -->
          <CoilIncompleteTable
            v-else-if="store.currentTab === 'coil'"
            @continue="handleContinueCoilRecord"
          />
          <!-- 多卷铝卷未完记录 -->
          <MultiCoilIncompleteTable
            v-else-if="store.currentTab === 'multiCoil'"
            @continue="handleContinueMultiCoilRecord"
            @detail="handleViewMultiCoilDetail"
            @dblclickRow="handleMultiCoilDblClick"
          />
          <!-- 多卷包装记录 -->
          <MultiCoilIncompleteTable
            v-else-if="store.currentTab === 'multiPack'"
            @continue="handleContinueMultiPack"
            @detail="handleViewMultiPackDetail"
            @dblclickRow="handleMultiPackDblClick"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { useWeighingConfigStore } from '../stores/weighingConfig'
import MainHeader from '../components/layout/MainHeader.vue'
import SideActionBar from '../components/layout/SideActionBar.vue'
import SheetWeighForm from '../components/forms/SheetWeighForm.vue'
import CoilWeighForm from '../components/forms/CoilWeighForm.vue'
import MultiCoilWeighForm from '../components/forms/MultiCoilWeighForm.vue'
import MultiCoilPackForm from '../components/forms/MultiCoilPackForm.vue'
import SheetIncompleteTable from '../components/tables/SheetIncompleteTable.vue'
import CoilIncompleteTable from '../components/tables/CoilIncompleteTable.vue'
import MultiCoilIncompleteTable from '../components/tables/MultiCoilIncompleteTable.vue'
import MultiCoilPackTable from '../components/tables/MultiCoilPackTable.vue'
import type { WeighingTabType, SheetWeighingRecord, CoilWeighingRecord } from '../types/weighing'

const store = useWeighingConfigStore()
const sheetFormRef = ref<InstanceType<typeof SheetWeighForm> | null>(null)
const coilFormRef = ref<InstanceType<typeof CoilWeighForm> | null>(null)
const multiCoilFormRef = ref<InstanceType<typeof MultiCoilWeighForm> | null>(null)
const multiPackFormRef = ref<InstanceType<typeof MultiCoilPackForm> | null>(null)

// 设备状态
const currentDevice = ref('80号秤')
const isConnected = ref(true)

// 初始化
onMounted(() => {
  store.init()
})

// 切换 Tab
function switchTab(tabKey: WeighingTabType) {
  store.switchTab(tabKey)
}

// 称取重量
function handleWeigh() {
  console.log('称取重量')
  const mockWeight = Math.random() * 1000 + 500
  const weight = parseFloat(mockWeight.toFixed(2))

  switch (store.currentTab) {
    case 'sheet':
      sheetFormRef.value?.setWeight('gross', weight)
      break
    case 'coil':
      coilFormRef.value?.setWeight('gross', weight)
      break
    default:
      console.log('当前Tab不支持称重:', store.currentTab)
  }
}

// 保存数据
function handleSave() {
  let formData = null

  switch (store.currentTab) {
    case 'sheet':
      formData = sheetFormRef.value?.getFormData()
      break
    case 'coil':
      formData = coilFormRef.value?.getFormData()
      break
    case 'multiCoil':
      formData = multiCoilFormRef.value?.getFormData()
      break
    case 'multiPack':
      formData = multiPackFormRef.value?.getFormData()
      break
  }

  console.log('保存数据:', formData)
}

// 重置表单
function handleReset() {
  console.log('重置表单')

  switch (store.currentTab) {
    case 'sheet':
      sheetFormRef.value?.resetForm()
      break
    case 'coil':
      coilFormRef.value?.resetForm()
      break
    case 'multiCoil':
      multiCoilFormRef.value?.resetForm()
      break
    case 'multiPack':
      multiPackFormRef.value?.resetForm()
      break
  }
}

// 打印标签
function handlePrint() {
  console.log('打印标签')
}

// 查询记录
function handleQuery() {
  console.log('查询记录')
}

// 继续铝板记录
function handleContinueRecord(record: SheetWeighingRecord) {
  console.log('继续铝板记录:', record)
}

// 继续铝卷记录
function handleContinueCoilRecord(record: CoilWeighingRecord) {
  console.log('继续铝卷记录:', record)
}

// 继续多卷称重记录
function handleContinueMultiCoilRecord(record: unknown) {
  console.log('继续多卷称重记录:', record)
}

// 查看多卷称重明细
function handleViewMultiCoilDetail(record: unknown) {
  console.log('查看多卷称重明细:', record)
}

// 继续多卷包装
function handleContinueMultiPack(record: unknown) {
  console.log('继续多卷包装:', record)
}

// 查看多卷包装明细
function handleViewMultiPackDetail(record: unknown) {
  console.log('查看多卷包装明细:', record)
}

type IncompleteRowForPack = {
  batchNo: string
  productionOrderNo?: string
  specification?: string
  alloyGrade?: string
  alloyTemper?: string
}

/** 未完记录双击：批号进包装「批号列表」，其余字段写入包装表单（包装 Tab 未挂载时需先切换） */
async function fillMultiPackFromIncompleteRow(record: IncompleteRowForPack) {
  if (!record.batchNo || !store.isTabVisible('multiPack')) return
  if (store.currentTab !== 'multiPack') {
    store.switchTab('multiPack')
    await nextTick()
  }
  const payload = {
    batchNo: record.batchNo,
    productionOrderNo: record.productionOrderNo || '',
    specification: record.specification || '',
    alloyGrade: record.alloyGrade || '',
    alloyTemper: record.alloyTemper || ''
  }
  multiPackFormRef.value?.addRecord(payload)
}

function handleMultiPackDblClick(record: IncompleteRowForPack) {
  void fillMultiPackFromIncompleteRow(record)
}

function handleMultiCoilDblClick(record: IncompleteRowForPack) {
  void fillMultiPackFromIncompleteRow(record)
}
</script>

<style scoped>
.weighing-view {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f0f2f5;
}

.main-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.center-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 16px;
  gap: 16px;
}

.tab-bar {
  display: flex;
  gap: 4px;
  background: #fff;
  padding: 4px;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
}

.tab-btn {
  padding: 10px 24px;
  border: none;
  background: transparent;
  color: #606266;
  font-size: 14px;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s;
}

.tab-btn:hover {
  background: #f5f7fa;
  color: #409eff;
}

.tab-btn.active {
  background: #409eff;
  color: #fff;
  font-weight: 500;
}

.form-container {
  flex: 1;
  background: #fff;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
  overflow: auto;
}

.table-container {
  height: 280px;
  background: #fff;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
  overflow: hidden;
}

.placeholder,
.placeholder-table {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #909399;
  font-size: 14px;
}

.placeholder-table {
  height: 280px;
}
</style>
