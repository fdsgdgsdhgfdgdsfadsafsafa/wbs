# 称重系统字段标准化实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 统一前端所有表单和表格组件的字段名，使其符合标准命名规范

**Architecture:** 按照新的字段映射表，逐个修改表单组件(Form)、表格组件(Table)、类型定义(Type)和配置文件，确保字段命名一致

**Tech Stack:** Vue 3 + TypeScript + Pinia

---

## 字段映射对照表

| 界面显示(中文) | 字段名(camelCase) | 说明 |
|--------------|------------------|------|
| 批号 | batchNo | |
| 小批号 | subBatchNo | 产品批次流水号 |
| 合同号 | productionOrderNo | 实际是生产订单号，界面显示"合同号" |
| 标签规格 | labelSpecification | 标签规格 |
| 厚 | thickness | |
| 宽 | width | |
| 长 | length | |
| 合金牌号 | alloyGrade | |
| 合金状态 | alloyTemper | |
| 用途 | productUse | |
| 包装片数/卷数 | packageQuantity | 一个包装内部的物品数量 |
| 木托重 | palletWeight | |
| 卷筒重 | coilWeight | |
| 包装材料重 | packagingWeight | |
| 皮重 | tareWeight | |
| 毛重 | grossWeight | |
| 净重 | netWeight | |
| 称重时间 | weighingTime | |
| 班组 | productionTeam | |
| 操作员 | operator | |
| 称重设备 | weighingDevice | |

---

## 实施状态

- [x] 已完成所有表单组件字段修正
- [x] 已完成所有表格组件字段修正
- [x] 已完成配置文件更新
- [x] 已完成类型定义确认

---

## 修改汇总

### 表单组件修改
1. **SheetWeighForm.vue** - 界面标签："合同号"、"包装片数/卷数"
2. **CoilWeighForm.vue** - 界面标签："合同号"、"包装片数/卷数"
3. **MultiCoilWeighForm.vue** - 界面标签："合同号"、"包装片数/卷数"
4. **MultiCoilPackForm.vue** - 界面标签："合同号"、"包装片数/卷数"

### 表格组件修改
1. **SheetIncompleteTable.vue** - 表头："合同号"、"包装片数/卷数"
2. **CoilIncompleteTable.vue** - 表头："合同号"
3. **MultiCoilIncompleteTable.vue** - 表头："合同号"
4. **MultiCoilPackTable.vue** - 表头："合同号"
5. **CompletedTable.vue** - 表头："合同号"

### 配置文件
- **weighing.config.json** - productionOrderNo 的 label 为"合同号"

---

## 注意事项

1. **界面显示 vs 字段名**：
   - `productionOrderNo` 字段在界面显示为"合同号"（虽然实际是生产订单号）
   - `packageQuantity` 字段在界面显示为"包装片数/卷数"

2. **字段名拼写**：
   - 使用 `labelSpecification`（正确拼写，非 `lableSpecification`）

3. **不要提交 git** - 按用户要求，修改完成后不提交
