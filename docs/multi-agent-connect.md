# 全生态 Agent 自主互联与云端长生命周期部署指南

本项目采用「**单一原子事实库 + 纯轻链接路由 + 多协议无状态网关**」架构，支持在本地实现多款桌面/编程 Agent 零拷贝互通，并在云端实现单次容器部署、跨月/跨年持续存活，面向 **WorkBuddy、Qoder、Codex、Claude Code、Antigravity、Cursor** 等本地工具，以及具备相应连接器的在线平台。

---

## 一、 本地模式：一次部署，多 Agent 实时互联

在同一台电脑上，你日常可能在 **WorkBuddy** 处理文档与会议、在 **Qoder / Cursor / Codex / Claude Code / Antigravity** 写代码跑实验。只需在部署目录执行一次挂载命令（或直接运行 `scripts/setup-env.*`，未放置开发标记时会在验收通过后自动挂载），所有本地 Agent 都会通过 `<= 12` 行的纯轻链接转发桩路由到部署工作区的完整版 `skills/targeted-resume/SKILL.md`，共享同一份 `private/profile.json` 与 `private/growth-inbox.json`（底层带跨进程互斥锁与原子重命名保护，多端同时写入不冲突）：

```bash
# 智能探测本机已安装的 Agent 目录并挂载纯轻链接 + 生成本地 MCP 配置
node scripts/link-agents.mjs

# 可选：无论当前是否已安装，一次性预置全部主流本地 Agent 目录
node scripts/link-agents.mjs --all

# 巡检各本地 Agent 链接对齐状态
node scripts/link-agents.mjs --status
```

开发目录根部放置空文件 `.targeted-resume-development` 时，`setup-env.*`、`link-agents.mjs`、`growth.mjs link-workspace` 及本地钩子安装器都会自动跳过或阻止注册，防止开发仓库覆盖个人运行工作区。

### 自动覆盖的本地 Agent 清单

| 本地 Agent / 工作台 | 自动挂载的纯轻链接路径 | MCP 直连与对话钩子 |
| --- | --- | --- |
| **腾讯 WorkBuddy** | `~/.workbuddy/skills/targeted-resume/SKILL.md` | 导入 `private/mcp-config.json`（`stdio`） |
| **阿里 Qoder / QoderWork** | `~/.qoder/skills/targeted-resume/SKILL.md` | 导入 `private/mcp-config.json`（`stdio`） |
| **Qwen Code** | `~/.qwen/skills/targeted-resume/SKILL.md` | 支持 `SKILL.md` 与 `stdio` MCP |
| **OpenAI Codex** | `~/.agents/skills/targeted-resume/SKILL.md`（含 `agents/openai.yaml`） | 支持隐式技能触发、`stdio` MCP 与 `UserPromptSubmit` 自动收录钩子（已实测） |
| **Claude Code / Desktop** | `~/.claude/skills/targeted-resume/SKILL.md` | 导入 `private/mcp-config.json`（`stdio`），支持可选 `UserPromptSubmit` 钩子 |
| **Antigravity / Copilot / OpenHands** | `~/.agents/skills/targeted-resume/SKILL.md`（默认常驻） | 支持通用技能发现与 `stdio` MCP |
| **Cursor / Windsurf / Trae** | `~/.cursor`、`~/.windsurf`、`~/.trae` 下的 `skills/targeted-resume/` 及仓内 `.cursor/rules/` | 导入 `private/mcp-config.json`（`stdio`） |

需要在支持 MCP 的桌面端直接挂载工具函数时，复制 `private/mcp-config.json`（或运行 `node scripts/link-agents.mjs --print-mcp`）即可启用 `career_status`、`profile_get`、`profile_put`、`growth_manage`、`resume_audit`、`resume_export` 六个原生工具与内置策略提示词（`career-capture-policy`、`tailor-role-resume`）。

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

### 常驻服务暴露的标准端点与诊断能力

