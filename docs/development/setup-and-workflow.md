# 本地开发与协作约定

## 1. 本地启动

### backend

```bash
cd backend
mvn spring-boot:run
```

默认端口：

- `8080`

关键配置见：

- `backend/src/main/resources/application.yml`

### app

```bash
cd app
npm install
npm run dev
```

常用命令：

- `npm run build`
- `npm run pack`
- `npm run test`

## 2. 当前联调前提

要跑通当前主链路，至少需要：

1. 后端启动成功。
2. Electron 已完成首次初始化配置。
3. Electron 设置中的 `serverBaseUrl` 指向后端。
4. Electron 设置中的 `updateBaseUrl` 已填写。
5. Electron 至少配置一个已启用的秤数据源。

首次初始化约定：

1. 新环境下本地配置默认全空。
2. Electron 启动时如果发现 `clientName`、`clientCode`、`serverBaseUrl`、`updateBaseUrl` 任一为空，会直接进入设置页。
3. 设置保存成功后程序会退出。
4. 需要手动重新打开程序，之后才进入正常使用流程。

如果现场没有真实设备，可优先从以下方向补一个开发态方案：

- 为串口增加 mock 数据源
- 或为 RabbitMQ 提供测试消息流

当前仓库里还没有看到完整的开发态 mock 主链路。

## 3. 配置约定

Electron 本地配置文件由 `ConfigService` 管理，核心字段如下：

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

当前约束：

- `clientName`、`clientCode`、`serverBaseUrl`、`updateBaseUrl` 都属于启动前必填项。
- 设置页保存时会校验这些字段，未填完整不能保存通过。
- `updateBaseUrl` 现在是运行时配置，不再依赖 `electron-builder` 中写死的 `publish.url`。

`scales[]` 当前建议只使用已经真正接通的类型：

- `serial`
- `rabbitmq`

## 4. 开发约定

### 文档优先级

- 当前开发以 `docs/development/` 为准。

### 功能状态标记

开发或评审时，统一使用三类状态：

- 已实现：代码主链路可达
- 预留：有接口、类型或配置结构，但未接通
- 尚未落地：代码与目录没有对应实现

### 需求落地顺序

新增需求尽量遵循以下顺序：

1. 明确属于现场端还是后端
2. 补对应接口或配置模型
3. 补最小可验证主链路
4. 再补增强能力和体验优化

## 5. 分支与提交建议

建议继续沿用“先整理文档，再做功能”的节奏：

1. 需求开始前，先更新 `docs/development/`
2. 功能开发与文档修改放在同一个分支
3. 合并前至少确认文档中的“已实现/预留”标记没有失真

## 6. 后续文档维护规则

出现以下情况时，必须更新开发文档：

- 技术选型变化
- 新增或删除模块
- 新增数据源类型
- 新增关键接口
- 调整核心业务主链路
- 预留设计落地为真实功能

最低要求是同步修改：

- `project-overview.md`
- `architecture.md`

如果功能影响版本路线，再修改：

- `history-and-roadmap.md`
