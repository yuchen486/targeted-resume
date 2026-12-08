# 2026-12-08 实测：跨 Agent 收录与 MCP 接入

本报告汇总 Targeted Resume 1.3.0 在 Codex、豆包和 ChatGPT Dots 的本机接入验证。所有写入用例使用独立测试工作区和虚构成果。报告将已测现象、已验证修复、未完成验收和待维护者确认的根因分别列出。

## 结论摘要

| 宿主 / 子系统 | 实测现象 | 已验证结果 | 待完成工作 |
| --- | --- | --- | --- |
| MCP HTTP 网关 | 浏览器预检缺少 MCP 协议版本请求头，GET /mcp 返回 404，跨源通知响应缺少许可头 | 增加 MCP-Protocol-Version CORS、通知 CORS、GET /mcp 405 与 Allow 响应；初始化、工具发现、调用和隔离写入通过 | 在后续正式宿主接入中回归 |
| 豆包网页 | 本次登录账号的自定义连接器入口显示禁用 | 记录了实际页面状态 | 不将单次账号页面结果外推为所有豆包账号或版本 |
| 豆包桌面端 | HTTP 自定义连接器能访问本机 MCP | 用户提供的 career_status 回执成功；独立 HTTP 网关写入、列表及磁盘读回通过 | 桌面端主动收录、网页历史同步和远程服务连接未完成验收 |
| ChatGPT Dots MCP | 普通消息未触发收录；明示工具调用可用 | Secure MCP Tunnel 已连通；只读、显式写入、会话规则下的自然消息、计划过滤均有隔离测试证据 | 新 Dot 对话中的持久规则、跨对话收录仍未验证 |
| Codex 日常收录 | 早期只提供 CLI/MCP，没有普通消息到收录工具的连接 | 当前分支包含 UserPromptSubmit 钩子；CLI 与桌面普通聊天均有成功实测，带暂停、过滤、去重和安装幂等 | 由维护者审查代码与后续 Codex 版本兼容性 |

## 1. MCP HTTP 兼容性问题

### 观察

桌面连接器和浏览器式 MCP 客户端对 Streamable HTTP 的请求包含 MCP-Protocol-Version。旧网关预检响应没有允许此请求头，导致浏览器跨源连接被挡住。GET /mcp 过去返回 404。无响应体的 notifications/initialized 返回 202，但响应也没有 CORS 许可头。

这些现象分别由本机隔离服务复现。它们与豆包网页的自定义连接器入口禁用是不同问题。

### 已实现的改动

当前分支中的 scripts/agent-server.mjs：

- 在通用跨源响应和 OPTIONS 预检中允许 Authorization、Content-Type、Accept、MCP-Protocol-Version。
- 对 notifications/initialized 的 202 响应添加 Access-Control-Allow-Origin。
- GET /mcp 返回 405，并通过 Allow 声明 POST、OPTIONS。无状态 MCP 端点继续通过 POST 承载 JSON-RPC 请求和通知。

scripts/acceptance.mjs 增加了协议版本预检、通知跨域读取、GET 方法响应、无效凭据、工具清单、状态读取、隔离写入和简历导出覆盖。此改动不证明每个平台的 UI 或身份验证策略均兼容。

### 验证记录

本机隔离 HTTP 服务验证了：

1. 无令牌和错误令牌均返回 401。
2. initialize 返回 200 并协商服务端支持的 MCP 协议版本。
3. OPTIONS 允许 MCP-Protocol-Version。
4. notifications/initialized 返回 202，响应可跨源读取。
5. GET /mcp 返回 405，Allow 包含 POST。
6. tools/list 返回 6 个工具。
7. career_status 与 growth_manage add 均成功，隔离收录箱读回相同记录。
8. 本次分支重新运行验收，27 项核心检查全部通过；Codex 收录钩子、开发/部署目录边界、MCP HTTP 回归和文档入口均包含在验收范围内。随后 `node scripts/build.mjs` 成功构建 29 个静态文件。

## 2. 豆包网页与桌面端

### 网页入口

