/**
 * 成品称重系统类型定义
 * 字段命名规范: camelCase
 * 界面显示: 中文
 */

// ============================================
// 基础字段类型
// ============================================

/** 批号 */
export type BatchNo = string

/** 小批号 - 产品批次流水号 */
export type SubBatchNo = string

/** 生产订单号（界面显示为"合同号"） */
export type ProductionOrderNo = string

/** 标签规格 */
export type LabelSpecification = string

/** 厚度 */
export type Thickness = number | null

/** 宽度 */
export type Width = number | null

/** 长度 */
export type Length = number | null

/** 合金牌号 */
export type AlloyGrade = string

/** 合金状态 */
export type AlloyTemper = string

/** 用途 */
export type ProductUse = string

/** 包装数量（片数/卷数） */
export type PackageQuantity = number | null

/** 木托重/托盘重 */
export type PalletWeight = number | null

/** 卷筒重 */
export type CoilWeight = number | null

/** 包装材料重 */
export type PackagingWeight = number | null

/** 皮重 */
export type TareWeight = number | null

/** 毛重 */
export type GrossWeight = number | null

/** 净重 */
export type NetWeight = number | null

/** 称重时间 */
export type WeighingTime = string

/** 班组 */
export type ProductionTeam = string

/** 操作员 */
export type Operator = string

/** 称重设备 */
export type WeighingDevice = string

// ============================================
// 表单数据接口
// ============================================

/** 铝板称重表单数据 */
export interface SheetWeighFormData {
  batchNo: BatchNo
  subBatchNo: SubBatchNo
  productionOrderNo: ProductionOrderNo
  labelSpecification: LabelSpecification
  thickness: Thickness
  width: Width
  length: Length
  alloyGrade: AlloyGrade
  alloyTemper: AlloyTemper
  productUse: ProductUse
  packageQuantity: PackageQuantity
  palletWeight: PalletWeight
  packagingWeight: PackagingWeight
  tareWeight: TareWeight
  grossWeight: GrossWeight
  netWeight: NetWeight
  weighingTime: WeighingTime
  productionTeam: ProductionTeam
  operator: Operator
  weighingDevice: WeighingDevice
}

/** 铝卷称重表单数据 */
export interface CoilWeighFormData {
  batchNo: BatchNo
  subBatchNo: SubBatchNo
  productionOrderNo: ProductionOrderNo
  labelSpecification: LabelSpecification
  thickness: Thickness
  width: Width
  alloyGrade: AlloyGrade
  alloyTemper: AlloyTemper
  productUse: ProductUse
  packageQuantity: PackageQuantity
  coilWeight: CoilWeight
  packagingWeight: PackagingWeight
  tareWeight: TareWeight
  grossWeight: GrossWeight
  netWeight: NetWeight
  weighingTime: WeighingTime
  productionTeam: ProductionTeam
  operator: Operator
  weighingDevice: WeighingDevice
}

/** 多卷称重表单数据 */
export interface MultiCoilWeighFormData {
  batchNo: BatchNo
  productionOrderNo: ProductionOrderNo
  alloyGrade: AlloyGrade
  alloyTemper: AlloyTemper
  productUse: ProductUse
  coilCount: number
  coils: Array<{
    subBatchNo: SubBatchNo
    netWeight: NetWeight
    grossWeight: GrossWeight
    tareWeight: TareWeight
  }>
  totalNetWeight: NetWeight
  totalGrossWeight: GrossWeight
  weighingTime: WeighingTime
  productionTeam: ProductionTeam
  operator: Operator
  weighingDevice: WeighingDevice
}

/** 多卷包装表单数据 */
export interface MultiCoilPackFormData {
  batchNo: BatchNo
  productionOrderNo: ProductionOrderNo
  alloyGrade: AlloyGrade
  alloyTemper: AlloyTemper
  coils: Array<{
    subBatchNo: SubBatchNo
    netWeight: NetWeight
    specification: string
  }>
  packageQuantity: PackageQuantity
  palletWeight: PalletWeight
  packagingWeight: PackagingWeight
  totalWeight: GrossWeight
  weighingTime: WeighingTime
  productionTeam: ProductionTeam
  operator: Operator
  weighingDevice: WeighingDevice
}

// ============================================
// 配置类型
// ============================================

/** 称重类型 Tab */
export type WeighingTabType = 'sheet' | 'coil' | 'multiCoil' | 'multiPack'

/** Tab 配置项 */
export interface TabConfig {
  key: WeighingTabType
  label: string
  visible: boolean
}

/** 表单字段配置 */
export interface FormFieldConfig {
  fieldName: string
  label: string
  visible: boolean
  required?: boolean
  type: 'text' | 'number' | 'select' | 'datetime'
  unit?: string
}

/** 铝板称重字段配置 */
export interface SheetWeighFieldConfig {
  batchNo: FormFieldConfig
  subBatchNo: FormFieldConfig
  productionOrderNo: FormFieldConfig
  labelSpecification: FormFieldConfig
  thickness: FormFieldConfig
  width: FormFieldConfig
  length: FormFieldConfig
  alloyGrade: FormFieldConfig
  alloyTemper: FormFieldConfig
  productUse: FormFieldConfig
  packageQuantity: FormFieldConfig
  palletWeight: FormFieldConfig
  packagingWeight: FormFieldConfig
  tareWeight: FormFieldConfig
  grossWeight: FormFieldConfig
  netWeight: FormFieldConfig
}

/** 区域点/包装点 */
export interface AreaPoint {
  areaId: string
  areaName: string
  areaCode: string
}

