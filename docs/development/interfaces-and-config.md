# 接口与配置清单

## 1. 文档用途

本文件聚焦两个最常在开发和联调中来回翻代码确认的问题：

- 当前后端和 Electron 到底开放了哪些接口
- Electron 本地配置、数据源和事件模型现在是什么样

本清单统一以当前代码为准。

## 2. 后端 HTTP 接口

## 认证

### `POST /api/auth/login`

用途：

- 用户登录并获取 JWT

请求体：

```json
{
  "username": "admin",
  "password": "password"
}
```

成功响应：

```json
{
  "success": true,
  "data": {
    "token": "jwt-token"
  }
}
```

说明：

- 当前 Electron 依赖这个接口。

业务接口说明约定：

- 本文档不再展开业务域接口和业务对象说明。
- 已存在的业务相关接口，后续单独整理专项文档。

## 客户端注册与心跳

### `POST /api/clients/register`

用途：

- Electron 客户端启动后注册自身

请求体字段：

- `clientId`
- `clientType`
- `appVersion`
- `ip`

### `POST /api/clients/heartbeat`

用途：

- Electron 周期性上报在线和设备状态

请求体字段：

- `clientId`
- `clientType`
- `appVersion`
- `serialConnected`
- `serialPort`
- `backendConnected`
- `lastWeight`

说明：

- 当前 `lastWeight` 在后端模型里是字符串，不是数值。
- 对多秤台场景，当前 agent 会把多个重量拼成字符串，例如 `12.3 | 9.8`。

## 保留中的监控查询

### `GET /api/admin/clients`

用途：

- 获取客户端列表

### `GET /api/admin/clients/{clientId}`

用途：

- 获取单个客户端详情

说明：

- 这两组接口当前在后端保留。
- 当前没有独立管理端前端对接它们。

## 秤型号

### `GET /api/scale-models`

用途：

- 获取前端可选的秤型号列表

当前字段：

- `id`
- `code`
- `name`

默认初始化值：

- `XK3190-A9`
- `TOLEDO`

## 3. 后端 WebSocket

### `/ws/admin`

用途：

- 广播客户端状态变化

当前消息来源：

- 客户端注册
- 客户端心跳
- 离线状态变化

当前事件类型：

- `client.online`
- `client.status`

说明：

- 当前后端保留该通道。
- 当前没有独立前端消费它。

## 4. Electron preload / IPC 能力

Electron renderer 当前通过 `window.weighBarcodeAgent` 调用主进程能力。

## 状态与数据

- `getStatus()`
- `getCurrentWeight()`
- `subscribeWeight(cb)`

### `getStatus()` 返回结构

```json
{
  "online": true,
  "serialConnected": true,
  "backendConnected": true
}
```

### `getCurrentWeight()` / `subscribeWeight()` 事件结构

```json
{
  "scaleIndex": 0,
  "weight": 12.35,
  "unit": "kg",
  "sequence": 123,
  "ts": "2026-03-31T10:00:00.000Z"
}
```

说明：

- 类型定义里包含 `sequence` 和 `ts`。
- 当前 agent 实际发出的对象重点可确认的字段是 `weight`、`unit`、`scaleIndex`。

## 配置与文件

- `loadConfig()`
- `saveConfig(config)`
- `openConfigDir()`
- `reloadConfig()`
- `quitApp()`

## 其他能力

- `exportLogs()`
- `listSerialPorts()`
- `onNavigate(cb)`

说明：

- `exportLogs()` 目前只是占位返回 `{ "message": "Log export not implemented" }`

## 5. Electron 本地配置结构

配置文件由 `ConfigService` 管理，路径为：

- `{appHome}/config/app-config.json`

当前结构：

```json
{
  "clientName": "",
  "clientCode": "",
  "serverBaseUrl": "",
  "updateBaseUrl": "",
  "scales": [],
  "logging": {
    "level": "INFO",
    "retainDays": 30
  }
}
```

字段说明：

- `clientName`：界面显示名称，必填
- `clientCode`：客户端标识，同时用于后端注册与心跳，必填
- `serverBaseUrl`：后端基地址，必填
- `updateBaseUrl`：客户端更新地址，必填
- `scales`：秤数据源列表
- `logging.level`：日志级别
- `logging.retainDays`：保留天数

启动行为说明：

- 配置默认值为空，不再预置客户端名称、客户端编码、后端地址或更新地址。
- Electron 启动时会检查 `clientName`、`clientCode`、`serverBaseUrl`、`updateBaseUrl` 是否都已填写。
- 只要上述字段有任一为空，程序就会直接打开设置页，不启动采集、注册、心跳或更新检查。
- 设置页保存成功后，程序会提示“请重新打开程序”并直接退出，要求重新启动后再进入正常流程。

兼容处理说明：

- 旧配置里的 `serial` 字段会被自动转换成 `scales`
- 旧配置里的 `clientId` 会被映射到 `clientCode`
- 旧配置里的 `frontendUrl` 会被迁移到 `updateBaseUrl`
- 已废弃字段会被清理：
  - `localWebSocketPort`
  - `localWebSocketToken`

## 6. `scales[]` 数据源结构

每个 `scale` 共同字段：

- `scaleModel`
- `enabled`
- `type`

## 已接通类型

### `serial`

字段：

- `type`
- `port`
- `baudRate`
- `dataBits`
- `stopBits`
- `parity`
- `scaleModel`
- `enabled`

### `rabbitmq`

字段：

- `type`
- `host`
- `port`
- `virtualHost`
- `username`
- `password`
- `exchange`
- `scaleModel`
- `enabled`

## 已定义但未接通类型

### `mqtt`

字段：

- `type`
- `host`
- `port`
- `topic`
- `username`
- `password`

状态：

- 目前只有类型定义，没有在 `WeighBarcodeAgent.startSources()` 中实际启用。

### `websocket`

字段：

- `type`
- `url`
- `token`

状态：

- 目前只有类型定义，没有在 `WeighBarcodeAgent.startSources()` 中实际启用。

## 7. 当前关键实体模型

## Client

主要字段：

- `clientId`
- `clientType`
- `appVersion`
- `ip`
- `online`
- `serialConnected`
- `serialPort`
- `lastWeight`
- `lastHeartbeat`
- `createdAt`

## ScaleModel

主要字段：

- `id`
- `code`
- `name`

## 8. 开发时最容易踩坑的地方

- “本地 WebSocket 服务”当前没有实现，不要默认浏览器端能直接复用 Electron 实时重量。
- 类型定义里虽然有 `mqtt` 和 `websocket`，但当前 agent 不会真正启动这两种数据源。
- `lastWeight` 在后端是字符串，不适合直接当成单一数值字段依赖。
- `exportLogs()` 当前是占位接口，不能按“已支持日志导出”对外说明。
- Electron 配置兼容旧字段，做配置迁移时要留意现存配置文件格式。
- `/settings` 现在不要求先登录，因为它同时承担首次启动初始化配置入口。
- 当前启动链路要求 `updateBaseUrl` 也必须填写，不能再按“留空也能正常进入系统”的假设开发。
