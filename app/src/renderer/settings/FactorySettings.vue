<template>
  <div class="factory-settings">
    <h2>厂区配置</h2>
    
    <!-- 厂区选择 -->
    <div class="setting-section">
      <h3>1. 选择厂区</h3>
      <div class="factory-select">
        <label class="required">当前厂区：</label>
        <select v-model="selectedFactory" @change="onFactoryChange">
          <option v-for="factory in factoryList" :key="factory.type" :value="factory.type">
            {{ factory.name }}
          </option>
        </select>
        <span class="factory-desc">{{ currentConfig.description }}</span>
      </div>
    </div>

    <!-- 功能开关 -->
    <div class="setting-section">
      <h3>2. 功能配置</h3>
      <div class="feature-toggles">
        <div class="toggle-item">
          <label class="toggle-label">
            <input 
              type="checkbox" 
              v-model="localFeatures.enableForkliftScale"
              @change="updateFeatures"
            />
            <span>启用叉车称程序</span>
          </label>
          <span class="toggle-desc">支持叉车称扫描和皮重回传</span>
        </div>
        
        <div class="toggle-item">
          <label class="toggle-label">
            <input 
              type="checkbox" 
              v-model="localFeatures.enableInnerLabelPrint"
              @change="updateFeatures"
            />
            <span>启用内标签打印</span>
          </label>
          <span class="toggle-desc">支持打印小卷内签</span>
        </div>
        
        <div class="toggle-item">
          <label class="toggle-label">
            <input 
              type="checkbox" 
              v-model="localFeatures.enableWeightModify"
              @change="updateFeatures"
            />
            <span>允许修改重量/规格</span>
          </label>
          <span class="toggle-desc">支持修改称重数据和规格信息</span>
        </div>
        
        <div class="toggle-item">
          <label class="toggle-label">
            <input 
              type="checkbox" 
              v-model="localFeatures.enableTareReturn"
              @change="updateFeatures"
            />
            <span>支持皮重回传</span>
          </label>
          <span class="toggle-desc">叉车称计算的皮重可回传到系统</span>
        </div>
        
        <div class="toggle-item">
          <label class="toggle-label">
            <input 
              type="checkbox" 
              v-model="localFeatures.enablePreWeigh"
              @change="updateFeatures"
            />
            <span>启用预称重模式</span>
          </label>
          <span class="toggle-desc">铝板需提前称木托+包装重</span>
        </div>
        
        <div class="toggle-item">
          <label class="toggle-label">
            <input 
              type="checkbox" 
              v-model="localFeatures.enableNoSleeve"
              @change="updateFeatures"
            />
            <span>无套筒模式</span>
          </label>
          <span class="toggle-desc">铝卷直接称净重，不含卷筒重</span>
        </div>
        
        <div class="toggle-item">
          <label class="toggle-label">
            <input 
              type="checkbox" 
              v-model="localFeatures.enableForkliftCombine"
              @change="updateFeatures"
            />
            <span>叉车地磅组合称重</span>
          </label>
          <span class="toggle-desc">支持叉车称+地磅合计称重</span>
        </div>
      </div>
    </div>

    <!-- 称重模式 -->
    <div class="setting-section">
      <h3>3. 称重模式</h3>
      <div class="mode-config">
        <div class="mode-item">
          <label>铝板称重模式：</label>
          <select v-model="localWeighingMode.sheet" @change="updateWeighingMode">
            <option value="standard">标准模式（毛重-卷筒-皮重）</option>
            <option value="preWeigh">预称重模式（提前称木托+包装）</option>
            <option value="netFirst">净重优先（直接录入净重）</option>
          </select>
        </div>
        
        <div class="mode-item">
          <label>铝卷称重模式：</label>
          <select v-model="localWeighingMode.coil" @change="updateWeighingMode">
            <option value="standard">标准模式（两次称重）</option>
            <option value="forklift">叉车称模式</option>
            <option value="noSleeve">无套筒模式</option>
            <option value="combine">组合模式（叉车+地磅）</option>
          </select>
        </div>
        
        <div class="mode-item">
          <label>多卷称重模式：</label>
          <select v-model="localWeighingMode.multi" @change="updateWeighingMode">
            <option value="standard">标准模式（平均分配）</option>
            <option value="forkliftCombine">叉车地磅组合</option>
          </select>
        </div>
      </div>
    </div>

    <!-- 默认值设置 -->
    <div class="setting-section">
      <h3>4. 默认值设置</h3>
      <div class="defaults-config">
        <div class="default-item">
          <label>默认木托重：</label>
          <input 
            type="number" 
            v-model.number="localDefaults.woodWeight"
            @change="updateDefaults"
          />
          <span class="unit">kg</span>
        </div>
        
        <div class="default-item">
          <label>默认包装重：</label>
          <input 
            type="number" 
            v-model.number="localDefaults.packageWeight"
            @change="updateDefaults"
          />
          <span class="unit">kg</span>
        </div>
        
        <div class="default-item">
          <label>默认卷桶重：</label>
          <input 
            type="number" 
            v-model.number="localDefaults.barrelWeight"
            @change="updateDefaults"
          />
          <span class="unit">kg</span>
        </div>
        
        <div class="default-item">
          <label>木托+包装重：</label>
          <input 
            type="number" 
            v-model.number="localDefaults.woodPackageWeight"
            @change="updateDefaults"
          />
          <span class="unit">kg</span>
          <span class="hint">（用于预称重模式）</span>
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

    <!-- 保存成功提示 -->
    <div class="save-success" v-if="showSaveSuccess">
      <span class="success-icon">✓</span>
      <span>配置保存成功！</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { useFactoryStore } from '../stores/factory'