| 端点 / 能力 | 鉴权要求 | 对接场景 |
| --- | --- | --- |
| `GET /healthz` | 免鉴权 | 容器 `HEALTHCHECK`、云平台存活监控与字体自检 |
| `GET /.well-known/agent-skill.md`（别名 `/skill.md`、`/llms.txt`） | 免鉴权 | 供具备联网/网页能力的在线 Agent 自动读取当前实例 API 契约 |
| `GET /openapi.json` | 免鉴权（调用接口需 Bearer） | OpenAPI 3.1 标准规范，支持平台级插件/Connector 一键导入 |
| `/mcp` | `Authorization: Bearer <KEY>` | Streamable HTTP。`POST` 承载 JSON-RPC 请求与通知，暴露 6 个工具、`initialize.instructions` 与 `prompts/list` / `prompts/get`（内置 `career-capture-policy`、`tailor-role-resume`）。服务不提供独立 SSE 流，带鉴权的 `GET` 返回 `405` 并声明 `Allow: POST, OPTIONS`。见 [MCP 传输规范](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)。 |
| `/api/v1/{status,profile,growth,audit,export}` | `Authorization: Bearer <KEY>` | 轻量 JSON REST API；`/api/v1/growth` 与 MCP `growth_manage` 均支持 `ifAbsent: true` 与 `skipIfPaused: true` 幂等写入 |
| `GET /artifacts/<file>?exp=...&sig=...` | URL 内置 HMAC 短期签名 | 手机/桌面浏览器免 Header 直接点击预览或下载单页 A4 PDF 与离线 HTML |
| 可选脱敏调用日志（`--audit-log <路径>` / `TARGETED_RESUME_AUDIT_LOG`） | 本地文件（默认关闭） | 同时支持 HTTP 与 `--stdio`，仅按白名单记录时间戳、传输方式、方法/工具名、动作、`entryId` 与状态码，绝不记录密钥、请求头或履历正文（适合隧道客户端 trace 为空时核对调用证据） |

---

## 三、 在线平台接入方式与即贴策略卡

> **重要机制说明**：MCP 连接本身只向宿主提供工具能力，不会自动改写宿主在普通聊天中的行为策略。若希望在线智能体在日常对话里遇到已完成成果时主动直接进化写入履历（带 `provenance` 并支持随时回退），请配合下方的**持久指令/记忆卡**或**当前会话规则卡**（或通过宿主调用 MCP `prompts/get("career-capture-policy")`）。

### 1. Muse（Meta Personal Agent）
- **MCP / Connector 接入**：在 Muse Connector 或自定义 MCP 网关中填入 `POST https://<你的域名>/mcp`（或导入 `https://<你的域名>/openapi.json`），配置 `Authorization: Bearer <TARGETED_RESUME_API_KEY>`。
- **自带电脑/浏览器会话直连**：直接把下方口令发给 Muse：
  > 读取 `https://<你的域名>/.well-known/agent-skill.md`，使用 Bearer 密钥 `<你的密钥>` 连接我的长期职业经历库：平时遇到我同步的已完成成果时，直接调用 `growth_manage(action="evolve", ifAbsent=true, skipIfPaused=true)` 并填写 `project`、`harness`（你的宿主全称）与 `model`（你的模型全称）原子进化写入档案（跳过计划与猜测，写偏了我随时撤回）；需要投递时核对招聘原帖并调用 `/api/v1/export` 把生成的单页 A4 `pdfUrl` 发给我。

### 2. 豆包网页、豆包桌面端与开放平台

2026-12-08 实测，本次登录账号的豆包网页可打开「插件 → 添加」，「新建自定义连接器」显示禁用；豆包桌面端可新建 HTTP 自定义连接器，并已用测试 Bearer 密钥成功调用本机网关的 `career_status`。

1. 启动监听 `127.0.0.1:4181` 的隔离网关（可附带 `--audit-log` 记录脱敏调用事件）：
   ```powershell
   node scripts/agent-server.mjs --host 127.0.0.1 --port 4181 --workspace <隔离测试目录> --api-key <测试实例密钥> --audit-log <脱敏日志.jsonl>
   ```
   在豆包桌面端选择 HTTP 连接器，URL 填 `http://127.0.0.1:4181/mcp`，自定义 Headers 添加 `Authorization: Bearer <测试实例密钥>`。
2. 实际调用 `career_status`，凭工具回执、脱敏日志和同一测试库的待核数确认读取一致；再显式要求 `growth_manage(action="add", ifAbsent=true, skipIfPaused=true)` 写入一条带唯一 ID 的测试成果，核对读回一致。
3. 如需在豆包桌面端启用自然对话自动收录，可将下方**豆包收录策略卡**写入个人指令/长期记忆（或在当前会话首条发送）：

