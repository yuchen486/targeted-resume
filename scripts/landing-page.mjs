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
    '# 1. 本地隔离环境搭建、字体自检、全量验收与多 Agent 纯轻链接挂载',
    'powershell -ExecutionPolicy Bypass -File scripts/setup-env.ps1   # Windows',
    'bash scripts/setup-env.sh                                        # macOS / Linux',
    '',
    '# 2. 本地日常对话自动收录钩子（Codex 已实测 / 可选 Claude Code）',
    'node scripts/install-capture-hooks.mjs --host codex              # 或 claude / all',
    '',
    '# 3. 云端长生命周期常驻网关（REST + OpenAPI 3.1 + Streamable HTTP MCP）',
    'export TARGETED_RESUME_API_KEY="替换为你的高强度随机密钥"',
    'export TARGETED_RESUME_PUBLIC_URL="https://resume-hub.example.com"',
    'docker compose up -d',
    '',
    '# 4. 经历维护、文案门禁与单页 A4 导出',
    'node scripts/growth.mjs status',
    'node scripts/audit-copy.mjs --profile private/profile.json --variant private/<role>/variant.json',
    'node scripts/export.mjs --profile private/profile.json --variant private/<role>/variant.json --out private/<role>/resume.pdf',
  ].join('\n');

  const payload = safeJsonForScript({
    version,
    prompts: {
      zh: prompts.zh,
      en: prompts.en,
      cli: cliCommands,
    },
  });

  const ver = escapeHtml(version);

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Targeted Resume｜职业经历库 — 从对话建档、按岗定制单页 A4 简历、全生态 Agent 互联</title>
  <meta name="description" content="Targeted Resume｜职业经历库：从对话与项目建档、核对招聘原帖定制纯黑白单页 A4 简历，支持本地多 Agent 纯轻链接共享与云端 MCP/OpenAPI 常驻。">
  <meta property="og:title" content="Targeted Resume｜职业经历库">
  <meta property="og:description" content="从对话建档、按岗定制纯黑白单页 A4 简历、全生态 Agent 互联（Apache-2.0）。">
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
    html { scroll-behavior: smooth; background: var(--bg); color: var(--ink); font-family: var(--font-sans); -webkit-font-smoothing: antialiased; }
    body { margin: 0; overflow-x: hidden; line-height: 1.6; }

    /* Architectural subtle paper dot-grid background */
    .canvas-bg {
      position: fixed;
      inset: 0;
      z-index: -1;
      pointer-events: none;
      background-color: var(--bg);
      background-image:
        radial-gradient(circle at 50% -10%, rgba(37, 99, 235, 0.07), transparent 52%),
        radial-gradient(rgba(10, 10, 10, 0.085) 1px, transparent 1px);
      background-size: 100% 100%, 24px 24px;
      mask-image: linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.5) 55%, rgba(0,0,0,0.18) 100%);
    }

    a { color: inherit; text-decoration: none; }
    button { font: inherit; color: inherit; cursor: pointer; }

    .container { width: min(1120px, calc(100% - 32px)); margin-inline: auto; }

    /* Sticky glass navigation */
    .nav-wrap {
      position: sticky;
      top: 0;
      z-index: 50;
      backdrop-filter: saturate(180%) blur(14px);
      -webkit-backdrop-filter: saturate(180%) blur(14px);
      background: rgba(250, 250, 250, 0.82);
      border-bottom: 1px solid var(--line);
    }
    .nav {
      height: 64px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-weight: 700;
      letter-spacing: -0.02em;
      font-size: 0.98rem;
      white-space: nowrap;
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
    .nav-links {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .nav-links a {
      font-size: 0.88rem;
      font-weight: 500;
      color: var(--ink-2);
      padding: 6px 12px;
      border-radius: 999px;
      transition: color 0.2s var(--ease), background 0.2s var(--ease);
    }
    .nav-links a:hover { color: var(--ink); background: rgba(10, 10, 10, 0.05); }
    .nav-actions { display: flex; align-items: center; gap: 10px; }

    .lang-switch {
      display: inline-flex;
      padding: 3px;
      background: var(--surface-subtle);
      border: 1px solid var(--line);
      border-radius: 999px;
      gap: 2px;
    }
    .lang-switch button {
      border: 0;
      background: transparent;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--ink-3);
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
      gap: 6px;
      padding: 7px 14px;
      border-radius: 999px;
      background: var(--ink);
      color: #fff;
      font-size: 0.84rem;
      font-weight: 600;
      transition: transform 0.2s var(--ease), background 0.2s var(--ease);
    }
    .nav-gh:hover { background: #262626; transform: translateY(-1px); }

    /* Centered Hero */
    .hero {
      padding: clamp(56px, 9vw, 104px) 0 clamp(44px, 6vw, 72px);
      text-align: center;
    }
    .hero-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 14px;
      border-radius: 999px;
      background: var(--surface);
      border: 1px solid var(--line-strong);
      box-shadow: var(--shadow-sm);
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--ink-2);
      margin-bottom: 24px;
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
      margin: 0 auto 20px;
      max-width: 980px;
      font-size: clamp(2.15rem, 5vw, 3.65rem);
      line-height: 1.12;
      font-weight: 800;
      letter-spacing: -0.035em;
      color: var(--ink);
    }
    .hero h1 .muted-accent {
      background: linear-gradient(120deg, #0a0a0a 15%, #2563eb 95%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
    .hero-sub {
      margin: 0 auto 32px;
      max-width: 680px;
      font-size: clamp(1rem, 1.8vw, 1.15rem);
      color: var(--ink-2);
      line-height: 1.72;
    }
    .hero-cta {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 12px;
      margin-bottom: 44px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 12px 22px;
      border-radius: 12px;
      font-size: 0.94rem;
      font-weight: 600;
      border: 1px solid transparent;
      transition: transform 0.22s var(--ease), box-shadow 0.22s var(--ease), background 0.22s var(--ease), border-color 0.22s var(--ease);
    }
    .btn-primary {
      background: var(--ink);
      color: #fff;
      box-shadow: 0 6px 20px -6px rgba(0, 0, 0, 0.35);
    }
    .btn-primary:hover { background: #1f1f23; transform: translateY(-2px); box-shadow: 0 12px 26px -8px rgba(0, 0, 0, 0.4); }
    .btn-secondary {
      background: var(--surface);
      color: var(--ink);
      border-color: var(--line-strong);
      box-shadow: var(--shadow-sm);
    }
    .btn-secondary:hover { border-color: var(--ink); transform: translateY(-2px); box-shadow: var(--shadow-md); }

    .proof-strip {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-sm);
      overflow: hidden;
    }
    .proof-item {
      padding: 20px 18px;
      text-align: center;
      border-right: 1px solid var(--line);
      transition: background 0.25s var(--ease);
    }
    .proof-item:last-child { border-right: 0; }
    .proof-item:hover { background: #fcfcfd; }
    .proof-val {
      font-family: var(--font-mono);
      font-size: 1.25rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--ink);
      margin-bottom: 4px;
    }
    .proof-label {
      font-size: 0.82rem;
      color: var(--ink-3);
    }

    /* Section framing */
    section.block { padding: clamp(44px, 6.5vw, 76px) 0; }
    .section-head {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      margin-bottom: 34px;
    }
    .eyebrow {
      font-family: var(--font-mono);
      font-size: 0.76rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: var(--accent);
      background: var(--accent-soft);
      padding: 4px 10px;
      border-radius: 999px;
      margin-bottom: 12px;
    }
    .section-head h2 {
      margin: 0 0 10px;
      font-size: clamp(1.55rem, 3.2vw, 2.25rem);
      letter-spacing: -0.03em;
      line-height: 1.2;
    }
    .section-head p {
      margin: 0;
      max-width: 640px;
      color: var(--ink-2);
      font-size: 0.98rem;
    }

    /* Card base & scroll reveal */
    .card {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-sm);
      transition: transform 0.3s var(--ease), box-shadow 0.3s var(--ease), border-color 0.3s var(--ease);
    }
    .card:hover { border-color: var(--line-strong); box-shadow: var(--shadow-md); }

    .reveal {
      opacity: 1;
      transform: none;
      transition: opacity 0.65s var(--ease), transform 0.65s var(--ease);
    }
    .js-anim .reveal {
      opacity: 0;
      transform: translateY(22px);
    }
    .js-anim .reveal.in-view { opacity: 1; transform: translateY(0); }

    /* Interactive 4-Stage Technical Pipeline */
    .pipeline-shell { padding: 28px; }
    .pipeline-track {
      position: relative;
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
      margin-bottom: 22px;
    }
    .pipeline-beam {
      position: absolute;
      top: 34px;
      left: 6%;
      right: 6%;
      height: 2px;
      background: linear-gradient(90deg, rgba(10,10,10,0.08), rgba(37,99,235,0.22), rgba(10,10,10,0.08));
      overflow: hidden;
      z-index: 0;
    }
    .pipeline-beam::after {
      content: '';
      position: absolute;
      top: 0;
      left: -30%;
      width: 30%;
      height: 100%;
      background: linear-gradient(90deg, transparent, var(--accent), var(--ink), transparent);
      animation: flowBeam 3.2s linear infinite;
    }
    @keyframes flowBeam {
      0% { left: -30%; }
      100% { left: 100%; }
    }
    .pipe-node {
      position: relative;
      z-index: 1;
      text-align: left;
      padding: 16px;
      border-radius: var(--radius-md);
      background: var(--bg);
      border: 1px solid var(--line);
      transition: all 0.28s var(--ease);
    }
    .pipe-node:hover { background: var(--surface); transform: translateY(-2px); border-color: var(--line-strong); }
    .pipe-node.active {
      background: var(--ink);
      color: #fff;
      border-color: var(--ink);
      box-shadow: 0 14px 28px -12px rgba(0, 0, 0, 0.45);
      transform: translateY(-3px);
    }
    .pipe-step {
      font-family: var(--font-mono);
      font-size: 0.74rem;
      font-weight: 700;
      color: var(--accent);
      margin-bottom: 8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .pipe-node.active .pipe-step { color: #93c5fd; }
    .pipe-title { font-weight: 700; font-size: 0.96rem; margin-bottom: 4px; }
    .pipe-mini { font-size: 0.8rem; color: var(--ink-3); line-height: 1.45; }
    .pipe-node.active .pipe-mini { color: rgba(255, 255, 255, 0.76); }

    .pipe-detail {
      border-radius: var(--radius-md);
      background: #0b0c10;
      color: #f4f4f5;
      padding: 22px 24px;
      display: grid;
      grid-template-columns: 1.35fr 1fr;
      gap: 24px;
      align-items: center;
      transition: opacity 0.25s var(--ease);
    }
    .pipe-detail h3 { margin: 0 0 8px; font-size: 1.08rem; color: #fff; }
    .pipe-detail p { margin: 0 0 14px; font-size: 0.9rem; color: #d4d4d8; line-height: 1.65; }
    .chip-row { display: flex; flex-wrap: wrap; gap: 8px; }
    .code-chip {
      font-family: var(--font-mono);
      font-size: 0.76rem;
      padding: 4px 10px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.14);
      color: #e4e4e7;
    }
    .pipe-terminal {
      font-family: var(--font-mono);
      font-size: 0.79rem;
      line-height: 1.65;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      padding: 14px 16px;
      color: #a1a1aa;
      overflow-x: auto;
    }
    .pipe-terminal .cmd { color: #93c5fd; }
    .pipe-terminal .ok { color: #34d399; }

    /* Case Showcase */
    .case-controls {
      display: flex;
      justify-content: center;
      margin-bottom: 24px;
    }
    .seg-control {
      display: inline-flex;
      padding: 4px;
      border-radius: 12px;
      background: var(--surface);
      border: 1px solid var(--line-strong);
      box-shadow: var(--shadow-sm);
      gap: 4px;
    }
    .seg-control button {
      border: 0;
      background: transparent;
      padding: 7px 16px;
      border-radius: 9px;
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--ink-3);
      transition: all 0.22s var(--ease);
    }
    .seg-control button.active {
      background: var(--ink);
      color: #fff;
    }

    .case-grid-2 {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
      margin-bottom: 20px;
    }
    .case-card { padding: 24px; display: flex; flex-direction: column; gap: 16px; }
    .case-meta { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    .role-badge {
      font-family: var(--font-mono);
      font-size: 0.74rem;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 999px;
      background: var(--surface-subtle);
      border: 1px solid var(--line);
      color: var(--ink);
    }
    .case-title { margin: 0; font-size: 1.15rem; font-weight: 700; letter-spacing: -0.02em; }
    .case-desc { margin: 0; font-size: 0.9rem; color: var(--ink-2); }
    .metric-tags { display: flex; flex-wrap: wrap; gap: 8px; }
    .metric-tag {
      font-family: var(--font-mono);
      font-size: 0.76rem;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 8px;
      background: var(--accent-soft);
      color: var(--accent);
    }
    .paper-stage {
      position: relative;
      border-radius: var(--radius-md);
      background: linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%);
      padding: 18px;
      display: grid;
      place-items: center;
      overflow: hidden;
      cursor: zoom-in;
    }
    .paper-sheet {
      width: min(100%, 360px);
      aspect-ratio: 210 / 297;
      background: #fff;
      border-radius: 4px;
      box-shadow: var(--shadow-paper);
      overflow: hidden;
      transition: transform 0.35s var(--ease), box-shadow 0.35s var(--ease);
    }
    .paper-stage:hover .paper-sheet {
      transform: translateY(-4px) scale(1.015);
      box-shadow: 0 22px 44px -14px rgba(0, 0, 0, 0.24), 0 0 0 1px rgba(10, 10, 10, 0.12);
    }
    .paper-sheet img { display: block; width: 100%; height: 100%; object-fit: cover; }
    .zoom-hint {
      position: absolute;
      right: 12px;
      bottom: 12px;
      font-size: 0.74rem;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(10, 10, 10, 0.78);
      color: #fff;
      backdrop-filter: blur(6px);
      opacity: 0;
      transform: translateY(4px);
      transition: all 0.25s var(--ease);
    }
    .paper-stage:hover .zoom-hint { opacity: 1; transform: translateY(0); }

    .case-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: auto; }
    .mini-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 8px 14px;
      border-radius: 10px;
      font-size: 0.84rem;
      font-weight: 600;
      border: 1px solid var(--line-strong);
      background: var(--surface);
      transition: all 0.2s var(--ease);
    }
    .mini-btn:hover { border-color: var(--ink); transform: translateY(-1px); }
    .mini-btn.solid { background: var(--ink); color: #fff; border-color: var(--ink); }
    .mini-btn.solid:hover { background: #27272a; }

    /* Secondary cases row */
    .case-secondary {
      display: grid;
      grid-template-columns: 1.25fr 1fr;
      gap: 20px;
    }
    .story-card { padding: 24px; display: flex; flex-direction: column; justify-content: space-between; gap: 16px; }
    .story-stats {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
    }
    .story-stat {
      padding: 12px;
      border-radius: 12px;
      background: var(--bg);
      border: 1px solid var(--line);
    }
    .story-stat strong { display: block; font-family: var(--font-mono); font-size: 1.05rem; }
    .story-stat span { font-size: 0.78rem; color: var(--ink-3); }

    .baseline-card {
      padding: 24px;
      display: grid;
      grid-template-columns: 112px 1fr;
      gap: 18px;
      align-items: center;
    }
    .baseline-thumb {
      width: 112px;
      aspect-ratio: 210 / 297;
      border-radius: 6px;
      overflow: hidden;
      box-shadow: var(--shadow-paper);
      cursor: zoom-in;
      transition: transform 0.28s var(--ease);
    }
    .baseline-thumb:hover { transform: scale(1.04); }
    .baseline-thumb img { display: block; width: 100%; height: 100%; object-fit: cover; }

    /* Ecosystem Hub */
    .eco-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
    }
    .eco-card { padding: 26px; display: flex; flex-direction: column; gap: 16px; }
    .eco-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
    .eco-head h3 { margin: 0; font-size: 1.12rem; }
    .eco-diagram {
      padding: 14px 16px;
      border-radius: 12px;
      background: var(--bg);
      border: 1px dashed var(--line-strong);
      font-family: var(--font-mono);
      font-size: 0.78rem;
      line-height: 1.65;
      color: var(--ink-2);
    }
    .eco-diagram strong { color: var(--ink); }
    .pill-cloud { display: flex; flex-wrap: wrap; gap: 8px; }
    .host-pill {
      padding: 5px 11px;
      border-radius: 999px;
      font-size: 0.8rem;
      font-weight: 500;
      background: var(--surface-subtle);
      border: 1px solid var(--line);
      color: var(--ink-2);
      transition: all 0.2s var(--ease);
    }
    .host-pill:hover { background: var(--ink); color: #fff; border-color: var(--ink); }

    /* One-Click Install Workbench */
    .workbench { overflow: hidden; }
    .wb-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      padding: 14px 18px;
      background: #14151a;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    .wb-tabs { display: flex; gap: 6px; flex-wrap: wrap; }
    .wb-tab {
      border: 0;
      padding: 7px 13px;
      border-radius: 9px;
      font-size: 0.83rem;
      font-weight: 600;
      background: transparent;
      color: #a1a1aa;
      transition: all 0.2s var(--ease);
    }
    .wb-tab:hover { color: #fff; background: rgba(255, 255, 255, 0.06); }
    .wb-tab.active { background: #fff; color: #0a0a0a; }
    .copy-btn {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      border: 1px solid rgba(255, 255, 255, 0.16);
      background: rgba(255, 255, 255, 0.08);
      color: #fff;
      padding: 7px 14px;
      border-radius: 9px;
      font-size: 0.83rem;
      font-weight: 600;
      transition: all 0.2s var(--ease);
    }
    .copy-btn:hover { background: rgba(255, 255, 255, 0.16); }
    .copy-btn.copied { background: var(--ok); border-color: var(--ok); color: #052e16; }
    .wb-body {
      margin: 0;
      padding: 20px 22px;
      background: #0b0c10;
      color: #e4e4e7;
      font-family: var(--font-mono);
      font-size: 0.82rem;
      line-height: 1.68;
      white-space: pre-wrap;
      word-break: break-word;
      max-height: 390px;
      overflow: auto;
    }

    /* Maintainers & Footer */
    .team-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
      margin-bottom: 32px;
    }
    .member-card { padding: 20px; display: flex; flex-direction: column; gap: 8px; }
    .member-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .member-name { font-weight: 700; font-size: 0.98rem; }
    .member-handle { font-family: var(--font-mono); font-size: 0.78rem; color: var(--accent); }
    .member-role { font-size: 0.84rem; color: var(--ink-2); line-height: 1.55; margin: 0; }

    footer.site-footer {
      border-top: 1px solid var(--line);
      padding: 28px 0 48px;
      color: var(--ink-3);
      font-size: 0.84rem;
    }
    .footer-inner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
    }
    .footer-links { display: flex; flex-wrap: wrap; gap: 14px; }
    .footer-links a { font-weight: 500; transition: color 0.2s; }
    .footer-links a:hover { color: var(--ink); }

    /* Lightbox modal */
    .lightbox {
      position: fixed;
      inset: 0;
      z-index: 100;
      background: rgba(10, 10, 10, 0.82);
      backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.25s var(--ease);
    }
    .lightbox.open { opacity: 1; pointer-events: auto; }
    .lightbox-panel {
      position: relative;
      max-width: min(760px, 100%);
      max-height: 92vh;
      display: flex;
      flex-direction: column;
      gap: 12px;
      align-items: center;
      transform: scale(0.96);
      transition: transform 0.28s var(--ease);
    }
    .lightbox.open .lightbox-panel { transform: scale(1); }
    .lightbox-img {
      max-height: 82vh;
      max-width: 100%;
      width: auto;
      background: #fff;
      border-radius: 6px;
      box-shadow: 0 28px 64px rgba(0, 0, 0, 0.55);
    }
    .lightbox-bar {
      display: flex;
      align-items: center;
      gap: 10px;
      color: #fff;
      font-size: 0.86rem;
    }
    .lightbox-close {
      border: 1px solid rgba(255, 255, 255, 0.25);
      background: rgba(255, 255, 255, 0.12);
      color: #fff;
      padding: 6px 14px;
      border-radius: 999px;
      font-weight: 600;
    }

    /* Toast */
    .toast {
      position: fixed;
      left: 50%;
      bottom: 24px;
      transform: translate(-50%, 16px);
      z-index: 110;
      background: var(--ink);
      color: #fff;
      padding: 10px 18px;
      border-radius: 999px;
      font-size: 0.86rem;
      font-weight: 600;
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.28);
      opacity: 0;
      pointer-events: none;
      transition: all 0.28s var(--ease);
    }
    .toast.show { opacity: 1; transform: translate(-50%, 0); }

    @media (max-width: 920px) {
      .nav-links { display: none; }
      .proof-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .proof-item:nth-child(2) { border-right: 0; }
      .proof-item:nth-child(1), .proof-item:nth-child(2) { border-bottom: 1px solid var(--line); }
      .pipeline-track { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .pipeline-beam { display: none; }
      .pipe-detail, .case-grid-2, .case-secondary, .eco-grid, .team-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 560px) {
      .baseline-card { grid-template-columns: 1fr; }
      .baseline-thumb { margin-inline: auto; }
      .story-stats { grid-template-columns: 1fr; }
      .pipeline-track { grid-template-columns: 1fr; }
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
      .reveal { opacity: 1; transform: none; }
    }
  </style>
</head>
<body>
  <div class="canvas-bg" aria-hidden="true"></div>

  <header class="nav-wrap">
    <div class="container nav">
      <a class="brand" href="#top">
        <span class="brand-mark" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="2.5" y="1.5" width="11" height="13" rx="1.8" stroke="currentColor" stroke-width="1.4"/>
            <line x1="5" y1="5" x2="11" y2="5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
            <line x1="5" y1="8.2" x2="11" y2="8.2" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" opacity=".75"/>
            <line x1="5" y1="11" x2="8.8" y2="11" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" opacity=".75"/>
          </svg>
        </span>
        <span>Targeted Resume</span>
        <span class="brand-sep">｜</span>
        <span data-i18n="brandSub">职业经历库</span>
      </a>
      <nav class="nav-links" aria-label="Primary">
        <a href="#pipeline" data-i18n="navPipeline">技术链</a>
        <a href="#cases" data-i18n="navCases">真实案例</a>
        <a href="#ecosystem" data-i18n="navEco">多端互联</a>
        <a href="#install" data-i18n="navInstall">一键安装</a>
        <a href="llms.txt">llms.txt</a>
      </nav>
      <div class="nav-actions">
        <div class="lang-switch" role="group" aria-label="Language">
          <button type="button" id="btnLangZh" class="active">中文</button>
          <button type="button" id="btnLangEn">EN</button>
        </div>
        <a class="nav-gh" href="https://github.com/yuchen486/targeted-resume" target="_blank" rel="noopener">
          <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>
          <span>GitHub</span>
        </a>
      </div>
    </div>
  </header>

  <main id="top">
    <section class="hero">
      <div class="container">
        <a class="hero-pill" href="https://github.com/yuchen486/targeted-resume/releases" target="_blank" rel="noopener">
          <span class="pulse-dot" aria-hidden="true"></span>
          <span>v${ver}</span>
          <span>·</span>
          <span data-i18n="heroPill">Apache-2.0 · 纯轻链接本地互通 + 云端 MCP 常驻</span>
        </a>
        <h1>
          <span data-i18n="heroTitle1">一句话沉淀职业经历，</span><br>
          <span class="muted-accent" data-i18n="heroTitle2">按真实岗位交付单页 A4</span>
        </h1>
        <p class="hero-sub" data-i18n="heroSub">
          从历史对话、工作区仓库或旧简历建立可溯源原子底稿；联网核对招聘原帖硬判据、通过竞争力改写门禁，输出确定性纯黑白单页 A4 PDF 与离线 HTML，支持本地多 Agent 共享与云端长周期常驻。
        </p>
        <div class="hero-cta">
          <button type="button" class="btn btn-primary" id="heroCopyBtn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            <span data-i18n="ctaCopy">一键复制 AI 安装提示词</span>
          </button>
          <a class="btn btn-secondary" href="#cases" data-i18n="ctaCases">查看双岗真实成品 ↓</a>
          <a class="btn btn-secondary" href="https://github.com/yuchen486/targeted-resume" target="_blank" rel="noopener" data-i18n="ctaRepo">访问 GitHub 仓库 ↗</a>
        </div>

        <div class="proof-strip reveal">
          <div class="proof-item">
            <div class="proof-val">1 → N</div>
            <div class="proof-label" data-i18n="proof1">同底稿跨赛道重构单页 A4</div>
          </div>
          <div class="proof-item">
            <div class="proof-val">&le; 12 lines</div>
            <div class="proof-label" data-i18n="proof2">纯轻链接互通 8+ 本地 Agent</div>
          </div>
          <div class="proof-item">
            <div class="proof-val">MCP + OpenAPI</div>
            <div class="proof-label" data-i18n="proof3">单容器云端常驻 + 签名直链</div>
          </div>
          <div class="proof-item">
            <div class="proof-val">29 checks</div>
            <div class="proof-label" data-i18n="proof4">字体、门禁与跨宿主自动验收</div>
          </div>
        </div>
      </div>
    </section>

    <!-- 1. Technical Pipeline -->
    <section class="block" id="pipeline">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow" data-i18n="pipeEyebrow">Deterministic Architecture</span>
          <h2 data-i18n="pipeTitle">四段式确定性技术链</h2>
          <p data-i18n="pipeSub">事实底稿与岗位叙事解耦，每一步都有清晰的 JSON 契约、门禁校验与可复跑脚本。点击任意环节查看机制与命令。</p>
        </div>

        <div class="card pipeline-shell reveal">
          <div class="pipeline-track" role="tablist" aria-label="Pipeline stages">
            <div class="pipeline-beam" aria-hidden="true"></div>
            <button type="button" class="pipe-node active" role="tab" aria-selected="true" data-stage="0">
              <div class="pipe-step"><span>STAGE 01</span><span>JSON v1</span></div>
              <div class="pipe-title" data-i18n="s0Title">原子建档与溯源</div>
              <div class="pipe-mini" data-i18n="s0Mini">对话、项目与 PDF 扫描件抽取为稳定 factId / detailId</div>
            </button>
            <button type="button" class="pipe-node" role="tab" aria-selected="false" data-stage="1">
              <div class="pipe-step"><span>STAGE 02</span><span>AUDIT GATE</span></div>
              <div class="pipe-title" data-i18n="s1Title">原帖核验与竞争力门禁</div>
              <div class="pipe-mini" data-i18n="s1Mini">博查核对招聘原帖，提炼 3–5 条硬判据并零告警过审</div>
            </button>
            <button type="button" class="pipe-node" role="tab" aria-selected="false" data-stage="2">
              <div class="pipe-step"><span>STAGE 03</span><span>MONO A4</span></div>
              <div class="pipe-title" data-i18n="s2Title">确定性单页 A4 渲染</div>
              <div class="pipe-mini" data-i18n="s2Mini">mono-highlight-a4 版式、字体自愈、PDF/HTML 字节一致</div>
            </button>
            <button type="button" class="pipe-node" role="tab" aria-selected="false" data-stage="3">
              <div class="pipe-step"><span>STAGE 04</span><span>MULTI-AGENT</span></div>
              <div class="pipe-title" data-i18n="s3Title">多端互通与跨会话增长</div>
              <div class="pipe-mini" data-i18n="s3Mini">本地纯轻链接 + 对话钩子 + 云端 MCP / 策略卡</div>
            </button>
          </div>

          <div class="pipe-detail" id="pipeDetail" role="tabpanel">
            <div>
              <h3 id="stageHeading"></h3>
              <p id="stageBody"></p>
              <div class="chip-row" id="stageChips"></div>
            </div>
            <pre class="pipe-terminal" id="stageCode"></pre>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. Real-World Cases -->
    <section class="block" id="cases">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow" data-i18n="caseEyebrow">Verified Real-World Output</span>
          <h2 data-i18n="caseTitle">真实实证：同一份底稿，面向不同岗位完全重构</h2>
          <p data-i18n="caseSub">下方全部样张由仓库公开的真实授权底稿直接编译生成。点击任意 A4 预览图可放大审阅印刷细节。</p>
        </div>

        <div class="case-controls reveal">
          <div class="seg-control" role="group" aria-label="Sample language">
            <button type="button" id="sampleZh" class="active" data-i18n="sampleZhBtn">中文单页成品</button>
            <button type="button" id="sampleEn" data-i18n="sampleEnBtn">English A4 Output</button>
          </div>
        </div>

        <div class="case-grid-2 reveal">
          <article class="card case-card">
            <div class="case-meta">
              <span class="role-badge" data-i18n="c1Badge">TRACK A · 前沿部署 / AI AGENT</span>
              <span class="role-badge">mono-highlight-a4</span>
            </div>
            <h3 class="case-title" data-i18n="c1Title">缪雨轩 · 前沿部署与 AI Agent 工程岗</h3>
            <p class="case-desc" data-i18n="c1Desc">从共享底稿中置顶 EdgeInfer-Optimizer 推理加速闭环与系统工程指标，突出多端协议集成与端到端交付。</p>
            <div class="metric-tags">
              <span class="metric-tag">EdgeInfer-Optimizer</span>
              <span class="metric-tag">37.8%+ Latency Cut</span>
              <span class="metric-tag">3.02× Speedup</span>
            </div>
            <div class="paper-stage" data-lightbox-target="c1">
              <div class="paper-sheet">
                <img id="imgC1" src="previews/yuxuan-miao-zh-CN.png" alt="缪雨轩 AI Agent 单页 A4 简历预览" loading="lazy">
              </div>
              <span class="zoom-hint" data-i18n="zoomHint">点击放大审阅</span>
            </div>
            <div class="case-actions">
              <a class="mini-btn solid" id="htmlC1" href="yuxuan-miao-zh-CN.html" target="_blank" rel="noopener" data-i18n="openHtml">全屏预览 HTML</a>
              <a class="mini-btn" id="pdfC1" href="yuxuan-miao-zh-CN.pdf" target="_blank" rel="noopener" data-i18n="downloadPdf">下载单页 PDF</a>
              <a class="mini-btn" href="https://github.com/yuchen486/targeted-resume/blob/main/examples/yuxuan-miao/EVIDENCE.md" target="_blank" rel="noopener" data-i18n="viewEvidence">来源对照</a>
            </div>
          </article>

          <article class="card case-card">
            <div class="case-meta">
              <span class="role-badge" data-i18n="c2Badge">TRACK B · AI4S 科学计算仿真</span>
              <span class="role-badge">mono-highlight-a4</span>
            </div>
            <h3 class="case-title" data-i18n="c2Title">缪雨轩 · AI4S 科学计算与物理仿真岗</h3>
            <p class="case-desc" data-i18n="c2Desc">同一份 profile.json 跨赛道重构：置顶 Thermal PDE Audit 物理场代理模型、数值误差审计与加速基准。</p>
            <div class="metric-tags">
              <span class="metric-tag">Thermal PDE Audit</span>
              <span class="metric-tag">30× Solver Speedup</span>
              <span class="metric-tag">&lt; 1e-4 Residual</span>
            </div>
            <div class="paper-stage" data-lightbox-target="c2">
              <div class="paper-sheet">
                <img id="imgC2" src="previews/yuxuan-miao-ai4s-zh-CN.png" alt="缪雨轩 AI4S 科学计算单页 A4 简历预览" loading="lazy">
              </div>
              <span class="zoom-hint" data-i18n="zoomHint">点击放大审阅</span>
            </div>
            <div class="case-actions">
              <a class="mini-btn solid" id="htmlC2" href="yuxuan-miao-ai4s-zh-CN.html" target="_blank" rel="noopener" data-i18n="openHtml">全屏预览 HTML</a>
              <a class="mini-btn" id="pdfC2" href="yuxuan-miao-ai4s-zh-CN.pdf" target="_blank" rel="noopener" data-i18n="downloadPdf">下载单页 PDF</a>
              <a class="mini-btn" href="https://github.com/yuchen486/targeted-resume/blob/main/examples/yuxuan-miao/EVIDENCE.md" target="_blank" rel="noopener" data-i18n="viewEvidence">来源对照</a>
            </div>
          </article>
        </div>

        <div class="case-secondary reveal">
          <article class="card story-card">
            <div>
              <div class="case-meta" style="margin-bottom:10px;">
                <span class="role-badge" data-i18n="c3Badge">ZERO-TO-ONE · OPENAI CODEX 实测</span>
                <span class="role-badge" data-i18n="c3Role">兼职数学教师</span>
              </div>
              <h3 class="case-title" style="margin-bottom:8px;" data-i18n="c3Title">郭雨辰 · 两句指令从 161 个历史对话建档到试讲简历</h3>
              <p class="case-desc" data-i18n="c3Desc">
                无须提前手写底稿：一条指令回读授权对话沉淀结构化经历，第二条指令通过博查核对合肥与南京教培招聘原帖试讲要求，自动置顶 12 页《二次函数的图象与性质》微课与 5 分 46 秒配音成品。
              </p>
            </div>
            <div class="story-stats">
              <div class="story-stat"><strong>161</strong><span data-i18n="c3s1">回读历史对话</span></div>
              <div class="story-stat"><strong>14 / 23</strong><span data-i18n="c3s2">经历 / 核实要点</span></div>
              <div class="story-stat"><strong>2 prompts</strong><span data-i18n="c3s3">完成建档与定制</span></div>
            </div>
            <div class="case-actions">
              <a class="mini-btn solid" href="https://github.com/yuchen486/targeted-resume/blob/main/docs/cases/codex-math-tutor/README.md" target="_blank" rel="noopener" data-i18n="c3Btn">查看完整对话截图与成品 ↗</a>
            </div>
          </article>

          <article class="card baseline-card">
            <div class="baseline-thumb" data-lightbox-target="baseline">
              <img src="previews/sample-resume.png" alt="默认虚构基线样例预览" loading="lazy">
            </div>
            <div style="display:flex;flex-direction:column;gap:10px;">
              <span class="role-badge" style="width:fit-content;" data-i18n="baseBadge">BASELINE · 回归基线</span>
              <h3 class="case-title" style="font-size:1.05rem;" data-i18n="baseTitle">默认虚构基线（林予安）</h3>
              <p class="case-desc" data-i18n="baseDesc">仓库内置双岗位虚构样例，用于本地预览与 29 项自动化验收回归。</p>
              <div class="case-actions">
                <a class="mini-btn solid" href="sample-resume.html" target="_blank" rel="noopener" data-i18n="openHtml">全屏预览 HTML</a>
                <a class="mini-btn" href="sample-resume.pdf" target="_blank" rel="noopener" data-i18n="downloadPdf">下载单页 PDF</a>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- 3. Ecosystem -->
    <section class="block" id="ecosystem">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow" data-i18n="ecoEyebrow">Local + Cloud Multi-Agent Hub</span>
          <h2 data-i18n="ecoTitle">一次部署，本地多端共享、云端长周期常驻</h2>
          <p data-i18n="ecoSub">以纯轻链接消除宿主副本漂移，用跨进程原子锁与无状态多协议网关打通桌面编程与在线个人智能体。</p>
        </div>

        <div class="eco-grid reveal">
          <article class="card eco-card">
            <div class="eco-head">
              <h3 data-i18n="ecoLocalTitle">本地互联 · 纯轻链接 + 对话钩子</h3>
              <span class="role-badge">stdio MCP + Hooks</span>
            </div>
            <p class="case-desc" data-i18n="ecoLocalDesc">
              部署目录运行 setup-env 验收通过后自动写入 &le; 12 行纯轻链接转发桩与 mcp-config.json，所有本地宿主读写同一 private/ 目录；开发目录放 .targeted-resume-development 自动隔离。
            </p>
            <div class="eco-diagram">
              <strong>~/.agents/skills/targeted-resume/SKILL.md</strong> (&le; 12 lines)<br>
              &nbsp;&nbsp;&rarr; <strong>&lt;WORKSPACE&gt;/skills/targeted-resume/SKILL.md</strong> (Hub)<br>
              &nbsp;&nbsp;&rarr; <strong>private/{profile,growth-inbox}.json</strong> (Atomic Lock)
            </div>
            <div class="pill-cloud">
              <span class="host-pill">WorkBuddy</span>
              <span class="host-pill">Qoder</span>
              <span class="host-pill">Qwen Code</span>
              <span class="host-pill">OpenAI Codex (Hook ✓)</span>
              <span class="host-pill">Claude Code</span>
              <span class="host-pill">Antigravity</span>
              <span class="host-pill">Cursor</span>
              <span class="host-pill">Windsurf</span>
              <span class="host-pill">Trae</span>
            </div>
          </article>

          <article class="card eco-card">
            <div class="eco-head">
              <h3 data-i18n="ecoCloudTitle">云端常驻 · REST / OpenAPI / Streamable MCP</h3>
              <span class="role-badge">Docker + HMAC</span>
            </div>
            <p class="case-desc" data-i18n="ecoCloudDesc">
              零新增依赖常驻网关同时暴露 Bearer REST、OpenAPI 3.1 与 Streamable HTTP MCP（含 initialize.instructions、prompts 与可选脱敏日志 --audit-log），并配套 Dots 与豆包即贴策略卡。
            </p>
            <div class="eco-diagram">
              <strong>POST /mcp</strong> &middot; 6 Tools + 2 Built-in Prompts + CORS 405<br>
              <strong>GET /openapi.json</strong> &middot; OpenAPI 3.1 &middot; <strong>/.well-known/agent-skill.md</strong><br>
              <strong>GET /artifacts/*.pdf?exp=&amp;sig=</strong> &middot; HMAC Signed Direct Link
            </div>
            <div class="pill-cloud">
              <span class="host-pill">Muse</span>
              <span class="host-pill">豆包桌面端</span>
              <span class="host-pill">ChatGPT Dots (Tunnel)</span>
              <span class="host-pill">Coze</span>
              <span class="host-pill">Dify</span>
              <span class="host-pill">ChatGPT Actions</span>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- 4. One-Click Install Workbench -->
    <section class="block" id="install">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow" data-i18n="instEyebrow">AI-Native Onboarding</span>
          <h2 data-i18n="instTitle">复制发给任意 Agent，一次完成搭建与互联</h2>
          <p data-i18n="instSub">下方提示词在静态站构建时直接从仓库 INSTALL_PROMPT.md 同步，与 README 保持逐字一致。</p>
        </div>

        <div class="card workbench reveal">
          <div class="wb-bar">
            <div class="wb-tabs" role="tablist">
              <button type="button" class="wb-tab active" data-wb="zh" data-i18n="tabZh">中文一键安装提示词</button>
              <button type="button" class="wb-tab" data-wb="en" data-i18n="tabEn">English Install Prompt</button>
              <button type="button" class="wb-tab" data-wb="cli">CLI / Docker / MCP</button>
            </div>
            <button type="button" class="copy-btn" id="wbCopyBtn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
              <span id="wbCopyLabel" data-i18n="copyBtn">复制当前内容</span>
            </button>
          </div>
          <pre class="wb-body" id="wbCode"></pre>
        </div>
      </div>
    </section>

    <!-- 5. Co-Maintainers -->
    <section class="block" id="maintainers" style="padding-bottom:32px;">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow" data-i18n="teamEyebrow">Co-Maintainers</span>
          <h2 data-i18n="teamTitle">共同作者与维护者</h2>
          <p data-i18n="teamSub">采用 Apache License 2.0 开源，GitFlow 三分支（develop → staging → main）与 GitHub Actions 自动验收维护。</p>
        </div>

        <div class="team-grid reveal">
          <a class="card member-card" href="https://github.com/yuchen486" target="_blank" rel="noopener">
            <div class="member-top">
              <span class="member-name" data-i18n="m1Name">郭雨辰</span>
              <span class="member-handle">@yuchen486</span>
            </div>
            <p class="member-role" data-i18n="m1Role">项目发起者与共同维护者：整体架构、纯黑白单页 A4 排版与字体回退引擎、AI-native 安装入口、历史对话建档工作流与数学教师真实案例。</p>
          </a>
          <a class="card member-card" href="https://github.com/yuxuan6426" target="_blank" rel="noopener">
            <div class="member-top">
              <span class="member-name" data-i18n="m2Name">缪雨轩 · Yuxuan Miao</span>
              <span class="member-handle">@yuxuan6426</span>
            </div>
            <p class="member-role" data-i18n="m2Role">共同维护者：竞争力文案与照抄率审计、跨会话经历 CLI、多岗位覆写、跨平台字体自愈、纯轻链接与全生态 Agent 互联架构及跨赛道双岗位真实案例。</p>
          </a>
          <a class="card member-card" href="https://github.com/Monica-423" target="_blank" rel="noopener">
            <div class="member-top">
              <span class="member-name" data-i18n="m3Name">何亦婷</span>
              <span class="member-handle">@Monica-423</span>
            </div>
            <p class="member-role" data-i18n="m3Role">共同维护者：Codex 日常对话自动收录钩子、开发/部署目录隔离守卫、Streamable HTTP MCP 兼容修复及 Codex / 豆包 / Dots 跨宿主集成实测验收。</p>
          </a>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div>
        <strong id="footerBrand">Targeted Resume｜职业经历库</strong> &middot; v${ver} &middot; Apache-2.0 &middot;
        <span data-i18n="footerAgents">AI 协作代理：OpenAI Codex &amp; Antigravity / Google DeepMind</span>
      </div>
      <div class="footer-links">
        <a href="llms.txt">llms.txt</a>
        <a href="https://github.com/yuchen486/targeted-resume/blob/main/skills/targeted-resume/SKILL.md" target="_blank" rel="noopener">SKILL.md</a>
        <a href="https://github.com/yuchen486/targeted-resume/blob/main/docs/multi-agent-connect.md" target="_blank" rel="noopener" data-i18n="footConnect">多端互联指南</a>
        <a href="https://github.com/yuchen486/targeted-resume/blob/main/VERIFICATION.md" target="_blank" rel="noopener" data-i18n="footVerify">验收记录</a>
        <a href="https://github.com/yuchen486/targeted-resume/blob/main/CONTRIBUTING.md" target="_blank" rel="noopener" data-i18n="footContrib">贡献指南</a>
        <a href="licenses/project.txt" target="_blank" rel="noopener">LICENSE</a>
      </div>
    </div>
  </footer>

  <!-- Lightbox Modal -->
  <div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Resume Preview">
    <div class="lightbox-panel">
      <img class="lightbox-img" id="lightboxImg" src="" alt="A4 简历放大预览">
      <div class="lightbox-bar">
        <span id="lightboxCaption"></span>
        <button type="button" class="lightbox-close" id="lightboxClose" data-i18n="closeBtn">关闭 ESC</button>
      </div>
    </div>
  </div>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>

  <script>
    (() => {
      const DATA = ${payload};

      const I18N = {
        zh: {
          brandSub: '职业经历库',
          navPipeline: '技术链',
          navCases: '真实案例',
          navEco: '多端互联',
          navInstall: '一键安装',
          heroPill: 'Apache-2.0 · 纯轻链接本地互通 + 云端 MCP 常驻',
          heroTitle1: '一句话沉淀职业经历，',
          heroTitle2: '按真实岗位交付单页 A4',
          heroSub: '从历史对话、工作区仓库或旧简历建立可溯源原子底稿；联网核对招聘原帖硬判据、通过竞争力改写门禁，输出确定性纯黑白单页 A4 PDF 与离线 HTML，支持本地多 Agent 共享与云端长周期常驻。',
          ctaCopy: '一键复制 AI 安装提示词',
          ctaCases: '查看双岗真实成品 ↓',
          ctaRepo: '访问 GitHub 仓库 ↗',
          proof1: '同底稿跨赛道重构单页 A4',
          proof2: '纯轻链接互通 8+ 本地 Agent',
          proof3: '单容器云端常驻 + 签名直链',
          proof4: '字体、门禁与跨宿主自动验收',
          pipeEyebrow: 'Deterministic Architecture',
          pipeTitle: '四段式确定性技术链',
          pipeSub: '事实底稿与岗位叙事解耦，每一步都有清晰的 JSON 契约、门禁校验与可复跑脚本。点击任意环节查看机制与命令。',
          s0Title: '原子建档与溯源',
          s0Mini: '对话、项目与 PDF 扫描件抽取为稳定 factId / detailId',
          s1Title: '原帖核验与竞争力门禁',
          s1Mini: '博查核对招聘原帖，提炼 3–5 条硬判据并零告警过审',
          s2Title: '确定性单页 A4 渲染',
          s2Mini: 'mono-highlight-a4 版式、字体自愈、PDF/HTML 字节一致',
          s3Title: '多端互通与跨会话增长',
          s3Mini: '本地纯轻链接 + 对话钩子 + 云端 MCP / 策略卡',
          caseEyebrow: 'Verified Real-World Output',
          caseTitle: '真实实证：同一份底稿，面向不同岗位完全重构',
          caseSub: '下方全部样张由仓库公开的真实授权底稿直接编译生成。点击任意 A4 预览图可放大审阅印刷细节。',
          sampleZhBtn: '中文单页成品',
          sampleEnBtn: 'English A4 Output',
          c1Badge: 'TRACK A · 前沿部署 / AI AGENT',
          c1Title: '缪雨轩 · 前沿部署与 AI Agent 工程岗',
          c1Desc: '从共享底稿中置顶 EdgeInfer-Optimizer 推理加速闭环与系统工程指标，突出多端协议集成与端到端交付。',
          c2Badge: 'TRACK B · AI4S 科学计算仿真',
          c2Title: '缪雨轩 · AI4S 科学计算与物理仿真岗',
          c2Desc: '同一份 profile.json 跨赛道重构：置顶 Thermal PDE Audit 物理场代理模型、数值误差审计与加速基准。',
          zoomHint: '点击放大审阅',
          openHtml: '全屏预览 HTML',
          downloadPdf: '下载单页 PDF',
          viewEvidence: '来源对照',
          c3Badge: 'ZERO-TO-ONE · OPENAI CODEX 实测',
          c3Role: '兼职数学教师',
          c3Title: '郭雨辰 · 两句指令从 161 个历史对话建档到试讲简历',
          c3Desc: '无须提前手写底稿：一条指令回读授权对话沉淀结构化经历，第二条指令通过博查核对合肥与南京教培招聘原帖试讲要求，自动置顶 12 页《二次函数的图象与性质》微课与 5 分 46 秒配音成品。',
          c3s1: '回读历史对话',
          c3s2: '经历 / 核实要点',
          c3s3: '完成建档与定制',
          c3Btn: '查看完整对话截图与成品 ↗',
          baseBadge: 'BASELINE · 回归基线',
          baseTitle: '默认虚构基线（林予安）',
          baseDesc: '仓库内置双岗位虚构样例，用于本地预览与 29 项自动化验收回归。',
          ecoEyebrow: 'Local + Cloud Multi-Agent Hub',
          ecoTitle: '一次部署，本地多端共享、云端长周期常驻',
          ecoSub: '以纯轻链接消除宿主副本漂移，用跨进程原子锁与无状态多协议网关打通桌面编程与在线个人智能体。',
          ecoLocalTitle: '本地互联 · 纯轻链接 + 对话钩子',
          ecoLocalDesc: '部署目录运行 setup-env 验收通过后自动写入 <= 12 行纯轻链接转发桩与 mcp-config.json，所有本地宿主读写同一 private/ 目录；开发目录放 .targeted-resume-development 自动隔离。',
          ecoCloudTitle: '云端常驻 · REST / OpenAPI / Streamable MCP',
          ecoCloudDesc: '零新增依赖常驻网关同时暴露 Bearer REST、OpenAPI 3.1 与 Streamable HTTP MCP（含 initialize.instructions、prompts 与可选脱敏日志 --audit-log），并配套 Dots 与豆包即贴策略卡。',
          instEyebrow: 'AI-Native Onboarding',
          instTitle: '复制发给任意 Agent，一次完成搭建与互联',
          instSub: '下方提示词在静态站构建时直接从仓库 INSTALL_PROMPT.md 同步，与 README 保持逐字一致。',
          tabZh: '中文一键安装提示词',
          tabEn: 'English Install Prompt',
          copyBtn: '复制当前内容',
          copiedBtn: '已复制到剪贴板 ✓',
          teamEyebrow: 'Co-Maintainers',
          teamTitle: '共同作者与维护者',
          teamSub: '采用 Apache License 2.0 开源，GitFlow 三分支（develop → staging → main）与 GitHub Actions 自动验收维护。',
          m1Name: '郭雨辰',
          m1Role: '项目发起者与共同维护者：整体架构、纯黑白单页 A4 排版与字体回退引擎、AI-native 安装入口、历史对话建档工作流与数学教师真实案例。',
          m2Name: '缪雨轩 · Yuxuan Miao',
          m2Role: '共同维护者：竞争力文案与照抄率审计、跨会话经历 CLI、多岗位覆写、跨平台字体自愈、纯轻链接与全生态 Agent 互联架构及跨赛道双岗位真实案例。',
          m3Name: '何亦婷',
          m3Role: '共同维护者：Codex 日常对话自动收录钩子、开发/部署目录隔离守卫、Streamable HTTP MCP 兼容修复及 Codex / 豆包 / Dots 跨宿主集成实测验收。',
          footerAgents: 'AI 协作代理：OpenAI Codex & Antigravity / Google DeepMind',
          footConnect: '多端互联指南',
          footVerify: '验收记录',
          footContrib: '贡献指南',
          closeBtn: '关闭 ESC',
          toastCopied: '已复制安装提示词，直接粘贴给任意 Agent 即可运行',
        },
        en: {
          brandSub: 'Career Fact Store',
          navPipeline: 'Architecture',
          navCases: 'Real Cases',
          navEco: 'Ecosystem',
          navInstall: 'Install',
          heroPill: 'Apache-2.0 · Local Thin-Link Hub + Cloud MCP Server',
          heroTitle1: 'One Career Fact Store.',
          heroTitle2: 'Role-Targeted Single-Page A4.',
          heroSub: 'Extract verified atomic facts from conversations, repos, or past résumés; verify live job posts, pass competitive copy audits, and export deterministic monochrome single-page A4 PDFs across local and cloud agents.',
          ctaCopy: 'Copy AI Install Prompt',
          ctaCases: 'Explore Real Cases ↓',
          ctaRepo: 'Open on GitHub ↗',
          proof1: 'Multi-track reframing from one profile',
          proof2: 'Thin stubs linking 8+ local agents',
          proof3: 'Long-lived Docker MCP + signed links',
          proof4: 'Automated font, copy & host checks',
          pipeEyebrow: 'Deterministic Architecture',
          pipeTitle: 'Four-Stage Deterministic Pipeline',
          pipeSub: 'Career facts stay decoupled from role variants. Every stage is backed by strict JSON v1 contracts, copy gates, and reproducible Node.js scripts.',
          s0Title: 'Atomic Fact Store',
          s0Mini: 'Extract verified factId / detailId from chats, repos, and scans',
          s1Title: 'Live JD & Copy Audit',
          s1Mini: 'Verify live listings, decode 3–5 criteria, enforce zero-warning gate',
          s2Title: 'Single-Page A4 Render',
          s2Mini: 'mono-highlight-a4 layout, font auto-heal, byte-exact HTML & PDF',
          s3Title: 'Multi-Agent Growth',
          s3Mini: 'Thin links + local capture hooks + cloud MCP & policy cards',
          caseEyebrow: 'Verified Real-World Output',
          caseTitle: 'One Profile, Completely Reframed for Different Tracks',
          caseSub: 'Compiled directly from consented public real-world profiles in this repository. Click any A4 sheet to zoom and inspect print quality.',
          sampleZhBtn: 'Chinese A4 Output',
          sampleEnBtn: 'English A4 Output',
          c1Badge: 'TRACK A · DEPLOYED AI AGENT',
          c1Title: 'Yuxuan Miao · Forward-Deployed AI Agent Engineer',
          c1Desc: 'Highlights EdgeInfer-Optimizer latency optimization, protocol engineering, and end-to-end delivery metrics from the shared profile.',
          c2Badge: 'TRACK B · AI4S SIMULATION',
          c2Title: 'Yuxuan Miao · AI4S Scientific Computing & Simulation',
          c2Desc: 'Reframes the exact same profile.json around Thermal PDE Audit surrogate modeling, physical residual bounds, and solver acceleration.',
          zoomHint: 'Click to zoom',
          openHtml: 'Preview HTML',
          downloadPdf: 'Download PDF',
          viewEvidence: 'Evidence Map',
          c3Badge: 'ZERO-TO-ONE · OPENAI CODEX FIELD CASE',
          c3Role: 'Part-Time Math Tutor',
          c3Title: 'Yuchen Guo · 161 Past Conversations to Verified Tutor Résumé',
          c3Desc: 'Zero manual drafting upfront: two short prompts audited 161 authorized conversations into 14 structured experiences, verified live Hefei/Nanjing tutoring posts, and topped the page with a 12-slide math micro-lesson.',
          c3s1: 'Audited chats',
          c3s2: 'Facts / details',
          c3s3: 'Short prompts',
          c3Btn: 'View Full Case & Screenshots ↗',
          baseBadge: 'BASELINE · REGRESSION FIXTURE',
          baseTitle: 'Fictional Baseline (Yuan Lin)',
          baseDesc: 'Built-in dual-role baseline fixture powering local preview and 29 automated acceptance checks.',
          ecoEyebrow: 'Local + Cloud Multi-Agent Hub',
          ecoTitle: 'Deploy Once, Sync Across Local & Cloud Agents',
          ecoSub: 'Pure thin forwarding stubs eliminate host copy drift, while cross-process atomic locks and a stateless gateway connect local IDEs and cloud assistants.',
          ecoLocalTitle: 'Local Hub · Thin Stubs + Capture Hooks',
          ecoLocalDesc: 'setup-env automatically mounts <= 12-line forwarding stubs and stdio mcp-config.json after checks pass (auto-skipped in dev checkouts with .targeted-resume-development).',
          ecoCloudTitle: 'Cloud Hub · REST / OpenAPI / Streamable MCP',
          ecoCloudDesc: 'Zero-extra-dependency server exposes Bearer REST, OpenAPI 3.1, Streamable HTTP MCP (initialize.instructions, prompts, redacted --audit-log), and HMAC signed artifact links.',
          instEyebrow: 'AI-Native Onboarding',
          instTitle: 'Paste One Prompt to Any Agent to Deploy & Connect',
          instSub: 'Synced directly from INSTALL_PROMPT.md during static site build so prompts never drift from README.',
          tabZh: 'Chinese Install Prompt',
          tabEn: 'English Install Prompt',
          copyBtn: 'Copy Active Tab',
          copiedBtn: 'Copied to Clipboard ✓',
          teamEyebrow: 'Co-Maintainers',
          teamTitle: 'Co-Authors & Maintainers',
          teamSub: 'Open-sourced under Apache License 2.0 with GitFlow (develop → staging → main) and automated GitHub Actions CI.',
          m1Name: 'Yuchen Guo',
          m1Role: 'Creator & Co-Maintainer: overall architecture, monochrome single-page A4 engine, font fallback, AI-native onboarding, and conversation-to-résumé tutoring case.',
          m2Name: 'Yuxuan Miao',
          m2Role: 'Co-Maintainer: copy/verbatim audit gate, cross-session growth CLI, role overrides, font auto-healing, thin-link multi-agent hub, and cross-track dual-role cases.',
          m3Name: 'Yiting He',
          m3Role: 'Co-Maintainer: Codex prompt capture hook, dev/deploy boundary guard, Streamable HTTP MCP compatibility fixes, and Codex / Doubao / Dots field integration QA.',
          footerAgents: 'AI Collaborators: OpenAI Codex & Antigravity / Google DeepMind',
          footConnect: 'Multi-Agent Guide',
          footVerify: 'Verification',
          footContrib: 'Contributing',
          closeBtn: 'Close ESC',
          toastCopied: 'Install prompt copied — paste it into any capable Agent.',
        },
      };

      const STAGES = {
        zh: [
          {
            title: '01 · 原子事实底稿与多源交叉核验',
            body: '支持一句话从授权历史对话、工作区仓库、旧简历或 PDF 扫描件建档。每段经历拆分为稳定 factId 与可复用 detailId，原始口径差异记入私有 evidence.md，个人数据留在 Git 忽略的 private/。',
            chips: ['private/profile.json', 'schemaVersion: 1', 'inspect-pdf.mjs (300 DPI)', 'growth.mjs'],
            code: [
              '<span class="cmd">$ node scripts/inspect-pdf.mjs --input old-cv.pdf --scan</span>',
              '<span class="cmd">$ node scripts/growth.mjs init</span>',
              '<span class="ok">✓ private/profile.json (stable factId / detailId)</span>',
              '<span class="ok">✓ private/growth-inbox.json (atomic lock + local date)</span>',
            ].join('\\n'),
          },
          {
            title: '02 · 核对真实招聘原帖与竞争力门禁',
            body: '检索公开岗位优先调用博查（仅发送公开岗位/城市关键词），核对招聘原帖截止时间、考核形式与资格门槛并提炼 3–5 条硬判据。导出前必须零告警通过 audit-copy.mjs，确保联系方式完备、直述成果且照抄率 < 80%。',
            chips: ['bocha-web-search', '3–5 硬判据', 'audit-copy.mjs', 'Verbatim < 80%'],
            code: [
              '<span class="cmd">$ node scripts/audit-copy.mjs --profile private/profile.json --variant variant.json</span>',
              '<span class="ok">通过  联系方式完备 · 直述成果 · 非照抄底稿</span>',
              '<span class="ok">通过  同底稿跨岗位选材与改写差异校验</span>',
            ].join('\\n'),
          },
          {
            title: '03 · mono-highlight-a4 确定性单页渲染与字体自愈',
            body: '唯一置顶核心履历完整展开指标与机制，其余条目浓缩为高密度单句。中文按微软雅黑 → 宋体+黑体 → SIL OFL Noto Sans CJK SC 自动回退，西文按 Times New Roman → Liberation Serif 回退，同步交付单页 PDF 与离线 HTML。',
            chips: ['mono-highlight-a4', 'ensure-fonts.mjs', 'export.mjs', 'auto / standard / compact'],
            code: [
              '<span class="cmd">$ node scripts/ensure-fonts.mjs</span>',
              '<span class="ok">字体就绪  中文=Microsoft YaHei · 西文=Times New Roman</span>',
              '<span class="cmd">$ node scripts/export.mjs --profile ... --variant ... --out resume.pdf</span>',
              '<span class="ok">✓ A4 单页 · 纯黑绘制 #000000 · PDF/HTML 字节一致</span>',
            ].join('\\n'),
          },
          {
            title: '04 · 本地纯轻链接、原生钩子与云端常驻网关',
            body: '本地 link-agents.mjs 向 8+ 宿主写入 <= 12 行纯轻链接转发桩与 stdio MCP 配置；Codex（已实测）与 Claude Code 可装对话钩子自动捕获附文件或公开链接的成果；云端 agent-server.mjs 提供 REST / OpenAPI / Streamable MCP 与脱敏日志。',
            chips: ['link-agents.mjs', 'install-capture-hooks.mjs', 'agent-server.mjs', 'prompts/get'],
            code: [
              '<span class="cmd">$ node scripts/link-agents.mjs</span>',
              '<span class="ok">已互联挂载  [universal-agents] ~/.agents/skills/targeted-resume/SKILL.md</span>',
              '<span class="cmd">$ node scripts/agent-server.mjs --audit-log private/mcp-audit.jsonl</span>',
              '<span class="ok">✓ /openapi.json · POST /mcp (6 tools + 2 prompts) · /artifacts/*</span>',
            ].join('\\n'),
          },
        ],
        en: [
          {
            title: '01 · Atomic Career Store & Multi-Source Cross-Checking',
            body: 'Initialize from authorized conversation history, project repos, or PDF scans with a single prompt. Every experience stores stable factId and detailId nodes in private/profile.json while keeping discrepancies in private/evidence.md.',
            chips: ['private/profile.json', 'schemaVersion: 1', 'inspect-pdf.mjs (300 DPI)', 'growth.mjs'],
            code: [
              '<span class="cmd">$ node scripts/inspect-pdf.mjs --input old-cv.pdf --scan</span>',
              '<span class="cmd">$ node scripts/growth.mjs init</span>',
              '<span class="ok">✓ private/profile.json (stable factId / detailId)</span>',
              '<span class="ok">✓ private/growth-inbox.json (atomic lock + local date)</span>',
            ].join('\\n'),
          },
          {
            title: '02 · Live Job Post Verification & Copy Audit Gate',
            body: 'Query public role keywords via Bocha or host search, inspect live recruitment posts for deadlines and evaluation formats, decode 3–5 hard criteria, and pass audit-copy.mjs with zero warnings before export.',
            chips: ['bocha-web-search', '3–5 Hard Criteria', 'audit-copy.mjs', 'Verbatim < 80%'],
            code: [
              '<span class="cmd">$ node scripts/audit-copy.mjs --profile private/profile.json --variant variant.json</span>',
              '<span class="ok">PASS  Direct contact · Competitive direct phrasing · Non-verbatim</span>',
              '<span class="ok">PASS  Cross-role differentiation verified</span>',
            ].join('\\n'),
          },
          {
            title: '03 · Deterministic mono-highlight-a4 Single-Page Engine',
            body: 'Pins one highest-leverage highlight at the top with metrics or five-dimensional proof, condenses supporting roles into dense single bullets, auto-heals open-source CJK/Latin fonts when needed, and emits byte-identical PDF & offline HTML.',
            chips: ['mono-highlight-a4', 'ensure-fonts.mjs', 'export.mjs', 'auto / standard / compact'],
            code: [
              '<span class="cmd">$ node scripts/ensure-fonts.mjs</span>',
              '<span class="ok">Fonts ready  Han=Noto Sans CJK SC · Latin=Liberation Serif</span>',
              '<span class="cmd">$ node scripts/export.mjs --profile ... --variant ... --out resume.pdf</span>',
              '<span class="ok">✓ Single-page A4 · #000000 ink · Byte-verified PDF + HTML</span>',
            ].join('\\n'),
          },
          {
            title: '04 · Local Thin Links, Prompt Hooks & Cloud MCP Server',
            body: 'link-agents.mjs mounts <= 12-line forwarding stubs and stdio MCP across 8+ local harnesses. Codex (verified) and optional Claude Code hooks capture file or public-URL milestones, while agent-server.mjs serves cloud REST, OpenAPI 3.1, and Streamable MCP.',
            chips: ['link-agents.mjs', 'install-capture-hooks.mjs', 'agent-server.mjs', 'prompts/get'],
            code: [
              '<span class="cmd">$ node scripts/link-agents.mjs</span>',
              '<span class="ok">Mounted  [universal-agents] ~/.agents/skills/targeted-resume/SKILL.md</span>',
              '<span class="cmd">$ node scripts/agent-server.mjs --audit-log private/mcp-audit.jsonl</span>',
              '<span class="ok">✓ /openapi.json · POST /mcp (6 tools + 2 prompts) · /artifacts/*</span>',
            ].join('\\n'),
          },
        ],
      };

      let lang = 'zh';
      let sampleLang = 'zh-CN';
      let activeStage = 0;
      let activeWb = 'zh';
      let stageTimer = null;

      const $ = (id) => document.getElementById(id);

      function showToast(msg) {
        const toast = $('toast');
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toast._t);
        toast._t = setTimeout(() => toast.classList.remove('show'), 2600);
      }

      async function copyText(str, btn, labelEl) {
        try {
          await navigator.clipboard.writeText(str);
        } catch {
          const ta = document.createElement('textarea');
          ta.value = str;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        }
        if (btn && labelEl) {
          btn.classList.add('copied');
          labelEl.textContent = I18N[lang].copiedBtn;
          setTimeout(() => {
            btn.classList.remove('copied');
            labelEl.textContent = I18N[lang].copyBtn;
          }, 1800);
        }
        showToast(I18N[lang].toastCopied);
      }

      function renderStage(idx) {
        activeStage = idx;
        document.querySelectorAll('.pipe-node').forEach((node) => {
          const isMatch = Number(node.dataset.stage) === idx;
          node.classList.toggle('active', isMatch);
          node.setAttribute('aria-selected', String(isMatch));
        });
        const info = STAGES[lang][idx];
        $('stageHeading').textContent = info.title;
        $('stageBody').textContent = info.body;
        $('stageChips').innerHTML = info.chips.map((c) => '<span class="code-chip">' + c + '</span>').join('');
        $('stageCode').innerHTML = info.code;
      }

      function renderSampleAssets() {
        const suffix = sampleLang;
        $('imgC1').src = 'previews/yuxuan-miao-' + suffix + '.png';
        $('htmlC1').href = 'yuxuan-miao-' + suffix + '.html';
        $('pdfC1').href = 'yuxuan-miao-' + suffix + '.pdf';
        $('imgC2').src = 'previews/yuxuan-miao-ai4s-' + suffix + '.png';
        $('htmlC2').href = 'yuxuan-miao-ai4s-' + suffix + '.html';
        $('pdfC2').href = 'yuxuan-miao-ai4s-' + suffix + '.pdf';
        $('sampleZh').classList.toggle('active', sampleLang === 'zh-CN');
        $('sampleEn').classList.toggle('active', sampleLang === 'en');
      }

      function renderWorkbench(tab) {
        activeWb = tab;
        document.querySelectorAll('.wb-tab').forEach((btn) => {
          btn.classList.toggle('active', btn.dataset.wb === tab);
        });
        $('wbCode').textContent = DATA.prompts[tab];
      }

      function applyLanguage(nextLang) {
        lang = nextLang;
        document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
        document.title = lang === 'en'
          ? 'Targeted Resume — Career Fact Store & Role-Targeted Single-Page A4'
          : 'Targeted Resume｜职业经历库 — 从对话建档、按岗定制单页 A4 简历、全生态 Agent 互联';
        $('footerBrand').textContent = lang === 'en' ? 'Targeted Resume' : 'Targeted Resume｜职业经历库';
        $('btnLangZh').classList.toggle('active', lang === 'zh');
        $('btnLangEn').classList.toggle('active', lang === 'en');
        document.querySelectorAll('[data-i18n]').forEach((el) => {
          const key = el.dataset.i18n;
          if (I18N[lang][key] !== undefined) el.textContent = I18N[lang][key];
        });
        renderStage(activeStage);
        if (activeWb !== 'cli') renderWorkbench(lang);
        sampleLang = lang === 'en' ? 'en' : 'zh-CN';
        renderSampleAssets();
      }

      // Bindings
      $('btnLangZh').addEventListener('click', () => applyLanguage('zh'));
      $('btnLangEn').addEventListener('click', () => applyLanguage('en'));

      document.querySelectorAll('.pipe-node').forEach((btn) => {
        btn.addEventListener('click', () => {
          clearInterval(stageTimer);
          renderStage(Number(btn.dataset.stage));
        });
      });

      $('sampleZh').addEventListener('click', () => { sampleLang = 'zh-CN'; renderSampleAssets(); });
      $('sampleEn').addEventListener('click', () => { sampleLang = 'en'; renderSampleAssets(); });

      document.querySelectorAll('.wb-tab').forEach((btn) => {
        btn.addEventListener('click', () => renderWorkbench(btn.dataset.wb));
      });

      $('wbCopyBtn').addEventListener('click', () => {
        copyText(DATA.prompts[activeWb], $('wbCopyBtn'), $('wbCopyLabel'));
      });
      $('heroCopyBtn').addEventListener('click', () => {
        copyText(DATA.prompts[lang], null, null);
      });

      // Lightbox
      const lightbox = $('lightbox');
      function openLightbox(src, caption) {
        $('lightboxImg').src = src;
        $('lightboxCaption').textContent = caption;
        lightbox.classList.add('open');
      }
      function closeLightbox() { lightbox.classList.remove('open'); }

      document.querySelectorAll('[data-lightbox-target]').forEach((el) => {
        el.addEventListener('click', () => {
          const target = el.dataset.lightboxTarget;
          if (target === 'c1') openLightbox($('imgC1').src, I18N[lang].c1Title + ' (' + sampleLang + ')');
          if (target === 'c2') openLightbox($('imgC2').src, I18N[lang].c2Title + ' (' + sampleLang + ')');
          if (target === 'baseline') openLightbox('previews/sample-resume.png', I18N[lang].baseTitle);
        });
      });
      $('lightboxClose').addEventListener('click', closeLightbox);
      lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

      // Scroll reveal (progressive enhancement)
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!prefersReduced && 'IntersectionObserver' in window) {
        document.documentElement.classList.add('js-anim');
        const observer = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in-view');
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0.08 });
        document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
      }

      // Gentle auto-cycle pipeline on idle
      if (!prefersReduced) {
        stageTimer = setInterval(() => {
          renderStage((activeStage + 1) % 4);
        }, 6200);
      }

      // Initial render
      renderStage(0);
      renderWorkbench('zh');
      renderSampleAssets();
    })();
  </script>
</body>
</html>
`;
}
