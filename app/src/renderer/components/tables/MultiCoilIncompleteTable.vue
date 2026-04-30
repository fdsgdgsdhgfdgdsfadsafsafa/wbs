<template>
  <div class="table-container">
    <div class="table-header">
      <h3 class="table-title">多卷铝卷未完记录</h3>
      <div class="filter-bar">
        <label>批号：</label>
        <input v-model="filterBatchNo" type="text" class="filter-input" placeholder="输入批号查询" />
        <button class="btn-query" @click="handleQuery">查询</button>
      </div>
    </div>
    <div class="table-wrapper">
      <table class="data-table">
        <thead>
          <tr>
            <th>序号</th>
            <th v-if="isColumnVisible('batchNo')">批号</th>
            <th v-if="isColumnVisible('productionOrderNo')">合同号</th>
            <th>规格</th>
            <th v-if="isColumnVisible('alloyGrade')">合金牌号</th>
            <th v-if="isColumnVisible('alloyTemper')">合金状态</th>
            <th>卷数</th>
            <th>总净重</th>
            <th>总毛重</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(row, index) in filteredData"
            :key="row.id"
            :class="{ selected: selectedRow === row.id, highlight: index % 2 === 1 }"
            @click="selectRow(row.id)"
            @dblclick="handleDblClick(row)"
          >
            <td>{{ index + 1 }}</td>
            <td v-if="isColumnVisible('batchNo')">{{ row.batchNo }}</td>
            <td v-if="isColumnVisible('productionOrderNo')">{{ row.productionOrderNo }}</td>
            <td>{{ row.specification }}</td>
            <td v-if="isColumnVisible('alloyGrade')">{{ row.alloyGrade }}</td>
            <td v-if="isColumnVisible('alloyTemper')">{{ row.alloyTemper }}</td>
            <td>{{ row.coilCount }}</td>
            <td>{{ formatNumber(row.totalNetWeight) }}</td>
            <td>{{ formatNumber(row.totalGrossWeight) }}</td>
            <td>
              <button class="btn-action" @click.stop="viewDetail(row)">明细</button>
              <button class="btn-action btn-continue" @click.stop="continueWeigh(row)">继续</button>
              <button class="btn-delete" @click.stop="handleDelete(row)">删除</button>
            </td>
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

// 模拟数据 - 多卷未完记录
interface MultiCoilRecord {
  id: string
  batchNo: string
  productionOrderNo: string
  specification: string  // 规格
  alloyGrade: string
  alloyTemper: string
  productUse: string
  coilCount: number
  totalNetWeight: number
  totalGrossWeight: number
  weighingDevice: string
  operator: string
  productionTeam: string
  weighingTime: string
  status: 'incomplete' | 'completed'
}

const emit = defineEmits<{
  detail: [record: MultiCoilRecord]
  continue: [record: MultiCoilRecord]
  dblclickRow: [record: MultiCoilRecord]
}>()

onMounted(() => {
  localConfigStore.loadLocalConfig()
})

function isColumnVisible(fieldName: string): boolean {
  return localConfigStore.isFieldVisible('multiCoil', fieldName)
}

