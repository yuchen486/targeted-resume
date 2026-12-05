# 全生态 Agent 自主互联与云端长生命周期部署指南

本项目采用「**单一原子事实库 + 多协议无状态网关**」架构，支持在本地实现多款桌面/编程 Agent 零拷贝互通，并在云端实现单次容器部署、跨月/跨年持续存活，服务于 **Muse、小豆、Dots、WorkBuddy、Qoder、Codex、Claude Code、Antigravity、Cursor、Coze、Dify** 等各类本地与在线智能体。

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

### 自动覆盖的本地 Agent 清单

| 本地 Agent / 工作台 | 自动挂载的技能路径 | MCP 直连配置 |
| --- | --- | --- |
| **腾讯 WorkBuddy** | `~/.workbuddy/skills/targeted-resume/SKILL.md` | 导入 `private/mcp-config.json`（`stdio`） |
| **阿里 Qoder / QoderWork** | `~/.qoder/skills/targeted-resume/SKILL.md` | 导入 `private/mcp-config.json`（`stdio`） |
| **Qwen Code** | `~/.qwen/skills/targeted-resume/SKILL.md` | 支持 `SKILL.md` 与 `stdio` MCP |
| **OpenAI Codex** | `~/.codex/skills/targeted-resume/SKILL.md`（含 `agents/openai.yaml`） | 支持隐式技能触发与 `stdio` MCP |
| **Claude Code / Desktop** | `~/.claude/skills/targeted-resume/SKILL.md` | 导入 `private/mcp-config.json`（`stdio`） |
| **Antigravity / Copilot / OpenHands** | `~/.agents/skills/targeted-resume/SKILL.md`（默认常驻） | 支持通用技能发现与 `stdio` MCP |
| **Cursor / Windsurf / Trae** | `~/.cursor`、`~/.windsurf`、`~/.trae` 下的 `skills/targeted-resume/` 及仓内 `.cursor/rules/` | 导入 `private/mcp-config.json`（`stdio`） |

需要在支持 MCP 的桌面端（如 WorkBuddy、Qoder、Claude Desktop、Cursor）直接挂载工具函数时，复制 `private/mcp-config.json`（或运行 `node scripts/link-agents.mjs --print-mcp`）即可启用 `career_status`、`profile_get`、`profile_put`、`growth_manage`、`resume_audit`、`resume_export` 六个原生工具。

---

## 二、 云端模式：一次部署，长生命周期常驻存活

在线智能体（如 **Muse、小豆、Dots**）运行在云端沙箱或移动端后台，无法直接访问关机状态的个人电脑。通过仓库内置的零新增依赖网关 `scripts/agent-server.mjs` 与 `docker-compose.yml`，在任意轻量云服务器（或 Zeabur / Fly.io / Railway / Render 等支持持久化卷的容器平台）部署一次即可长期在线：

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
| `POST /mcp` | `Authorization: Bearer <KEY>` | Streamable HTTP JSON-RPC 2.0 MCP 端点，暴露全部 6 个结构化工具 |
| `/api/v1/{status,profile,growth,audit,export}` | `Authorization: Bearer <KEY>` | 轻量 JSON REST API，供任意支持 HTTP 请求的智能体或自动化脚本调用 |
| `GET /artifacts/<file>?exp=...&sig=...` | URL 内置 HMAC 短期签名 | 手机/桌面浏览器免 Header 直接点击预览或下载单页 A4 PDF 与离线 HTML |

---

## 三、 主流在线 Agent 即插即用接入方式

### 1. Muse（Meta Personal Agent）
- **MCP / Connector 接入**：在 Muse Connector 或自定义 MCP 网关中填入 `POST https://<你的域名>/mcp`（或导入 `https://<你的域名>/openapi.json`），配置 `Authorization: Bearer <TARGETED_RESUME_API_KEY>`。
- **自带电脑/浏览器会话直连**：直接把下方口令发给 Muse：
  > 读取 `https://<你的域名>/.well-known/agent-skill.md`，使用 Bearer 密钥 `<你的密钥>` 连接我的长期职业经历库：平时帮我把新项目成果通过 `/api/v1/growth` 记入经历库；需要投递时核对招聘原帖并调用 `/api/v1/export` 把生成的单页 A4 `pdfUrl` 发给我。

### 2. 小豆（豆包个人智能体）
小豆擅长长期记忆、后台任务跟进与主动提醒。可在交代长期任务时发送：
> 请记住我的个人职业经历库服务地址 `https://<你的域名>`（接口说明见 `https://<你的域名>/skill.md`，鉴权头 `Authorization: Bearer <你的密钥>`）。后续我每次跟你说做完了一个新项目、拿到新数据或奖项，帮我组织成结构化要点写入 `/api/v1/growth`；当我让你针对某类岗位出简历时，先核对在招岗位要求，再调用 `/api/v1/export` 把生成的单页 PDF 下载链接发给我。

### 3. Dots / 小红书 RED Skill 及个人搭子智能体
发布或自用 **RED Skill** 口令卡时，可直接挂载仓库安装口令（本地 Agent 用）或云端实例口令（在线 Agent 用）：
```text
【Skill 名称】Targeted Resume · 职业经历库与一页 A4 简历引擎
【在线接入】读取 https://<你的域名>/.well-known/agent-skill.md ，携带 Authorization: Bearer <你的密钥> 调用 /mcp 或 /api/v1/* 接口，支持一句话建档、核对招聘原帖与导出 13 号纯黑白单页 A4 PDF。
【本地接入】克隆 https://github.com/yuchen486/targeted-resume 后执行 node scripts/link-agents.mjs ，自动打通本机 WorkBuddy / Qoder / Codex / Claude / Cursor。
```

### 4. Coze（扣子）/ Dify / 百炼 / 腾讯云智能体 / ChatGPT Actions
在平台的「新建自定义工具 / Actions -> 通过 URL 导入 OpenAPI」中输入：
`https://<你的域名>/openapi.json`
鉴权类型选择 **API Key -> Bearer**，填入 `TARGETED_RESUME_API_KEY`，即可一键获得 `getCareerStatus`、`getProfile`、`putProfile`、`manageGrowth`、`auditResumeVariant`、`exportResumeA4` 六个工具动作。
