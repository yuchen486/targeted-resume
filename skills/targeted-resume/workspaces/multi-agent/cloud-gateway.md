# 云端常驻网关与在线宿主接入索引

`scripts/agent-server.mjs`（配合 `docker-compose.yml`）以零新增依赖单进程提供跨月/跨年常驻服务：

- **协议端点**：`GET /healthz`、`GET /openapi.json`（OpenAPI 3.1）、`GET /.well-known/agent-skill.md`、`POST /mcp`（Streamable HTTP MCP，含 `initialize.instructions` 与 `prompts/list` / `prompts/get`）、`/api/v1/{status,profile,growth,audit,export}` 与 `GET /artifacts/<file>?exp=...&sig=...` HMAC 签名成品直链。
- **自进化写入**：推荐调用 `growth_manage(action="evolve", ifAbsent=true, skipIfPaused=true, project=..., harness="<Harness全称>", model="<模型全称>")`，直接原子演化写入 `private/profile.json` 并保存回退快照。
- **在线宿主策略卡与隧道配置**：Muse、豆包桌面端、ChatGPT Dots（Secure MCP Tunnel + 持久/会话策略卡）、Coze、Dify 与 ChatGPT Actions 的完整配置命令及即贴策略卡见 [docs/multi-agent-connect.md](../../../../docs/multi-agent-connect.md)。
