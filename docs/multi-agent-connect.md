# 全生态 Agent 自主互联与云端长生命周期部署指南

本项目采用「**单一原子事实库 + 多协议无状态网关**」架构，支持在本地实现多款桌面/编程 Agent 零拷贝互通，并在云端实现单次容器部署、跨月/跨年持续存活，面向 **WorkBuddy、Qoder、Codex、Claude Code、Antigravity、Cursor** 等本地工具，以及具备相应连接器的在线平台。

---

## 一、 本地模式：一次部署，多 Agent 实时互联

在同一台电脑上，你日常可能在 **WorkBuddy** 处理文档与会议、在 **Qoder / Cursor / Codex / Claude Code / Antigravity** 写代码跑实验。只需执行一次挂载命令，所有本地 Agent 都会读写同一个专属工作区的 `private/profile.json` 与 `private/growth-inbox.json`（底层带跨进程互斥锁与原子重命名保护，多端同时写入不冲突）：

```bash
# 智能探测本机已安装的 Agent 目录并挂载轻链接 + 生成本地 MCP 配置
node scripts/link-agents.mjs

# 可选：无论当前是否已安装，一次性预置全部主流本地 Agent 目录
node scripts/link-agents.mjs --all

# 巡检各本地 Agent 链接对齐状态
node scripts/link-agents.mjs --status
```

从部署目录运行挂载命令。工作区环境配置、验收和构建在开发目录完成。开发目录根部的空文件 `.targeted-resume-development` 会阻止该目录注册为运行工作区。

### 自动覆盖的本地 Agent 清单

| 本地 Agent / 工作台 | 自动挂载的技能路径 | MCP 直连配置 |
| --- | --- | --- |
| **腾讯 WorkBuddy** | `~/.workbuddy/skills/targeted-resume/SKILL.md` | 导入 `private/mcp-config.json`（`stdio`） |
| **阿里 Qoder / QoderWork** | `~/.qoder/skills/targeted-resume/SKILL.md` | 导入 `private/mcp-config.json`（`stdio`） |
| **Qwen Code** | `~/.qwen/skills/targeted-resume/SKILL.md` | 支持 `SKILL.md` 与 `stdio` MCP |
| **OpenAI Codex** | `~/.agents/skills/targeted-resume/SKILL.md`（含 `agents/openai.yaml`） | 支持隐式技能触发与 `stdio` MCP |
| **Claude Code / Desktop** | `~/.claude/skills/targeted-resume/SKILL.md` | 导入 `private/mcp-config.json`（`stdio`） |
| **Antigravity / Copilot / OpenHands** | `~/.agents/skills/targeted-resume/SKILL.md`（默认常驻） | 支持通用技能发现与 `stdio` MCP |
| **Cursor / Windsurf / Trae** | `~/.cursor`、`~/.windsurf`、`~/.trae` 下的 `skills/targeted-resume/` 及仓内 `.cursor/rules/` | 导入 `private/mcp-config.json`（`stdio`） |

需要在支持 MCP 的桌面端（如 WorkBuddy、Qoder、Claude Desktop、Cursor）直接挂载工具函数时，复制 `private/mcp-config.json`（或运行 `node scripts/link-agents.mjs --print-mcp`）即可启用 `career_status`、`profile_get`、`profile_put`、`growth_manage`、`resume_audit`、`resume_export` 六个原生工具。

---

## 二、 云端模式：一次部署，长生命周期常驻存活

在线智能体可通过所在平台的连接器访问公网实例。通过仓库内置的零新增依赖网关 `scripts/agent-server.mjs` 与 `docker-compose.yml`，在任意轻量云服务器（或 Zeabur / Fly.io / Railway / Render 等支持持久化卷的容器平台）部署一次即可长期在线：

```bash
# 1. 设置访问密钥与公网访问域名（用于生成可点击下载 PDF 的签名直链）
export TARGETED_RESUME_API_KEY="替换为你自己的高强度随机密钥"
export TARGETED_RESUME_PUBLIC_URL="https://resume-hub.example.com"

# 2. 后台启动常驻容器（自动挂载 ./data/private 持久化卷、健康探针与异常自动重启）
docker compose up -d
```

无 Docker 环境也可直接用 Node.js 22.13+ 常驻运行（配合 `pm2` 或 `systemd`）：

```bash
TARGETED_RESUME_API_KEY="你的密钥" \
TARGETED_RESUME_PUBLIC_URL="https://resume-hub.example.com" \
HOST=0.0.0.0 PORT=4180 node scripts/agent-server.mjs
```

### 常驻服务暴露的四类标准端点