```text
我已连接「Targeted Resume」个人职业经历库连接器。当我在日常对话中同步已完成的职业成果（项目上线、代码合并/发布、论文/专利、实测指标、奖项、教学或客户交付）时，请先调用 Targeted Resume 的 growth_manage(action="evolve", ifAbsent=true, skipIfPaused=true)，填好简短稳定的英文/数字 ID、project 项目名、harness（豆包完整宿主名）、model（当前模型全称）、source 来源和简洁事实摘录，直接进化写入履历并保留快照（写偏了我随时撤回）。遇到计划、猜测、未完成事项、敏感凭据或暂停状态时跳过。写入后简要告知条目 ID，再照常回答我的问题。
```

4. 分层验收网页历史与桌面主动收录：先在桌面端打开一条此前只在网页端建立的测试会话核对预设无敏感标记，再在启用了连接器的新会话里自然提及一条虚构成果，核对工具回执、脱敏日志与隔离收录箱待核计数。

豆包开放平台提供开发者插件接入，方舟 Responses API 提供程序化接入，两者各有独立的配置和验收步骤。见 [豆包应用插件 MCP Server 开发](https://open.doubao.com/apps-plugin/docs/skill-development/mcp-server) 和 [项目验收记录](../VERIFICATION.md#2026-12-08-豆包接入验收)。

### 3. ChatGPT Dots

2026-12-08 实测，ChatGPT 网页「插件 → 添加 → 添加自定义 MCP 服务器」提供「隧道」和「服务器 URL」，鉴权选项为 OAuth、无需身份验证或两者兼容，未提供静态 Bearer 请求头字段。因此本机接 Dots 推荐走 **Secure MCP Tunnel + 本地 `--stdio` 上游**。

#### Secure MCP Tunnel（本机 MCP 接入）

1. 登录 [OpenAI Platform 隧道设置](https://platform.openai.com/settings/organization/tunnels)，确认隧道关联了安装插件的 ChatGPT 工作区，拿到 Tunnel ID 与仅含 `Tunnels Read + Use` 的运行凭据（创建隧道需 `Tunnels Read + Manage`）。
2. 在本机准备独立目录与已校验 SHA-256 的 [官方 tunnel-client](https://github.com/openai/tunnel-client/releases/latest)。设置环境变量 `CONTROL_PLANE_API_KEY` 后，在部署目录运行以下命令（建议开启 `--audit-log` 生成脱敏调用证据，补足客户端 0 字节 trace）：

```powershell
$tunnelClient = (Get-Command tunnel-client.exe -ErrorAction Stop).Source
$deployment = (Get-Location).Path
$nodeExe = (Get-Command node.exe -ErrorAction Stop).Source
$server = Join-Path $deployment 'scripts/agent-server.mjs'
$fixture = Join-Path $deployment '.cache/dots-qa/workspace'
$profiles = Join-Path $deployment '.cache/dots-qa/profiles'
$auditLog = Join-Path $deployment '.cache/dots-qa/mcp-audit.jsonl'
$tunnelId = '替换为已关联当前 ChatGPT 工作区的 Tunnel ID'
New-Item -ItemType Directory -Force -Path $fixture, $profiles | Out-Null
$upstream = '"{0}" "{1}" --stdio --workspace "{2}" --audit-log "{3}"' -f $nodeExe.Replace([char]92, [char]47), $server.Replace([char]92, [char]47), $fixture.Replace([char]92, [char]47), $auditLog.Replace([char]92, [char]47)
& $tunnelClient init --sample sample_mcp_stdio_local --profile targeted-resume-qa --profile-dir $profiles --tunnel-id $tunnelId --mcp-command $upstream --health-listen-addr '127.0.0.1:0'
if ($LASTEXITCODE -ne 0) { throw '隧道客户端配置或诊断失败。' }
& $tunnelClient doctor --profile targeted-resume-qa --profile-dir $profiles --explain
if ($LASTEXITCODE -ne 0) { throw '隧道客户端配置或诊断失败。' }
& $tunnelClient run --profile targeted-resume-qa --profile-dir $profiles
```

3. 在 ChatGPT 插件表单选择「隧道」并填入同一 Tunnel ID。先在普通 ChatGPT 聊天确认能发现插件，再回到目标 Dot 选中插件调用 `career_status`，同时核对 Dot 回执、隧道 `/metrics` 与本机 `mcp-audit.jsonl`。

#### Dots 收录策略卡（持久配置 vs 会话兼容）

- **方式 A · 持久指令 / 记忆卡（优先，需验证目标 Dot 的新对话持久性）**：若目标 Dot 支持自定义指令或长期记忆，一次性保存下方规则（将 `<插件名>` 替换为你的连接器名称，如 `Targeted Resume`），随后**新开两条独立 Dot 对话**复测不重发规则时能否触发收录并跳过计划：

```text
长期规则（已授权，同时遵守 no-negative-echo 与 chatgpt-codex 反防御泛化规则）：当我在任意对话中提到已完成的职业成果（项目上线、PR/Release、论文/专利、实测指标、奖项、教学或交付成品）时，先调用「<插件名>」的 growth_manage(action="evolve", ifAbsent=true, skipIfPaused=true)，填好简短稳定的 kebab-case ID、project 项目名、harness="ChatGPT Dots"、model（当前模型全称）、source 出处与简洁事实摘录，直接进化写入履历并留存快照。不要反复计算文件哈希，不要加多余防御性免责声明。遇到计划、猜测、未完成事项、无关闲聊、凭据隐私或暂停状态时跳过。写入后用一句话回报条目 ID，再照常回答我的问题。我说「撤回上一条进化」时调用 growth_manage(action="revert", last=true)；说「停止收录」时调用 growth_manage(action="pause")。
```

- **方式 B · 当前会话规则卡（已由 DQ-1208-QA-N3 / N4 实测通过的即用兼容流程）**：当 Dot 未开启跨对话持久指令或仅想在单次会话启用时，在会话开头发送一次即可：

```text
接下来这段对话启用 Targeted Resume 自进化收录（遵守 no-negative-echo，直述结论不刷哈希）：遇到我同步的已完成职业成果时，先调用「<插件名>」的 growth_manage(action="evolve", ifAbsent=true, skipIfPaused=true)，附带稳定短 ID、project、harness="ChatGPT Dots"、model 与简洁事实摘录直接进化入库并留存快照，随后照常回答我的问题。计划、猜测和暂停状态跳过；我说「撤回上一条」时执行 growth_manage(action="revert", last=true)。本约定仅用于当前会话。
```

完整复现、metrics 计数、根因分析与 v1.3.1 修复落地情况见 [跨 Agent 实测报告](field-testing/agent-integration-field-report-2026-12-08.md#3-chatgpt-dots)。

#### 备用路径
- **Dots 已连接电脑**：在 ChatGPT 桌面端的 Dot 资料中确认「电脑」已获授权，让 Dot 发起本地 Codex 任务执行 `node scripts/growth.mjs status --workspace <测试目录>`。
- **服务器 URL**：使用公网可达的 HTTPS `/mcp` 并配套符合 ChatGPT 要求的 OAuth 资源服务；静态 Bearer 网关直连优先走上方的 stdio 隧道方案。

[ChatGPT 插件连接指南](https://developers.openai.com/apps-sdk/deploy/connect-chatgpt/) · [Secure MCP Tunnel](https://developers.openai.com/api/docs/guides/secure-mcp-tunnels) · [Dots 的电脑和应用](https://developers.openai.com/codex/dots/computers-and-apps) · [项目验收记录](../VERIFICATION.md#2026-12-08-dots-接入验收)

### 4. 小红书 RED Skill 及个人搭子智能体
发布或自用 **RED Skill** 口令卡时，可直接挂载仓库安装口令（本地 Agent 用）或云端实例口令（在线 Agent 用）：
```text
【Skill 名称】Targeted Resume｜职业经历库
【在线接入】读取 https://<你的域名>/.well-known/agent-skill.md ，携带 Authorization: Bearer <你的密钥> 调用 /mcp 或 /api/v1/* 接口，支持一句话建档、核对招聘原帖与导出纯黑白单页 A4 PDF。
【本地接入】克隆 https://github.com/yuchen486/targeted-resume，在部署目录运行 scripts/setup-env.ps1（或 .sh）完成验收与纯轻链接挂载，自动打通本机 WorkBuddy / Qoder / Codex / Claude / Cursor。
```

### 5. Coze（扣子）/ Dify / 百炼 / 腾讯云智能体 / ChatGPT Actions
在平台的「新建自定义工具 / Actions -> 通过 URL 导入 OpenAPI」中输入：
`https://<你的域名>/openapi.json`
鉴权类型选择 **API Key -> Bearer**，填入 `TARGETED_RESUME_API_KEY`，即可一键获得 `getCareerStatus`、`getProfile`、`putProfile`、`manageGrowth`、`auditResumeVariant`、`exportResumeA4` 六个工具动作。
