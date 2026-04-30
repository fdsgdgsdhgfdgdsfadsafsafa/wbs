/**
 * 成品产出信息弹窗类型定义
 */

/** 打印标签模板编码 */
export type PrintLabelTemplate = 
  | 'group_domestic_detail'    // 组包-内贸卷材-带明细
  | 'group_domestic_simple'    // 组包-内贸卷材-简版
  | 'group_export_detail'      // 组包-出口卷材-带明细
  | 'group_export_simple'      // 组包-出口卷材-简版
  | 'single_domestic'          // 单卷-内贸
  | 'single_export'            // 单卷-出口

/** 打印标签模板选项 */
export const PRINT_LABEL_OPTIONS: { value: PrintLabelTemplate; label: string }[] = [
  { value: 'group_domestic_detail', label: '组包-内贸卷材-带明细' },
  { value: 'group_domestic_simple', label: '组包-内贸卷材-简版' },
  { value: 'group_export_detail', label: '组包-出口卷材-带明细' },
  { value: 'group_export_simple', label: '组包-出口卷材-简版' },
  { value: 'single_domestic', label: '单卷-内贸' },
  { value: 'single_export', label: '单卷-出口' },
]

/** 成品产出信息表单数据 */
export interface ProductOutputForm {
  // 左列 - 已有字段
  batchNo: string                          // 生产批号
  productUse: string                       // 用途
  productionOrderNo: string                // 合同号
  labelSpecification: string               // 入库规格
  subBatchNo: string                       // 卡片号
  alloyTemper: string                      // 合金状态
  thickness: number | null                 // 实厚(mm)
  length: string | number | null           // 实长(mm)
  netWeight: number | null                 // 净重
  tareWeight: number | null                // 皮重
  weighingTime: string                     // 称重时间
  operator: string                         // 包装人员

  // 左列 - 新增字段
  orderNo: string                          // 订单号
  inchSpecification: string                // 英寸规格
  sleeveType: string                       // 套筒种类
  packagingMethod: string                  // 包装方式
  palletLength: number | null              // 木托长度
  customerName: string                     // 客户名称
  packageLength: number | null             // 外包装-长
  packageWidth: number | null              // 外包装-宽
  packageHeight: number | null             // 外包装-高

  // 右列 - 已有字段
  alloyGrade: string                       // 合金牌号
  width: number | null                     // 实宽(mm)
  packageQuantity: number | null           // 片/卷数
  grossWeight: number | null               // 毛重

  // 右列 - 新增字段
  packageBatchNo: string                   // 包装批号
  productName: string                      // 产品名称
  salesPerson: string                      // 业务员
  destinationPort: string                  // 到岸港
  printSpecification: string               // 打印规格
  printLabelType: string                   // 打印标签
  printLabelTemplate: PrintLabelTemplate   // 打印标签模板
  productionFactory: string                // 生产分厂
  paperFilmCoating: string                 // 加纸覆膜
  fumigationRequired: boolean              // 是否熏蒸
  productionDate: string                   // 生产日期
  customerRequirements: string             // 客户要求
  otherRemarks: string                     // 其它
  packagingRemarks: string                 // 包装备注

  // 底部
  packageSurfaceQualified: boolean         // 外包装表面合格
  woodenBoxQualified: boolean              // 木制包装箱合格
}

/** 从称重表单数据转换为成品产出表单数据 */
export function convertWeighFormToProductOutput(
  weighData: Record<string, unknown>,
  productType: 'sheet' | 'coil' | 'multiCoil' | 'multiPack'
): Partial<ProductOutputForm> {
  return {
    // 映射已有字段
    batchNo: weighData.batchNo as string || '',
    productUse: weighData.productUse as string || '',
    productionOrderNo: weighData.productionOrderNo as string || '',
    labelSpecification: weighData.labelSpecification as string || '',
    subBatchNo: weighData.subBatchNo as string || '',
    alloyTemper: weighData.alloyTemper as string || '',
    thickness: weighData.thickness as number || null,
    length: weighData.length as string || '',
    netWeight: weighData.netWeight as number || null,
    tareWeight: weighData.tareWeight as number || null,
    alloyGrade: weighData.alloyGrade as string || '',
    width: weighData.width as number || null,
    packageQuantity: weighData.packageQuantity as number || null,
    grossWeight: weighData.grossWeight as number || null,
    operator: weighData.operator as string || '',
    weighingTime: new Date().toLocaleString('zh-CN'),

    // 默认值
    paperFilmCoating: '无',
    fumigationRequired: false,
    packageSurfaceQualified: false,
    woodenBoxQualified: false,
  }
}