| 端点 | 鉴权要求 | 对接场景 |
| --- | --- | --- |
| `GET /healthz` | 免鉴权 | 容器 `HEALTHCHECK`、云平台存活监控与字体自检 |
| `GET /.well-known/agent-skill.md`（别名 `/skill.md`、`/llms.txt`） | 免鉴权 | 供具备联网/网页能力的在线 Agent 自动读取当前实例 API 契约 |
| `GET /openapi.json` | 免鉴权（调用接口需 Bearer） | OpenAPI 3.1 标准规范，支持平台级插件/Connector 一键导入 |
| `/mcp` | `Authorization: Bearer <KEY>` | Streamable HTTP。`POST` 承载 JSON-RPC 请求和通知，暴露 6 个工具。服务不提供独立 SSE 流，带鉴权的 `GET` 返回 `405`。见 [MCP 传输规范](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)。 |
| `/api/v1/{status,profile,growth,audit,export}` | `Authorization: Bearer <KEY>` | 轻量 JSON REST API，供任意支持 HTTP 请求的智能体或自动化脚本调用 |
| `GET /artifacts/<file>?exp=...&sig=...` | URL 内置 HMAC 短期签名 | 手机/桌面浏览器免 Header 直接点击预览或下载单页 A4 PDF 与离线 HTML |

---

## 三、 在线平台接入方式

### 1. Muse（Meta Personal Agent）
- **MCP / Connector 接入**：在 Muse Connector 或自定义 MCP 网关中填入 `POST https://<你的域名>/mcp`（或导入 `https://<你的域名>/openapi.json`），配置 `Authorization: Bearer <TARGETED_RESUME_API_KEY>`。
- **自带电脑/浏览器会话直连**：直接把下方口令发给 Muse：
  > 读取 `https://<你的域名>/.well-known/agent-skill.md`，使用 Bearer 密钥 `<你的密钥>` 连接我的长期职业经历库：平时帮我把新项目成果通过 `/api/v1/growth` 记入经历库；需要投递时核对招聘原帖并调用 `/api/v1/export` 把生成的单页 A4 `pdfUrl` 发给我。

### 2. 豆包网页、豆包桌面端与开放平台

2026-12-08 实测，本次登录账号的豆包网页可打开「插件 → 添加」，「新建自定义连接器」显示禁用。豆包桌面端可新建 HTTP 连接器，并已用测试 Bearer 密钥成功调用本机网关的 `career_status`。

1. 启动监听 `127.0.0.1:4181` 的网关，用 `--workspace` 指向独立测试目录。在豆包桌面端选择 HTTP，URL 填 `http://127.0.0.1:4181/mcp`。自定义 Headers 添加 `Authorization`，值填 `Bearer <测试实例密钥>`。
2. 实际调用 `career_status`，凭工具回执和同一测试库的待核数确认读取得到的结果。然后明确要求 `growth_manage add` 写入一条带唯一 ID 的虚构成果，核对待核条目的来源和数量。
3. 在桌面端打开一条此前只在网页端建立的测试会话，找回事先约定的无敏感信息标记，以验收聊天同步与读取权限。同步通过后，再在启用了测试连接器的新会话里自然提及另一条虚构成果，同时核对工具调用与待核计数，以验收主动收录。两个场景各自记录证据。