const mockData: MultiCoilRecord[] = [
  {
    id: '1',
    batchNo: 'MSH2401N35040',
    productionOrderNo: 'HT202401003',
    specification: '0.5×1200',
    alloyGrade: '8079',
    alloyTemper: 'O',
    productUse: '电缆包装',
    coilCount: 5,
    totalNetWeight: 5125.5,
    totalGrossWeight: 5265.5,
    weighingDevice: '75号秤',
    operator: '王伟',
    productionTeam: '包装丙班',
    weighingTime: '2024/1/18 10:30',
    status: 'incomplete',
  },
  {
    id: '2',
    batchNo: 'MSH2401N35041',
    productionOrderNo: 'HT202401004',
    specification: '0.7×1000',
    alloyGrade: '1235',
    alloyTemper: 'H18',
    productUse: '胶带箔',
    coilCount: 3,
    totalNetWeight: 3250.0,
    totalGrossWeight: 3334.0,
    weighingDevice: '75号秤',
    operator: '王伟',
    productionTeam: '包装丙班',
    weighingTime: '2024/1/18 09:15',
    status: 'incomplete',
  },
  {
    id: '3',
    batchNo: 'MSD2401N00528',
    productionOrderNo: 'HT202401008',
    specification: '1.2×1500',
    alloyGrade: '5052',
    alloyTemper: 'H32',
    productUse: '建材',
    coilCount: 4,
    totalNetWeight: 4320.0,
    totalGrossWeight: 4520.0,
    weighingDevice: '80号秤',
    operator: '张华',
    productionTeam: '包装甲班',
    weighingTime: '2024/1/17 16:45',
    status: 'incomplete',
  },
  {
    id: '4',
    batchNo: 'KJC2403N30755',
    productionOrderNo: 'HT202401009',
    specification: '0.8×1250',
    alloyGrade: '3003',
    alloyTemper: 'H14',
    productUse: '空调箔',
    coilCount: 6,
    totalNetWeight: 6523.0,
    totalGrossWeight: 6780.0,
    weighingDevice: '71号秤',
    operator: '赵强',
    productionTeam: '包装甲班',
    weighingTime: '2024/1/17 09:20',
    status: 'incomplete',
  },
  {
    id: '5',
    batchNo: 'GF2401N30077',
    productionOrderNo: 'HT202401010',
    specification: '0.6×900',
    alloyGrade: '3105',
    alloyTemper: 'H26',
    productUse: '装饰板',
    coilCount: 3,
    totalNetWeight: 2856.0,
    totalGrossWeight: 2950.0,
    weighingDevice: '80号秤',
    operator: '李明',
    productionTeam: '包装乙班',
    weighingTime: '2024/1/16 14:30',
    status: 'incomplete',
  },
]

const filterBatchNo = ref('')
const selectedRow = ref<string | null>(null)

const filteredData = computed(() => {
  if (!filterBatchNo.value) return mockData
  return mockData.filter((item) =>
    item.batchNo.toLowerCase().includes(filterBatchNo.value.toLowerCase())
  )
})

function formatNumber(value: number | null): string {
  return value !== null ? value.toFixed(2) : '-'
}

function selectRow(id: string) {
  selectedRow.value = id
}

function handleQuery() {
  console.log('查询批号:', filterBatchNo.value)
}

function viewDetail(row: MultiCoilRecord) {
  console.log('查看明细:', row)
  emit('detail', row)
}

function continueWeigh(row: MultiCoilRecord) {
  console.log('继续称重:', row)
  emit('continue', row)
}

function handleDelete(row: MultiCoilRecord) {
  if (confirm(`确定要删除批号 "${row.batchNo}" 的记录吗？`)) {
    const index = mockData.findIndex(item => item.id === row.id)
    if (index !== -1) {
      mockData.splice(index, 1)
    }
    console.log('删除记录:', row)
  }
}

function handleDblClick(row: MultiCoilRecord) {
  emit('dblclickRow', row)
}
</script>

<style scoped>
.table-container {
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
}

.table-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.filter-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.filter-bar label {
  color: #606266;
}

.filter-input {
  padding: 6px 10px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 13px;
  width: 150px;
}

.filter-input:focus {
  outline: none;
  border-color: #409eff;
}

.btn-query {
  padding: 6px 14px;
  background: #409eff;
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
}

.btn-query:hover {
  background: #66b1ff;
}

.table-wrapper {
  max-height: 300px;
  overflow-y: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.data-table th,
.data-table td {
  padding: 10px 12px;
  text-align: left;
  border-bottom: 1px solid #ebeef5;
}

.data-table th {
  background: #f5f7fa;
  color: #606266;
  font-weight: 600;
  position: sticky;
  top: 0;
}

.data-table tbody tr {
  cursor: pointer;
  transition: background 0.2s;
  user-select: none;
}

.data-table tbody tr:hover {
  background: #f5f7fa;
}

.data-table tbody tr.highlight {
  background: #fafafa;
}

.data-table tbody tr.selected {
  background: #ecf5ff;
}

.btn-action {
  padding: 4px 10px;
  background: #409eff;
  color: #fff;
  border: none;
  border-radius: 3px;
  font-size: 12px;
  cursor: pointer;
  margin-right: 6px;
}

.btn-action:hover {
  background: #66b1ff;
}

.btn-continue {
  background: #67c23a;
}

.btn-continue:hover {
  background: #85ce61;
}

.btn-delete {
  padding: 4px 10px;
  background: #f56c6c;
  color: #fff;
  border: none;
  border-radius: 3px;
  font-size: 12px;
  cursor: pointer;
  margin-right: 6px;
}

.btn-delete:hover {
  background: #f78989;
}
</style>
