# Napcat HTTP 调用

[API 目录](../%E6%96%87%E6%A1%A3%E7%9B%AE%E5%BD%95.md) · 包 `top.yzljc.atricore.platform.napcat`

`PostRequest` 会从 Provider 配置中读取 Napcat 地址和鉴权 Token，以 JSON POST 方式调用 `RequestType` 中登记的接口路径。

## 调用与结果判断

```java
import top.yzljc.atricore.platform.napcat.PostRequest;
import top.yzljc.atricore.platform.napcat.RequestType;
import java.time.Duration;
import java.util.Map;

var result = PostRequest.getPostResult(RequestType.GET_GROUP_MEMBER_INFO,
        Map.of("group_id", groupId, "user_id", userId), Duration.ofSeconds(10));
if (result == null) throw new IllegalStateException("HTTP 请求失败");
if (!"ok".equals(result.path("status").asText()) || result.path("retcode").asInt(-1) != 0) {
    throw new IllegalStateException("Napcat 操作失败: " + result);
}
var data = result.path("data");
```

| `PostRequest` 静态方法 | 返回类型 | 说明 |
| --- | --- | --- |
| `getPostResult(RequestType type)` | `JsonNode` / `null` | 无参数请求 |
| `getPostResult(RequestType type, Map<String, Object> params)` | `JsonNode` / `null` | 多参数 `Map` 请求 |
| `getPostResult(RequestType type, Map<String, Object> params, Duration timeout)` | `JsonNode` / `null` | 带自定义超时时间的请求 |
| `getSimplePostResult(RequestType type, String key, Object value)` | `JsonNode` / `null` | 单参数快捷请求 |
| `sendPost(RequestType type, Map<String, Object> params)` | `void` | 发送请求并忽略响应 |
| `sendSimplePost(RequestType type, String key, Object value)` | `void` | 单参数发送并忽略响应 |

这些方法都会同步等待响应。遇到 HTTP 非 2xx、空响应或请求异常时会返回 `null`；如果当前线程被中断，会自动恢复中断标记。

::: warning 返回非 `null` 不等于业务成功
只要 HTTP 状态码为 2xx 且返回了 JSON，`getPostResult` 就会原样返回 `JsonNode`，不会自动检查 `status` 和 `retcode`。业务代码必须自己校验 `status` 为 `"ok"` 且 `retcode` 为 `0`。
:::

## 已登记的 `RequestType`

| 分类 | `RequestType` | 路径 |
| --- | --- | --- |
| 用户 | `GET_USER_INFO` / `GET_STRANGER_INFO` | `/get_stranger_info` |
| 用户 | `GET_LOGIN_INFO` | `/get_login_info` |
| 用户 | `BOT_UIN_RANGE` | `/get_robot_uin_range` |
| 好友 | `GET_FRIEND_LIST` | `/get_friend_list` |
| 好友 | `ACCEPT_FRIEND_REQUEST` | `/set_friend_add_request` |
| 资料 | `SEND_LIKE` | `/send_like` |
| 资料 | `SET_PROFILE` | `/set_qq_profile` |
| 群资料 | `GET_GROUP_INFO` | `/get_group_info` |
| 群资料 | `GET_GROUP_LIST` | `/get_group_list` |
| 群资料 | `GET_GROUP_MEMBER_INFO` | `/get_group_member_info` |
| 群操作 | `SEND_SIGN` | `/send_group_sign` |
| 群操作 | `GROUP_POKE` | `/group_poke` |
| 群操作 | `HANDLE_GROUP_PENDING_REQUEST` | `/set_group_add_request` |
| 群操作 | `QUIT_GROUP` | `/set_group_leave` |
| 群操作 | `SET_GROUP_KICK_MEMBER` | `/set_group_kick_members` |
| 消息 | `SEND_GROUP_MSG` | `/send_group_msg` |
| 消息 | `SEND_PRIVATE_MSG` | `/send_private_msg` |
| 消息 | `RECALL_MESSAGE` | `/delete_msg` |
| 转发 | `SEND_GROUP_FORWARD_MSG` | `/send_forward_msg` |
| 转发 | `SEND_PRIVATE_FORWARD_MSG` | `/send_private_forward_msg` |
| 转发 | `FORWARD_SINGLE_MSG` | `/forward_group_single_msg` |
| 交互 | `PUT_EMOJI` | `/set_msg_emoji_like` |
| 交互 | `CLICK_INLINE_KEYBOARD_BUTTON` | `/click_inline_keyboard_button` |
| 语音 | `FETCH_PTT_TEXT` | `/fetch_ptt_text` |

`GET_USER_INFO` 和 `GET_STRANGER_INFO` 对应同一路径，调用 `getRequestLink()` 可获取对应的路径字符串。

::: info 仅登记路径的枚举项
表中部分接口只定义了 `RequestType` 枚举，core 没有提供类型化封装或参数校验（尤其是 `SET_GROUP_KICK_MEMBER` 批量移除成员和 `CLICK_INLINE_KEYBOARD_BUTTON` 点击内联按钮）。调用时需要对照你部署的 Napcat 版本自行组装参数 `Map`。
:::

群操作和资料设置的常用参数见 [群操作](%E7%BE%A4%E6%93%8D%E4%BD%9C.md)、[用户与好友](%E7%94%A8%E6%88%B7%E4%B8%8E%E5%A5%BD%E5%8F%8B.md)；日常发消息与合并转发优先使用 [消息](%E6%B6%88%E6%81%AF.md)。

## 语音识别与调试群

- **语音转文字**：使用 `RequestType.FETCH_PTT_TEXT` 传入 `message_id`，从响应的 `data.text` 读取文本。如果返回 `null` 或缺少该字段，按识别失败处理。
- **调试群通知**：`top.yzljc.atricore.chat.napcat.NapcatDebugGroup.sendAsync(String message)` 会把文本提交到共享执行器，异步发送到配置的 Napcat 调试群。方法返回 `void`，拿不到发送结果的 `Future`。
