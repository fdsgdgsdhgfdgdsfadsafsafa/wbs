<template>
  <div class="weighing-settings">
    <h2>称重系统配置</h2>

    <!-- 厂区选择 -->
    <div class="setting-section">
      <h3>1. 选择厂区</h3>
      <div class="factory-select">
        <label class="required">当前厂区：</label>
        <select v-model="selectedFactoryId" @change="onFactoryChange">
          <option
            v-for="factory in store.config.factories"
            :key="factory.factoryId"
            :value="factory.factoryId"
          >
            {{ factory.factoryName }}
          </option>
        </select>
      </div>
    </div>

    <!-- Tab 可见性配置 -->
    <div class="setting-section">
      <h3>2. 功能模块配置</h3>
      <div class="toggle-list">
        <div v-for="tab in currentFactory.tabs" :key="tab.key" class="toggle-item">
          <label class="toggle-label">
            <input type="checkbox" v-model="tab.visible" @change="updateTabConfig" />
            <span>{{ tab.label }}</span>
          </label>
        </div>
      </div>
    </div>

    <!-- 铝板称重字段配置 -->
    <div class="setting-section">
      <h3>3. 铝板称重字段配置</h3>
      <p class="section-desc">勾选需要显示的字段</p>
      <div class="field-grid">
        <div
          v-for="(label, key) in sheetFieldLabels"
          :key="key"
          class="field-item"
        >
          <label class="field-label">
            <input
              type="checkbox"
              :checked="localConfigStore.isFieldVisible('sheet', key)"
              @change="(e: Event) => updateLocalFieldVisibility('sheet', key, (e.target as HTMLInputElement).checked)"
            />
            <span>{{ label }}</span>
          </label>
        </div>
      </div>
    </div>

    <!-- 铝卷称重字段配置 -->
    <div class="setting-section">
      <h3>4. 铝卷称重字段配置</h3>
      <p class="section-desc">勾选需要显示的字段</p>
      <div class="field-grid">
        <div
          v-for="(label, key) in coilFieldLabels"
          :key="key"
          class="field-item"
        >
          <label class="field-label">
            <input
              type="checkbox"
              :checked="localConfigStore.isFieldVisible('coil', key)"
              @change="(e: Event) => updateLocalFieldVisibility('coil', key, (e.target as HTMLInputElement).checked)"
            />
            <span>{{ label }}</span>
          </label>
        </div>
      </div>
    </div>

    <!-- 多卷铝卷称重字段配置 -->
    <div class="setting-section">
      <h3>5. 多卷铝卷称重字段配置</h3>
      <p class="section-desc">勾选需要显示的字段</p>
      <div class="field-grid">
        <div
          v-for="(label, key) in multiCoilFieldLabels"
          :key="key"
          class="field-item"
        >
          <label class="field-label">
            <input
              type="checkbox"
              :checked="localConfigStore.isFieldVisible('multiCoil', key)"
              @change="(e: Event) => updateLocalFieldVisibility('multiCoil', key, (e.target as HTMLInputElement).checked)"
            />
            <span>{{ label }}</span>
          </label>
        </div>
      </div>
    </div>

    <!-- 多卷铝卷包装字段配置 -->
    <div class="setting-section">
      <h3>6. 多卷铝卷包装字段配置</h3>
      <p class="section-desc">勾选需要显示的字段</p>
      <div class="field-grid">
        <div
          v-for="(label, key) in multiPackFieldLabels"
          :key="key"
          class="field-item"
        >
          <label class="field-label">
            <input
              type="checkbox"
              :checked="localConfigStore.isFieldVisible('multiPack', key)"
              @change="(e: Event) => updateLocalFieldVisibility('multiPack', key, (e.target as HTMLInputElement).checked)"
            />
            <span>{{ label }}</span>
          </label>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="setting-actions">
      <button class="btn btn-primary" @click="saveSettings">
        <span class="icon">💾</span>
        保存配置
      </button>
      <button class="btn btn-warning" @click="resetToDefault">
        <span class="icon">↺</span>
        恢复默认
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useWeighingConfigStore } from '../stores/weighingConfig'
import { useLocalConfig } from '../composables/useLocalConfig'
import { createDefaultFactoryConfig } from '../types/weighing'

const store = useWeighingConfigStore()
const localConfigStore = useLocalConfig()

const selectedFactoryId = ref(store.currentFactoryId)

