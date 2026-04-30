<template>
  <aside class="side-action-bar">
    <div class="action-group">
      <h3 class="group-title">操作</h3>
      <button class="action-btn btn-weigh" @click="$emit('weigh')">
        <span class="btn-icon">⚖️</span>
        <span class="btn-text">称取重量</span>
        <span class="shortcut">W</span>
      </button>
      <button class="action-btn btn-save" @click="$emit('save')">
        <span class="btn-icon">💾</span>
        <span class="btn-text">保存</span>
        <span class="shortcut">S</span>
      </button>
      <button class="action-btn btn-reset" @click="$emit('reset')">
        <span class="btn-icon">↺</span>
        <span class="btn-text">重置</span>
        <span class="shortcut">R</span>
      </button>
    </div>

    <div class="action-group">
      <h3 class="group-title">功能</h3>
      <button class="action-btn btn-secondary" @click="$emit('print')">
        <span class="btn-icon">🖨️</span>
        <span class="btn-text">打印标签</span>
      </button>
      <button class="action-btn btn-secondary" @click="$emit('query')">
        <span class="btn-icon">🔍</span>
        <span class="btn-text">查询记录</span>
      </button>
    </div>

    <div class="action-group device-info">
      <h3 class="group-title">设备信息</h3>
      <div class="info-item">
        <span class="info-label">称重设备：</span>
        <span class="info-value">{{ currentDevice || '未连接' }}</span>
      </div>
      <div class="info-item">
        <span class="info-label">连接状态：</span>
        <span class="info-value" :class="{ connected: isConnected }">
          {{ isConnected ? '已连接' : '未连接' }}
        </span>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
defineProps<{
  currentDevice?: string
  isConnected?: boolean
}>()

defineEmits<{
  weigh: []
  save: []
  reset: []
  print: []
  query: []
}>()
</script>

<style scoped>
.side-action-bar {
  width: 140px;
  background: #f5f7fa;
  border-right: 1px solid #e4e7ed;
  padding: 16px 10px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.action-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.group-title {
  font-size: 12px;
  color: #909399;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 0 0 4px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid #e4e7ed;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  text-align: left;
  position: relative;
}

.action-btn:hover {
  transform: translateX(2px);
}

.btn-icon {
  font-size: 16px;
  width: 20px;
  text-align: center;
}

.btn-text {
  flex: 1;
}

.shortcut {
  font-size: 11px;
  padding: 2px 6px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 3px;
  border: 1px solid rgba(255, 255, 255, 0.4);
}

/* 主要按钮 - 称取重量 */
.btn-weigh {
  background: #409eff;
  color: #fff;
}

.btn-weigh:hover {
  background: #66b1ff;
}

/* 成功按钮 - 保存 */
.btn-save {
  background: #67c23a;
  color: #fff;
}

.btn-save:hover {
  background: #85ce61;
}

/* 默认按钮 - 重置 */
.btn-reset {
  background: #fff;
  color: #606266;
  border: 1px solid #dcdfe6;
}

.btn-reset:hover {
  background: #f5f7fa;
}

/* 次要按钮 */
.btn-secondary {
  background: #f4f4f5;
  color: #606266;
  border: 1px solid #e4e7ed;
}

.btn-secondary:hover {
  background: #e9e9eb;
}

/* 设备信息 */
.device-info {
  margin-top: auto;
  padding-top: 16px;
  border-top: 1px solid #e4e7ed;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  padding: 4px 0;
}

.info-label {
  color: #909399;
}

.info-value {
  color: #606266;
  font-weight: 500;
}

.info-value.connected {
  color: #67c23a;
}
</style>
