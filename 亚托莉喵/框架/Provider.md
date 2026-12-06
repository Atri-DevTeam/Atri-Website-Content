# Provider

[文档目录](../%E4%BB%8B%E7%BB%8D.md) · 包 `top.yzljc.atricore` · [源码](https://github.com/Atri-DevTeam/AtriBot/blob/886525772fa6b1369308a89c3c12d6d865312fbf/atri-core/src/main/java/top/yzljc/atricore/AtriProvider.java)

`AtriProvider` 是整个框架的启动入口和服务总管。你的项目继承它，用它启动平台、拿内置服务，并按需重写扩展点来接入自己的账号权限和日志系统。

## 生命周期

```java
application.initialize();
application.getServer().get("/health", ctx -> ctx.result("ok"));
application.start();
```

### `initialize()`

```java
void initialize()
void initialize(Consumer<JavalinConfig> configure)
```

注册当前 Provider 实例、加载指令配置、挂好指令监听器，并创建 Javalin 和 QQ 基础服务（此时尚未绑定端口或连平台）。

- 传入 `configure`（不能为 `null`）可自定义 Javalin 的静态目录、CORS、请求日志等。
- 每个实例只能初始化一次；重复初始化、实例已关闭或进程里已有其他 Provider 在跑时，会抛 `IllegalStateException`。

### `start()`

```java
void start()
```

拉取 QQ 机器人资料、启动 HTTP 服务并连接已启用的平台。如果前面没调过 `initialize()`，会自动按默认配置初始化。

- 重复调用无副作用；实例已关闭或同步启动失败时抛 `IllegalStateException` 并自动清理资源。
- WebSocket 握手是异步进行的，`start()` 返回不代表 WS 已经连上。

### `close()`

```java
void close()
```

关闭 HTTP 服务、平台连接、各类队列和调度器，并注销框架指令监听器。重复调用安全。

正在跑的计划任务不会被强行打断；全局共享线程池需要你在退出流程最后单独调用 `ThreadManager.shutdown()` 关闭。

## 获取内置服务

在项目任意位置调用 `AtriProvider.getInstance()` 获取当前实例（未初始化时会抛 `IllegalStateException`）：

| 方法 | 返回类型 | 说明 |
| --- | --- | --- |
| `getSettings()` | `AtriSettings` | 当前框架配置 |
| `reloadSettings()` | `void` | 从 YAML 重载配置，失败时保留旧配置 |
| `updateSettings(List<Map<String, Object>>)` | `void` | 局部更新配置文件并同步到内存 |
| `getServer()` | `Javalin` | 内置 HTTP 服务实例，初始化后可注册业务路由 |
| `getScheduler()` | `Scheduler` | 即时、延迟与固定间隔调度器 |
| `getTaskScheduler()` | `TaskScheduler` | 按时间点触发的周期计划调度器 |
| `getChatService()` | `ChatService` | QQ 聊天服务（仅启用 QQ 后可用） |
| `getTokenManager()` | `TokenManager` | QQ 令牌管理器（仅启用 QQ 后可用） |
| `getAccessService()` | `AccessService` | 账号与权限扩展点 |
| `getLogRecorder()` | `LogRecorder` | 日志与审计回调扩展点 |
| `getBotCommand()` | `BotCommand` | 指令资源与禁用策略扩展点 |
| `getCommandService()` | `CommandService` | 指令注册、查询与分发服务 |
| `getMaintenanceMessage()` | `ImageComponent` | 维护状态回复图片，默认 `null` |

服务未初始化或 Provider 已关闭时，调用 `getServer()`、`getChatService()`、`getTokenManager()`、`getScheduler()`、`getTaskScheduler()` 会抛 `IllegalStateException`。

正常接入直接走 `initialize()` 即可，不需要手动调用 `setInstance(provider)`。

## 业务扩展

下面几个扩展点框架都给了空实现/安全默认值，你的项目用到哪块就重写哪块。

```java
package example;

import top.yzljc.atricore.AtriProvider;
import top.yzljc.atricore.core.LogRecorder;

public final class ServiceProvider extends AtriProvider {
    private final LogRecorder logRecorder = new LogRecorder() {
        @Override
        public void alert(String message) {
            System.getLogger(ServiceProvider.class.getName())
                    .log(System.Logger.Level.WARNING, message);
        }
    };

    @Override
    public LogRecorder getLogRecorder() {
        return logRecorder;
    }
}
```

::: warning 注意复用实例
`getSettings()`、`getAccessService()`、`getLogRecorder()`、`getBotCommand()` 必须返回非空对象，且应在整个 Provider 生命周期内复用同一个实例，不要每次调用都 `new`。
:::

### AccessService（账号与权限）

用于把你的用户体系和权限表接进框架。默认实现不查库、所有权限返回 `false`。

| 方法 | 返回类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `findByQqUserOpenId(openId)` | `AtriAccount` | `null` | 按 QQ 用户 OpenID 查账号 |
| `findByQqUserUin(uin)` | `AtriAccount` | `null` | 按 QQ 号查账号 |
| `isAdmin(userId)` | `boolean` | `false` | 是否为机器人管理员 |
| `hasPermission(userId, permission)` | `boolean` | `false` | 是否拥有指定权限节点 |
| `isBlocked(userId)` | `boolean` | `false` | 是否被封禁 |
| `isIgnored(userId)` | `boolean` | `false` | 是否被忽略 |
| `isGroupBlacklisted(groupId)` | `boolean` | `false` | 群是否在黑名单中 |
| `getRole(userId)` | `UnifiedRole` | `USER` | 查询机器人账号角色 |
| `allowProactiveMsg(groupId)` | `boolean` | `false` | 该 QQ 群是否允许主动消息 |
| `setAllowProactiveMsg(groupId, allowed)` | `void` | 空操作 | 更新群主动消息开关 |

`userId` 按来源平台传入：QQ 群/私聊是用户 OpenID，Napcat 是 QQ 号，频道是统一用户标识（可能为 `null`）。机器人权限与 QQ 群主/管理员身份互不影响。

### LogRecorder（日志、统计与链路追踪）

用于接收框架发出的请求、事件、发送记录、告警和指令耗时报告。默认全部空实现，详见 [LogRecorder 源码](https://github.com/Atri-DevTeam/AtriBot/blob/886525772fa6b1369308a89c3c12d6d865312fbf/atri-core/src/main/java/top/yzljc/atricore/core/LogRecorder.java)。

| 方法 | 用途 |
| --- | --- |
| `recordSend` | 记录发出的 HTTP 请求，可返回一个业务自定义关联 ID（默认 `null`） |
| `recordResponse` / `recordError` | 记录接口响应或报错 |
| `recordEvent` / `qqEventDispatched` | 记录 QQ 原始上报事件 / 事件分发结果 |
| `recordSentGroupMessage` / `recordSentC2CMessage` | 记录成功发出的 QQ 群聊 / 私聊消息 |
| `napcatPacket` | 接收 Napcat 原始上报包 |
| `callGroupMessageSend` / `callPrivateMessageSend` / `callRecallMessage` | 统计 Napcat 发送与撤回调用（在请求发出前计数） |
| `callCommandExecuted` | 统计进入指令分发的次数 |
| `alert` | 接收框架运行告警 |
| `recordLastMsg` | 预留扩展点，当前框架未调用 |
| `isMessageTraceEnabled` | 决定本次指令是否开启耗时链路追踪，默认 `false` |
| `recordMessageTrace` | 接收完整的指令耗时追踪报告 |

::: warning 回调都是同步且并发调用的
`LogRecorder` 实现必须保证线程安全、自己吞掉写库异常，且不要在回调里做重耗时操作阻塞主流程。请求回调里的 `traceId` 来自你自己在 `recordSend()` 返回的值，和 QQ 响应里的 `trace_id` 不是一回事。
:::

**关于指令链路追踪（MessageTrace）**：

- 启用后，框架会从指令分发开始计时，自动跟踪经由 `ThreadManager` 和 `RateLimitedTaskQueue` 提交的子任务（包括排队和 HTTP 请求耗时），等关联任务全部结束后回调 `recordMessageTrace`。
- 报告不记录消息正文、请求体或密钥，单次最多记 48 个环节和 8 条附加信息。
- 如果你在指令里开了自建线程或第三方线程池，想把耗时也算进链路，用 `MessageTrace.capture()` 包装任务（任务被取消或拒绝时调 `Task.cancel()`）；反之，不想被计入当前链路的后台任务用 `MessageTrace.detached()` 提交。

### BotCommand（指令配置与策略）

| 方法 | 返回类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `commandResource()` | `String` | `atribot.yml` | 指令声明文件在 classpath 中的路径 |
| `unknownCommandMessage()` | `String` | `未知指令` | 未知指令时的默认回复 |
| `disabledReason(commandName, groupId)` | `Optional<String>` | `Optional.empty()` | 返回非空时，直接回复该原因并拦截指令 |
| `isAdditionalCommand(content)` | `boolean` | `false` | 扩展 `QQMessage.isCommand()` 的识别范围（不影响实际触发，无前缀触发仍需配置 `prefixless-aliases`） |