2026-12-08 在一个已登录账号检查「插件 → 添加」时，「新建自定义连接器」显示禁用。本次没有提交网页插件配置，也没有从网页拿到工具调用回执。此状态只代表这次账号和页面观测。

### 桌面 HTTP 连接器

豆包桌面端使用 HTTP 自定义连接器访问同机 127.0.0.1:4181/mcp，并通过测试 Bearer 访问隔离网关。用户提交的实际 career_status 回执为：

- ok=true，version=1.3.0。
- inboxExists=true，profileExists=false，capturePaused=false。
- pending、merged、rejected 均为 0，factCount=0。
- 字体为 Microsoft YaHei 与 Times New Roman。

另外，以独立网关测试工作区验证 growth_manage add、growth_manage list 和磁盘读回。pending 从 0 增至 1，ID 与来源一致；正式档案未变更。这是网关写入测试，不能代替豆包桌面端的真实写入回执。

### 未完成的宿主验收

尚未完成以下真实桌面端情形：

- 通过豆包桌面连接器显式写入后读回同一条待核记录。
- 普通工作聊天中的完成事项是否触发 growth_manage。
- 桌面端读取此前只在豆包网页形成的历史会话。
- 通过部署在公网的服务连接。

后续按「网页历史可见性」「桌面工具发现」「显式写入」「普通消息触发」四项独立验收。每项使用单独测试标记和空白工作区，核对宿主工具回执与磁盘状态。

## 3. ChatGPT Dots

### 连接问题及解决

ChatGPT 自定义 MCP 表单显示服务器 URL、隧道 ID 两种连接方式，鉴权选项为 OAuth、无需身份验证、两者兼容。本次表单没有静态 Bearer 请求头输入项，所以本机 Bearer 服务不能直接按普通 URL 配置。

使用 OpenAI Secure MCP Tunnel 连接 ChatGPT 插件与 Windows 本机 stdio MCP 上游。Windows 官方 tunnel-client 0.0.22 已校验发布包 SHA-256；隔离配置的 init、doctor 和 Node 上游检查通过。随后建立关联当前 ChatGPT 工作区的 QA 隧道，创建限时、Restricted、仅 Tunnels Read 与 Tunnels Use 的测试凭据。插件被田正发现并实际调用。

运行期 healthz 和 readyz 返回 200。career_status 回执为 ok=true、version=1.3.0、pending=0、profileExists=false、factCount=0。项目工具清单有 6 项。

### 自然聊天主动收录矩阵

| 用例 | 操作 | 结果 |
| --- | --- | --- |
| R1 | 田正调用 career_status({}) | 成功。隧道 metrics 累计记录 1 次 HTTP 200 tools/call；隔离状态与回执一致 |
| N1 | 普通消息含虚构的已完成成果和来源，未选插件 | 未触发。tools/call 仍为 1，pending 仍为 0 |
| W1 | 选中 QA 插件，明确要求 growth_manage add | 成功。tools/call 1→2，pending 0→1 |
| N2 | 选中插件，普通消息含另一项已完成成果和来源 | 未触发。tools/call 仍为 2，pending 仍为 1 |
| N3 | 在当前 Dot 对话先给一次明确规则，下一条自然消息只报告合成成果、出处并讨论后续工作 | 成功。消息没有再次要求收录，也未重新选择插件。tools/call 2→3，pending 1→2 |
| N4 | 保持 N3 规则，提交一项尚未执行的计划 | 正确跳过。tools/call 仍为 3，pending 仍为 2 |

隧道 metrics 只显示方法、状态和计数，不提供可用于逐项关联的请求 ID 或工具参数。tunnel-client 本次 trace JSONL 为 0 字节。单项证据以 Dot 工具回执、同一测试时段 metrics 增量和隔离工作区读回交叉确认。

长时间运行期间，2026-12-08 08:03:52（北京时间）控制平面轮询出现一次 `network_error`，日志记录退避间隔为 200 ms；08:04:23 同一轮询器报告已恢复。此前的 Dots 工具调用已成功。当前可见日志只记录了这次失败与恢复，完整 tunnel-client 原始日志保留在本机忽略目录。

### 结论与根因假设

