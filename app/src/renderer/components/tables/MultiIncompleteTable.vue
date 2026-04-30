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
            <th>称重时间</th>
            <th>批号</th>
            <th>小批号</th>
            <th>合金牌号</th>
            <th>合金状态</th>
            <th>合同编号</th>
            <th>规格型号</th>
            <th>净重</th>
            <th>毛重</th>
            <th>皮重</th>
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
            @dblclick.prevent="handleDblClick(row)"
          >
            <td>{{ index + 1 }}</td>
            <td>{{ row.weighTime }}</td>
            <td>{{ row.batchNo }}</td>
            <td>{{ row.subBatchNo }}</td>
            <td>{{ row.alloyGrade }}</td>
            <td>{{ row.alloyStatus }}</td>
            <td>{{ row.contractNo }}</td>
            <td>{{ row.specification }}</td>
            <td>{{ formatNumber(row.netWeight) }}</td>
            <td>{{ formatNumber(row.grossWeight) }}</td>
            <td>{{ formatNumber(row.tareWeight) }}</td>
            <td>{{ row.deviceName }}</td>
            <td>{{ row.operator }}</td>
            <td>{{ row.team }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

/** 与多卷铝卷包装表单 addRecord 一致，供工作台联动 */
export interface MultiPackRowPayload {
  batchNo: string
  productionOrderNo: string
  specification: string
  alloyGrade: string
  alloyTemper: string
}

const emit = defineEmits<{
  dblclickRow: [payload: MultiPackRowPayload]
}>()

interface MultiRecord {
  id: string
  weighTime: string
  batchNo: string
  subBatchNo: string
  alloyGrade: string
  alloyStatus: string
  contractNo: string
  specification: string
  netWeight: number
  grossWeight: number
  tareWeight: number
  deviceName: string
  operator: string
  team: string
}

// 模拟数据
const mockData: MultiRecord[] = [
  {
    id: '1',
    weighTime: '2024/1/19 4:31',
    batchNo: 'MSH2401N35154',
    subBatchNo: '15/16',
    alloyGrade: '3004',
    alloyStatus: 'OT',
    contractNo: 'MSLB2312...',
    specification: '0.1440*660.00*C',
    netWeight: 1388.00,
    grossWeight: 1439.00,
    tareWeight: 51.00,
    deviceName: '75号秤',
    operator: '何国章',
    team: ''
  },
  {
    id: '2',
    weighTime: '2024/1/19 4:18',
    batchNo: 'MSH2401N35033',
    subBatchNo: '11',
    alloyGrade: '3004',
    alloyStatus: 'OT',
    contractNo: 'KJ3W2312...',
    specification: '0.1*665*C',
    netWeight: 479.00,
    grossWeight: 0,
    tareWeight: 0,
    deviceName: '80号秤',
    operator: '张林祥',
    team: ''
  },
  {
    id: '3',
    weighTime: '2024/1/19 4:16',
    batchNo: 'MSH2401N35033',
    subBatchNo: '10',
    alloyGrade: '3004',
    alloyStatus: 'OT',
    contractNo: 'KJ3W2312...',
    specification: '0.1*665*C',
    netWeight: 597.00,
    grossWeight: 0,
    tareWeight: 0,
    deviceName: '80号秤',
    operator: '张林祥',
    team: ''
  },
  {
    id: '4',
    weighTime: '2024/1/19 4:14',
    batchNo: 'MSH2401N35033',
    subBatchNo: '9',
    alloyGrade: '3004',
    alloyStatus: 'OT',
    contractNo: 'KJ3W2312...',
    specification: '0.1*665*C',
    netWeight: 596.00,
    grossWeight: 0,
    tareWeight: 0,
    deviceName: '80号秤',
    operator: '张林祥',
    team: ''
  },
  {
    id: '5',
    weighTime: '2024/1/19 4:10',
    batchNo: 'MSH2401N35033',
    subBatchNo: '8',
    alloyGrade: '3004',
    alloyStatus: 'OT',
    contractNo: 'KJ3W2312...',
    specification: '0.1*665*C',
    netWeight: 534.00,
    grossWeight: 0,
    tareWeight: 0,
    deviceName: '80号秤',
    operator: '张林祥',
    team: ''
  },
  {
    id: '6',
    weighTime: '2024/1/19 4:08',
    batchNo: 'MSH2401N35033',
    subBatchNo: '7',
    alloyGrade: '3004',
    alloyStatus: 'OT',
    contractNo: 'KJ3W2312...',
    specification: '0.1*665*C',
    netWeight: 534.00,
    grossWeight: 0,
    tareWeight: 0,
    deviceName: '80号秤',
    operator: '张林祥',
    team: ''
  },
  {
    id: '7',
    weighTime: '2024/1/19 4:05',
    batchNo: 'MSH2401N35033',
    subBatchNo: '6',
    alloyGrade: '3004',
    alloyStatus: 'OT',
    contractNo: 'KJ3W2312...',
    specification: '0.1*665*C',
    netWeight: 608.00,
    grossWeight: 0,
    tareWeight: 0,
    deviceName: '80号秤',
    operator: '张林祥',
    team: ''
  },
  {
    id: '8',
    weighTime: '2024/1/19 4:04',
    batchNo: 'MSH2401N35033',
    subBatchNo: '5',
    alloyGrade: '3004',
    alloyStatus: 'OT',
    contractNo: 'KJ3W2312...',
    specification: '0.1*665*C',
    netWeight: 607.00,
    grossWeight: 0,
    tareWeight: 0,
    deviceName: '80号秤',
    operator: '张林祥',
    team: ''
  },
  {
    id: '9',
    weighTime: '2024/1/19 4:00',
    batchNo: 'MSH2401N35036',
    subBatchNo: '14',
    alloyGrade: '3004',
    alloyStatus: '0',
    contractNo: 'KJ3W2311...',
    specification: '0.05*631*C',
    netWeight: 374.00,
    grossWeight: 0,
    tareWeight: 0,
    deviceName: '80号秤',
    operator: '张林祥',
    team: ''
  },
  {
    id: '10',
    weighTime: '2024/1/19 3:58',
    batchNo: 'MSH2401N35036',
    subBatchNo: '13',
    alloyGrade: '3004',
    alloyStatus: '0',
    contractNo: 'KJ3W2311...',
    specification: '0.05*631*C',
    netWeight: 374.00,
    grossWeight: 0,
    tareWeight: 0,
    deviceName: '80号秤',
    operator: '张林祥',
    team: ''
  }
]

const filterDevice = ref('')
const filterBatchNo = ref('')
const selectedRow = ref<string | null>(null)

const filteredData = computed(() => {
  return mockData.filter(row => {
    const matchDevice = !filterDevice.value || row.deviceName === filterDevice.value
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

function handleDblClick(row: MultiRecord) {
  if (!row.batchNo) return
  emit('dblclickRow', {
    batchNo: row.batchNo,
    productionOrderNo: row.contractNo || '',
    specification: row.specification || '',
    alloyGrade: row.alloyGrade || '',
    alloyTemper: row.alloyStatus || ''
  })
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