import { FACTORY_LIST, type FactoryType, type FactoryFeatures, type WeighingModeConfig, type FactoryDefaults } from '../types/factory'

const factoryStore = useFactoryStore()

// 本地状态
const selectedFactory = ref<FactoryType>('HENAN_MINGTAI')
const showSaveSuccess = ref(false)

const localFeatures = reactive<FactoryFeatures>({
  enableForkliftScale: false,
  enableInnerLabelPrint: false,
  enableWeightModify: false,
  enableTareReturn: false,
  enablePreWeigh: false,
  enableNoSleeve: false,
  enableForkliftCombine: false
})

const localWeighingMode = reactive<WeighingModeConfig>({
  sheet: 'standard',
  coil: 'standard',
  multi: 'standard'
})

const localDefaults = reactive<FactoryDefaults>({
  woodWeight: 0,
  packageWeight: 0,
  barrelWeight: 0,
  woodPackageWeight: 0
})

// 计算属性
const factoryList = computed(() => FACTORY_LIST)
const currentConfig = computed(() => factoryStore.config)

// 初始化
onMounted(() => {
  factoryStore.init()
  syncFromStore()
})

// 从 store 同步数据到本地
function syncFromStore() {
  selectedFactory.value = factoryStore.factoryType
  Object.assign(localFeatures, factoryStore.features)
  Object.assign(localWeighingMode, factoryStore.weighingMode)
  Object.assign(localDefaults, factoryStore.defaults)
}

// 监听 store 变化
watch(() => factoryStore.factoryType, (newType) => {
  selectedFactory.value = newType
  syncFromStore()
})

// 厂区切换
function onFactoryChange() {
  factoryStore.switchFactory(selectedFactory.value)
  syncFromStore()
}

// 更新功能开关
function updateFeatures() {
  factoryStore.updateFeatures({ ...localFeatures })
}

// 更新称重模式
function updateWeighingMode() {
  factoryStore.updateWeighingMode({ ...localWeighingMode })
}

// 更新默认值
function updateDefaults() {
  factoryStore.updateDefaults({ ...localDefaults })
}

// 保存设置
function saveSettings() {
  factoryStore.saveToStorage()
  showSaveSuccess.value = true
  setTimeout(() => {
    showSaveSuccess.value = false
  }, 3000)
}

// 恢复默认
function resetToDefault() {
  if (confirm('确定要恢复默认配置吗？所有自定义设置将被清除。')) {
    factoryStore.resetToDefault()
    syncFromStore()
  }
}
</script>

<style scoped>
.factory-settings {
  padding: 24px;
  max-width: 800px;
}

.factory-settings h2 {
  margin: 0 0 24px 0;
  font-size: 20px;
  color: #333;
  border-bottom: 2px solid #409eff;
  padding-bottom: 12px;
}

.setting-section {
  margin-bottom: 32px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
}

.setting-section h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #333;
  font-weight: 500;
}

/* 厂区选择 */
.factory-select {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.factory-select label {
  font-size: 14px;
  color: #333;
  white-space: nowrap;
}

.factory-select label.required::before {
  content: '*';
  color: #f56c6c;
  margin-right: 4px;
}

.factory-select select {
  padding: 8px 12px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 14px;
  min-width: 180px;
}

.factory-desc {
  font-size: 13px;
  color: #666;
  font-style: italic;
}

/* 功能开关 */
.feature-toggles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.toggle-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px;
  background: #fff;
  border-radius: 6px;
  border: 1px solid #e9ecef;
}

.toggle-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
  color: #333;
}

.toggle-label input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.toggle-desc {
  font-size: 12px;
  color: #999;
  margin-left: 26px;
}

/* 称重模式 */
.mode-config {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.mode-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.mode-item label {
  min-width: 120px;
  font-size: 14px;
  color: #333;
  text-align: right;
}

.mode-item select {
  flex: 1;
  max-width: 300px;
  padding: 8px 12px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 14px;
}

/* 默认值设置 */
.defaults-config {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 16px;
}

.default-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background: #fff;
  border-radius: 6px;
  border: 1px solid #e9ecef;
}

.default-item label {
  min-width: 100px;
  font-size: 14px;
  color: #333;
  text-align: right;
}

.default-item input {
  width: 100px;
  padding: 6px 10px;
  border: 1px solid #ccc;
  border-radius: 3px;
  font-size: 14px;
  text-align: right;
}

.default-item .unit {
  font-size: 13px;
  color: #666;
}

.default-item .hint {
  font-size: 12px;
  color: #999;
}

/* 操作按钮 */
.setting-actions {
  display: flex;
  gap: 16px;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #e9ecef;
}

.btn {
  padding: 12px 24px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s;
}

.btn-primary {
  background: #409eff;
  color: #fff;
}

.btn-primary:hover {
  background: #66b1ff;
}

.btn-warning {
  background: #e6a23c;
  color: #fff;
}

.btn-warning:hover {
  background: #eebe77;
}

.icon {
  font-size: 16px;
}

/* 保存成功提示 */
.save-success {
  position: fixed;
  top: 20px;
  right: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px 24px;
  background: #f0f9eb;
  border: 1px solid #67c23a;
  border-radius: 6px;
  color: #67c23a;
  font-size: 14px;
  animation: slideIn 0.3s ease;
}

.success-icon {
  width: 20px;
  height: 20px;
  background: #67c23a;
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
</style>
