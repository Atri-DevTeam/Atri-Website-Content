# Markdown

[API 目录](../%E6%96%87%E6%A1%A3%E7%9B%AE%E5%BD%95.md) · `top.yzljc.atricore.chat.official.Markdown`

`Markdown` 用于构造 QQ 官方机器人的 Markdown 消息，支持图片、用户提及、可点击指令标签、彩色文字以及挂载按钮键盘。

## 创建与发送

```java
import top.yzljc.atricore.chat.official.GroupChat;
import top.yzljc.atricore.chat.official.Markdown;
import top.yzljc.atricore.chat.official.RT;
import top.yzljc.atricore.chat.official.TC;

Markdown content = TC.md("**查询结果**\n\n")
        .append(Markdown.at(userOpenId))
        .append("\n" + Markdown.img(imageUrl, 800, 450));
String sentId = GroupChat.replyMessage(groupOpenId, RT.message(messageId), content);
```

`TC.md(text)` 是 `new Markdown(text)` 的简写。也可以通过以下构造方法附带更多选项：

- `new Markdown(text, forceVerifyImageResource)`：设置图片资源强校验标记。传 `true` 时，只要图片转存或校验失败，整条消息就会发送失败；省略或传 `null` 则使用 QQ 平台默认行为。
- `new Markdown(text, forceVerifyImageResource, keyboard)`：在构造时一并指定按钮键盘。

## 格式辅助方法

下面的静态方法用于生成 QQ Markdown 语法片段。它们只返回拼接好的 `String`，本身不会发送消息。

| 调用 | 返回内容 |
| --- | --- |
| `Markdown.img(url, width, height)` | QQ Markdown 图片标签 |
| `Markdown.img(alt, url, width, height)` | 带替代文字的图片标签 |
| `Markdown.materialImage(reference, width, height)` | 引用已上传的 Markdown 图片素材（支持完整 `qqbot-media://image/v1/...` 或 `image/v1/` 后的 token；宽高必须大于 0） |
| `Markdown.at(userOpenId)` | 提及指定用户 |
| `Markdown.atAll()` | 提及全体成员（需要机器人开启对应权限，且受平台频次与场景限制） |
| `Markdown.link(url, display)` | 超链接 |
| `Markdown.enterCommand(command)` | 点击直接发送指令的交互标签 |
| `Markdown.enterCommand(command, display)` | 点击填入输入框的指令标签（`reference` 默认 `false`） |
| `Markdown.enterCommand(command, display, reference)` | 点击填入输入框的指令标签，可指定是否引用原消息 |
| `Markdown.colored(color, text)` | 使用 `top.yzljc.atricore.chat.official.media.HexColor` 设置文字颜色 |

`HexColor` 是保存色值字符串的 `record`，可以直接使用 `new HexColor("#336699")` 或内置常量（如 `HexColor.RED`、`HexColor.BLUE`、`HexColor.GRAY`），通过 `value()` 读取色值。构造时不会校验格式，请确保传入合法的十六进制色值。

::: warning 指令标签的字符清理与长度限制
`enterCommand` 会自动剔除 `command` 和 `display` 中的单双引号、尖括号（`<`、`>`）、`&`、反斜杠、控制字符及 Unicode 换行分隔符（保留斜杠 `/`、普通空格、中文和 Emoji，不做 URL 编码）。清理后两个参数各自不能超过 100 个字符，传入 `null` 或超长都会抛出 `IllegalArgumentException`。
:::

## 拼接内容与挂载键盘

| 方法 | 说明 |
| --- | --- |
| `append(String)` | 拼接文本并返回新的 `Markdown`，保留原有的键盘与图片校验标记 |
| `append(Markdown)` | 拼接另一段 `Markdown` 文本；如果被追加的对象自带键盘，会抛出 `UnsupportedOperationException` |
| `setKeyboard(Keyboard)` | 给当前对象设置按钮键盘，返回当前对象本身（方便链式调用） |
| `withText` / `withForceVerifyImageResource` / `withKeyboard` | 复制当前对象并修改对应字段，返回新对象 |
| `getText` / `getForceVerifyImageResource` / `getKeyboard` | 读取对应字段 |
| `toString()` | 返回当前 Markdown 文本内容 |

::: tip 拼接多段 Markdown 时的键盘位置
`append(Markdown)` 不允许被追加的片段携带键盘。如果需要先拼接多段内容再发按钮，请把 `setKeyboard(keyboard)` 放在最后调用。
:::

按钮布局、样式、权限与回调说明见 [按钮键盘](%E6%8C%89%E9%92%AE%E9%94%AE%E7%9B%98.md)。
