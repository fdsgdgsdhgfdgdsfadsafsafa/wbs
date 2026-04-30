# 系统架构与模块说明

## 1. 总体架构

```text
Electron App <----HTTP----> Backend
     |
     +---- 串口 / RabbitMQ 数据源
```

当前系统由两个主要运行端组成：

- Electron 负责现场交互与采集。
- Backend 负责基础服务和状态中心。

后端内部仍保留客户端监控和 WebSocket 广播能力，但当前没有独立管理端前端工程。

## 2. backend 模块

### 认证模块 `com.weighbarcode.auth`

- `AuthController`：登录接口 `POST /api/auth/login`
- `AuthService`：用户名密码校验并签发 JWT
- `JwtFilter` / `SecurityConfig`：请求鉴权

### 客户端模块 `com.weighbarcode.client`

- `ClientController`：客户端注册、心跳、状态查询
- `ClientService`：客户端状态更新
- `ClientRepository`：客户端持久化

这是现场端和后端状态中心之间的核心模块。

### 监控模块 `com.weighbarcode.monitor`

- `MonitorService`：在注册或心跳后广播状态变化
- `AdminWebSocketHandler`：推送客户端状态消息
- `ClientOfflineMonitor`：周期性扫描离线客户端

说明：

- 这部分能力仍在后端保留。
- 当前没有独立前端对接它。

### 秤型号模块 `com.weighbarcode.scale`

- `ScaleModelController`：返回可配置的秤型号列表

## 3. Electron 客户端模块

### 主进程

- `src/main/index.ts`：创建窗口和应用生命周期入口
- `src/main/ipc-handlers.ts`：renderer 与 agent 的桥接层
- `src/main/menu.ts`：应用菜单

当前已经开放的 IPC 能力包括：

- 获取状态
- 获取当前重量
- 加载配置
- 保存配置
- 打开配置目录
- 列出串口
- 重载配置
- 退出程序

`exportLogs` 目前只有占位返回，尚未实现真实导出。

### Agent

#### 配置

- `ConfigService.ts`
- 本地文件：`{appHome}/config/app-config.json`

配置核心字段：

- `clientName`
- `clientCode`
- `serverBaseUrl`
- `updateBaseUrl`
- `scales[]`
- `logging`

当前启动约束：

- 上述字段中的 `clientName`、`clientCode`、`serverBaseUrl`、`updateBaseUrl` 默认值均为空。
- 主进程启动时会先做完整性检查。
- 任一必填字段为空时，只创建窗口并打开设置页，不启动 agent 主链路。
- 设置页保存成功后通过 IPC 触发应用退出，要求重新打开程序。

#### 数据源

- `SerialService.ts`：真实串口接入
- `RabbitMqService.ts`：RabbitMQ 接入

类型层面虽然定义了 `mqtt` 和 `websocket`，但当前 `WeighBarcodeAgent.startSources()` 只真正处理：

- `serial`
- `rabbitmq`

#### 协议解析

- `XK3190A9ScaleParser.ts`
- `ToledoScaleParser.ts`

解析结果统一转成 `{ weight, unit, scaleIndex }` 事件。

#### 后端上报

- `BackendReporter.ts`

当前已做：

- 配置完整后启动注册
- 配置完整后 5 秒一次心跳
- 本地日志写入 `electron-agent.log`

当前未做：

- 失败重试策略细化
- 更完整的错误分类
- 配置上报与日志摘要上报

### Renderer

#### 页面

- `LoginPage.vue`
- `WorkbenchPage.vue`
- `settings/SettingsApp.vue`

#### Store

- `auth.ts`
- `device.ts`

其中 `device.ts` 已支持多秤台聚合，能同时维护：

- 每个秤台的重量
- `scaleList`
- 总重量 `totalWeight`
- 主秤台兼容字段 `currentWeight`

## 4. 当前接口清单

### 认证

- `POST /api/auth/login`

### 客户端

- `POST /api/clients/register`
- `POST /api/clients/heartbeat`
- `GET /api/admin/clients`
- `GET /api/admin/clients/{clientId}`
- `GET /api/scale-models`

### 保留中的监控 WebSocket

- `/ws/admin`

## 5. 已实现与预留能力对照

| 能力 | 状态 | 说明 |
|---|---|---|
| Electron 登录 | 已实现 | 依赖后端 JWT |
| 客户端注册与心跳 | 已实现 | 后端状态中心可用 |
| 客户端监控接口 | 已实现 | 当前后端保留，无独立前端 |
| 首次启动强制初始化配置 | 已实现 | 缺少必填配置时直接进入设置页 |
| 多秤台配置模型 | 已实现 | renderer 和 agent 已打通 |
| 串口数据源 | 已实现 | 主数据源 |
| RabbitMQ 数据源 | 已实现 | agent 已接入 |
| MQTT 数据源 | 预留 | 只有类型定义 |
| WebSocket 数据源 | 预留 | 只有类型定义 |
| 本地只读 WebSocket 服务 | 尚未落地 | 当前无实现 |
| 日志导出 | 预留 | IPC 占位 |
| 配置采集/审计/远程诊断 | 尚未落地 | 仍在后续范围 |

说明：

- 本文档只保留系统架构和技术模块说明。
- 业务模块、业务接口和业务流程后续单独整理专项文档。
