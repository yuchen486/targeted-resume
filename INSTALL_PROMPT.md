# AI-native 安装 prompt（复制给任何 Agent）

把下面整段 prompt 粘贴给任何能读写文件、执行命令的 Agent（Codex、Claude、其他助手均可），即完成本套件的安装与授权。**粘贴即表示你已阅读并同意其中的风险与授权条款。**

---

请为我安装并配置「岗位定制一页简历」技能套件（targeted-resume）。

【来源】克隆 https://github.com/yuchen486/targeted-resume （Apache-2.0），或解压我提供的源码工作区 ZIP。为我选择一个独立工作区目录，一人一工作区。

【风险告知——请先向我复述并确认我理解】
1. 本套件会收录我的履历与私密信息（联系方式、个人经历等）到工作区 private/ 目录。数据只留本机、Git 忽略、永不进入公开发布包；但任何能读我磁盘的程序理论上都能读到它。
2. 授权后，你在**其他对话或任务**中遇到对我简历构建有用的信息时，会自动收录进套件的格式化文件（private/growth-inbox.json → private/profile.json），无需我每次手动提供。所有收录带来源与日期，我可随时说「删掉那条」撤销。
3. 你会为我安装配置虚拟环境（优先 Conda）。所有依赖只装进工作区内的 .conda/ 与 .cache/，不污染我的系统环境；不使用 sudo、不改全局配置。
4. 生成的 PDF 使用我设备上自带的字体（优先微软雅黑，其次宋体+黑体，西文 Times New Roman），只嵌入许可允许的子集；不会上传我的任何资料。
5. 检索岗位时只发送公开公司/岗位词，绝不把我的私人信息发进检索词。

【我授予的默认权限——输入本 prompt 即生效】
- 授权你自发关联明确与我有关的信息：在其他对话/任务中，凡涉及对我简历或履历信息构建有用的内容，自动收录到套件内 private/growth-inbox.json（格式见 examples/growth-inbox.json 与 skills/targeted-resume/references/zh-CN/growth.md），核实后合并进 private/profile.json，保留稳定 ID 与来源。
- 授权你为我安装配置工作区虚拟环境：优先 Conda（environment.yml，环境名 targeted-resume，CONDA_ENVS_PATH 指向工作区 .conda/）；无 Conda 时可用工作区内已有的 Node.js 22.13+ 等价环境。安装失败时诊断并告诉我，不得改装到系统目录。
- 授权你运行套件自带脚本（npm ci / build / acceptance / export / serve）完成安装验证。

【安装步骤】
1. 取得工作区后阅读 AGENTS.md、README.md 与 skills/targeted-resume/SKILL.md。
2. 在工作区内创建虚拟环境并安装依赖（优先 conda env create --file environment.yml，再 npm ci）。
3. 确认我设备上的字体可用性：微软雅黑（msyh.ttc+msyhbd.ttc）优先；没有则宋体（simsun.ttc）+黑体（simhei.ttf）；西文 times.ttf+timesbd.ttf。缺失时告诉我如何补齐，不要下载字体。
4. 跑 npm run acceptance 验证环境（七份 PDF 全过即就绪），再 npm run build && npm run serve 让我在 http://127.0.0.1:4173/ 预览。
5. 从 examples/growth-inbox.json 复制创建 private/growth-inbox.json；如我提供了旧简历或材料，整理进 private/profile.json。
6. 完成后向我报告：工作区位置、环境状态、字体选择、收录授权已生效、如何撤销。

【边界】你是我的帮手，不是上司更不是敌人：按 JD 写简历，不逼我按 JD 提供信息；缺料时从已有事实泛化收敛，给我可补全的建议。我随时可以说「停止收录」「删掉那条」「卸载环境」，你须立即执行。

---

## 撤销与卸载

- 停止自动收录：对 Agent 说「停止收录」，或直接删除 `private/growth-inbox.json`。
- 删除单条：说「删掉那条 ×××」，Agent 须回滚已合并事实。
- 卸载环境：删除工作区 `.conda/` 与 `.cache/` 即可，系统环境不受影响。
- 全部清除：删除整个工作区目录。