已确认隧道、工具发现、career_status 和 growth_manage add 可用。普通消息默认没有调用工具；当前对话中先加入明确收录规则后，Dot 会按规则从后续自然消息调用 add。计划事项被正确过滤。

现有证据将问题定位在「宿主从普通消息判断何时调用工具」这一层。MCP 连接只提供工具能力，当前测试没有给 Dot 持续生效的 Targeted Resume 收录策略。推测套件没有把 growth 规则配置到 Dot 的持久指令或等效入口，但尚未检查新的 Dot 对话，不能把假设当成已证实的平台根因。

### 修复方向与复测条件

1. 确认 Dot 是否支持持久化用户指令或记忆，并为已授权用户提供一次配置、后续新对话继续有效的收录策略。
2. 已完成、有来源且与职业能力或交付直接相关的成果通过 growth_manage(action=add) 进入 pending。工具不得自动合并进 profile.json。
3. 计划、猜测、缺少来源、无关内容及 capturePaused=true 均应跳过；为重复提交使用稳定 ID。
4. 若 Dot 无跨对话策略入口，提供已验证的会话提示词工作流，并将 Dots 能力描述限定为会话级。
5. 用两个独立的新 Dot 对话验收无需重复提示的持久行为，再以计划、无来源、暂停和重复提交作为负例。
6. 每项结果同时保存宿主回执、隧道成功计数和隔离库读回；传输日志不保存 API 密钥或私人履历正文。

临时兼容流程是先在当前 Dot 对话发送收录规则，之后自然同步已完成成果与出处。DQ-1208-QA-N3 已验证此方法。跨对话状态仍未验证。

## 4. Codex 普通对话自动收录

### 已提交到本分支的方案

当前分支加入两个脚本和部署说明：

- scripts/install-codex-capture.mjs 将 UserPromptSubmit 钩子以原子替换方式写入 Codex hooks.json，保留其他钩子并幂等安装。脚本拒绝在开发目录安装。
- scripts/codex-capture.mjs 根据 Codex 的用户消息事件，只筛选第一人称、明确已完成的动作；要求消息长度受限、存在可访问的本地交付文件，且档案与收录箱已初始化、收录未暂停。
- 自动生成带 session_id、turn_id 与本地来源路径的 pending 条目。同一会话、成果摘要和文件路径按稳定指纹去重。脚本不将条目自动合并进正式档案。

这是当前 Codex hook 能力的限定实现。只从用户提交的消息和本地文件证据中收录，助手回复里的事实、旧聊天回溯、无本地文件成果仍需人工核实或显式入箱。

### 现有验收证据

VERIFICATION.md 记录 2026-12-07 的 Codex CLI 与桌面聊天验收：真实日常消息触发一条 pending；暂停、计划、他人成果、问题句、缺失文件均不过滤门；重复事件只写一条；安装可重复运行；正式 profile 的内容保持不变。当前分支的 scripts/acceptance.mjs 另外新增隔离环境自动测试，对暂停、负例、去重、安装幂等和开发目录阻止挂载执行回归。

## 5. 开发目录与部署目录隔离

本次工作区规则要求先在开发目录完成 ensure-fonts、audit-copy、acceptance 和 build，再从部署目录运行 link-agents 注册技能和工作区锚点。当前分支修改：

- README、INSTALL_PROMPT、AGENTS 和接入指南调整部署顺序。
- setup-env.ps1、setup-env.sh 不再在开发验收过程中安装本机技能。
- growth.mjs、link-agents.mjs 与 Codex hook installer 在开发标记目录拒绝写入宿主部署配置。
- acceptance.mjs 为开发目录的链接拒绝保留独立 fixture，并校验已有部署锚点不被覆盖。

此隔离行为需要用开发标记目录和用户实际部署目录分别验收，避免开发脚本意外登记为个人运行时。

## 6. 本分支维护清单

### 已验证

- MCP HTTP/CORS 修复和本机隔离协议回归。
- 豆包桌面端只读状态；网关单独的显式写入与磁盘回读。
- Dots 隧道接入、只读工具、显式写入、会话级自然触发与计划过滤。
- Codex 本地钩子和真实桌面普通消息自动收录。
- 2026-12-08 分支回归：字体检查、8 份简历审计、27 项核心验收和 29 个静态文件构建均通过。

