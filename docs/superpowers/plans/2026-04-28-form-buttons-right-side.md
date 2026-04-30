# 表单按钮位置调整计划

## 背景

用户反馈表单的操作按钮（称取重量、保存数据、重置）位置不正确。用户要求按钮放在**表单的右侧**，而不是底部或单独的侧边栏。

## 需求

- 将"称取重量"、"保存数据"、"重置"三个按钮放置在每个表单组件的**右侧**
- 按钮垂直排列
- 按钮与表单字段区域之间有分隔线
- 按钮垂直居中对齐

## 修改文件清单

| 文件 | 说明 |
|------|------|
| `app/src/renderer/components/forms/SheetWeighForm.vue` | 铝板称重表单 |
| `app/src/renderer/components/forms/CoilWeighForm.vue` | 铝卷称重表单 |
| `app/src/renderer/components/forms/MultiCoilWeighForm.vue` | 多铝卷称重表单 |
| `app/src/renderer/components/forms/MultiCoilPackForm.vue` | 多铝卷包装表单 |

## 修改内容

### 1. 模板结构调整

**修改前：**
```html
<div class="weigh-form">
  <!-- 表单字段 -->
</div>
```

**修改后：**
```html
<div class="weigh-form-container">
  <div class="weigh-form">
    <!-- 表单字段 -->
  </div>
  <div class="form-actions">
    <button class="btn btn-weigh" @click="handleWeigh">称取重量</button>
    <button class="btn btn-save" @click="handleSave">保存数据</button>
    <button class="btn btn-reset" @click="handleReset">重 置</button>
  </div>
</div>
```

### 2. CSS样式调整

新增样式：
```css
.weigh-form-container {
  display: flex;           /* 左右布局 */
  flex: 1;
  gap: 16px;
  padding: 16px;
}

.weigh-form {
  flex: 1;                 /* 表单区域占据剩余空间 */
  min-width: 0;
}

.form-actions {
  display: flex;
  flex-direction: column;  /* 按钮垂直排列 */
  justify-content: center; /* 垂直居中 */
  gap: 12px;
  padding: 0 16px;
  border-left: 1px solid #e0e0e0; /* 左侧分隔线 */
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s;
}

.btn-weigh { background-color: #409eff; color: white; }
.btn-save { background-color: #67c23a; color: white; }
.btn-reset { background-color: #909399; color: white; }
```

### 3. 按钮事件处理

每个表单组件保留已有的 `emit` 定义和事件处理函数：
- `handleWeigh()` - 触发称重
- `handleSave()` - 保存数据
- `handleReset()` - 重置表单

## 最终布局效果

```
+------------------------------------------+----------+
|                                          |          |
|  批号：      [输入框]                     | 称取重量  |
|  小批号：    [输入框]                     |          |
|                                          | 保存数据  |
|  合同号：    [输入框]                     |          |
|  包装片数：  [输入框]                     |  重 置   |
|                                          |          |
|  标签规格：  [输入框]                     |          |
|  木托重：    [输入框] kg                  |          |
|                                          |          |
+------------------------------------------+----------+
         表单字段区域                      操作按钮区域
```

## 完成状态

- [x] SheetWeighForm.vue - 已修改
- [x] CoilWeighForm.vue - 已修改
- [x] MultiCoilWeighForm.vue - 已修改
- [x] MultiCoilPackForm.vue - 已修改

## 备注

此修改是对之前误解用户意图（将按钮移至SideActionBar侧边栏）的纠正。用户明确指出按钮应放在表单右侧，而非独立侧边栏组件。