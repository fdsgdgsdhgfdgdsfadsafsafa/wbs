/**
 * 工作台状态管理
 * 同步上方标签页与下方记录表的联动
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

/** 上方称重表单标签 */
export type CenterTabKey = 'sheet' | 'coil' | 'multi-coil' | 'multi-pack'

/** 下方记录表标签 */
export type RecordsTabKey = 'sheet-incomplete' | 'coil-incomplete' | 'multi-incomplete' | 'completed'

/** 上方标签与下方标签映射 */
const CENTER_TO_RECORDS_MAP: Record<CenterTabKey, RecordsTabKey> = {
  'sheet': 'sheet-incomplete',
  'coil': 'coil-incomplete',
  'multi-coil': 'multi-incomplete',
  'multi-pack': 'multi-incomplete',
}

const RECORDS_TO_CENTER_MAP: Record<RecordsTabKey, CenterTabKey> = {
  'sheet-incomplete': 'sheet',
  'coil-incomplete': 'coil',
  'multi-incomplete': 'multi-coil',
  'completed': 'sheet', // completed 默认回到 sheet
}

export const useWorkbenchStore = defineStore('workbench', () => {
  // 当前上方标签
  const centerTab = ref<CenterTabKey>('sheet')

  // 当前下方标签（自动联动）
  const recordsTab = computed<RecordsTabKey>({
    get: () => CENTER_TO_RECORDS_MAP[centerTab.value],
    set: (val) => {
      centerTab.value = RECORDS_TO_CENTER_MAP[val]
    }
  })

  /** 切换上方标签，下方自动联动 */
  function setCenterTab(tab: CenterTabKey) {
    centerTab.value = tab
  }

  /** 切换下方标签，上方自动联动 */
  function setRecordsTab(tab: RecordsTabKey) {
    centerTab.value = RECORDS_TO_CENTER_MAP[tab]
  }

  /** 双击多卷未完记录时，跳转到多卷包装 */
  function switchToMultiPack() {
    centerTab.value = 'multi-pack'
  }

  return {
    centerTab,
    recordsTab,
    setCenterTab,
    setRecordsTab,
    switchToMultiPack,
  }
})
