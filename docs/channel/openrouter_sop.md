# OpenRouter 接入 SOP

本文档用于指导在当前仓库中接入 OpenRouter 渠道，并通过本地签发的 `sk-...` 令牌对外提供统一访问入口。

## 目标

- 用户只使用本地签发的 `sk-...`
- 用户请求统一访问本地网关 `/v1/...`
- 后端使用渠道配置的 OpenRouter 上游密钥转发请求
- 本地保留日志、审计、限流、分组和额度控制

## 前提确认

在开始前，先确认以下条件：

1. 已能访问后台的“渠道管理”和“令牌管理”
2. 已能访问“系统设置 -> 分组与模型定价设置 -> 分组相关设置”
3. 已持有可用的 OpenRouter 上游 API Key
4. 已确认当前服务入口地址，例如：

```text
http://127.0.0.1:3002/v1
```

## 步骤 1：新增 OpenRouter 专用分组

进入：

```text
系统设置 -> 分组与模型定价设置 -> 分组相关设置
```

### 1.1 分组倍率

在 `分组倍率` 中新增 `openrouter`：

```json
{
  "default": 1,
  "vip": 1,
  "svip": 1,
  "openrouter": 1
}
```

### 1.2 用户可选分组

如果需要在 UI 中创建 token 并为 token 选择 `openrouter` 分组，则需要在 `用户可选分组` 中新增：

```json
{
  "default": "默认分组",
  "vip": "VIP分组",
  "svip": "SVIP分组",
  "openrouter": "OpenRouter专用"
}
```

### 1.3 暂时不要改的项

以下配置项不是当前必需：

- `分组特殊倍率`
- `分组特殊可用分组`
- `自动分组 auto`

只有在你需要给不同用户组设置特殊倍率，或者做自动故障切换时才需要动它们。

## 步骤 2：创建 OpenRouter 渠道

进入：

```text
渠道管理 -> 新建渠道
```

按如下方式填写：

- 类型：`OpenRouter`
- 是否为企业账户：只有你确实使用 Enterprise 返回格式时才开启
- 名称：建议填写 `openrouter-prod` 或 `openrouter-main`
- 密钥：填写 OpenRouter 的真实上游 API Key
- API地址：留空
- 分组：选择 `openrouter`

### 2.1 关于 API 地址

对于官方 OpenRouter 渠道，`API地址` 建议留空，让系统使用内置默认地址。

### 2.2 关于模型填写

这是最容易出错的地方。

**不要填写裸模型名，也不要只看下拉候选。**

对于 OpenRouter，模型字段里应填写 **OpenRouter 官方 `/models` 返回的真实模型 ID**。

例如：

```text
google/gemini-2.5-pro-preview
google/gemini-3-pro-preview
anthropic/claude-3.5-sonnet
openai/gpt-5.4
```

### 2.3 一个渠道可挂多个模型

一个 OpenRouter 渠道中可以同时挂多个模型，不需要一个模型建一个渠道。

建议先挂 1 到 2 个你准备正式对外提供的模型，降低排查成本。

## 步骤 3：给模型配置价格或倍率

进入：

```text
系统设置 -> 分组与模型定价设置
```

可选路径：

- `价格设置`
- `模型倍率设置`

### 3.1 关键规则

渠道里填的模型名、价格/倍率配置里的模型名、用户请求里的 `model`，必须 **完全一致**。

例如，如果渠道里填的是：

```text
google/gemini-2.5-pro-preview
```

那么价格配置里也必须是：

```text
google/gemini-2.5-pro-preview
```

用户请求时也必须是：

```text
google/gemini-2.5-pro-preview
```

### 3.2 正式环境建议

正式环境建议配价格或倍率，不要长期依赖“未定价模型也允许调用”的宽松模式。

### 3.3 联调阶段临时方案

如果只是本地联调，可以暂时开启：

```text
系统设置 -> 运营设置 -> 通用设置 -> 自用模式
```

这会允许未配置价格/倍率的模型先走通链路。

## 步骤 4：创建对外 token

进入：

```text
令牌管理 -> 新建令牌
```

按如下方式填写：

- 名称：自定义，例如 `openrouter-user-01`
- 令牌分组：`openrouter`
- 额度 / 过期时间 / IP 限制：按需配置

用户只应持有这里创建出来的本地 `sk-...`，不要把 OpenRouter 的真实 key 给用户。

## 步骤 5：用户侧接入方式

用户对外使用：

- `base_url`：本地网关地址，例如 `http://127.0.0.1:3002/v1`
- `api_key`：本地签发的 `sk-...`

### 5.1 查询模型列表

```bash
curl http://127.0.0.1:3002/v1/models \
  -H 'Authorization: Bearer sk-你的本地token'
```

### 5.2 发起聊天请求

```bash
curl http://127.0.0.1:3002/v1/chat/completions \
  -H 'Authorization: Bearer sk-你的本地token' \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "google/gemini-2.5-pro-preview",
    "messages": [
      {"role": "user", "content": "你好，返回一句测试成功"}
    ]
  }'
```

### 5.3 OpenAI SDK 示例

```python
from openai import OpenAI

client = OpenAI(
    api_key="sk-你的本地token",
    base_url="http://127.0.0.1:3002/v1",
)

resp = client.chat.completions.create(
    model="google/gemini-2.5-pro-preview",
    messages=[{"role": "user", "content": "你好"}],
)

print(resp)
```

## 步骤 6：验收清单

完成接入后，至少验证下面 4 项：

1. `GET /v1/models` 能返回你配置的模型
2. `POST /v1/chat/completions` 能返回正常响应
3. “使用日志”里能看到对应记录
4. token 和用户额度能按预期变更

## 常见错误与处理

### 1. `/v1/models` 返回空数组

常见原因：

- token 分组与渠道分组不一致
- 模型没有配置价格/倍率

### 2. `model_not_found`

常见原因：

- 请求体里的 `model` 不是渠道里实际配置的模型名

### 3. `is not a valid model ID`

常见原因：

- 渠道里填的不是 OpenRouter 官方真实模型 ID

### 4. `无效的令牌`

常见原因：

- 用户请求头写错，最常见是误写成 `sk-sk-...`

## 推荐的最小正式配置

如果你是第一次接 OpenRouter，建议先用下面的最小组合：

- 分组：`openrouter`
- 渠道数量：1 个
- 模型数量：1 到 2 个
- 价格配置：只给这 1 到 2 个模型配置
- token：只发 `openrouter` 分组 token

这样最容易排查问题，也最不容易串路由。
