<template>
  <div class="table-container">
    <div class="filter-bar">
      <label>称重设备：</label>
      <select v-model="filterDevice" class="filter-select">
        <option value="">全部</option>
        <option value="1号秤">1号秤</option>
        <option value="31号秤">31号秤</option>
        <option value="71号秤">71号秤</option>
        <option value="75号秤">75号秤</option>
        <option value="80号秤">80号秤</option>
      </select>
      <label style="margin-left: 16px;">批号：</label>
      <input v-model="filterBatchNo" type="text" class="filter-input" placeholder="输入批号查询" />
      <button class="btn-query" @click="handleQuery">查询</button>
    </div>
    <div class="table-wrapper">
      <table class="data-table">
        <thead>
          <tr>
            <th>序号</th>
            <th v-if="isColumnVisible('weighingTime')">称重时间</th>
            <th v-if="isColumnVisible('batchNo')">批号</th>
            <th v-if="isColumnVisible('subBatchNo')">小批号</th>
            <th v-if="isColumnVisible('alloyGrade')">合金牌号</th>
            <th v-if="isColumnVisible('alloyTemper')">合金状态</th>
            <th v-if="isColumnVisible('productionOrderNo')">合同号</th>
            <th v-if="isColumnVisible('labelSpecification')">标签规格</th>
            <th v-if="isColumnVisible('netWeight')">净重</th>
            <th v-if="isColumnVisible('grossWeight')">毛重</th>
            <th v-if="isColumnVisible('tareWeight')">皮重</th>
            <th>称重设备</th>
            <th>操作员</th>
            <th>班组</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(row, index) in filteredData"
            :key="row.id"
            :class="{ 'selected': selectedRow === row.id, 'highlight': index % 2 === 1 }"
            @click="selectRow(row.id)"
          >
            <td>{{ index + 1 }}</td>
            <td v-if="isColumnVisible('weighingTime')">{{ row.weighingTime }}</td>
            <td v-if="isColumnVisible('batchNo')">{{ row.batchNo }}</td>
            <td v-if="isColumnVisible('subBatchNo')">{{ row.subBatchNo }}</td>
            <td v-if="isColumnVisible('alloyGrade')">{{ row.alloyGrade }}</td>
            <td v-if="isColumnVisible('alloyTemper')">{{ row.alloyTemper }}</td>
            <td v-if="isColumnVisible('productionOrderNo')">{{ row.productionOrderNo }}</td>
            <td v-if="isColumnVisible('labelSpecification')">{{ row.labelSpecification }}</td>
            <td v-if="isColumnVisible('netWeight')">{{ formatNumber(row.netWeight) }}</td>
            <td v-if="isColumnVisible('grossWeight')">{{ formatNumber(row.grossWeight) }}</td>
            <td v-if="isColumnVisible('tareWeight')">{{ formatNumber(row.tareWeight) }}</td>
            <td>{{ row.weighingDevice }}</td>
            <td>{{ row.operator }}</td>
            <td>{{ row.productionTeam }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useLocalConfig } from '../../composables/useLocalConfig'

const localConfigStore = useLocalConfig()

onMounted(() => {
  localConfigStore.loadLocalConfig()
})

function isColumnVisible(fieldName: string): boolean {
  return localConfigStore.isFieldVisible('sheet', fieldName)
}

interface CompletedRecord {
  id: string
  weighingTime: string
  batchNo: string
  subBatchNo: string
  alloyGrade: string
  alloyTemper: string
  productionOrderNo: string
  labelSpecification: string
  netWeight: number
  grossWeight: number
  tareWeight: number
  weighingDevice: string
  operator: string
  productionTeam: string
}

