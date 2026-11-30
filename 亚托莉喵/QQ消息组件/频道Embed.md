# QQ 频道 Embed

[API 目录](../%E6%96%87%E6%A1%A3%E7%9B%AE%E5%BD%95.md) · `top.yzljc.atricore.chat.official.Embed`

`Embed` 是 QQ 频道专用的结构化消息卡片，适用于文字子频道和频道私信。目前封装提供被动回复入口。

## 创建与发送

```java
import top.yzljc.atricore.chat.official.Embed;
import top.yzljc.atricore.chat.official.GuildChannelChat;
import top.yzljc.atricore.chat.official.RT;
import java.util.List;

var embed = new Embed("查询结果", "收到查询结果",
        "https://example.com/thumbnail.png", List.of("等级：10", "状态：在线"));
String sentId = GuildChannelChat.replyMessage(channelId, RT.message(messageId), embed);
```

| 构造参数 | 类型 | 含义 |
| --- | --- | --- |
| `title` | `String` | 卡片标题 |
| `prompt` | `String` | 通知栏/会话列表提示文本 |
| `imageUrl` | `String` | 缩略图地址 |
| `fields` | `List<String>` | 按顺序展示的字段文本列表 |

- 四个构造参数均应传非 `null` 值，`fields` 可以传空列表。
- 可通过 `getTitle()`、`getPrompt()`、`getImageUrl()`、`getFields()` 读取已设置的内容。
- 发送到频道私信请使用 `GuildDirectChat.replyMessage(guildId, rt, embed)`（`guildId` 为私信会话 ID）；异步发送对应 `AsyncGuildChannelChat` 和 `AsyncGuildDirectChat`。