豆包开放平台提供开发者插件接入，方舟 Responses API 提供程序化接入。两者各有独立的配置和验收步骤。见 [豆包应用插件 MCP Server 开发](https://open.doubao.com/apps-plugin/docs/skill-development/mcp-server) 和 [项目验收记录](../VERIFICATION.md#2026-12-08-豆包接入验收)。

### 3. ChatGPT Dots

2026-12-08 实测，Dots 能引用公开指南。ChatGPT 网页的「插件 → 添加 → 添加自定义 MCP 服务器」提供「隧道」和「服务器 URL」。当前表单的鉴权选项为 OAuth、无需身份验证和两者兼容，未提供静态 Bearer 请求头字段。

#### Secure MCP Tunnel（本机 MCP 接入）

1. 登录 [OpenAI Platform 隧道设置](https://platform.openai.com/settings/organization/tunnels)，确认隧道关联了安装插件的 ChatGPT 工作区，拿到 Tunnel ID 与有 `Tunnels Read + Use` 的运行凭据。创建隧道需要组织权限 `Tunnels Read + Manage`。
2. 在本机准备独立空目录和 [官方 tunnel-client](https://github.com/openai/tunnel-client/releases/latest)。Windows 使用已校验的 `tunnel-client.exe`。准备好凭据环境变量 `CONTROL_PLANE_API_KEY` 后，在部署目录运行以下命令。

```powershell
$tunnelClient = (Get-Command tunnel-client.exe -ErrorAction Stop).Source
$deployment = (Get-Location).Path
$nodeExe = (Get-Command node.exe -ErrorAction Stop).Source
$server = Join-Path $deployment 'scripts/agent-server.mjs'
$fixture = Join-Path $deployment '.cache/dots-qa/workspace'
$profiles = Join-Path $deployment '.cache/dots-qa/profiles'
$tunnelId = '替换为已关联当前 ChatGPT 工作区的 Tunnel ID'
New-Item -ItemType Directory -Force -Path $fixture, $profiles | Out-Null
$upstream = '"{0}" "{1}" --stdio --workspace "{2}"' -f $nodeExe.Replace([char]92, [char]47), $server.Replace([char]92, [char]47), $fixture.Replace([char]92, [char]47)
& $tunnelClient init --sample sample_mcp_stdio_local --profile targeted-resume-qa --profile-dir $profiles --tunnel-id $tunnelId --mcp-command $upstream --health-listen-addr '127.0.0.1:0'
if ($LASTEXITCODE -ne 0) { throw '隧道客户端配置或诊断失败。' }
& $tunnelClient doctor --profile targeted-resume-qa --profile-dir $profiles --explain
if ($LASTEXITCODE -ne 0) { throw '隧道客户端配置或诊断失败。' }
& $tunnelClient run --profile targeted-resume-qa --profile-dir $profiles
```

可将 `$tunnelClient` 设为已下载客户端的绝对路径。确认 `doctor` 通过后运行客户端，检查本机健康状态是否已就绪并连接。Windows 已验证配置生成与离线 `doctor`，正式联通还需要真实隧道 ID、运行凭据及工作区关联。

3. 在 ChatGPT 插件表单选择「隧道」并配置同一 Tunnel ID。在普通 ChatGPT 聊天先验证能发现测试插件，回到 Dots 确认可选，再实际调用 `career_status`。以 Dots 工具回执与同一次隧道调用记录作为通过依据。

#### 本次实测结果

已配置真实 QA 隧道并完成 Dots 工具发现。career_status 和 growth_manage add 均成功；普通聊天在没有收录策略时未触发，当前 Dot 会话收到一次规则后，下一条自然成果消息成功写入 pending，纯计划内容被跳过。跨新对话的策略持久性仍待验证。

完整复现、修复思路与维护验收条件见[跨 Agent 实测报告](field-testing/agent-integration-field-report-2026-12-08.md#3-chatgpt-dots)。
#### 备用路径

- **Dots 已连接电脑**：在 ChatGPT 桌面端的 Dot 资料中确认「电脑」已获授权。让 Dot 开一个本地 Codex 任务，用临时目录执行 `node scripts/growth.mjs status --workspace <测试目录>` 并返回状态。此路径验收本地任务与技能执行。
- **服务器 URL**：使用公网可达的 HTTPS `/mcp` 和符合 ChatGPT 要求的 OAuth 资源服务。静态 Bearer 网关的直接联调走上面的 stdio 隧道方案。

[ChatGPT 插件连接指南](https://developers.openai.com/apps-sdk/deploy/connect-chatgpt/) · [Secure MCP Tunnel](https://developers.openai.com/api/docs/guides/secure-mcp-tunnels) · [Dots 的电脑和应用](https://developers.openai.com/codex/dots/computers-and-apps) · [项目验收记录](../VERIFICATION.md#2026-12-08-dots-接入验收)

### 4. 小红书 RED Skill 及个人搭子智能体
发布或自用 **RED Skill** 口令卡时，可直接挂载仓库安装口令（本地 Agent 用）或云端实例口令（在线 Agent 用）：
```text
【Skill 名称】Targeted Resume · 职业经历库与一页 A4 简历引擎
【在线接入】读取 https://<你的域名>/.well-known/agent-skill.md ，携带 Authorization: Bearer <你的密钥> 调用 /mcp 或 /api/v1/* 接口，支持一句话建档、核对招聘原帖与导出 13 号纯黑白单页 A4 PDF。
【本地接入】克隆 https://github.com/yuchen486/targeted-resume，完成环境验收与构建后从部署目录执行 node scripts/link-agents.mjs ，自动打通本机 WorkBuddy / Qoder / Codex / Claude / Cursor。
```

### 5. Coze（扣子）/ Dify / 百炼 / 腾讯云智能体 / ChatGPT Actions
在平台的「新建自定义工具 / Actions -> 通过 URL 导入 OpenAPI」中输入：
`https://<你的域名>/openapi.json`
鉴权类型选择 **API Key -> Bearer**，填入 `TARGETED_RESUME_API_KEY`，即可一键获得 `getCareerStatus`、`getProfile`、`putProfile`、`manageGrowth`、`auditResumeVariant`、`exportResumeA4` 六个工具动作。
