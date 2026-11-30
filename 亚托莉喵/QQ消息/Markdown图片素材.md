# Markdown 图片素材

[API 目录](../%E6%96%87%E6%A1%A3%E7%9B%AE%E5%BD%95.md) · [图片与文件](%E5%9B%BE%E7%89%87%E4%B8%8E%E6%96%87%E4%BB%B6%E4%B8%8A%E4%BC%A0.md)

`MaterialImages` 用于管理当前机器人的 Markdown 图片素材。上传完成后保存返回的 `imageId` 和 `url`，后续发 Markdown 消息时即可直接引用 `qqbot-media://image/v1/...`。

## 上传与引用

```java
import top.yzljc.atricore.chat.official.Markdown;
import top.yzljc.atricore.chat.official.TC;
import top.yzljc.atricore.chat.official.media.MaterialImages;
import java.nio.file.Path;

var image = MaterialImages.upload(Path.of("images/banner.webp"));
String reference = image.url();
var message = TC.md(Markdown.materialImage(reference, 800, 400));
```

如果手里已经是图片字节数组，可以直接调用 `MaterialImages.upload(bytes, "banner.webp")`。上传方法会自动计算 MD5 与 SHA1，依次完成申请上传、PUT 二进制和确认上传三步，不会发送任何聊天消息。

`Markdown.materialImage(reference, width, height)` 同时接受完整素材引用或其中的 token，返回对应的 Markdown 图片语法；`width` 和 `height` 单位为像素且必须大于 0。原有的 `Markdown.img(url, width, height)` 同样可以直接传入完整的素材引用。

::: warning 配额与有效期
- 单张图片最大 10 MB，支持 PNG、JPEG、GIF 和 WebP，文件扩展名必须与实际格式一致。
- 每个机器人最多保存 100 张有效素材。
- 素材每次被消息成功引用后，有效期会顺延至 90 天；连续 90 天未被引用则会失效。
- 素材引用与当前机器人绑定，无法跨机器人使用。
:::

## 查询与删除

```java
var page = MaterialImages.list(null);
for (var image : page.images()) {
    String id = image.imageId();
    String reference = image.url();
    long expiresAt = image.expiresAt();
}
if (!page.nextCursor().isEmpty()) {
    var next = MaterialImages.list(page.nextCursor());
}

boolean deleted = MaterialImages.delete(imageId);
```

`list` 按上传时间倒序返回当前页数据：`total` 是当前机器人的有效素材总数，`nextCursor` 为空字符串时代表已经到达末页，上传时间和过期时间均为 Unix 秒。

`delete(imageId)` 删除成功返回 `true` 并立即释放配额。素材删除后不能再被新消息引用，但不影响已经发出的历史消息。

::: info 预览地址
`previewUrl` 是平台提供的临时预览地址，仅适合管理后台展示。链接过期后重新查询列表即可，不要把它当作长期消息引用保存。
:::

## 分步上传

如果需要自行控制二进制传输流程，可以拆分为以下两步：

| 方法 | 参数与返回值 |
| --- | --- |
| `prepare(fileName, fileSize, contentType, md5, sha1)` | 返回 `UploadTask(uploadId, presignedUrl, expiresIn)` |
| `complete(uploadId, md5)` | 返回 `UploadedImage(imageId, url, ttl, previewUrl)` |

拿到 `presignedUrl` 后，由业务代码自行发起 HTTP PUT 上传原始图片字节：

- `Content-Type` 必须与 `prepare` 时完全一致。
- **不要**向预签名地址附加机器人的 `Authorization` 请求头。
- PUT 成功后，取响应头 `ETag` 去掉双引号的值传给 `complete`。
- 上传任务有效期为 4 小时，预签名地址的实际有效期以 `expiresIn` 为准。

## 异常处理

本类方法均为同步网络请求，请放在允许阻塞 I/O 的工作线程中调用。

| 异常 | 含义 |
| --- | --- |
| `IllegalArgumentException` | 图片大小、格式、文件名或参数不合法 |
| `MaterialImages.ApiException` | QQ 平台拒绝请求，可通过 `code()` 和 `httpStatus()` 读取错误详情 |
| `IOException` | 文件读取、上传传输或响应校验失败 |
| `InterruptedException` | 请求被中断，调用方应恢复中断标记并停止后续操作 |

常见平台错误码：

| 错误码 | 说明 |
| --- | --- |
| `40035007` | 素材数量达到上限 |
| `40035008` | 图片不存在 |
| `40035009` | 引用已过期或已删除 |
| `40035010` | 引用无效或不属于当前机器人 |

如果上传或删除请求发生超时，建议先调用 `list` 确认平台侧实际状态，避免盲目重复操作。

更多细节见 [QQ 官方素材管理文档](https://bot.q.qq.com/wiki/develop/api-v2/server-inter/message/material-management.html)。
