# Ark 卡片

[API 目录](../%E6%96%87%E6%A1%A3%E7%9B%AE%E5%BD%95.md) · 包 `top.yzljc.atricore.chat.official.ark`

Ark 卡片使用 QQ 开放平台的固定模板和键值字段，目前内置封装了模板 23、24、37 三种。

::: danger 被动回复仅限私域机器人
使用 `replyMessage`（同步或异步）以被动回复方式发送 Ark 卡片时，需要**私域机器人**权限。模板 23、24、37 均受此限制；公域机器人仅能通过主动消息接口发送。
:::

## 发送示例（模板 23）

```java
import top.yzljc.atricore.chat.official.GroupChat;
import top.yzljc.atricore.chat.official.RT;
import top.yzljc.atricore.chat.official.ark.Ark;
import top.yzljc.atricore.chat.official.ark.Ark23;
import java.util.List;

Ark card = Ark.ark23("查询列表", "收到查询结果", List.of(
        Ark23.Item.text("当前状态正常"),
        Ark23.Item.link("详情", "https://example.com/detail")));
String sentId = GroupChat.replyMessage(groupOpenId, RT.message(messageId), card);
```

## 模板工厂方法

| 工厂方法 | 参数顺序（均为非 `null` 的 `String`，`items` 为列表） |
| --- | --- |
| `Ark.ark23` | `description`（描述）、`prompt`（提示文案）、`items`（`List<Ark23.Item>` 列表项） |
| `Ark.ark24` | `description`（描述）、`prompt`（提示文案）、`title`（标题）、`metaDescription`（正文）、`picUrl`（封面图）、`jumpUrl`（跳转链接）、`subTitle`（副标题） |
| `Ark.ark37` | `prompt`（提示文案）、`title`（标题）、`subTitle`（副标题）、`picUrl`（大图地址）、`jumpUrl`（跳转链接） |

模板 23 的列表项类型为 `Ark23.Item`（`record Item(String description, String link)`）：

- 纯文本项：`Ark23.Item.text(description)`
- 链接项：`Ark23.Item.link(description, link)`（链接不能为空）
- 直接构造：`new Ark23.Item(description, link)`

## 组合与发送

- `Ark23`、`Ark24`、`Ark37` 均实现 `Ark.ArkContent`，也可以先构造模板对象再用 `new Ark(content)` 包装，并通过 `getType()`、`getContent()` 读取类型和内容。
- 群聊（`GroupChat` / `AsyncGroupChat`）和私聊（`C2CChat` / `AsyncC2CChat`）均提供主动发送 `sendMessage` 与被动回复 `replyMessage` 的 `Ark` 重载。
- Ark 发送入口不支持附带 `ActionButton`。

::: warning 需提前开通平台模板权限
Ark 模板的可用范围和允许发送的场景取决于 QQ 开放平台为当前机器人开通的权限。如果本地构造对象正常但发送被平台拒绝，请先在开放平台确认对应模板是否已授权。
:::
