function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function safeJsonForScript(data) {
  return JSON.stringify(data).replaceAll('<', '\\u003c').replaceAll('>', '\\u003e').replaceAll('&', '\\u0026');
}

export function extractInstallPrompts(installPromptMarkdown) {
  const blocks = [...String(installPromptMarkdown).matchAll(/```text\r?\n([\s\S]*?)```/gu)]
    .map((match) => match[1].replace(/\r\n/gu, '\n').trim());
  if (blocks.length < 2) {
    throw new Error('INSTALL_PROMPT.md 应包含中英双语两段安装提示词代码块。');
  }
  return { zh: blocks[0], en: blocks[1] };
}

export function renderLandingPage({ version, prompts }) {
  const cliCommands = [
    '# 1. 隔离环境搭建、字体补齐与本机多 AI 助手自动互联',
    'powershell -ExecutionPolicy Bypass -File scripts/setup-env.ps1   # Windows',
    'bash scripts/setup-env.sh                                        # macOS / Linux',
    '',
    '# 2. 启用并当场演练打通本地对话自进化钩子（Codex / Claude Code）',
    'node scripts/install-capture-hooks.mjs --host codex --verify     # 或 claude / all',
    '',
    '# 3. 直接进化写入带来源的履历，写偏随时一句撤回',
    'node scripts/growth.mjs evolve --id my-milestone --project my-app --harness "OpenAI Codex" --model "GPT-5" --source "PR #42" --excerpt "完成核心模块上线"',
    'node scripts/growth.mjs revert --last',
    '',
    '# 4. 文案体检与纯黑白单页 A4 导出（PDF + 离线预览页）',
    'node scripts/audit-copy.mjs --profile private/profile.json --variant private/<role>/variant.json',
    'node scripts/export.mjs --profile private/profile.json --variant private/<role>/variant.json --out private/<role>/resume.pdf',
  ].join('\n');

  const experienceSteps = [
    {
      id: 'capture',
      badgeZh: '01 · 一句话建档',
      badgeEn: '01 · Start in One Line',
      shortZh: '01 建档',
      shortEn: '01 Start',
      titleZh: '不用从空白文档开始，从你做过的事直接建档',
      titleEn: 'Skip the blank page — build from work you already finished',
      userLabelZh: '你对 AI 说',
      userLabelEn: 'You tell your AI',
      userPromptZh: '「根据我最近半年的项目和历史对话，帮我建立一份有来源的个人职业档案。」',
      userPromptEn: '"Build my sourced career profile from our past chats and my recent project repos."',
      aiLabelZh: 'AI 为你完成',
      aiLabelEn: 'What you get',
      resultTitleZh: '几分钟整理出结构化个人履历底稿',
      resultTitleEn: 'A structured, verifiable career profile in minutes',
      resultPointsZh: [
        '自动回读历史对话、项目仓库与旧简历，把零散成果整理成清晰事实条目',
        '每条经历保留原始出处，有口径差异主动提醒你核对，绝不凭空编造',
        '所有个人档案和联系方式稳稳留在你自己的本地目录，不外传',
      ],
      resultPointsEn: [
        'Extracts finished work from chats, repos, and old résumés into clean facts',
        'Keeps the real source for every bullet and flags any conflicting dates or metrics',
        'Stores all personal files and contact details privately in your own workspace',
      ],
      chipZh: '告别翻聊天记录凑字数',
      chipEn: 'Zero blank-page anxiety',
    },
    {
      id: 'evolve',
      badgeZh: '02 · 履历自己长好',
      badgeEn: '02 · Grows As You Work',
      shortZh: '02 自进化',
      shortEn: '02 Evolve',
      titleZh: '日常干完活自动长进档案，写偏了一句话撤回',
      titleEn: 'New milestones grow straight into your profile — undo in one line',
      userLabelZh: '你日常同步进度',
      userLabelEn: 'Everyday update',
      userPromptZh: '「刚把推理延迟压低了 42%，新版本已经发布上线，顺手更新进我的经历库。」',
      userPromptEn: '"Just cut inference latency by 42% and shipped the release—add that to my profile."',
      aiLabelZh: '自动进化并记清出处',
      aiLabelEn: 'Auto-evolved with provenance',
      resultTitleZh: '免手工填表、免繁琐审批，每条都有「出身证明」',
      resultTitleEn: 'No approval queues — every entry records where it came from',
      resultPointsZh: [
        '直接写入你的个人履历库，不必每条都停下来点确认',
        '自动记录这条经历来自哪个项目、哪款 AI 助手（全称）与模型（全称）收录',
        '觉得某条写偏了？随时说「撤回上一条」或「删掉那条」，瞬间无损恢复原样',
      ],
      resultPointsEn: [
        'Evolves directly into your profile so real work never gets stuck in a forgotten inbox',
        'Records exact project name, full assistant harness, full model name, and date',
        'Say "undo last evolution" or "delete that item" anytime for instant lossless rollback',
      ],
      chipZh: '自生长 · 有出处 · 随时回退',
      chipEn: 'Self-evolving · Sourced · Instant undo',
    },
    {
      id: 'tailor',
      badgeZh: '03 · 真岗位决定写什么',
      badgeEn: '03 · Tailored to Real Jobs',
      shortZh: '03 核对岗位',
      shortEn: '03 Tailor',
      titleZh: '核对真实招聘原帖，把最打动面试官的证据排到第一眼',
      titleEn: 'Verify the live job post and put your strongest proof first',
      userLabelZh: '你指定想投的方向',
      userLabelEn: 'Pick your target role',
      userPromptZh: '「帮我核对这条 AI Agent 岗位原帖要求，用我的经历库定制一页投递简历。」',
      userPromptEn: '"Check this live AI Agent role post and tailor a one-page résumé from my profile."',
      aiLabelZh: '按硬判据重构叙事',
      aiLabelEn: 'Rebuilt around hiring criteria',
      resultTitleZh: '同一份档案，面向不同岗位呈现完全不同的杀手锏',
      resultTitleEn: 'One profile, completely different winning angles per track',
      resultPointsZh: [
        '先核对真实招聘原帖的截止时间、考核/试讲形式与硬门槛，提炼 3–5 条录用判据',
        '把最匹配的一条核心成果置顶展开，逐句改成结果导向的直述表达，绝不照抄底稿',
        '针对岗位缺口顺手给出「投递前最值得补齐的加分清单」',
      ],
      resultPointsEn: [
        'Verifies deadlines, interview format, and must-haves directly from the live job post',
        'Highlights your single strongest matching achievement and rewrites bullets for impact',
        'Gives you a short, high-leverage checklist of what to strengthen before applying',
      ],
      chipZh: '拒绝千人一面海投',
      chipEn: 'Built to win interviews',
    },
    {
      id: 'deliver',
      badgeZh: '04 · 一页 A4 直接投',
      badgeEn: '04 · Print-Ready A4',
      shortZh: '04 出 A4',
      shortEn: '04 Export',
      titleZh: '输出打印级纯黑白单页 A4，打开就能发给 HR',
      titleEn: 'Export crisp monochrome single-page A4 ready for recruiters',
      userLabelZh: '你确认导出成品',
      userLabelEn: 'Export & send',
      userPromptZh: '「导出中英文两版单页简历，页首留好我的邮箱和个人主页。」',
      userPromptEn: '"Export both Chinese and English one-page résumés with my email and website on top."',
      aiLabelZh: '双格式成品到手',
      aiLabelEn: 'Ready to send immediately',
      resultTitleZh: '克制干脆的纯黑白版式，电脑手机与打印机都不跑版',
      resultTitleEn: 'Sharp monochrome layout that stays aligned on every screen and printer',
      resultPointsZh: [
        '严格控制在一页 A4 之内，阅读动线清晰，HR 5 秒扫到你的核心亮点',
        '页首自动保留邮箱等有效直接联系方式，同步生成 PDF 与离线网页预览',
        '中英文字体按系统自动匹配嵌入，发到任意电脑打开都不会错位乱码',
      ],
      resultPointsEn: [
        'Strictly one A4 page with clean visual hierarchy so recruiters spot your wins in 5 seconds',
        'Keeps direct contact info in the header and outputs both PDF and offline HTML preview',
        'Embeds matched Chinese and English fonts automatically so layouts never shift',
      ],
      chipZh: '一页刚好 · 开箱即投',
      chipEn: 'One page · Ready to apply',
    },
  ];

  const payload = safeJsonForScript({
    version,
    prompts: {
      zh: prompts.zh,
      en: prompts.en,
      cli: cliCommands,
    },
    experienceSteps,
  });

  const ver = escapeHtml(version);

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <title>Targeted Resume｜职业经历库 — 平时跟 AI 干活，履历自己长好；投什么岗，一页 A4 刚好拿去投</title>
  <meta name="description" content="Targeted Resume｜职业经历库：平时跟 AI 协作时自动沉淀带出处的个人履历，随时一句话撤回；投递时核对真实招聘要求，定制打印级纯黑白单页 A4 简历。">
  <meta property="og:title" content="Targeted Resume｜职业经历库">
  <meta property="og:description" content="平时跟 AI 干活，履历自己长好；投什么岗，一页 A4 刚好拿去投（Apache-2.0 开源）。">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://yuchen486.github.io/targeted-resume/">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&family=Noto+Sans+SC:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #fafafa;
      --surface: #ffffff;
      --surface-subtle: #f4f4f5;
      --ink: #0a0a0a;
      --ink-2: #3f3f46;
      --ink-3: #71717a;
      --line: rgba(10, 10, 10, 0.09);
      --line-strong: rgba(10, 10, 10, 0.18);
      --accent: #2563eb;
      --accent-soft: rgba(37, 99, 235, 0.08);
      --ok: #10b981;
      --radius-lg: 20px;
      --radius-md: 14px;
      --radius-sm: 10px;
      --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.04), 0 4px 16px rgba(0, 0, 0, 0.03);
      --shadow-md: 0 2px 6px rgba(0, 0, 0, 0.05), 0 18px 40px -12px rgba(0, 0, 0, 0.1);
      --shadow-paper: 0 12px 32px -12px rgba(0, 0, 0, 0.18), 0 0 0 1px rgba(10, 10, 10, 0.08);
      --font-sans: 'Inter', 'Noto Sans SC', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Microsoft YaHei', sans-serif;
      --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      --ease: cubic-bezier(0.22, 1, 0.36, 1);
    }

    *, *::before, *::after { box-sizing: border-box; }
    html {
      scroll-behavior: smooth;
      background: var(--bg);
      color: var(--ink);
      font-family: var(--font-sans);
      -webkit-font-smoothing: antialiased;
      -webkit-text-size-adjust: 100%;
      overflow-x: clip;
    }
    body {
      margin: 0;
      overflow-x: clip;
      line-height: 1.65;
      padding-left: env(safe-area-inset-left);
      padding-right: env(safe-area-inset-right);
    }

    .canvas-bg {
      position: fixed;
      inset: 0;
      z-index: -1;
      pointer-events: none;
      background-color: var(--bg);
      background-image:
        radial-gradient(circle at 50% -10%, rgba(37, 99, 235, 0.07), transparent 52%),
        radial-gradient(rgba(10, 10, 10, 0.08) 1px, transparent 1px);
      background-size: 100% 100%, 24px 24px;
      mask-image: linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.5) 55%, rgba(0,0,0,0.18) 100%);
    }

    a { color: inherit; text-decoration: none; }
    button { font: inherit; color: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; }
    a:focus-visible, button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    img { max-width: 100%; height: auto; }

    .container {
      width: min(1120px, calc(100% - clamp(24px, 5vw, 48px)));
      margin-inline: auto;
      container-type: inline-size;
    }

    section[id] { scroll-margin-top: 84px; }

    /* Sticky Navigation + Compact Mobile Quick-Jump Strip */
    .nav-wrap {
      position: sticky;
      top: 0;
      z-index: 50;
      backdrop-filter: saturate(180%) blur(14px);
      -webkit-backdrop-filter: saturate(180%) blur(14px);
      background: rgba(250, 250, 250, 0.88);
      border-bottom: 1px solid var(--line);
    }
    .nav {
      min-height: 60px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-weight: 700;
      letter-spacing: -0.02em;
      font-size: clamp(0.9rem, 2.2vw, 0.98rem);
      min-width: 0;
      flex-shrink: 1;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .brand-mark {
      width: 28px;
      height: 28px;
      border-radius: 7px;
      background: var(--ink);
      color: #fff;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.16);
    }
    .brand-sep { color: var(--ink-3); font-weight: 400; }
    .nav-links { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
    .nav-links a {
      font-size: 0.88rem;
      font-weight: 500;
      color: var(--ink-2);
      padding: 6px 12px;
      border-radius: 999px;
      white-space: nowrap;
      transition: color 0.2s var(--ease), background 0.2s var(--ease);
    }
    .nav-links a:hover { color: var(--ink); background: rgba(10, 10, 10, 0.05); }
    .nav-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }

    .lang-switch {
      display: inline-flex;
      padding: 3px;
      background: var(--surface-subtle);
      border: 1px solid var(--line);
      border-radius: 999px;
      gap: 2px;
      flex-shrink: 0;
    }
    .lang-switch button {
      border: 0;
      background: transparent;
      padding: 4px 10px;
      min-height: 28px;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--ink-3);
      white-space: nowrap;
      transition: all 0.22s var(--ease);
    }
    .lang-switch button.active {
      background: var(--surface);
      color: var(--ink);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }
    .nav-gh {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 7px 14px;
      min-height: 34px;
      border-radius: 999px;
      background: var(--ink);
      color: #fff;
      font-size: 0.84rem;
      font-weight: 600;
      white-space: nowrap;
      flex-shrink: 0;
      transition: transform 0.2s var(--ease), background 0.2s var(--ease);
    }
    .nav-gh:hover { background: #262626; transform: translateY(-1px); }

    /* Compact scrollable sub-navigation bar for narrow / split containers */
    .mobile-subnav {
      display: none;
      border-top: 1px solid var(--line);
      background: rgba(255, 255, 255, 0.72);
    }
    .mobile-subnav-inner {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 0;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
    }
    .mobile-subnav-inner::-webkit-scrollbar { display: none; }
    .mobile-subnav a {
      flex-shrink: 0;
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--ink-2);
      padding: 5px 12px;
      border-radius: 999px;
      background: var(--surface);
      border: 1px solid var(--line);
      white-space: nowrap;
      transition: border-color 0.2s var(--ease), color 0.2s var(--ease);
    }
    .mobile-subnav a:hover, .mobile-subnav a:active {
      border-color: var(--ink);
      color: var(--ink);
    }

    /* Hero */
    .hero {
      padding: clamp(32px, 7.5vw, 92px) 0 clamp(32px, 5vw, 60px);
      text-align: center;
    }
    .hero-pill {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      max-width: 100%;
      padding: 6px 14px;
      border-radius: 999px;
      background: var(--surface);
      border: 1px solid var(--line-strong);
      box-shadow: var(--shadow-sm);
      font-size: clamp(0.73rem, 2.2vw, 0.8rem);
      font-weight: 600;
      color: var(--ink-2);
      margin-bottom: clamp(16px, 3vw, 24px);
      line-height: 1.35;
      transition: border-color 0.2s var(--ease), transform 0.2s var(--ease);
    }
    .hero-pill:hover { border-color: var(--ink); transform: translateY(-1px); }
    .pulse-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--ok);
      position: relative;
      flex-shrink: 0;
    }
    .pulse-dot::after {
      content: '';
      position: absolute;
      inset: -4px;
      border-radius: 50%;
      border: 2px solid var(--ok);
      opacity: 0;
      animation: ping 2.4s cubic-bezier(0, 0, 0.2, 1) infinite;
    }
    @keyframes ping {
      0% { transform: scale(0.75); opacity: 0.75; }
      75%, 100% { transform: scale(1.9); opacity: 0; }
    }

    .hero h1 {
      margin: 0 auto clamp(14px, 2.4vw, 20px);
      max-width: 980px;
      font-size: clamp(1.32rem, 5.4vw, 3.45rem);
      line-height: 1.24;
      letter-spacing: -0.025em;
      font-weight: 800;
      color: var(--ink);
      text-wrap: balance;
    }
    .hero-sub {
      margin: 0 auto clamp(24px, 3.8vw, 32px);
      max-width: 720px;
      font-size: clamp(0.92rem, 1.55vw, 1.1rem);
      color: var(--ink-2);
      line-height: 1.72;
    }
    .hero-cta {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 10px;
      margin-bottom: clamp(28px, 5vw, 44px);
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 12px 22px;
      min-height: 46px;
      border-radius: 999px;
      font-weight: 600;
      font-size: 0.94rem;
      border: 1px solid transparent;
      transition: all 0.22s var(--ease);
    }
    .btn-primary {
      background: var(--ink);
      color: #fff;
      box-shadow: 0 6px 20px -6px rgba(0, 0, 0, 0.35);
    }
    .btn-primary:hover { background: #1f1f1f; transform: translateY(-2px); }
    .btn-secondary {
      background: var(--surface);
      color: var(--ink);
      border-color: var(--line-strong);
      box-shadow: var(--shadow-sm);
    }
    .btn-secondary:hover { border-color: var(--ink); transform: translateY(-2px); }

    /* 4 User-Value Cards (Container-Query Adaptive) */
    .value-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
      text-align: left;
    }
    .value-card {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius-md);
      padding: clamp(16px, 2.2vw, 20px);
      box-shadow: var(--shadow-sm);
      min-width: 0;
      transition: transform 0.24s var(--ease), border-color 0.24s var(--ease), box-shadow 0.24s var(--ease);
    }
    .value-card:hover {
      transform: translateY(-3px);
      border-color: var(--line-strong);
      box-shadow: var(--shadow-md);
    }
    .value-head {
      display: flex;
      flex-direction: column;
      gap: 4px;
      margin-bottom: 6px;
    }
    .value-num {
      font-size: clamp(1.22rem, 2.2vw, 1.45rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      color: var(--ink);
      line-height: 1.2;
    }
    .value-title {
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--ink);
      line-height: 1.35;
    }
    .value-desc {
      font-size: 0.85rem;
      color: var(--ink-2);
      margin: 0;
      line-height: 1.56;
    }

    @container (max-width: 880px) {
      .value-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @container (max-width: 480px) {
      .value-grid { grid-template-columns: minmax(0, 1fr); gap: 10px; }
      .value-head {
        flex-direction: row;
        align-items: baseline;
        gap: 10px;
      }
      .value-num { font-size: 1.15rem; flex-shrink: 0; }
    }

    /* Section chrome */
    section { padding: clamp(40px, 6.5vw, 84px) 0; }
    .section-head {
      max-width: 820px;
      margin: 0 auto clamp(24px, 4vw, 36px);
      text-align: center;
    }
    .eyebrow {
      display: inline-block;
      font-size: 0.76rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--accent);
      background: var(--accent-soft);
      padding: 4px 12px;
      border-radius: 999px;
      margin-bottom: 10px;
    }
    .section-head h2 {
      margin: 0 0 10px;
      font-size: clamp(1.36rem, 3.4vw, 2.3rem);
      letter-spacing: -0.03em;
      line-height: 1.25;
      font-weight: 800;
      text-wrap: balance;
    }
    .section-head p {
      margin: 0;
      font-size: clamp(0.9rem, 1.4vw, 0.98rem);
      color: var(--ink-2);
    }

    /* 4-Step User Experience Stage (Container-Query Adaptive) */
    .exp-shell {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-md);
      overflow: hidden;
      container-type: inline-size;
    }
    .exp-tabs {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      border-bottom: 1px solid var(--line);
      background: var(--surface-subtle);
    }
    .exp-tab {
      border: 0;
      background: transparent;
      padding: 16px 14px;
      text-align: left;
      display: flex;
      flex-direction: column;
      gap: 4px;
      border-right: 1px solid var(--line);
      position: relative;
      min-width: 0;
      transition: background 0.2s var(--ease), color 0.2s var(--ease);
    }
    .exp-tab:last-child { border-right: 0; }
    .exp-tab:hover { background: rgba(10, 10, 10, 0.025); }
    .exp-tab.active { background: var(--surface); }
    .exp-tab.active::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: -1px;
      height: 2.5px;
      background: var(--ink);
    }
    .exp-tab-short { display: none; }
    .exp-tab-badge {
      font-size: 0.74rem;
      font-weight: 700;
      color: var(--ink-3);
      letter-spacing: 0.02em;
    }
    .exp-tab.active .exp-tab-badge { color: var(--accent); }
    .exp-tab-label {
      font-size: 0.88rem;
      font-weight: 700;
      color: var(--ink);
      line-height: 1.38;
    }

    .exp-stage {
      padding: clamp(16px, 3vw, 34px);
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
      gap: clamp(14px, 2.5vw, 24px);
      align-items: stretch;
    }
    .exp-prompt-box {
      background: #111113;
      color: #f4f4f5;
      border-radius: var(--radius-md);
      padding: clamp(18px, 2.8vw, 24px);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 14px;
      min-width: 0;
    }
    .exp-mobile-step-title {
      display: none;
      margin: 0;
      font-size: 0.86rem;
      font-weight: 600;
      color: #d4d4d8;
      line-height: 1.45;
    }
    .exp-box-tag {
      font-size: 0.75rem;
      font-weight: 600;
      color: #a1a1aa;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .exp-prompt-quote {
      margin: 0;
      font-size: clamp(0.98rem, 1.8vw, 1.22rem);
      line-height: 1.6;
      font-weight: 600;
      color: #ffffff;
      overflow-wrap: anywhere;
    }
    .exp-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      width: fit-content;
      max-width: 100%;
      padding: 5px 12px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.1);
      color: #e4e4e7;
      font-size: 0.78rem;
      font-weight: 500;
    }

    .exp-result-box {
      background: var(--bg);
      border: 1px solid var(--line);
      border-radius: var(--radius-md);
      padding: clamp(18px, 2.8vw, 24px);
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 12px;
      min-width: 0;
    }
    .exp-result-tag {
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--accent);
    }
    .exp-result-box h3 {
      margin: 0;
      font-size: clamp(1.02rem, 2vw, 1.18rem);
      letter-spacing: -0.02em;
      line-height: 1.35;
    }
    .exp-result-list {
      margin: 2px 0 0;
      padding: 0;
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }
    .exp-result-list li {
      position: relative;
      padding-left: 20px;
      font-size: 0.9rem;
      color: var(--ink-2);
      line-height: 1.56;
    }
    .exp-result-list li::before {
      content: '✓';
      position: absolute;
      left: 0;
      top: 0;
      color: var(--ok);
      font-weight: 800;
    }

    /* Compact scrollable pill tabs inside narrow containers */
    @container (max-width: 720px) {
      .exp-tabs {
        display: flex;
        flex-wrap: nowrap;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
        gap: 8px;
        padding: 12px 14px;
        background: var(--surface-subtle);
      }
      .exp-tabs::-webkit-scrollbar { display: none; }
      .exp-tab {
        flex: 0 0 auto;
        flex-direction: row;
        align-items: center;
        padding: 8px 14px;
        min-height: 40px;
        border-radius: 999px;
        border: 1px solid var(--line-strong);
        background: var(--surface);
        white-space: nowrap;
      }
      .exp-tab:last-child { border-right: 1px solid var(--line-strong); }
      .exp-tab.active {
        background: var(--ink);
        border-color: var(--ink);
        color: #ffffff;
      }
      .exp-tab.active::after { display: none; }
      .exp-tab-badge, .exp-tab-label { display: none; }
      .exp-tab-short {
        display: inline;
        font-size: 0.84rem;
        font-weight: 700;
      }
      .exp-stage { grid-template-columns: minmax(0, 1fr); }
      .exp-mobile-step-title { display: block; }
    }

    /* Cases & A4 Previews */
    .dual-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius-md);
      padding: clamp(14px, 2vw, 16px) clamp(16px, 2.4vw, 20px);
      margin-bottom: 18px;
      box-shadow: var(--shadow-sm);
    }
    .dual-banner > div { min-width: 0; flex: 1 1 260px; }
    .dual-banner strong { font-size: 0.94rem; }
    .dual-banner span { font-size: 0.86rem; color: var(--ink-2); }

    .case-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
      margin-bottom: 20px;
    }
    .case-card {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius-lg);
      padding: clamp(16px, 2.4vw, 22px);
      box-shadow: var(--shadow-sm);
      display: flex;
      flex-direction: column;
      gap: 14px;
      min-width: 0;
      container-type: inline-size;
      transition: transform 0.25s var(--ease), box-shadow 0.25s var(--ease);
    }
    .case-card:hover { transform: translateY(-3px); box-shadow: var(--shadow-md); }
    .case-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px 12px;
    }
    .case-top > div:first-child { min-width: 0; flex: 1 1 190px; }
    .case-badge {
      display: inline-block;
      font-size: 0.74rem;
      font-weight: 700;
      padding: 3px 10px;
      border-radius: 999px;
      background: var(--surface-subtle);
      color: var(--ink-2);
      margin-bottom: 6px;
    }
    .case-card h3 {
      margin: 0;
      font-size: clamp(1.04rem, 2.2vw, 1.14rem);
      letter-spacing: -0.02em;
      line-height: 1.32;
    }
    .case-desc {
      margin: 0;
      font-size: 0.88rem;
      color: var(--ink-2);
      line-height: 1.6;
    }
    .mini-switch {
      display: inline-flex;
      padding: 3px;
      border-radius: 999px;
      background: var(--surface-subtle);
      border: 1px solid var(--line);
      flex-shrink: 0;
    }
    .mini-switch button {
      border: 0;
      background: transparent;
      padding: 5px 11px;
      min-height: 30px;
      border-radius: 999px;
      font-size: 0.76rem;
      font-weight: 600;
      color: var(--ink-3);
    }
    .mini-switch button.active {
      background: var(--surface);
      color: var(--ink);
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
    }

    .paper-frame {
      position: relative;
      background: #f0f0f2;
      border-radius: var(--radius-md);
      padding: clamp(10px, 2vw, 16px);
      display: grid;
      place-items: center;
      cursor: zoom-in;
      overflow: hidden;
      border: 1px solid var(--line);
    }
    .paper-frame img {
      width: 100%;
      max-width: 380px;
      aspect-ratio: 210 / 297;
      object-fit: cover;
      object-position: top;
      background: #fff;
      border-radius: 4px;
      box-shadow: var(--shadow-paper);
      transition: transform 0.35s var(--ease);
    }
    .paper-frame:hover img { transform: scale(1.02); }
    .zoom-hint {
      position: absolute;
      right: 10px;
      bottom: 10px;
      background: rgba(10, 10, 10, 0.8);
      color: #fff;
      font-size: 0.72rem;
      font-weight: 600;
      padding: 5px 10px;
      border-radius: 999px;
      backdrop-filter: blur(6px);
    }
    .case-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: auto;
    }
    .chip-link {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 8px 14px;
      min-height: 38px;
      border-radius: 999px;
      font-size: 0.82rem;
      font-weight: 600;
      border: 1px solid var(--line-strong);
      background: var(--surface);
      transition: all 0.2s var(--ease);
    }
    .chip-link:hover { border-color: var(--ink); background: var(--surface-subtle); }
    .chip-link.primary { background: var(--ink); color: #fff; border-color: var(--ink); }
    .chip-link.primary:hover { background: #262626; }

    @container (max-width: 360px) {
      .case-actions .chip-link { flex: 1 1 130px; }
    }

    /* Story + Baseline row */
    .story-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.95fr);
      gap: 20px;
    }
    .story-card {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius-lg);
      padding: clamp(18px, 2.6vw, 24px);
      box-shadow: var(--shadow-sm);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 16px;
      min-width: 0;
      container-type: inline-size;
    }
    .story-card h3 {
      margin: 0;
      font-size: clamp(1.04rem, 2.2vw, 1.18rem);
      letter-spacing: -0.02em;
      line-height: 1.35;
    }
    .story-metrics {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
    }
    .story-stat {
      background: var(--bg);
      border: 1px solid var(--line);
      border-radius: var(--radius-sm);
      padding: 10px 10px;
      min-width: 0;
    }
    .story-stat strong {
      display: block;
      font-size: clamp(0.96rem, 3.2vw, 1.15rem);
      font-weight: 800;
      line-height: 1.25;
      white-space: nowrap;
    }
    .story-stat span {
      display: block;
      font-size: 0.74rem;
      color: var(--ink-3);
      line-height: 1.35;
      margin-top: 2px;
    }
    @container (max-width: 310px) {
      .story-metrics { grid-template-columns: minmax(0, 1fr); }
    }

    .baseline-card {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius-lg);
      padding: clamp(18px, 2.4vw, 22px);
      box-shadow: var(--shadow-sm);
      display: grid;
      grid-template-columns: 112px minmax(0, 1fr);
      gap: 18px;
      align-items: center;
      min-width: 0;
      container-type: inline-size;
    }
    .baseline-thumb {
      width: 112px;
      aspect-ratio: 210 / 297;
      border-radius: 6px;
      overflow: hidden;
      border: 1px solid var(--line-strong);
      box-shadow: var(--shadow-sm);
      cursor: zoom-in;
      flex-shrink: 0;
    }
    .baseline-thumb img { width: 100%; height: 100%; object-fit: cover; object-position: top; display: block; }
    .baseline-body { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
    @container (max-width: 380px) {
      .baseline-card { grid-template-columns: minmax(0, 1fr); justify-items: center; text-align: center; }
      .baseline-thumb { width: min(170px, 60%); }
      .baseline-body { align-items: center; }
      .baseline-body .case-actions { justify-content: center; width: 100%; }
    }

    /* Multi-Assistant Section */
    .assist-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 18px;
    }
    .assist-card {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius-lg);
      padding: clamp(18px, 2.8vw, 26px);
      box-shadow: var(--shadow-sm);
      display: flex;
      flex-direction: column;
      gap: 12px;
      min-width: 0;
    }
    .assist-card h3 { margin: 0; font-size: clamp(1.04rem, 2vw, 1.15rem); letter-spacing: -0.02em; line-height: 1.35; }
    .assist-card p { margin: 0; font-size: 0.9rem; color: var(--ink-2); }
    .pill-list { display: flex; flex-wrap: wrap; gap: 7px; }
    .pill-tag {
      padding: 5px 11px;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 600;
      background: var(--surface-subtle);
      border: 1px solid var(--line);
      color: var(--ink);
    }

    /* Install Workbench (Container-Query Adaptive) */
    .install-shell {
      background: #0d0d0f;
      color: #f4f4f5;
      border-radius: var(--radius-lg);
      border: 1px solid rgba(255, 255, 255, 0.1);
      box-shadow: 0 24px 60px -20px rgba(0, 0, 0, 0.4);
      overflow: hidden;
      container-type: inline-size;
    }
    .install-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      padding: 14px clamp(14px, 2.4vw, 20px);
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      background: rgba(255, 255, 255, 0.03);
    }
    .install-tabs {
      display: flex;
      flex-wrap: nowrap;
      gap: 6px;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
      max-width: 100%;
    }
    .install-tabs::-webkit-scrollbar { display: none; }
    .install-tabs button {
      flex-shrink: 0;
      border: 1px solid transparent;
      background: transparent;
      color: #a1a1aa;
      padding: 7px 13px;
      min-height: 36px;
      border-radius: 999px;
      font-size: 0.82rem;
      font-weight: 600;
      white-space: nowrap;
      transition: all 0.2s var(--ease);
    }
    .install-tabs button.active {
      background: #ffffff;
      color: #0a0a0a;
    }
    .copy-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 8px 18px;
      min-height: 38px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.24);
      background: rgba(255, 255, 255, 0.1);
      color: #fff;
      font-size: 0.84rem;
      font-weight: 600;
      white-space: nowrap;
      transition: all 0.2s var(--ease);
    }
    .copy-btn:hover { background: rgba(255, 255, 255, 0.18); }
    .copy-btn.copied { background: var(--ok); border-color: var(--ok); color: #052e16; }

    .install-code {
      margin: 0;
      padding: clamp(14px, 2.5vw, 22px);
      max-height: clamp(240px, 44vh, 360px);
      overflow: auto;
      -webkit-overflow-scrolling: touch;
      font-family: var(--font-mono);
      font-size: clamp(0.75rem, 1.8vw, 0.82rem);
      line-height: 1.65;
      color: #e4e4e7;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .install-foot {
      padding: 14px clamp(14px, 2.5vw, 22px);
      border-top: 1px solid rgba(255, 255, 255, 0.09);
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px 14px;
      font-size: 0.82rem;
      color: #a1a1aa;
      background: rgba(255, 255, 255, 0.02);
    }
    .install-foot strong { color: #ffffff; }
    .install-foot code {
      font-family: var(--font-mono);
      font-size: 0.85em;
      padding: 1px 5px;
      border-radius: 4px;
      background: rgba(255, 255, 255, 0.09);
      color: #f4f4f5;
    }

    @container (max-width: 560px) {
      .install-bar { flex-direction: column; align-items: stretch; gap: 10px; }
      .install-tabs {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 4px;
        overflow: visible;
        background: rgba(255, 255, 255, 0.06);
        padding: 4px;
        border-radius: 999px;
      }
      .install-tabs button {
        padding: 7px 6px;
        font-size: 0.78rem;
        text-align: center;
      }
      .copy-btn { width: 100%; min-height: 44px; background: #ffffff; color: #0a0a0a; border-color: #ffffff; }
      .copy-btn:hover { background: #e4e4e7; }
      .copy-btn.copied { background: var(--ok); color: #052e16; border-color: var(--ok); }
    }

    /* Team */
    .team-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
    }
    .team-card {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius-md);
      padding: clamp(18px, 2.4vw, 22px);
      box-shadow: var(--shadow-sm);
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-width: 0;
    }
    .team-head { display: flex; align-items: center; gap: 12px; min-width: 0; }
    .team-head > div:last-child { min-width: 0; }
    .avatar {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      background: var(--ink);
      color: #fff;
      display: grid;
      place-items: center;
      font-weight: 800;
      font-size: 0.92rem;
      flex-shrink: 0;
    }
    .team-name { font-weight: 700; font-size: 0.96rem; line-height: 1.25; }
    .team-handle { font-size: 0.8rem; color: var(--ink-3); overflow-wrap: anywhere; }
    .team-card p { margin: 0; font-size: 0.87rem; color: var(--ink-2); line-height: 1.58; }

    /* Container breakpoints for page-level grids */
    @container (max-width: 820px) {
      .case-grid, .story-grid, .assist-grid, .team-grid { grid-template-columns: minmax(0, 1fr); }
    }

    /* Footer */
    footer {
      border-top: 1px solid var(--line);
      padding: 28px 0 max(36px, env(safe-area-inset-bottom));
      font-size: 0.83rem;
      color: var(--ink-3);
    }
    .foot-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 14px;
    }
    .foot-links { display: flex; flex-wrap: wrap; gap: 12px 16px; }
    .foot-links a:hover { color: var(--ink); }

    /* Lightbox (Mobile & Safe-Area Ready) */
    .lightbox {
      position: fixed;
      inset: 0;
      z-index: 100;
      background: rgba(10, 10, 10, 0.88);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: max(14px, env(safe-area-inset-top)) max(14px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom)) max(14px, env(safe-area-inset-left));
    }
    .lightbox.open { display: flex; }
    .lightbox-panel {
      width: min(900px, 100%);
      max-height: 94dvh;
      display: flex;
      flex-direction: column;
      gap: 12px;
      align-items: center;
    }
    .lightbox-panel img {
      max-height: calc(94dvh - 64px);
      max-width: 100%;
      width: auto;
      border-radius: 8px;
      background: #fff;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5);
    }
    .lightbox-bar {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      gap: 10px 14px;
      color: #fff;
      font-size: 0.86rem;
      text-align: center;
    }
    .lightbox-close {
      border: 1px solid rgba(255, 255, 255, 0.28);
      background: rgba(255, 255, 255, 0.14);
      color: #fff;
      padding: 8px 18px;
      min-height: 40px;
      border-radius: 999px;
      font-weight: 600;
    }

    /* Progressive scroll reveal */
    html.js-anim .reveal {
      opacity: 0;
      transform: translateY(16px);
      transition: opacity 0.6s var(--ease), transform 0.6s var(--ease);
    }
    html.js-anim .reveal.in {
      opacity: 1;
      transform: translateY(0);
    }

    @media (prefers-reduced-motion: reduce) {
      html { scroll-behavior: auto; }
      .pulse-dot::after { animation: none; }
      html.js-anim .reveal { opacity: 1; transform: none; transition: none; }
    }

    /* Viewport-level chrome adjustments for narrow screens & split panes */
    @media (max-width: 920px) {
      .nav-links { display: none; }
      .mobile-subnav { display: block; }
      section[id] { scroll-margin-top: 112px; }
    }
    @media (max-width: 640px) {
      .nav { min-height: 54px; }
      .brand-sep { display: none; }
    }
    @media (max-width: 480px) {
      .nav-gh { padding: 7px 10px; }
      .nav-gh-label { display: none; }
      .hero-cta .btn { width: 100%; }
      .dual-banner .chip-link { width: 100%; }
    }
  </style>
</head>
<body>
  <div class="canvas-bg" aria-hidden="true"></div>

  <header class="nav-wrap">
    <div class="container nav">
      <a class="brand" href="#top">
        <span class="brand-mark" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>
        </span>
        <span>Targeted Resume</span>
        <span class="brand-sep" data-zh="｜职业经历库" data-en="">｜职业经历库</span>
      </a>

      <nav class="nav-links" aria-label="主导航">
        <a href="#experience" data-zh="使用体验" data-en="How It Works">使用体验</a>
        <a href="#cases" data-zh="真实成品" data-en="Real Outputs">真实成品</a>
        <a href="#assistants" data-zh="多 AI 互通" data-en="Works Everywhere">多 AI 互通</a>
        <a href="#install" data-zh="一键安装" data-en="Install">一键安装</a>
        <a href="#team" data-zh="维护者" data-en="Maintainers">维护者</a>
      </nav>

      <div class="nav-actions">
        <div class="lang-switch" role="group" aria-label="Language switch">
          <button type="button" class="active" data-set-lang="zh">中文</button>
          <button type="button" data-set-lang="en">EN</button>
        </div>
        <a class="nav-gh" href="https://github.com/yuchen486/targeted-resume" target="_blank" rel="noopener" aria-label="GitHub Repository">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.16-.02-2.1-3.2.69-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.03 11.03 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.26 5.68.42.36.79 1.07.79 2.16 0 1.56-.01 2.82-.01 3.2 0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>
          <span class="nav-gh-label">GitHub</span>
        </a>
      </div>
    </div>

    <nav class="mobile-subnav" aria-label="快捷导航">
      <div class="container mobile-subnav-inner">
        <a href="#experience" data-zh="使用体验" data-en="How It Works">使用体验</a>
        <a href="#cases" data-zh="真实成品" data-en="Real Outputs">真实成品</a>
        <a href="#assistants" data-zh="多 AI 互通" data-en="Multi-AI">多 AI 互通</a>
        <a href="#install" data-zh="一键安装" data-en="Install">一键安装</a>
        <a href="#team" data-zh="维护者" data-en="Team">维护者</a>
      </div>
    </nav>
  </header>

  <main id="top">
    <section class="hero">
      <div class="container">
        <a class="hero-pill" href="https://github.com/yuchen486/targeted-resume/releases" target="_blank" rel="noopener">
          <span class="pulse-dot" aria-hidden="true"></span>
          <span data-zh="v${ver} 开源 · 你的履历随日常工作自动生长" data-en="v${ver} Open Source · Your Career Store Grows While You Work">v${ver} 开源 · 你的履历随日常工作自动生长</span>
        </a>

        <h1 data-zh-html="平时跟 AI 干活，履历自己长好；<br>投什么岗，一页 A4 刚好拿去投。" data-en-html="Your Résumé Grows While You Work.<br>Tailored Single-Page A4 for Every Role.">平时跟 AI 干活，履历自己长好；<br>投什么岗，一页 A4 刚好拿去投。</h1>

        <p class="hero-sub" data-zh="告别求职季通宵翻聊天记录、对着空白文档硬凑字数。日常做完的项目、论文、课例和业绩顺手沉淀进个人经历库，每条都清清楚楚记着出处——写偏了一句话撤回；投递时核对真实招聘要求，把最打动面试官的成果排到第一眼，导出打印级纯黑白单页 A4。" data-en="Stop digging through months of chats the night before a deadline. Turn finished projects, papers, lessons, and wins into a living personal career store—with clear provenance and instant one-line undo—then match real hiring criteria to export a print-ready monochrome single-page A4 résumé.">告别求职季通宵翻聊天记录、对着空白文档硬凑字数。日常做完的项目、论文、课例和业绩顺手沉淀进个人经历库，每条都清清楚楚记着出处——写偏了一句话撤回；投递时核对真实招聘要求，把最打动面试官的成果排到第一眼，导出打印级纯黑白单页 A4。</p>

        <div class="hero-cta">
          <a class="btn btn-primary" href="#install" data-zh="30 秒接入你的 AI" data-en="Set Up in 30 Seconds">30 秒接入你的 AI</a>
          <a class="btn btn-secondary" href="#cases" data-zh="看同一档案的跨赛道成品" data-en="Explore Real A4 Samples">看同一档案的跨赛道成品</a>
        </div>

        <div class="value-grid reveal">
          <div class="value-card">
            <div class="value-head">
              <div class="value-num">0</div>
              <div class="value-title" data-zh="手工整理简历底稿" data-en="Manual Résumé Maintenance">手工整理简历底稿</div>
            </div>
            <p class="value-desc" data-zh="平时跟 AI 做完一个项目，成果自动进化进档案，不再临到投递才满世界翻记录。" data-en="Real wins from everyday AI collaboration grow directly into your profile—no last-minute scrambling.">平时跟 AI 做完一个项目，成果自动进化进档案，不再临到投递才满世界翻记录。</p>
          </div>
          <div class="value-card">
            <div class="value-head">
              <div class="value-num">1 → N</div>
              <div class="value-title" data-zh="一份档案，投遍不同赛道" data-en="One Profile, Every Track">一份档案，投遍不同赛道</div>
            </div>
            <p class="value-desc" data-zh="核对真实招聘原帖硬要求，自动重排重点与叙述视角，彻底告别千人一面的海投版。" data-en="Reads live hiring criteria and rebuilds headline, highlight, and bullets for each target role.">核对真实招聘原帖硬要求，自动重排重点与叙述视角，彻底告别千人一面的海投版。</p>
          </div>
          <div class="value-card">
            <div class="value-head">
              <div class="value-num" data-zh="1 页 A4" data-en="1 Page A4">1 页 A4</div>
              <div class="value-title" data-zh="打印级纯黑白直出" data-en="Print-Ready Monochrome">打印级纯黑白直出</div>
            </div>
            <p class="value-desc" data-zh="克制耐看、阅读动线清晰，页首保留有效联系方式，导出 PDF 与离线页跨设备不跑版。" data-en="Sharp black-and-white layout with direct contact info on top—consistent across screens and printers.">克制耐看、阅读动线清晰，页首保留有效联系方式，导出 PDF 与离线页跨设备不跑版。</p>
          </div>
          <div class="value-card">
            <div class="value-head">
              <div class="value-num" data-zh="1 句话" data-en="1 Line">1 句话</div>
              <div class="value-title" data-zh="随时撤回、查清每条出处" data-en="Instant Undo & Provenance">随时撤回、查清每条出处</div>
            </div>
            <p class="value-desc" data-zh="每段履历记录来源项目、AI 助手与模型；写偏了说一句「撤回上一条」立刻恢复原样。" data-en="Every entry remembers its project, assistant, and model—say undo anytime to revert cleanly.">每段履历记录来源项目、AI 助手与模型；写偏了说一句「撤回上一条」立刻恢复原样。</p>
          </div>
        </div>
      </div>
    </section>

    <section id="experience">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow" data-zh="真实使用体验" data-en="Everyday Experience">真实使用体验</span>
          <h2 data-zh="不用学复杂工具，像平时聊天一样把履历养大" data-en="No dashboards to learn — grow your résumé through natural conversation">不用学复杂工具，像平时聊天一样把履历养大</h2>
          <p data-zh="点一点下面四个常见瞬间，看看你只需要说一句话，AI 会帮你把哪一步做到位。" data-en="Click through four everyday moments to see how one plain sentence turns real work into an interview-ready résumé.">点一点下面四个常见瞬间，看看你只需要说一句话，AI 会帮你把哪一步做到位。</p>
        </div>

        <div class="exp-shell reveal">
          <div class="exp-tabs" id="expTabs" role="tablist"></div>
          <div class="exp-stage" id="expStage" role="tabpanel"></div>
        </div>
      </div>
    </section>

    <section id="cases">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow" data-zh="真实交付成品" data-en="Real-World Outputs">真实交付成品</span>
          <h2 data-zh="同一份真实履历，面向两个赛道拿出完全不同的说服力" data-en="One Real Career Store. Two Distinct Winning Narratives.">同一份真实履历，面向两个赛道拿出完全不同的说服力</h2>
          <p data-zh="以下样张均由真实公开履历直出，点击任意一页 A4 预览图可放大细看排版密度与行文力度。" data-en="Generated directly from real published profiles. Click any A4 sheet to inspect typography, spacing, and role-specific framing.">以下样张均由真实公开履历直出，点击任意一页 A4 预览图可放大细看排版密度与行文力度。</p>
        </div>

        <div class="dual-banner reveal">
          <div>
            <strong data-zh="缪雨轩（Yuxuan Miao）· 同一底稿双赛道对照" data-en="Yuxuan Miao · Same Profile, Two Target Tracks">缪雨轩（Yuxuan Miao）· 同一底稿双赛道对照</strong>
            <span data-zh=" — 零编造，同一套事实面向「AI Agent 工程」与「AI4S 科学计算」完全重排核心重点与中英文表达。" data-en=" — Same verified facts reframed into two completely different tracks in both Chinese and English."> — 零编造，同一套事实面向「AI Agent 工程」与「AI4S 科学计算」完全重排核心重点与中英文表达。</span>
          </div>
          <a class="chip-link" href="https://github.com/yuchen486/targeted-resume/blob/main/examples/yuxuan-miao/EVIDENCE.md" target="_blank" rel="noopener" data-zh="查看来源对照 →" data-en="View Evidence →">查看来源对照 →</a>
        </div>

        <div class="case-grid reveal">
          <article class="case-card" data-role-card="eng">
            <div class="case-top">
              <div>
                <span class="case-badge" data-zh="赛道 A · 工程与产品落地" data-en="Track A · AI Engineering">赛道 A · 工程与产品落地</span>
                <h3 data-zh="前沿部署 / AI Agent 工程师" data-en="Forward Deployed / AI Agent Engineer">前沿部署 / AI Agent 工程师</h3>
              </div>
              <div class="mini-switch" role="group" aria-label="Track A language">
                <button type="button" class="active" data-card-lang="zh-CN">中文</button>
                <button type="button" data-card-lang="en">EN</button>
              </div>
            </div>
            <p class="case-desc" data-zh="置顶多 Agent 协作系统与开源工具链交付，突出真实工程吞吐、工具闭环与上线结果。" data-en="Leads with multi-agent systems and shipped open-source toolchains, highlighting real delivery speed and engineering outcomes.">置顶多 Agent 协作系统与开源工具链交付，突出真实工程吞吐、工具闭环与上线结果。</p>
            <div class="paper-frame" data-lightbox-trigger="eng">
              <img src="previews/yuxuan-miao-zh-CN.png" alt="缪雨轩 AI Agent 工程师单页 A4 简历预览" decoding="async">
              <span class="zoom-hint" data-zh="点击放大 A4 细节" data-en="Click to zoom A4">点击放大 A4 细节</span>
            </div>
            <div class="case-actions">
              <a class="chip-link primary" data-role-html href="yuxuan-miao-zh-CN.html" target="_blank" rel="noopener" data-zh="打开离线预览页" data-en="Open HTML Preview">打开离线预览页</a>
              <a class="chip-link" data-role-pdf href="yuxuan-miao-zh-CN.pdf" target="_blank" rel="noopener" data-zh="下载单页 PDF" data-en="Download PDF">下载单页 PDF</a>
            </div>
          </article>

          <article class="case-card" data-role-card="ai4s">
            <div class="case-top">
              <div>
                <span class="case-badge" data-zh="赛道 B · 科研与计算仿真" data-en="Track B · Scientific Computing">赛道 B · 科研与计算仿真</span>
                <h3 data-zh="AI4S 科学计算与交互仿真" data-en="AI4S Scientific Computing & Simulation">AI4S 科学计算与交互仿真</h3>
              </div>
              <div class="mini-switch" role="group" aria-label="Track B language">
                <button type="button" class="active" data-card-lang="zh-CN">中文</button>
                <button type="button" data-card-lang="en">EN</button>
              </div>
            </div>
            <p class="case-desc" data-zh="从同一份档案中重构科研主线，将物理建模、数值仿真与可视化交互成果提到最显眼的位置。" data-en="Reframes the exact same profile around physics modeling, numerical simulation, and interactive scientific visualization.">从同一份档案中重构科研主线，将物理建模、数值仿真与可视化交互成果提到最显眼的位置。</p>
            <div class="paper-frame" data-lightbox-trigger="ai4s">
              <img src="previews/yuxuan-miao-ai4s-zh-CN.png" alt="缪雨轩 AI4S 科学计算单页 A4 简历预览" decoding="async">
              <span class="zoom-hint" data-zh="点击放大 A4 细节" data-en="Click to zoom A4">点击放大 A4 细节</span>
            </div>
            <div class="case-actions">
              <a class="chip-link primary" data-role-html href="yuxuan-miao-ai4s-zh-CN.html" target="_blank" rel="noopener" data-zh="打开离线预览页" data-en="Open HTML Preview">打开离线预览页</a>
              <a class="chip-link" data-role-pdf href="yuxuan-miao-ai4s-zh-CN.pdf" target="_blank" rel="noopener" data-zh="下载单页 PDF" data-en="Download PDF">下载单页 PDF</a>
            </div>
          </article>
        </div>

        <div class="story-grid reveal">
          <article class="story-card">
            <div>
              <span class="case-badge" data-zh="零起手真实故事 · 教育兼职" data-en="Zero-to-One Story · Education">零起手真实故事 · 教育兼职</span>
              <h3 data-zh="郭雨辰：两句话翻完 161 段历史对话，直接交出一页数学教师简历" data-en="Yuchen Guo: 161 Past Chats Turned Into a Tailored Math Tutor Résumé">郭雨辰：两句话翻完 161 段历史对话，直接交出一页数学教师简历</h3>
              <p class="case-desc" style="margin-top:8px" data-zh="没有现成 Word 简历，也不想从头回忆。只用两句自然语言指令，AI 帮她从 161 段历史对话里挖出 14 段真实经历，核对合肥与南京教培机构真实试讲要求，把 12 页数学微课与近 6 分钟配音成品推到简历最醒目的位置。" data-en="Starting with no résumé draft at all, two plain prompts mined 161 past conversations into 14 real experiences, checked live math tutoring job requirements, and placed her 12-slide math lesson and voiceover demo front and center.">没有现成 Word 简历，也不想从头回忆。只用两句自然语言指令，AI 帮她从 161 段历史对话里挖出 14 段真实经历，核对合肥与南京教培机构真实试讲要求，把 12 页数学微课与近 6 分钟配音成品推到简历最醒目的位置。</p>
            </div>
            <div class="story-metrics">
              <div class="story-stat">
                <strong>161</strong>
                <span data-zh="回读历史对话" data-en="Chats mined">回读历史对话</span>
              </div>
              <div class="story-stat">
                <strong>14 / 23</strong>
                <span data-zh="沉淀经历 / 要点" data-en="Facts / Bullets">沉淀经历 / 要点</span>
              </div>
              <div class="story-stat">
                <strong>1 页 A4</strong>
                <span data-zh="核对原帖直出" data-en="Live-post matched">核对原帖直出</span>
              </div>
            </div>
            <div class="case-actions">
              <a class="chip-link primary" href="https://github.com/yuchen486/targeted-resume/blob/main/docs/cases/codex-math-tutor/README.md" target="_blank" rel="noopener" data-zh="查看完整对话与成品截图 →" data-en="Read Full Case Story →">查看完整对话与成品截图 →</a>
            </div>
          </article>

          <article class="baseline-card">
            <div class="baseline-thumb" data-lightbox-static="previews/sample-resume.png" data-lightbox-caption="默认体验样张 · 单页纯黑白 A4">
              <img src="previews/sample-resume.png" alt="默认体验样张预览" decoding="async">
            </div>
            <div class="baseline-body">
              <span class="case-badge" style="width:fit-content" data-zh="体验样张" data-en="Baseline Sample">体验样张</span>
              <h3 style="margin:0;font-size:1.06rem" data-zh="标准纯黑白 A4 样张" data-en="Standard Monochrome A4 Sample">标准纯黑白 A4 样张</h3>
              <p class="case-desc" data-zh="内置完整示例档案，装好就能先体验一次预览和导出效果，所见即所得。" data-en="Included out of the box so you can preview the exact monochrome single-page layout immediately.">内置完整示例档案，装好就能先体验一次预览和导出效果，所见即所得。</p>
              <div class="case-actions">
                <a class="chip-link primary" href="sample-resume.html" target="_blank" rel="noopener" data-zh="在线预览" data-en="Preview">在线预览</a>
                <a class="chip-link" href="sample-resume.pdf" target="_blank" rel="noopener" data-zh="PDF" data-en="PDF">PDF</a>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section id="assistants">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow" data-zh="不绑定单一平台" data-en="Works Across Your AIs">不绑定单一平台</span>
          <h2 data-zh="换了 AI 助手，你的职业经历照样跟着你" data-en="Switch AI Assistants Anytime — Your Career Store Stays With You">换了 AI 助手，你的职业经历照样跟着你</h2>
          <p data-zh="今天用编程助手写代码，明天用桌面助手写方案，通勤路上用手机 AI 复盘——所有助手共用你这一份个人经历库，数据永远掌握在你手里。" data-en="Write code in one assistant, draft docs in another, and recap on mobile—every assistant shares one living career store that belongs 100% to you.">今天用编程助手写代码，明天用桌面助手写方案，通勤路上用手机 AI 复盘——所有助手共用你这一份个人经历库，数据永远掌握在你手里。</p>
        </div>

        <div class="assist-grid reveal">
          <div class="assist-card">
            <span class="case-badge" style="width:fit-content" data-zh="桌面与编程助手" data-en="Desktop & Coding Assistants">桌面与编程助手</span>
            <h3 data-zh="本机装一次，主流 AI 助手全部自动认识你的经历库" data-en="Install Once Locally — Every Desktop AI Connects Automatically">本机装一次，主流 AI 助手全部自动认识你的经历库</h3>
            <p data-zh="日常干完活自动帮你把新项目写进履历，并针对 ChatGPT / Codex 做了专属沟通调校，直截了当出结果、不说废话。" data-en="Captures finished work as you build, with dedicated behavior tuning for ChatGPT and Codex so responses stay direct and distraction-free.">日常干完活自动帮你把新项目写进履历，并针对 ChatGPT / Codex 做了专属沟通调校，直截了当出结果、不说废话。</p>
            <div class="pill-list">
              <span class="pill-tag">OpenAI Codex</span>
              <span class="pill-tag">Claude Code</span>
              <span class="pill-tag">Antigravity</span>
              <span class="pill-tag">WorkBuddy</span>
              <span class="pill-tag">Qoder</span>
              <span class="pill-tag">Cursor</span>
              <span class="pill-tag">Windsurf</span>
              <span class="pill-tag">Trae</span>
            </div>
          </div>

          <div class="assist-card">
            <span class="case-badge" style="width:fit-content" data-zh="手机与云端个人搭子" data-en="Mobile & Cloud Personal Agents">手机与云端个人搭子</span>
            <h3 data-zh="部署到自己的云端空间，手机聊天也能随时更履历、拿 PDF" data-en="Self-Host Once — Update Your Résumé From Phone or Web">部署到自己的云端空间，手机聊天也能随时更履历、拿 PDF</h3>
            <p data-zh="把经历库放到你自己的轻量云服务器，随时随地跟个人 AI 聊完一个成果就自动入库，需要投递时直接把一页 PDF 链接发到手机上。" data-en="Run your personal hub on any lightweight server so mobile and web assistants can save milestones and send you a signed PDF download link on the go.">把经历库放到你自己的轻量云服务器，随时随地跟个人 AI 聊完一个成果就自动入库，需要投递时直接把一页 PDF 链接发到手机上。</p>
            <div class="pill-list">
              <span class="pill-tag">Muse</span>
              <span class="pill-tag">豆包桌面端</span>
              <span class="pill-tag">ChatGPT Dots</span>
              <span class="pill-tag">Coze</span>
              <span class="pill-tag">Dify</span>
              <span class="pill-tag">ChatGPT Actions</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="install">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow" data-zh="30 秒上手" data-en="Get Started in 30s">30 秒上手</span>
          <h2 data-zh="复制这段话发给你的 AI，剩下的它帮你全装好" data-en="Paste One Prompt Into Your AI — It Sets Everything Up For You">复制这段话发给你的 AI，剩下的它帮你全装好</h2>
          <p data-zh="首次安装会自动帮你建好个人目录、补齐字体、并当场演练打通一次「自动进化 → 撤回还原」，确认链路畅通后就能直接开用。" data-en="On first setup, your AI creates your private workspace, prepares fonts, and runs a live evolve-and-undo check so self-evolution works from day one.">首次安装会自动帮你建好个人目录、补齐字体、并当场演练打通一次「自动进化 → 撤回还原」，确认链路畅通后就能直接开用。</p>
        </div>

        <div class="install-shell reveal">
          <div class="install-bar">
            <div class="install-tabs" role="tablist">
              <button type="button" class="active" data-prompt-tab="zh" data-zh="中文口令" data-en="Chinese">中文口令</button>
              <button type="button" data-prompt-tab="en" data-zh="English" data-en="English">English</button>
              <button type="button" data-prompt-tab="cli" data-zh="命令行" data-en="CLI">命令行</button>
            </div>
            <button type="button" class="copy-btn" id="copyBtn" data-zh="一键复制安装口令" data-en="Copy Install Prompt">一键复制安装口令</button>
          </div>
          <pre class="install-code" id="installCode"></pre>
          <div class="install-foot">
            <span data-zh-html="<strong>装完即可用：</strong>全程保存于你自己的 <code>private/</code> 目录，随时可说「撤回上一条」或「停止收录」。" data-en-html="<strong>Ready immediately:</strong> Everything stays in your private local folder. Say undo or pause capturing anytime."><strong>装完即可用：</strong>全程保存于你自己的 <code>private/</code> 目录，随时可说「撤回上一条」或「停止收录」。</span>
            <a href="https://github.com/yuchen486/targeted-resume/blob/main/INSTALL_PROMPT.md" target="_blank" rel="noopener" style="color:#fff;font-weight:600" data-zh="查看完整安装文档 →" data-en="Full Install Guide →">查看完整安装文档 →</a>
          </div>
        </div>
      </div>
    </section>

    <section id="team">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow" data-zh="共同维护者" data-en="Maintainers">共同维护者</span>
          <h2 data-zh="由真实求职与日常协作中长出来的开源项目" data-en="Built From Real Job Searches & Everyday AI Workflows">由真实求职与日常协作中长出来的开源项目</h2>
        </div>

        <div class="team-grid reveal">
          <article class="team-card">
            <div class="team-head">
              <div class="avatar">郭</div>
              <div>
                <div class="team-name">郭雨辰 · Yuchen Guo</div>
                <a class="team-handle" href="https://github.com/yuchen486" target="_blank" rel="noopener">@yuchen486</a>
              </div>
            </div>
            <p data-zh="项目发起者与共同维护者。主导整体产品架构、纯黑白单页 A4 排版与字体引擎、AI-native 安装体验及 161 段对话零起手数学教师案例。" data-en="Project creator & co-maintainer. Leads core architecture, monochrome single-page A4 engine, AI-native onboarding, and the 161-chat math tutor case.">项目发起者与共同维护者。主导整体产品架构、纯黑白单页 A4 排版与字体引擎、AI-native 安装体验及 161 段对话零起手数学教师案例。</p>
          </article>

          <article class="team-card">
            <div class="team-head">
              <div class="avatar">缪</div>
              <div>
                <div class="team-name">缪雨轩 · Yuxuan Miao</div>
                <a class="team-handle" href="https://github.com/yuxuan6426" target="_blank" rel="noopener">@yuxuan6426 · yuxuan.wiki</a>
              </div>
            </div>
            <p data-zh="共同维护者。主导自进化与来源追踪引擎、竞争力改写体检、分域子工作区与自动索引架构、多 AI 助手互联以及跨赛道双岗位实证案例。" data-en="Co-maintainer. Leads self-evolution & provenance engine, competitive copy checks, modular sub-workspaces, multi-agent connectivity, and dual-track real résumés.">共同维护者。主导自进化与来源追踪引擎、竞争力改写体检、分域子工作区与自动索引架构、多 AI 助手互联以及跨赛道双岗位实证案例。</p>
          </article>

          <article class="team-card">
            <div class="team-head">
              <div class="avatar">何</div>
              <div>
                <div class="team-name">何亦婷 · Yiting He</div>
                <a class="team-handle" href="https://github.com/Monica-423" target="_blank" rel="noopener">@Monica-423</a>
              </div>
            </div>
            <p data-zh="共同维护者。主导日常对话自动收录钩子、开发与个人工作区安全隔离，以及 Codex、豆包与 ChatGPT Dots 跨平台真机实测与体验打磨。" data-en="Co-maintainer. Leads everyday conversation capture hooks, workspace safety guards, and real-world cross-platform testing on Codex, Doubao, and ChatGPT Dots.">共同维护者。主导日常对话自动收录钩子、开发与个人工作区安全隔离，以及 Codex、豆包与 ChatGPT Dots 跨平台真机实测与体验打磨。</p>
          </article>
        </div>
      </div>
    </section>
  </main>

  <footer>
    <div class="container foot-inner">
      <div data-zh="Targeted Resume｜职业经历库 · v${ver} · Apache-2.0 开源许可" data-en="Targeted Resume · v${ver} · Apache-2.0 Open Source License">Targeted Resume｜职业经历库 · v${ver} · Apache-2.0 开源许可</div>
      <div class="foot-links">
        <a href="https://github.com/yuchen486/targeted-resume" target="_blank" rel="noopener">GitHub</a>
        <a href="https://github.com/yuchen486/targeted-resume/releases" target="_blank" rel="noopener" data-zh="版本发布" data-en="Releases">版本发布</a>
        <a href="https://github.com/yuchen486/targeted-resume/blob/main/docs/multi-agent-connect.md" target="_blank" rel="noopener" data-zh="多端接入指南" data-en="Multi-Agent Guide">多端接入指南</a>
        <a href="llms.txt" target="_blank" rel="noopener">llms.txt</a>
        <a href="licenses/project.txt" target="_blank" rel="noopener">Apache-2.0</a>
      </div>
    </div>
  </footer>

  <div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="A4 Preview">
    <div class="lightbox-panel">
      <img id="lightboxImg" src="" alt="A4 简历放大预览">
      <div class="lightbox-bar">
        <span id="lightboxCaption"></span>
        <button type="button" class="lightbox-close" id="lightboxClose" data-zh="关闭" data-en="Close">关闭</button>
      </div>
    </div>
  </div>

  <script id="pageData" type="application/json">${payload}</script>
  <script>
    (function () {
      var data = JSON.parse(document.getElementById('pageData').textContent);
      var lang = 'zh';
      var activeStep = 0;
      var activePromptTab = 'zh';
      var roleLang = { eng: 'zh-CN', ai4s: 'zh-CN' };

      var roleAssets = {
        eng: {
          'zh-CN': { img: 'previews/yuxuan-miao-zh-CN.png', html: 'yuxuan-miao-zh-CN.html', pdf: 'yuxuan-miao-zh-CN.pdf', capZh: '缪雨轩 · 前沿部署 / AI Agent 工程师（中文单页 A4）', capEn: 'Yuxuan Miao · AI Agent Engineer (Chinese A4)' },
          'en': { img: 'previews/yuxuan-miao-en.png', html: 'yuxuan-miao-en.html', pdf: 'yuxuan-miao-en.pdf', capZh: '缪雨轩 · 前沿部署 / AI Agent 工程师（English A4）', capEn: 'Yuxuan Miao · AI Agent Engineer (English A4)' }
        },
        ai4s: {
          'zh-CN': { img: 'previews/yuxuan-miao-ai4s-zh-CN.png', html: 'yuxuan-miao-ai4s-zh-CN.html', pdf: 'yuxuan-miao-ai4s-zh-CN.pdf', capZh: '缪雨轩 · AI4S 科学计算仿真（中文单页 A4）', capEn: 'Yuxuan Miao · AI4S Simulation (Chinese A4)' },
          'en': { img: 'previews/yuxuan-miao-ai4s-en.png', html: 'yuxuan-miao-ai4s-en.html', pdf: 'yuxuan-miao-ai4s-en.pdf', capZh: '缪雨轩 · AI4S 科学计算仿真（English A4）', capEn: 'Yuxuan Miao · AI4S Simulation (English A4)' }
        }
      };

      function esc(str) {
        return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      }

      function renderExperience() {
        var tabsEl = document.getElementById('expTabs');
        var stageEl = document.getElementById('expStage');
        var isEn = lang === 'en';
        tabsEl.innerHTML = data.experienceSteps.map(function (step, idx) {
          var active = idx === activeStep ? ' active' : '';
          var badge = isEn ? step.badgeEn : step.badgeZh;
          var label = isEn ? step.titleEn : step.titleZh;
          var shortLabel = isEn ? step.shortEn : step.shortZh;
          return '<button type="button" role="tab" aria-selected="' + (idx === activeStep ? 'true' : 'false') + '" class="exp-tab' + active + '" data-step-idx="' + idx + '">' +
            '<span class="exp-tab-short">' + esc(shortLabel) + '</span>' +
            '<span class="exp-tab-badge">' + esc(badge) + '</span>' +
            '<span class="exp-tab-label">' + esc(label) + '</span>' +
          '</button>';
        }).join('');

        var cur = data.experienceSteps[activeStep];
        var points = isEn ? cur.resultPointsEn : cur.resultPointsZh;
        stageEl.innerHTML =
          '<div class="exp-prompt-box">' +
            '<p class="exp-mobile-step-title">' + esc(isEn ? cur.titleEn : cur.titleZh) + '</p>' +
            '<span class="exp-box-tag">' + esc(isEn ? cur.userLabelEn : cur.userLabelZh) + '</span>' +
            '<p class="exp-prompt-quote">' + esc(isEn ? cur.userPromptEn : cur.userPromptZh) + '</p>' +
            '<span class="exp-chip">' + esc(isEn ? cur.chipEn : cur.chipZh) + '</span>' +
          '</div>' +
          '<div class="exp-result-box">' +
            '<span class="exp-result-tag">' + esc(isEn ? cur.aiLabelEn : cur.aiLabelZh) + '</span>' +
            '<h3>' + esc(isEn ? cur.resultTitleEn : cur.resultTitleZh) + '</h3>' +
            '<ul class="exp-result-list">' +
              points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') +
            '</ul>' +
          '</div>';

        tabsEl.querySelectorAll('[data-step-idx]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            activeStep = Number(btn.getAttribute('data-step-idx'));
            renderExperience();
          });
        });
      }

      function renderPrompt() {
        var codeEl = document.getElementById('installCode');
        codeEl.textContent = data.prompts[activePromptTab] || data.prompts.zh;
        document.querySelectorAll('[data-prompt-tab]').forEach(function (btn) {
          btn.classList.toggle('active', btn.getAttribute('data-prompt-tab') === activePromptTab);
        });
      }

      function updateRoleCard(role) {
        var card = document.querySelector('[data-role-card="' + role + '"]');
        if (!card) return;
        var asset = roleAssets[role][roleLang[role]];
        card.querySelector('img').src = asset.img;
        card.querySelector('[data-role-html]').href = asset.html;
        card.querySelector('[data-role-pdf]').href = asset.pdf;
        card.querySelectorAll('[data-card-lang]').forEach(function (btn) {
          btn.classList.toggle('active', btn.getAttribute('data-card-lang') === roleLang[role]);
        });
      }

      function applyLanguage(nextLang) {
        lang = nextLang;
        document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
        document.title = lang === 'en'
          ? 'Targeted Resume — Your Résumé Grows While You Work. Tailored Single-Page A4 for Every Role.'
          : 'Targeted Resume｜职业经历库 — 平时跟 AI 干活，履历自己长好；投什么岗，一页 A4 刚好拿去投';
        document.querySelectorAll('[data-set-lang]').forEach(function (btn) {
          btn.classList.toggle('active', btn.getAttribute('data-set-lang') === lang);
        });
        document.querySelectorAll('[data-zh]').forEach(function (el) {
          el.textContent = el.getAttribute(lang === 'en' ? 'data-en' : 'data-zh');
        });
        document.querySelectorAll('[data-zh-html]').forEach(function (el) {
          el.innerHTML = el.getAttribute(lang === 'en' ? 'data-en-html' : 'data-zh-html');
        });
        if (activePromptTab !== 'cli') {
          activePromptTab = lang === 'en' ? 'en' : 'zh';
          renderPrompt();
        }
        renderExperience();
      }

      document.querySelectorAll('[data-set-lang]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          applyLanguage(btn.getAttribute('data-set-lang'));
        });
      });

      document.querySelectorAll('[data-prompt-tab]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          activePromptTab = btn.getAttribute('data-prompt-tab');
          renderPrompt();
        });
      });

      document.querySelectorAll('[data-role-card]').forEach(function (card) {
        var role = card.getAttribute('data-role-card');
        card.querySelectorAll('[data-card-lang]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            roleLang[role] = btn.getAttribute('data-card-lang');
            updateRoleCard(role);
          });
        });
      });

      function fallbackCopy(text) {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
      }

      var copyBtn = document.getElementById('copyBtn');
      copyBtn.addEventListener('click', function () {
        var text = data.prompts[activePromptTab] || '';
        function markCopied() {
          copyBtn.classList.add('copied');
          copyBtn.textContent = lang === 'en' ? 'Copied!' : '已复制';
          setTimeout(function () {
            copyBtn.classList.remove('copied');
            copyBtn.textContent = lang === 'en' ? 'Copy Install Prompt' : '一键复制安装口令';
          }, 1800);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(markCopied).catch(function () {
            fallbackCopy(text);
            markCopied();
          });
        } else {
          fallbackCopy(text);
          markCopied();
        }
      });

      var lightbox = document.getElementById('lightbox');
      var lightboxImg = document.getElementById('lightboxImg');
      var lightboxCaption = document.getElementById('lightboxCaption');

      function openLightbox(src, caption) {
        lightboxImg.src = src;
        lightboxCaption.textContent = caption;
        lightbox.classList.add('open');
      }
      function closeLightbox() {
        lightbox.classList.remove('open');
      }

      document.querySelectorAll('[data-lightbox-trigger]').forEach(function (el) {
        el.addEventListener('click', function () {
          var role = el.getAttribute('data-lightbox-trigger');
          var asset = roleAssets[role][roleLang[role]];
          openLightbox(asset.img, lang === 'en' ? asset.capEn : asset.capZh);
        });
      });
      document.querySelectorAll('[data-lightbox-static]').forEach(function (el) {
        el.addEventListener('click', function () {
          openLightbox(el.getAttribute('data-lightbox-static'), el.getAttribute('data-lightbox-caption') || '');
        });
      });
      document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
      lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLightbox(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLightbox(); });

      renderExperience();
      renderPrompt();

      if ('IntersectionObserver' in window) {
        document.documentElement.classList.add('js-anim');
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('in');
              io.unobserve(entry.target);
            }
          });
        }, { threshold: 0.08 });
        document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
        setTimeout(function () {
          document.querySelectorAll('.reveal:not(.in)').forEach(function (el) { el.classList.add('in'); });
        }, 900);
      }
    })();
  </script>
</body>
</html>
`;
}
