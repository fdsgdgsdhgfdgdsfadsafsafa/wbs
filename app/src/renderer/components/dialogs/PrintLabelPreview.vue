<template>
  <div v-if="visible" class="dialog-overlay" @click.self="handleClose">
    <div class="dialog-content">
      <!-- 标题栏 -->
      <div class="dialog-header">
        <div class="header-left">
          <h3>打印标签</h3>
          <span class="template-name">{{ templateLabel }}</span>
        </div>
        <button class="btn-close" @click="handleClose">×</button>
      </div>

      <!-- 分页工具栏 -->
      <div class="toolbar">
        <button class="btn-tool" @click="goFirst">|◀ 首页</button>
        <button class="btn-tool" @click="goPrev">◀ 上一页</button>
        <input v-model.number="currentPage" type="number" class="page-input" min="1" :max="totalPages" />
        <span class="page-info">/ {{ totalPages }}</span>
        <button class="btn-tool" @click="goNext">下一页 ▶</button>
        <button class="btn-tool" @click="goLast">末页 ▶|</button>
        <button class="btn-print" @click="printViaClient">
          <span class="print-icon">🖨️</span> 打印客户端
        </button>
      </div>

      <!-- 报表预览区域 -->
      <div class="preview-container">
        <!-- 帆软未对接时显示占位信息 -->
        <div v-if="!fanruanConfigured" class="placeholder">
          <div class="placeholder-content">
            <h4>打印预览区域</h4>
            <p>帆软模板: <code>{{ templateCode }}.cpt</code></p>
            <p>状态: 待对接帆软平台</p>
            <div class="params-preview">
              <p>将要传递的参数:</p>
              <pre>{{ JSON.stringify(reportParams, null, 2) }}</pre>
            </div>
          </div>
        </div>

        <!-- 帆软对接后启用iframe -->
        <iframe
          v-else
          :src="fanruanUrl"
          class="report-frame"
          frameborder="0"
          scrolling="auto"
        />
      </div>

      </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ProductOutputForm, PrintLabelTemplate } from '../../types/productOutput'
import { PRINT_LABEL_OPTIONS } from '../../types/productOutput'

const props = defineProps<{
  visible: boolean
  reportData: ProductOutputForm | null
  templateCode: PrintLabelTemplate
}>()

const emit = defineEmits<{
  close: []
  save: [data: ProductOutputForm]
  linkContract: [data: ProductOutputForm]
}>()

// 帆软配置（暂时false，对接后改为true）
const fanruanConfigured = ref(false)
const fanruanBaseUrl = 'http://localhost:8080/webroot/decision/view/report'

// 分页状态
const currentPage = ref(1)
const totalPages = ref(2)

// 计算模板显示名称
const templateLabel = computed(() => {
  const opt = PRINT_LABEL_OPTIONS.find(o => o.value === props.templateCode)
  return opt?.label || props.templateCode
})

// 计算帆软URL
const fanruanUrl = computed(() => {
  if (!fanruanConfigured.value || !props.reportData) return ''
  
  const params = new URLSearchParams({
    viewlet: `${props.templateCode}.cpt`,
    __bypageselector__: 'false',
    op: 'view',
    batchNo: props.reportData.batchNo || '',
    packageBatchNo: props.reportData.packageBatchNo || '',
    productName: props.reportData.productName || '',
    alloyGrade: props.reportData.alloyGrade || '',
    alloyTemper: props.reportData.alloyTemper || '',
    specification: props.reportData.labelSpecification || '',
    coilCount: String(props.reportData.packageQuantity || ''),
    netWeight: String(props.reportData.netWeight || ''),
    grossWeight: String(props.reportData.grossWeight || ''),
    packingDate: props.reportData.productionDate || '',
  })
  
  return `${fanruanBaseUrl}?${params.toString()}`
})

// 报表参数预览
const reportParams = computed(() => {
  if (!props.reportData) return {}
  return {
    viewlet: `${props.templateCode}.cpt`,
    batchNo: props.reportData.batchNo,
    packageBatchNo: props.reportData.packageBatchNo,
    productName: props.reportData.productName,
    alloyGrade: props.reportData.alloyGrade,
    alloyTemper: props.reportData.alloyTemper,
    specification: props.reportData.labelSpecification,
    coilCount: props.reportData.packageQuantity,
    netWeight: props.reportData.netWeight,
    grossWeight: props.reportData.grossWeight,
    packingDate: props.reportData.productionDate,
  }
})

// 分页操作
const goFirst = () => { currentPage.value = 1 }
const goPrev = () => { if (currentPage.value > 1) currentPage.value-- }
const goNext = () => { if (currentPage.value < totalPages.value) currentPage.value++ }
const goLast = () => { currentPage.value = totalPages.value }

// 打印客户端
const printViaClient = () => {
  if (fanruanConfigured.value) {
    console.log('调用帆软打印客户端:', fanruanUrl.value)
  } else {
    console.log('浏览器打印预览')
    window.print()
  }
}

const handleClose = () => {
  emit('close')
}

const handleSave = () => {
  if (props.reportData) {
    emit('save', props.reportData)
  }
}

const linkContract = () => {
  if (props.reportData) {
    emit('linkContract', props.reportData)
  }
}
</script>

<style scoped>
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.dialog-content {
  background: #fff;
  border-radius: 4px;
  width: 900px;
  height: 750px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #e0e0e0;
  background: #f5f5f5;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.dialog-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.template-name {
  font-size: 13px;
  color: #666;
}

.btn-close {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: #f0f0f0;
  border-bottom: 1px solid #e0e0e0;
}

.btn-tool {
  padding: 4px 12px;
  font-size: 12px;
  border: 1px solid #ccc;
  background: #fff;
  cursor: pointer;
  border-radius: 3px;
}

.btn-tool:hover {
  background: #e6e6e6;
}

.page-input {
  width: 40px;
  padding: 4px;
  text-align: center;
  border: 1px solid #ccc;
  border-radius: 3px;
}

.page-info {
  font-size: 13px;
  color: #666;
}

.btn-print {
  margin-left: auto;
  padding: 4px 12px;
  font-size: 12px;
  border: 1px solid #ccc;
  background: #fff;
  cursor: pointer;
  border-radius: 3px;
  color: #c00;
  display: flex;
  align-items: center;
  gap: 4px;
}

.print-icon {
  font-size: 14px;
}

.preview-container {
  flex: 1;
  overflow: auto;
  padding: 16px;
  background: #fafafa;
}

.placeholder {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.placeholder-content {
  text-align: center;
  padding: 40px;
  background: #fff;
  border: 2px dashed #ccc;
  border-radius: 8px;
  min-width: 750px;
  min-height: 550px;
}

.placeholder-content h4 {
  margin: 0 0 16px 0;
  color: #333;
}

.placeholder-content p {
  margin: 8px 0;
  color: #666;
}

.placeholder-content code {
  background: #f0f0f0;
  padding: 2px 6px;
  border-radius: 3px;
  font-family: monospace;
}

.params-preview {
  margin-top: 20px;
  text-align: left;
}

.params-preview pre {
  background: #f5f5f5;
  padding: 12px;
  border-radius: 4px;
  font-size: 12px;
  max-height: 200px;
  overflow: auto;
  text-align: left;
}

.report-frame {
  width: 100%;
  height: 100%;
  min-height: 500px;
}
</style>