/** 厂区配置 */
export interface FactoryConfig {
  factoryId: string
  factoryName: string
  factoryCode: string
  areaPoints: AreaPoint[]  // 厂区下的区域点/包装点列表
  tabs: TabConfig[]
  sheetFields: SheetWeighFieldConfig
  // 铝卷、多卷等后续扩展
}

/** 称重系统配置 */
export interface WeighingSystemConfig {
  version: string
  currentFactoryId: string
  currentAreaId?: string  // 当前区域点ID
  factories: FactoryConfig[]
}

// ============================================
// 记录类型
// ============================================

/** 记录状态 */
export type RecordStatus = 'incomplete' | 'completed'

/** 基础记录 */
export interface BaseWeighingRecord {
  id: string
  batchNo: BatchNo
  subBatchNo: SubBatchNo
  productionOrderNo: ProductionOrderNo
  alloyGrade: AlloyGrade
  alloyTemper: AlloyTemper
  productUse: ProductUse
  netWeight: NetWeight
  grossWeight: GrossWeight
  tareWeight: TareWeight
  weighingDevice: WeighingDevice
  operator: Operator
  productionTeam: ProductionTeam
  weighingTime: WeighingTime
  status: RecordStatus
}

/** 铝板记录 */
export interface SheetWeighingRecord extends BaseWeighingRecord {
  type: 'sheet'
  thickness: Thickness
  width: Width
  length: Length
  packageQuantity: PackageQuantity
  palletWeight: PalletWeight
  packagingWeight: PackagingWeight
}

/** 铝卷记录 */
export interface CoilWeighingRecord extends BaseWeighingRecord {
  type: 'coil'
  coilWeight: CoilWeight
  packagingWeight: PackagingWeight
}

// ============================================
// 默认配置导出
// ============================================

/** 创建默认表单字段配置 */
export function createDefaultSheetFieldConfig(): SheetWeighFieldConfig {
  return {
    batchNo: { fieldName: 'batchNo', label: '批号', visible: true, required: true, type: 'text' },
    subBatchNo: { fieldName: 'subBatchNo', label: '小批号', visible: true, required: false, type: 'text' },
    productionOrderNo: { fieldName: 'productionOrderNo', label: '合同号', visible: true, required: false, type: 'text' },
    labelSpecification: { fieldName: 'labelSpecification', label: '标签规格', visible: true, required: false, type: 'text' },
    thickness: { fieldName: 'thickness', label: '厚', visible: true, required: false, type: 'number', unit: 'mm' },
    width: { fieldName: 'width', label: '宽', visible: true, required: false, type: 'number', unit: 'mm' },
    length: { fieldName: 'length', label: '长', visible: true, required: false, type: 'number', unit: 'mm' },
    alloyGrade: { fieldName: 'alloyGrade', label: '合金牌号', visible: true, required: false, type: 'text' },
    alloyTemper: { fieldName: 'alloyTemper', label: '合金状态', visible: true, required: false, type: 'text' },
    productUse: { fieldName: 'productUse', label: '用途', visible: true, required: false, type: 'text' },
    packageQuantity: { fieldName: 'packageQuantity', label: '包装片数/卷数', visible: true, required: false, type: 'number', unit: '片/卷' },
    palletWeight: { fieldName: 'palletWeight', label: '木托重', visible: true, required: false, type: 'number', unit: 'kg' },
    packagingWeight: { fieldName: 'packagingWeight', label: '包装材料重', visible: true, required: false, type: 'number', unit: 'kg' },
    tareWeight: { fieldName: 'tareWeight', label: '皮重', visible: true, required: false, type: 'number', unit: 'kg' },
    grossWeight: { fieldName: 'grossWeight', label: '毛重', visible: true, required: false, type: 'number', unit: 'kg' },
    netWeight: { fieldName: 'netWeight', label: '净重', visible: true, required: false, type: 'number', unit: 'kg' },
  }
}

/** 创建默认 Tab 配置 */
export function createDefaultTabConfig(): TabConfig[] {
  return [
    { key: 'sheet', label: '铝板称重', visible: true },
    { key: 'coil', label: '铝卷称重', visible: true },
    { key: 'multiCoil', label: '多卷铝卷称重', visible: true },
    { key: 'multiPack', label: '多卷铝卷包装', visible: true },
  ]
}

/** 创建默认厂区配置 */
export function createDefaultFactoryConfig(): FactoryConfig {
  return {
    factoryId: 'default',
    factoryName: '默认厂区',
    factoryCode: 'DEFAULT',
    tabs: createDefaultTabConfig(),
    sheetFields: createDefaultSheetFieldConfig(),
  }
}

/** 创建默认系统配置 */
export function createDefaultSystemConfig(): WeighingSystemConfig {
  return {
    version: '1.0.0',
    currentFactoryId: 'default',
    factories: [createDefaultFactoryConfig()],
  }
}

// ============================================
// 本地配置类型
// ============================================

export interface LocalSettings {
  enableFinancialIntegration: boolean
  defaultProductType: WeighingTabType
  printOnSave: boolean
  autoWeighOnConnect: boolean
}

export interface LocalConfig {
  version: string
  deviceId: string
  factoryId: string
  deviceName: string
  supportedProductTypes: WeighingTabType[]
  localSettings: LocalSettings
  tabVisibility: Record<WeighingTabType, boolean>
  fieldVisibility: {
    sheet: Record<string, boolean>
    coil: Record<string, boolean>
    multiCoil: Record<string, boolean>
    multiPack: Record<string, boolean>
  }
}