// 铝板称重字段标签
const sheetFieldLabels: Record<string, string> = {
  batchNo: '批号',
  subBatchNo: '小批号',
  productionOrderNo: '合同号',
  labelSpecification: '标签规格',
  thickness: '厚',
  width: '宽',
  length: '长',
  alloyGrade: '合金牌号',
  alloyTemper: '合金状态',
  productUse: '用途',
  packageQuantity: '包装片数/卷数',
  palletWeight: '木托重',
  packagingWeight: '包装材料重',
  tareWeight: '皮重',
  grossWeight: '毛重',
  netWeight: '净重'
}

// 铝卷称重字段标签
const coilFieldLabels: Record<string, string> = {
  batchNo: '批号',
  subBatchNo: '小批号',
  productionOrderNo: '合同号',
  labelSpecification: '标签规格',
  thickness: '厚',
  width: '宽',
  alloyGrade: '合金牌号',
  alloyTemper: '合金状态',
  productUse: '用途',
  packageQuantity: '包装片数/卷数',
  coilWeight: '卷筒重',
  packagingWeight: '包装材料重',
  tareWeight: '皮重',
  grossWeight: '毛重',
  netWeight: '净重'
}

// 多卷铝卷称重字段标签
const multiCoilFieldLabels: Record<string, string> = {
  batchNo: '批号',
  productionOrderNo: '合同号',
  alloyGrade: '合金牌号',
  alloyTemper: '合金状态',
  productUse: '用途'
}

// 多卷铝卷包装字段标签
const multiPackFieldLabels: Record<string, string> = {
  batchNo: '批号',
  productionOrderNo: '合同号',
  alloyGrade: '合金牌号',
  alloyTemper: '合金状态',
  packageQuantity: '包装卷数',
  palletWeight: '木托重',
  packagingWeight: '包装重'
}

const currentFactory = computed(() => {
  return (
    store.config.factories.find((f) => f.factoryId === selectedFactoryId.value) ||
    createDefaultFactoryConfig()
  )
})

onMounted(() => {
  localConfigStore.loadLocalConfig()
})

function onFactoryChange() {
  // 切换选中的厂区显示
}

function updateTabConfig() {
  // Tab 配置自动同步
}

function updateFieldConfig() {
  // 字段配置自动同步
}

function updateLocalFieldVisibility(tabType: string, fieldName: string, visible: boolean) {
  localConfigStore.updateFieldVisibility(tabType, fieldName, visible)
}

function saveSettings() {
  store.saveFactoryConfig(currentFactory.value.factoryId, currentFactory.value)
  localConfigStore.saveLocalConfig()
  alert('配置已保存')
}

function resetToDefault() {
  if (confirm('确定要恢复默认配置吗？')) {
    // 重置厂区配置
    const defaultConfig = createDefaultFactoryConfig()
    store.saveFactoryConfig(currentFactory.value.factoryId, {
      ...defaultConfig,
      factoryId: currentFactory.value.factoryId,
      factoryName: currentFactory.value.factoryName,
      factoryCode: currentFactory.value.factoryCode,
    })
    // 重置本地配置
    localConfigStore.resetToDefault()
    alert('已恢复默认配置')
  }
}
</script>

<style scoped>
.weighing-settings {
  padding: 24px;
  max-width: 800px;
}

.weighing-settings h2 {
  margin: 0 0 24px 0;
  color: #303133;
  font-size: 20px;
  border-bottom: 2px solid #409eff;
  padding-bottom: 12px;
}

.setting-section {
  margin-bottom: 24px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 6px;
}

.setting-section h3 {
  margin: 0 0 16px 0;
  color: #303133;
  font-size: 15px;
}

.section-desc {
  margin: -8px 0 12px 0;
  color: #909399;
  font-size: 13px;
}

.factory-select {
  display: flex;
  align-items: center;
  gap: 8px;
}

.factory-select label {
  font-size: 14px;
  color: #606266;
}

.factory-select label.required::before {
  content: '*';
  color: #f56c6c;
  margin-right: 4px;
}

.factory-select select {
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  min-width: 200px;
}

.toggle-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.toggle-item {
  display: flex;
  align-items: center;
}

.toggle-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
}

.toggle-label input[type='checkbox'] {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.field-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 12px;
}

.field-item {
  display: flex;
  align-items: center;
}

.field-label {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-size: 13px;
}

.field-label input[type='checkbox'] {
  width: 14px;
  height: 14px;
}

.setting-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #e4e7ed;
}

.btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  border-radius: 4px;
  border: 1px solid;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background: #409eff;
  color: #fff;
  border-color: #409eff;
}

.btn-primary:hover {
  background: #66b1ff;
}

.btn-warning {
  background: #e6a23c;
  color: #fff;
  border-color: #e6a23c;
}

.btn-warning:hover {
  background: #ebb563;
}

.btn .icon {
  font-size: 14px;
}
</style>