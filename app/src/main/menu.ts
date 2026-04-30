import { Menu, app, BrowserWindow, shell } from 'electron'

export function setApplicationMenu(
  getWin: () => BrowserWindow | null
): void {
  const isMac = process.platform === 'darwin'
  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged

  const template: Electron.MenuItemConstructorOptions[] = [
    ...(isMac ? [{
      label: app.name,
      submenu: [
        { label: `关于 ${app.name}`, role: 'about' as const },
        { type: 'separator' as const },
        { label: '服务', role: 'services' as const },
        { type: 'separator' as const },
        { label: `隐藏 ${app.name}`, role: 'hide' as const },
        { label: '隐藏其他', role: 'hideOthers' as const },
        { label: '显示全部', role: 'unhide' as const },
        { type: 'separator' as const },
        { label: '退出', role: 'quit' as const },
      ],
    }] : []),
    {
      label: '文件',
      submenu: [
        {
          label: '设置',
          click: () => {
            const win = getWin()
            if (win) win.webContents.send('navigate', '/settings')
          },
        },
        { type: 'separator' as const },
        isMac
          ? { label: '关闭窗口', role: 'close' as const }
          : { label: '退出', role: 'quit' as const },
      ],
    },
    {
      label: '编辑',
      submenu: [
        { label: '撤销', role: 'undo' as const },
        { label: '重做', role: 'redo' as const },
        { type: 'separator' as const },
        { label: '剪切', role: 'cut' as const },
        { label: '复制', role: 'copy' as const },
        { label: '粘贴', role: 'paste' as const },
        { label: '全选', role: 'selectAll' as const },
      ],
    },
    {
      label: '视图',
      submenu: [
        { label: '重新加载', role: 'reload' as const },
        { label: '强制重新加载', role: 'forceReload' as const },
        ...(isDev ? [{ label: '开发者工具', role: 'toggleDevTools' as const }] : []),
        { type: 'separator' as const },
        { label: '实际大小', role: 'resetZoom' as const },
        { label: '放大', role: 'zoomIn' as const },
        { label: '缩小', role: 'zoomOut' as const },
        { type: 'separator' as const },
        { label: '全屏', role: 'togglefullscreen' as const },
      ],
    },
    {
      label: '窗口',
      submenu: [
        { label: '最小化', role: 'minimize' as const },
        { label: '缩放', role: 'zoom' as const },
        ...(isMac ? [
          { type: 'separator' as const },
          { label: '前置所有窗口', role: 'front' as const },
        ] : [
          { label: '关闭', role: 'close' as const },
        ]),
      ],
    },
    {
      label: '帮助',
      role: 'help' as const,
      submenu: [
        {
          label: `关于 ${app.name}`,
          click: () => {
            const win = BrowserWindow.getFocusedWindow()
            if (win) {
              win.webContents.executeJavaScript(
                `alert('称重条码系统\\n版本：${app.getVersion()}')`
              )
            }
          },
        },
        {
          label: '查看日志目录',
          click: () => shell.openPath(app.getPath('logs')),
        },
      ],
    },
  ]

  Menu.setApplicationMenu(Menu.buildFromTemplate(template))
}