// 模拟数据 - 已完成记录
const mockData: CompletedRecord[] = [
  {
    id: '1',
    weighingTime: '2024/1/18 16:30',
    batchNo: 'MSH2401N35033',
    subBatchNo: '4',
    alloyGrade: '3004',
    alloyTemper: 'OT',
    productionOrderNo: 'KJ3W2312...',
    labelSpecification: '0.1*665*C',
    netWeight: 612.00,
    grossWeight: 663.00,
    tareWeight: 51.00,
    weighingDevice: '80号秤',
    operator: '张林祥',
    productionTeam: '包装甲班'
  },
  {
    id: '2',
    weighingTime: '2024/1/18 16:25',
    batchNo: 'MSH2401N35033',
    subBatchNo: '3',
    alloyGrade: '3004',
    alloyTemper: 'OT',
    productionOrderNo: 'KJ3W2312...',
    labelSpecification: '0.1*665*C',
    netWeight: 598.00,
    grossWeight: 649.00,
    tareWeight: 51.00,
    weighingDevice: '80号秤',
    operator: '张林祥',
    productionTeam: '包装甲班'
  },
  {
    id: '3',
    weighingTime: '2024/1/18 16:20',
    batchNo: 'MSH2401N35033',
    subBatchNo: '2',
    alloyGrade: '3004',
    alloyTemper: 'OT',
    productionOrderNo: 'KJ3W2312...',
    labelSpecification: '0.1*665*C',
    netWeight: 605.00,
    grossWeight: 656.00,
    tareWeight: 51.00,
    weighingDevice: '80号秤',
    operator: '张林祥',
    productionTeam: '包装甲班'
  },
  {
    id: '4',
    weighingTime: '2024/1/18 16:15',
    batchNo: 'MSH2401N35033',
    subBatchNo: '1',
    alloyGrade: '3004',
    alloyTemper: 'OT',
    productionOrderNo: 'KJ3W2312...',
    labelSpecification: '0.1*665*C',
    netWeight: 599.00,
    grossWeight: 650.00,
    tareWeight: 51.00,
    weighingDevice: '80号秤',
    operator: '张林祥',
    productionTeam: '包装甲班'
  }
]

const filterDevice = ref('')
const filterBatchNo = ref('')
const selectedRow = ref<string | null>(null)

const filteredData = computed(() => {
  return mockData.filter(row => {
    const matchDevice = !filterDevice.value || row.weighingDevice === filterDevice.value
    const matchBatch = !filterBatchNo.value || row.batchNo.includes(filterBatchNo.value)
    return matchDevice && matchBatch
  })
})

const formatNumber = (val: number) => {
  return val.toFixed(2)
}

const selectRow = (id: string) => {
  selectedRow.value = id
}

const handleQuery = () => {
  // 查询逻辑已在computed中实现
}
</script>

<style scoped>
.table-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.filter-bar {
  padding: 8px 16px;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-bar label {
  font-size: 13px;
  color: #555;
}

.filter-select {
  padding: 4px 8px;
  border: 1px solid #ccc;
  border-radius: 3px;
  font-size: 13px;
  min-width: 100px;
}

.filter-input {
  padding: 4px 8px;
  border: 1px solid #ccc;
  border-radius: 3px;
  font-size: 13px;
  width: 150px;
}

.btn-query {
  padding: 4px 16px;
  background: #f0f0f0;
  border: 1px solid #ccc;
  border-radius: 3px;
  cursor: pointer;
  font-size: 13px;
  margin-left: 8px;
}

.btn-query:hover {
  background: #e0e0e0;
}

.table-wrapper {
  flex: 1;
  overflow: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.data-table th,
.data-table td {
  padding: 8px 6px;
  text-align: center;
  border: 1px solid #e0e0e0;
  white-space: nowrap;
}

.data-table th {
  background: #f5f5f5;
  font-weight: 500;
  color: #333;
  position: sticky;
  top: 0;
  z-index: 1;
}

.data-table tbody tr {
  cursor: pointer;
}

.data-table tbody tr:hover {
  background: #f0f8ff;
}

.data-table tbody tr.selected {
  background: #3399ff !important;
  color: #fff;
}

.data-table tbody tr.highlight {
  background: #fafafa;
}

.data-table tbody tr.highlight:hover {
  background: #f0f8ff;
}
</style>
