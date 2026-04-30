# 项目概览

## 1. 项目定位

称重条码系统是一个围绕现场称重、设备接入和客户端联机构建的系统原型。

当前仓库的现实边界很清晰：

- Electron 客户端负责现场使用。
- Spring Boot 后端负责基础接口和客户端状态中心。
- 后端保留监控接口，但当前没有独立管理端前端。

## 2. 仓库结构

```text
repo/
  app/         Electron 客户端
  backend/     Spring Boot 后端
  docs/        当前开发文档
```

## 3. 当前技术栈

### backend

- Java 21
- Spring Boot 3.2.3
- Spring Web
- Spring WebSocket
- Spring Security
- Spring Data JPA
- H2
- JUnit 5 / Mockito / Spring Boot Test / JaCoCo

### app

- Electron 22
- 选择 Electron 22 的主要原因是需要兼顾 `Windows 7+` 运行环境
- Vue 3
- Vite / electron-vite
- TypeScript
- Pinia
- serialport
- amqplib
- electron-builder
- Vitest

## 4. 当前技术主链路

### 现场端

1. Electron 启动时先检查本地配置是否完整。
2. 如果 `clientName`、`clientCode`、`serverBaseUrl`、`updateBaseUrl` 有任一为空，程序会直接进入设置页。
3. 设置保存成功后程序退出，等待重新打开。
4. 客户端按本地配置加载后端地址、更新地址和秤配置。
5. 操作员通过 Electron 客户端登录。
6. Agent 启动数据源，采集称重数据。
7. renderer 接收并展示称重数据。

### 平台侧

1. 只有在本地配置完整后，Electron 才会向后端注册客户端。
2. 只有在本地配置完整后，Electron 才会定时发送心跳。
3. 后端维护客户端在线状态。
4. 后端保留状态查询和 WebSocket 广播接口，供后续监控能力复用。

## 5. 启动配置规则

Electron 当前采用“先配置、后使用”的启动规则：

- 本地配置默认全空，不再预置客户端名称、客户端编码和地址类字段。
- 启动前必填字段为：`clientName`、`clientCode`、`serverBaseUrl`、`updateBaseUrl`。

上面 4 个字段任一为空时：

- 程序直接进入设置页
- 不启动 agent 数据采集
- 不进行后端注册和心跳
- 不进行自动更新检查

## 6. 默认数据与测试账号

`backend/src/main/resources/data.sql` 会初始化：

- 用户：`admin / password`
- 用户：`operator / password`
- 秤型号：`XK3190-A9`、`TOLEDO`

业务说明约定：

- 当前开发文档不再展开业务流程、业务接口和业务字段说明。
- 已存在的业务相关代码与接口，后续单独编写专项文档。

## 7. 当前文档判断标准

为保证文档和实现保持一致，本文档统一采用下面的判断标准：

- 看得到控制器、服务、页面、store、IPC handler 的，视为已实现。
- 只在类型或配置结构里出现，但代码主链路未启用的，视为预留。
- 代码与目录都没有对应实现的，视为尚未落地。