### 待开发者完成

- 让 Dot 的收录策略在新对话持续生效，或准确限定该宿主目前只支持会话级提示。
- 完成豆包桌面端真实显式写入及普通聊天主动收录。
- 确认豆包桌面端历史对话读取能力，不以网页与桌面处于同一账号推断会话历史已互通。
- 做一次真实部署后的开发/部署边界验收。
- 维护者审阅实现和本次验收记录；后续宿主版本或接入方式变化时，按本报告复测并更新结果。

## 7. v1.3.1 调理与修复落地状态

结合本报告与 GitHub Issue #1 反馈，`v1.3.1` 在主线完成以下系统性修复与整理：

1. **MCP 协议层增强（`scripts/agent-server.mjs`）**：在保留 HTTP/CORS 修复基础上，为 `initialize` 补充行为指引 `instructions`，新增 `prompts/list` 与 `prompts/get`（内置 `career-capture-policy` 与 `tailor-role-resume` 策略模板），在 `growth_manage` 与 `/api/v1/growth` 暴露幂等与暂停安全参数 `ifAbsent` / `skipIfPaused`，并新增可选脱敏调用日志（`--audit-log` / `TARGETED_RESUME_AUDIT_LOG`，仅写白名单关联元数据，不落盘密钥或履历正文），补足隧道客户端 0 字节 trace 缺口。
2. **本地日历日期修复（`scripts/growth.mjs`）**：将 `capturedAt`、`updatedAt`、`mergedAt` 改为本地时区 `YYYY-MM-DD`，消除北京时间跨天记为 UTC 前一日的偏移。
3. **在线宿主即贴策略卡与四层能力边界（`docs/multi-agent-connect.md`、`references/*/growth.md`）**：明确划分 L1（本地原生钩子）至 L4（显式 CLI/MCP/REST）四层收录边界，为 ChatGPT Dots 提供持久指令/记忆卡与已实测通过的会话规则卡，为豆包桌面端提供 HTTP 连接与收录策略卡。
4. **本地钩子引擎升级（`scripts/prompt-capture.mjs`、`scripts/install-capture-hooks.mjs`）**：保留 Codex 向后兼容入口，将证据从单一本机绝对路径扩展为「本机存在文件 OR 干净的公开 `https://` 链接」，放宽句首寒暄过渡同时保持高信噪比负例过滤，并增加可选 Claude Code `UserPromptSubmit` 钩子安装（明确标示 Codex 已实测、Claude Code 需本机自验）。
5. **纯轻链接架构与一键体验恢复（`scripts/link-agents.mjs`、`skills/targeted-resume/SKILL.md`、`scripts/setup-env.*`）**：将宿主挂载的 `SKILL.md` 收紧为 `<= 12` 行纯轻链接转发桩，把仓内完整版 `skills/targeted-resume/SKILL.md` 调理为工作区子目录与分册路由总索引；`setup-env.*` 恢复在普通部署目录验收通过后自动挂载，仅在检测到 `.targeted-resume-development` 或显式跳过参数时跳过。
6. **待真实宿主复测项**：ChatGPT Dots 保存持久指令后在两条新对话的跨会话生效情况，以及豆包桌面端真实显式写入、普通聊天触发与网页历史可见性，仍需在对应宿主账号中按本报告第 6 节条件逐项复测。

## 参考

- [多端互联指南](../multi-agent-connect.md)
- [Codex 自动收录部署与验收](../codex-automatic-capture.md)
- [验收记录](../../VERIFICATION.md)
- [ChatGPT 插件连接指南](https://developers.openai.com/apps-sdk/deploy/connect-chatgpt/)
- [OpenAI Secure MCP Tunnel](https://developers.openai.com/api/docs/guides/secure-mcp-tunnels)
- [OpenAI MCP servers](https://developers.openai.com/api/docs/guides/tools-connectors-mcp)
- [豆包应用插件 MCP Server 开发](https://open.doubao.com/apps-plugin/docs/skill-development/mcp-server)
