# 缪雨轩 · 真实多岗位案例来源与定位对照

本目录收录经本人授权公开的真实简历案例。全部事实取自公开档案与原始仓库，**同一份 `profile.json`** 驱动两类定位截然不同的岗位（中英文共 4 份单页 A4 PDF）：

1. **前沿部署与 AI Agent 工程**（`variants/engineering-zh-CN.json` / `engineering-en.json`）：以 `EdgeInfer-Optimizer` 为唯一重点，突出端侧推理量化加速、Ansys 官方 MCP 上游合入、企业全栈现场交付（徽迹 GIS 专利、ClipSignal 展会获客）与受控 Agent 双基线审计。
2. **AI4S 科学计算与交互仿真工程**（`variants/ai4s-simulation-zh-CN.json` / `ai4s-simulation-en.json`）：以 `热鉴 Thermal PDE Audit` 为唯一重点，突出壁仞国产 GPU 量子线路与经典基线对照、第一作者期刊论文与交互物理仿真套件、国家级优胜奖 Q-ITS、确定性 Python 热物性引擎（热衡）及工业 CAE 仿真 MCP 接口。

## 公开范围与许可

- 包含姓名、学校专业、公开联系邮箱（`yuxuan6426@foxmail.com`）、GitHub / 个人主页 / 作品集链接及可核实的公开工程与学术记录。
- 案例结构与代码随项目按 Apache-2.0（v1.1.0 起；v1.0.0 及更早按 MIT 继续有效）分发；人物身份与履历事实版权归原作者本人，引用保留出处。

## 逐条事实来源（查阅日期：2026-12-02）

| factId | 核心内容 | 公开来源 |
| --- | --- | --- |
| `basics` / `edgeinfer` | 身份、EdgeInfer 省级一等奖、相较 FP32 基线延迟降 37.8%+ / 吞吐 3.02× / 体积压缩 74.9% | [yuxuan.wiki 深度档案](https://www.yuxuan.wiki/llms-full.txt) · [求职与交付档案](https://www.yuxuan.wiki/introduce) |
| `pyaedt` | AEDT Student `student_version` / `--student-version` 启动、显式与自动连接，2026-11-20 随 PR #176 合入上游 `main` 并列共同作者 | [原始 PR #155](https://github.com/ansys/pyaedt-mcp/pull/155) · [上游 PR #176](https://github.com/ansys/pyaedt-mcp/pull/176) |
| `huiji` | 徽迹 React + FastAPI + Tesseract OCR + GCP 三证据标引，省三等奖，发明专利受理 `202611449883.3` | [yuxuan.wiki 深度档案](https://www.yuxuan.wiki/llms-full.txt) · [求职与交付档案](https://www.yuxuan.wiki/introduce) |
| `clipsignal` | INTERCITY HACK 湖州场冠英汽配参展获客：Codex Skills 22 秒双语可编辑剪映草稿 + 视频号评论线索 | [ClipSignal 官网](https://yuxuan6426.github.io/clipsignal/) · [yuxuan.wiki 深度档案](https://www.yuxuan.wiki/llms-full.txt) |
| `thermal` | 热鉴一维热传导审计 Skill：解析解/有限差分/壁仞 GPU 量子线路（`torch.supa` + SUPA 归约核），~30s 报告、相对 L2 误差 1e-4 量级，壁仞飞翔杯双奖 | [开源仓库](https://github.com/yuxuan6426/thermal-pde-audit) · [yuxuan.wiki 深度档案](https://www.yuxuan.wiki/llms-full.txt) |
| `qits` | Q-ITS 量子增强智能导学系统：2025 国家级优胜奖第一申报人，教师盲评一致率近 85%，满意度 +13.6 个百分点 | [yuxuan.wiki 深度档案](https://www.yuxuan.wiki/llms-full.txt) · [求职与交付档案](https://www.yuxuan.wiki/introduce) |
| `physim` | 《物理通报》2026, 45(8): 31–41 第一作者、杨氏双缝在线仿真、电磁粒子动力学国家级大创、45 项普物实验档案与 PhysDrill 62 题 | [杨氏双缝在线仿真](https://yslit.yuxuan.wiki/) · [求职与交付档案](https://www.yuxuan.wiki/introduce) |
| `thermooptima` | 热衡材料热物性工作台：OpenHands SDK 受控编排 + 确定性 Python 求解，省三等奖 | [yuxuan.wiki 深度档案](https://www.yuxuan.wiki/llms-full.txt) |
| `litz` | Wolfram 与 Ansys Maxwell 高频绕组交流损耗交叉校准及可复跑 Agent 工作流 | [开源研究仓库](https://github.com/yuxuan6426/litz-wire-research) |
| `internship` | 西东智能科技（苏州）助理产品经理实习 | 本人确认的原始简历材料 |
| `research` | 《物理通报》第一作者 + *Brazilian Journal of Physics* 56:236 第二作者（DOI `10.1007/s13538-026-02150-3`）+ 2026 安徽揭榜挂帅四课题连交获奖 | [yuxuan.wiki 深度档案](https://www.yuxuan.wiki/llms-full.txt) · [ORCID](https://orcid.org/0009-0007-3369-452X) |

## 公开岗位判据来源（2026-12-02 博查检索）

- 前沿部署 / AI Agent 工程：大模型本地化量化部署与推理加速、Agent 工具调用与第三方系统集成、场景化 POC 到交付落地（参考 Lenovo FDE 岗位与公开 Agent 工程实习招聘标准）。
- AI4S 科学计算与交互仿真：物理驱动/高保真计算与基线验证、自然语言驱动的 CAE 建模仿真自动化、AI 科学工作流与开源/论文产出（参考公开 AI4S 仿真工程师与科学智能研究岗位要求）。
