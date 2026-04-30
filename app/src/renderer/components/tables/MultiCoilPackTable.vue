<template>
  <div class="table-container">
    <div class="table-header">
      <h3 class="table-title">多卷铝卷包装记录</h3>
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
            <th v-if="isColumnVisible('packageQuantity')">包装卷数</th>
            <th>状态</th>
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
            <td v-if="isColumnVisible('packageQuantity')">{{ row.packageQuantity }}</td>
            <td>
              <span :class="['status-tag', row.status]">{{ getStatusText(row.status) }}</span>
            </td>
            <td>
              <button class="btn-action" @click.stop="viewDetail(row)">明细</button>
              <button
                v-if="row.status === 'incomplete'"
                class="btn-action btn-continue"
                @click.stop="continuePack(row)"
              >继续</button>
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

onMounted(() => {
  localConfigStore.loadLocalConfig()
})

function isColumnVisible(fieldName: string): boolean {
  return localConfigStore.isFieldVisible('multiPack', fieldName)
}

// 模拟数据 - 多卷包装记录
interface MultiCoilPackRecord {
  id: string
  batchNo: string
  productionOrderNo: string
  specification: string  // 规格
  alloyGrade: string
  alloyTemper: string
  packageQuantity: number
  palletWeight: number
  packagingWeight: number
  totalWeight: number
  weighingDevice: string
  operator: string
  productionTeam: string
  weighingTime: string
  status: 'incomplete' | 'completed'
}

const mockData: MultiCoilPackRecord[] = [
  {
    id: '1',
    batchNo: 'MSH2401N35042',
    productionOrderNo: 'HT202401005',
    specification: '0.5×1200',
    alloyGrade: '1145',
    alloyTemper: 'O',
    packageQuantity: 6,
    palletWeight: 15,
    packagingWeight: 8,
    totalWeight: 3687.5,
    weighingDevice: '80号秤',
    operator: '张华',
    productionTeam: '包装甲班',
    weighingTime: '2024/1/18 15:20',
    status: 'incomplete',
  },
  {
    id: '2',
    batchNo: 'MSH2401N35043',
    productionOrderNo: 'HT202401006',
    specification: '0.7×1000',
    alloyGrade: '1060',
    alloyTemper: 'H24',
    packageQuantity: 4,
    palletWeight: 15,
    packagingWeight: 6,
    totalWeight: 2458.0,
    weighingDevice: '80号秤',
    operator: '张华',
    productionTeam: '包装甲班',
    weighingTime: '2024/1/18 14:10',
    status: 'incomplete',
  },
  {
    id: '3',
    batchNo: 'MSH2401N35044',
    productionOrderNo: 'HT202401007',
    specification: '0.3×800',
    alloyGrade: '1100',
    alloyTemper: 'H18',
    packageQuantity: 5,
    palletWeight: 15,
    packagingWeight: 7,
    totalWeight: 3072.5,
    weighingDevice: '80号秤',
    operator: '李明',
    productionTeam: '包装乙班',
    weighingTime: '2024/1/18 11:30',
    status: 'incomplete',
  },
  {
    id: '4',
    batchNo: 'MSD2401N00528',
    productionOrderNo: 'HT202401008',
    specification: '1.2×1500',
    alloyGrade: '5052',
    alloyTemper: 'H32',
    packageQuantity: 3,
    palletWeight: 18,
    packagingWeight: 5,
    totalWeight: 2156.0,
    weighingDevice: '75号秤',
    operator: '王伟',
    productionTeam: '包装丙班',
    weighingTime: '2024/1/17 16:45',
    status: 'incomplete',
  },
  {
    id: '5',
    batchNo: 'KJC2403N30755',
    productionOrderNo: 'HT202401009',
    specification: '0.8×1250',
    alloyGrade: '3003',
    alloyTemper: 'H14',
    packageQuantity: 8,
    palletWeight: 20,
    packagingWeight: 10,
    totalWeight: 4523.0,
    weighingDevice: '71号秤',
    operator: '赵强',
    productionTeam: '包装甲班',
    weighingTime: '2024/1/17 09:20',
    status: 'completed',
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

function getStatusText(status: string): string {
  return status === 'completed' ? '已完成' : '包装中'
}

function selectRow(id: string) {
  selectedRow.value = id
}

function handleQuery() {
  console.log('查询批号:', filterBatchNo.value)
}

function viewDetail(row: MultiCoilPackRecord) {
  console.log('查看明细:', row)
  emit('detail', row)
}

function continuePack(row: MultiCoilPackRecord) {
  console.log('继续包装:', row)
  emit('continue', row)
}

function handleDelete(row: MultiCoilPackRecord) {
  if (confirm(`确定要删除批号 "${row.batchNo}" 的记录吗？`)) {
    const index = mockData.findIndex(item => item.id === row.id)
    if (index !== -1) {
      mockData.splice(index, 1)
    }
    console.log('删除记录:', row)
  }
}

function handleDblClick(row: MultiCoilPackRecord) {
  emit('dblclick-row', row)
}

const emit = defineEmits<{
  detail: [record: MultiCoilPackRecord]
  continue: [record: MultiCoilPackRecord]
  dblclickRow: [record: MultiCoilPackRecord]
}>()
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

.status-tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 3px;
  font-size: 12px;
}

.status-tag.completed {
  background: #e6f7ff;
  color: #1890ff;
}

.status-tag.incomplete {
  background: #fff7e6;
  color: #fa8c16;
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
