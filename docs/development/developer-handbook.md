# 称重条码系统项目开发手册

## 1. 手册用途

这份手册面向后续开发、交接和快速上手，目标是让新成员在最短时间内回答下面几个问题：

- 这个项目现在做到哪一步了
- 哪些能力已经真实可用
- 现在有哪些模块需要维护
- 本地怎么跑起来
- 后续开发应该优先补什么

如果只打算阅读一份文档，优先看本手册。

## 2. 项目一句话说明

称重条码系统是一个围绕现场称重和客户端联机构建的双端原型系统：

- Electron 客户端负责现场称重、设备接入和本地配置
- Spring Boot 后端负责认证和客户端状态中心

## 3. 当前仓库结构

```text
repo/
  app/         Electron 客户端
  backend/     Spring Boot 后端
  docs/        当前开发文档
```

## 4. 当前真实状态

### 已经跑通的主链路

1. Electron 启动时先检查本地配置是否完整
2. 配置不完整时直接进入设置页进行初始化
3. 配置完整后重新打开程序
4. Electron 登录后端
5. Agent 启动串口或 RabbitMQ 数据源
6. Electron 向后端注册并持续发送心跳
7. renderer 接收并展示称重数据

### 已实现能力

- 后端 JWT 登录
- 客户端注册、心跳、离线判定
- Electron 工作台、设置页
- 多秤台配置模型
- 串口数据源
- RabbitMQ 数据源
- 两类秤协议解析器：`XK3190-A9`、`TOLEDO`
- 后端保留中的客户端监控查询与 WebSocket 广播接口

### 预留但未完全落地

- MQTT 数据源
- WebSocket 数据源
- 日志导出
- 更完整的稳定值判断
- 配置采集、日志摘要、审计、远程诊断

### 当前还没有实现的能力

- 浏览器复用 Electron 本地只读 WebSocket 服务

## 5. 技术栈基线

### backend

- Java 21
- Spring Boot 3.2.3
- Spring Security
- Spring Data JPA
- Spring WebSocket
- H2

### app

- Electron 22
- 选择 Electron 22 的主要原因是需要兼顾 `Windows 7+` 运行环境
- Vue 3
- TypeScript
- Pinia
- `electron-vite`
- `serialport`
- `amqplib`

## 6. 两端职责划分

### backend

职责：

- 认证中心
- 客户端状态中心
- 保留中的监控接口

核心接口：

- `POST /api/auth/login`
- `POST /api/clients/register`
- `POST /api/clients/heartbeat`
- `GET /api/admin/clients`
- `GET /api/admin/clients/{clientId}`
- `GET /api/scale-models`
- `/ws/admin`

### app

职责：

- 现场操作主界面
- 采集秤数据
- 管理本地配置
- 向后端上报客户端状态

关键模块：

- `src/main/ipc-handlers.ts`
- `src/main/agent/index.ts`
- `src/main/agent/config/ConfigService.ts`
- `src/main/agent/serial/SerialService.ts`
- `src/main/agent/rabbitmq/RabbitMqService.ts`
- `src/renderer/pages/WorkbenchPage.vue`
- `src/renderer/settings/SettingsApp.vue`

## 7. 本地启动方式

### 启动后端

```bash
cd backend
mvn spring-boot:run
```

### 启动 Electron 客户端

```bash
cd app
npm install
npm run dev
```

## 8. 联调前必须确认的事项

1. 后端已经启动在 `8080`
2. Electron 已完成首次初始化配置
3. Electron 设置中的 `serverBaseUrl` 指向正确后端
4. Electron 设置中的 `updateBaseUrl` 已填写
5. Electron 至少配置了一个启用中的 `scale`
6. 如果使用串口，确认端口和波特率正确
7. 如果使用 RabbitMQ，确认交换机和账号配置正确

首次启动规则：

- 本地配置默认值为空，不再预置客户端名称、客户端编码和地址类字段。
- 启动时如果 `clientName`、`clientCode`、`serverBaseUrl`、`updateBaseUrl` 有任一为空，程序会直接进入设置页。
- 设置保存成功后程序会主动退出，要求重新打开程序。

## 9. 默认初始化数据

后端启动后会自动写入：

- 用户 `admin / password`
- 用户 `operator / password`
- 秤型号 `XK3190-A9`
- 秤型号 `TOLEDO`

## 10. 当前最重要的认知边界

### 文档以代码为准

涉及是否“已经实现”时，统一以当前仓库代码为准。

### 这是可运行原型，不是最终生产版

当前项目已经具备完整主链路，但在运维能力、错误治理、现场适配、日志能力上还明显处于继续建设阶段。

### 后端保留监控接口，但当前没有管理端前端

因此后续如果继续收敛架构，可以再决定是否删除 `/api/admin/*` 和 `/ws/admin` 相关代码。

### 设置页现在同时承担初始化入口

因此后续所有涉及本地配置、启动流程、自动更新地址的改动，都要同时检查：

- 主进程启动判定
- `/settings` 路由可达性
- 设置页保存后的退出与重启提示

### 业务说明不再放在本手册中

当前这份手册只保留工程和技术视角。

- 已经存在的业务接口、业务字段和业务流程说明，不再继续放在本手册中扩展。
- 后续会单独编写业务专项文档。

## 11. 推荐下一步开发顺序

### 第一优先级

- 完善日志导出
- 完善错误提示和失败恢复
- 完善配置导入导出与初始化配置提示
- 把当前主链路测试补齐

### 第二优先级

- 完成稳定值判断
- 完善多秤台现场交互逻辑
- 决定是否真正支持 MQTT / WebSocket 数据源

### 第三优先级

- 配置采集
- 日志摘要上报
- 审计与远程诊断
- 客户端版本治理

## 12. 配套文档

- [开发文档总览](./README.md)
- [项目概览](./project-overview.md)
- [系统架构与模块说明](./architecture.md)
- [接口与配置清单](./interfaces-and-config.md)
- [开发演进与后续路线](./history-and-roadmap.md)
- [本地开发与协作约定](./setup-and-workflow.md)

