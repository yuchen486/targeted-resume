import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { access, readFile, writeFile, mkdir, copyFile, mkdtemp } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseResume } from '../src/data.mjs';
import { defaultStyleId } from '../src/release-styles.mjs';
import pdfMake from 'pdfmake';
import { OPS } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { exportResume, readJson, renderDesktop } from './desktop.mjs';
import { inspectPdfPages, withPdf } from './pdf-input.mjs';
import { realCaseFiles, sourceFiles } from './public-files.mjs';
import { auditRoleDifferentiation, auditVariantCopy } from './audit-copy.mjs';
import { detectAndMountAgents, inspectMountedAgents, renderForwardingSkill } from './link-agents.mjs';
import { extractInstallPrompts, renderLandingPage } from './landing-page.mjs';
import { startAgentServer } from './agent-server.mjs';
import { syncAllIndexes } from './sync-indexes.mjs';
import { verifyCaptureHookPipeline } from './install-capture-hooks.mjs';
import {
  addGrowthEntry,
  evolveGrowthEntry,
  formatLocalDate,
  getGrowthStatus,
  initGrowthInbox,
  linkWorkspace,
  listGrowthEntries,
  mergeGrowthEntry,
  rejectGrowthEntry,
  resolveWorkspaceRoot,
  revertGrowthEntry,
  setGrowthPaused,
} from './growth.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const fixtures = join(root, 'examples');
const output = join(root, 'out', 'acceptance');
const profilePath = join(fixtures, 'profile.json');
const profile = await readJson(profilePath);
const cases = [];
const records = [];
let sourcePdf;
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const variantPath = (name) => join(fixtures, 'variants', name + '.json');

async function assertEmbeddedDelivery(result) {
  const html = await readFile(result.htmlPath, 'utf8');
  const embedded = /<script id="pdf-data" type="application\/octet-stream">([A-Za-z0-9+/=]+)<\/script>/u.exec(html);
  assert.ok(embedded, '成品页缺少 PDF。');
  assert.equal(hash(Buffer.from(embedded[1], 'base64')), hash(result.bytes));
  assert.match(html, /<img alt="" src="data:image\/png;base64,/u);
  assert.match(html, /<a id="download" download=/u);
  assert.equal([...html.matchAll(/data-featured="true"/gu)].length, 1);
  assert.equal(result.resume.sections[0].entries[0].id, result.resume.highlight.factId);
  assert.ok(result.resume.sections.flatMap(({ entries }) => entries).every((entry) =>
    entry.id === result.resume.highlight.factId || entry.bullets.length <= 1));
  const fontDescriptors = Buffer.from(result.bytes).toString('latin1')
    .match(/\/Type \/FontDescriptor[\s\S]*?endobj/gu) ?? [];
  assert.ok(
    fontDescriptors.length > 0 && fontDescriptors.every((font) => /\/FontFile[23] /u.test(font)),
    'PDF 中存在未嵌入的字体。',
  );
  const postScriptNames = fontDescriptors.map((font) => /\/FontName \/\w+\+(\S+)/u.exec(font)?.[1]).sort();
  const expectedFonts = result.latinFont === 'liberation-serif'
    ? ['LiberationSerif', 'LiberationSerif-Bold']
    : ['TimesNewRomanPS-BoldMT', 'TimesNewRomanPSMT'];
  if (result.resume.language === 'zh-CN') {
    const hanFonts = result.hanFont === 'simsun'
      ? ['SimHei', 'SimSun']
      : result.hanFont === 'noto-sans-cjk'
        ? ['NotoSansCJKsc-Bold', 'NotoSansCJKsc-Regular']
        : ['MicrosoftYaHei', 'MicrosoftYaHei-Bold'];
    expectedFonts.push(...hanFonts);
  }
  expectedFonts.sort();
  assert.deepEqual(postScriptNames, expectedFonts);
  await withPdf(result.bytes, async (pdf) => {
    const page = await pdf.getPage(1);
    const { fnArray, argsArray } = await page.getOperatorList();
    const colors = fnArray.flatMap((op, index) => (
      [OPS.setFillRGBColor, OPS.setStrokeRGBColor, OPS.setFillCMYKColor, OPS.setStrokeCMYKColor].includes(op)
        ? argsArray[index] : []
    ));
    assert.deepEqual([...new Set(colors)], ['#000000']);
  });
  return postScriptNames;
}

for (const role of ['data-analyst', 'math-education']) {
  for (const language of ['zh-CN', 'en']) {
    const name = role + '-' + language;
    const result = await exportResume({
      profile: profilePath,
      variant: variantPath(name),
      out: join(output, name + '.pdf'),
    });
    const postScriptNames = await assertEmbeddedDelivery(result);
    if (name === 'data-analyst-zh-CN') sourcePdf = result;
    cases.push(result.resume);
    records.push({
      name,
      pages: 1,
      a4: true,
      textOrder: true,
      fontsEmbedded: true,
      embeddedPostScriptNames: postScriptNames,
      blackInkOnly: true,
      compact: result.compact,
      fonts: result.fonts,
      pdfSha256: hash(result.bytes),
    });
    console.log('通过  ' + name + ' · A4 · 一页 · HTML/PDF 一致');
  }
}

// Real case: consented public multi-role examples shipped with the repository.
const realProfilePath = join(fixtures, 'yuxuan-miao', 'profile.json');
const realProfile = await readJson(realProfilePath);
assert.ok(realCaseFiles.every((file) => !file.startsWith('private/')), '真实案例清单不得包含私有目录。');
assert.ok(realProfile.basics.contacts.some(({ url }) => url?.startsWith('mailto:')), '公开真实简历应包含直接联系邮箱。');
const realVariants = [];
const realSpecs = [
  { role: 'engineering', prefix: 'yuxuan-miao-', highlight: 'edgeinfer', metrics: 3, checks: [/yuxuan6426@foxmail\.com/u, /EdgeInfer-Optimizer/u, /37\.8%\+/u, /3\.02/u, /74\.9%/u] },
  { role: 'ai4s-simulation', prefix: 'yuxuan-miao-ai4s-', highlight: 'thermal', metrics: 3, checks: [/yuxuan6426@foxmail\.com/u, /Thermal PDE Audit/u, /30/u, /1e-4/u] },
];
for (const spec of realSpecs) {
  for (const language of ['zh-CN', 'en']) {
    const name = spec.prefix + language;
    const realVariantPath = join(fixtures, 'yuxuan-miao', 'variants', spec.role + '-' + language + '.json');
    const realVariant = await readJson(realVariantPath);
    assert.deepEqual(auditVariantCopy(realVariant, realProfile), [], `${name} 不应含防御性弱化表述。`);
    realVariants.push({ name, variant: realVariant });
    const result = await exportResume({
      profile: realProfilePath,
      variant: realVariantPath,
      out: join(output, name + '.pdf'),
    });
    const postScriptNames = await assertEmbeddedDelivery(result);
    assert.equal(result.resume.highlight.factId, spec.highlight);
    assert.equal(result.resume.highlight.metrics.length, spec.metrics);
    const text = (await inspectPdfPages(result.bytes, () => assert.fail('Unexpected image fallback')))[0].text;
    assert.match(text, language === 'zh-CN' ? /缪雨轩/u : /Yuxuan Miao/u);
    for (const pattern of spec.checks) assert.match(text, pattern);
    records.push({
      name,
      realCase: true,
      role: spec.role,
      pages: 1,
      a4: true,
      textOrder: true,
      fontsEmbedded: true,
      embeddedPostScriptNames: postScriptNames,
      blackInkOnly: true,
      compact: result.compact,
      fonts: result.fonts,
      pdfSha256: hash(result.bytes),
    });
    console.log('通过  ' + name + ' · 真实案例 · A4 · 一页 · HTML/PDF 一致' + (result.compact ? ' · 紧凑档' : ''));
  }
}
assert.deepEqual(auditRoleDifferentiation(realVariants), [], '真实案例不同岗位应具备清晰选材与改写差异。');

// Font priority: when Windows SimSun + SimHei are present, verify fallback to SimSun.
const windowsFonts = join(process.env.WINDIR || 'C:\\Windows', 'Fonts');
const simsunRequired = ['simsun.ttc', 'simhei.ttf', 'times.ttf', 'timesbd.ttf'];
const hasWindowsSimsun = process.platform === 'win32'
  && (await Promise.all(simsunRequired.map((file) => access(join(windowsFonts, file)).then(() => true, () => false)))).every(Boolean);
const previousFontDir = process.env.RESUME_FONT_DIR;
if (hasWindowsSimsun) {
  const simsunDir = join(output, 'simsun-fonts');
  await mkdir(simsunDir, { recursive: true });
  for (const file of simsunRequired) {
    await copyFile(join(windowsFonts, file), join(simsunDir, file));
  }
  process.env.RESUME_FONT_DIR = simsunDir;
  try {
    const simsunResult = await exportResume({
      profile: profilePath,
      variant: variantPath('data-analyst-zh-CN'),
      out: join(output, 'simsun-fallback.pdf'),
    });
    assert.equal(simsunResult.hanFont, 'simsun');
    const simsunFonts = await assertEmbeddedDelivery(simsunResult);
    records.push({
      name: 'simsun-fallback-zh-CN',
      pages: 1, a4: true, textOrder: true, fontsEmbedded: true,
      embeddedPostScriptNames: simsunFonts, blackInkOnly: true,
      compact: simsunResult.compact, fonts: simsunResult.fonts,
      pdfSha256: hash(simsunResult.bytes),
    });
    console.log('通过  simsun-fallback-zh-CN · 宋体+黑体回退 · A4 · 一页');
  } finally {
    if (previousFontDir === undefined) delete process.env.RESUME_FONT_DIR;
    else process.env.RESUME_FONT_DIR = previousFontDir;
  }
} else {
  console.log('跳过  simsun-fallback-zh-CN（当前系统未预装 Windows 宋体/黑体，继续校验开源字体兜底）');
}

// Open-source font fallback (macOS / Linux / cloud sandbox without Windows fonts).
process.env.RESUME_FONT_DIR = join(root, 'assets', 'fonts');
try {
  const openSourceResult = await exportResume({
    profile: profilePath,
    variant: variantPath('data-analyst-zh-CN'),
    out: join(output, 'opensource-fallback.pdf'),
  });
  assert.equal(openSourceResult.hanFont, 'noto-sans-cjk');
  assert.equal(openSourceResult.latinFont, 'liberation-serif');
  const openSourceFonts = await assertEmbeddedDelivery(openSourceResult);
  records.push({
    name: 'opensource-fallback-zh-CN',
    pages: 1, a4: true, textOrder: true, fontsEmbedded: true,
    embeddedPostScriptNames: openSourceFonts, blackInkOnly: true,
    compact: openSourceResult.compact, fonts: openSourceResult.fonts,
    pdfSha256: hash(openSourceResult.bytes),
  });
  console.log('通过  opensource-fallback-zh-CN · 开源字体兜底（Noto + Liberation）· A4 · 一页');
} finally {
  if (previousFontDir === undefined) delete process.env.RESUME_FONT_DIR;
  else process.env.RESUME_FONT_DIR = previousFontDir;
}

const titles = (resume) => resume.sections.flatMap((section) => section.entries.map((entry) => entry.id));
assert.notDeepEqual(titles(cases[0]), titles(cases[2]), '两个岗位应使用不同的选材或排序。');
const variant = await readJson(variantPath('data-analyst-zh-CN'));
const brokenVariant = structuredClone(variant);
brokenVariant.sections[0].entries[0].factId = 'missing-fact-id';
assert.throws(() => parseResume(profile, brokenVariant), /factId/u);
const brokenDetail = structuredClone(variant);
brokenDetail.sections[0].entries[0].bullets[0].detailId = 'missing-detail-id';
assert.throws(() => parseResume(profile, brokenDetail), /detailId/u);
const brokenHighlight = structuredClone(variant);
brokenHighlight.highlight.detailIds = ['missing-metric-id'];
assert.throws(() => parseResume(profile, brokenHighlight), /highlight\.detailIds/u);
assert.equal(parseResume(profile, variant).highlight.metrics.length, 3);
const noMetrics = structuredClone(variant);
noMetrics.highlight = { factId: 'model', detailIds: [] };
const focused = parseResume(profile, noMetrics);
assert.equal(focused.sections[0].entries[0].id, 'model');
assert.ok(focused.sections[0].entries[0].bullets.length > 0);
assert.deepEqual(focused.highlight.metrics, []);
const legacy = structuredClone(noMetrics);
delete legacy.highlight;
const automatic = parseResume(profile, legacy);
assert.equal(automatic.sections[0].entries[0].id, 'retail');
assert.equal(automatic.layoutDensity, 'auto');
assert.throws(() => parseResume(profile, { ...legacy, layoutDensity: 'invalid' }), /layoutDensity/u);
for (const layoutDensity of ['standard', 'compact']) {
  const result = await renderDesktop(parseResume(profile, { ...noMetrics, layoutDensity }));
  assert.equal(result.compact, layoutDensity === 'compact');
}
const unsupported = {
  ...legacy,
  sections: [{ type: 'skills', entries: [{ factId: 'data-tools' }] }],
};
const titleOnly = structuredClone(profile);
const bareFact = titleOnly.facts.find(({ id }) => id === 'data-tools');
delete bareFact.subtitle;
delete bareFact.details;
assert.throws(() => parseResume(titleOnly, unsupported), /variant\.sections/u);
assert.throws(() => parseResume(titleOnly, {
  ...unsupported,
  sections: [{ type: 'skills', entries: [{ factId: 'data-tools', subtitle: '未经底稿支持的技能描述' }] }],
}), /subtitle/u);
const tailoredSkills = structuredClone(variant);
tailoredSkills.sections.find(({ type }) => type === 'skills').entries[0].subtitle = 'SQL 建模、Python 指标分析、自动化看板';
assert.equal(parseResume(profile, tailoredSkills).sections.find(({ type }) => type === 'skills').entries[0].subtitle, 'SQL 建模、Python 指标分析、自动化看板');
assert.deepEqual(auditVariantCopy(variant, profile), []);
const defensiveSample = structuredClone(variant);
defensiveSample.sections[0].entries[0].bullets[0].text = '参与过一些清洗工作，受限于数据限制仅为原型。';
assert.ok(auditVariantCopy(defensiveSample, profile).length >= 2, '反防御审计应捕获自我拆台与被动弱化表达。');
const noContactProfile = structuredClone(profile);
noContactProfile.basics.contacts = [{ label: { 'zh-CN': '作品集', en: 'Portfolio' }, value: 'example.org/yuan-lin', url: 'https://example.org/yuan-lin' }];
assert.ok(auditVariantCopy(variant, noContactProfile).some(({ rule }) => rule === 'missing-contact'), '审计应拦截缺少直接联系方式的底稿。');
const verbatimVariant = structuredClone(variant);
for (const section of verbatimVariant.sections) {
  for (const entry of section.entries) {
    const srcFact = profile.facts.find(({ id }) => id === entry.factId);
    for (const bullet of entry.bullets ?? []) {
      bullet.text = srcFact.details.find(({ id }) => id === bullet.detailId).text['zh-CN'];
    }
  }
}
assert.ok(auditVariantCopy(verbatimVariant, profile).some(({ rule }) => rule === 'verbatim-copy'), '审计应拦截高比例逐字照抄底稿。');

// Growth CLI lifecycle: init, workspace pointer, add, merge, conflict guard, revert, reject.
const runtimeFixtures = await mkdtemp(join(output, 'runtime-'));
const growthDir = join(runtimeFixtures, 'growth-test');
const growthInboxPath = join(growthDir, 'growth-inbox.json');
const growthProfilePath = join(growthDir, 'profile.json');
const growthPointerPath = join(growthDir, '.workspace-pointer');
await mkdir(growthDir, { recursive: true });
await writeFile(growthProfilePath, JSON.stringify(profile, null, 2) + '\n');
await initGrowthInbox({ inboxPath: growthInboxPath });
await linkWorkspace({ workspace: growthDir, pointerFile: growthPointerPath });
assert.equal(await resolveWorkspaceRoot({ pointerFile: growthPointerPath }), growthDir);
const newFactPatch = {
  id: 'oss-release',
  section: 'projects',
  title: { 'zh-CN': '自动化指标库', en: 'Automated Metrics Library' },
  details: [{ id: 'summary', text: { 'zh-CN': '开源指标校验包并上线文档。', en: 'Open-sourced metrics validation package and docs.' } }],
};
await addGrowthEntry({
  inboxPath: growthInboxPath,
  id: 'oss-release',
  source: 'PR #42',
  excerpt: '开源指标校验包并上线文档。',
  factPatch: newFactPatch,
});
assert.equal((await listGrowthEntries({ inboxPath: growthInboxPath, status: 'pending' })).length, 1);
await mergeGrowthEntry({ inboxPath: growthInboxPath, profilePath: growthProfilePath, id: 'oss-release' });
assert.ok((await readJson(growthProfilePath)).facts.some(({ id }) => id === 'oss-release'));
await addGrowthEntry({
  inboxPath: growthInboxPath,
  id: 'oss-release-conflict',
  source: 'PR #43',
  excerpt: '重复 summary',
  factPatch: newFactPatch,
});
await assert.rejects(() => mergeGrowthEntry({ inboxPath: growthInboxPath, profilePath: growthProfilePath, id: 'oss-release-conflict' }), /已存在/u);
await rejectGrowthEntry({ inboxPath: growthInboxPath, id: 'oss-release-conflict' });
await setGrowthPaused({ inboxPath: growthInboxPath, paused: true });
assert.equal((await getGrowthStatus({ workspace: growthDir, inboxPath: growthInboxPath, profilePath: growthProfilePath, pointerFile: growthPointerPath })).capturePaused, true);
await assert.rejects(
  () => addGrowthEntry({ inboxPath: growthInboxPath, id: 'paused-item', source: 'PR #44', excerpt: '暂停期间应拦截自动收录' }),
  /已暂停/u,
);
await setGrowthPaused({ inboxPath: growthInboxPath, paused: false });
assert.equal((await getGrowthStatus({ workspace: growthDir, inboxPath: growthInboxPath, profilePath: growthProfilePath, pointerFile: growthPointerPath })).capturePaused, false);
await revertGrowthEntry({ inboxPath: growthInboxPath, profilePath: growthProfilePath, id: 'oss-release' });
assert.ok(!(await readJson(growthProfilePath)).facts.some(({ id }) => id === 'oss-release'));

// Direct self-evolution with full provenance (project, harness, model) and revert --last.
const evolvedRes = await evolveGrowthEntry({
  inboxPath: growthInboxPath,
  profilePath: growthProfilePath,
  id: 'direct-evolve-check',
  project: 'targeted-resume',
  harness: 'Google Antigravity',
  model: 'Gemini 4 Neon (High)',
  source: 'acceptance://direct-evolve',
  excerpt: '直接自进化写入并记录完整来源元数据。',
});
assert.equal(evolvedRes.evolved, true);
assert.equal(evolvedRes.entry.status, 'evolved');
assert.equal(evolvedRes.entry.provenance.project, 'targeted-resume');
assert.equal(evolvedRes.entry.provenance.harness, 'Google Antigravity');
assert.equal(evolvedRes.entry.provenance.model, 'Gemini 4 Neon (High)');
const evolvedProfile = await readJson(growthProfilePath);
const evolvedFact = evolvedProfile.facts.find(({ id }) => id === evolvedRes.mergedFactId);
assert.ok(evolvedFact, '直接进化应立即写入 profile.json。');
assert.equal(evolvedFact.provenance.harness, 'Google Antigravity');
assert.equal(evolvedFact.provenance.model, 'Gemini 4 Neon (High)');
assert.ok(evolvedFact.details.some((d) => d.id === 'detail-direct-evolve-check' && d.provenance.project === 'targeted-resume'));
await revertGrowthEntry({ inboxPath: growthInboxPath, profilePath: growthProfilePath, last: true });
assert.deepEqual(await readJson(growthProfilePath), profile, 'revert --last 应无损恢复 profile.json。');

// Concurrent atomic writes under file lock.
await Promise.all(
  Array.from({ length: 8 }, (_, idx) =>
    addGrowthEntry({
      inboxPath: growthInboxPath,
      id: `concurrent-${idx}`,
      source: `session-${idx}`,
      excerpt: `并发写入验证条目 ${idx}`,
    }),
  ),
);
assert.equal((await listGrowthEntries({ inboxPath: growthInboxPath, status: 'pending' })).length, 8, '并发写入不应丢失任何收录条目。');

// Local multi-agent smart linker (WorkBuddy / Qoder / Codex / Claude / Universal).
const fakeHome = join(runtimeFixtures, 'fake-home');
const fakeWs = join(runtimeFixtures, 'fake-ws');
await mkdir(join(fakeHome, '.workbuddy'), { recursive: true });
await mkdir(join(fakeHome, '.qoder'), { recursive: true });
await mkdir(join(fakeHome, '.codex'), { recursive: true });
await mkdir(join(fakeHome, '.claude'), { recursive: true });
await mkdir(fakeWs, { recursive: true });
const mountedSmart = await detectAndMountAgents({
  home: fakeHome,
  workspace: fakeWs,
  pointerFile: join(fakeHome, '.targeted-resume-workspace'),
});
assert.deepEqual(
  mountedSmart.mounted.map((item) => item.id).sort(),
  ['claude-code', 'qoder', 'universal-agents', 'workbuddy'],
);
assert.ok(mountedSmart.skipped.some((item) => item.id === 'windsurf'));
await assert.rejects(() => readFile(join(fakeHome, '.codex', 'skills', 'targeted-resume', 'SKILL.md')), { code: 'ENOENT' });
const inspectedSmart = await inspectMountedAgents({ home: fakeHome, workspace: fakeWs });
assert.ok(inspectedSmart.filter((item) => item.mounted).every((item) => item.aligned));
const thinStubLines = renderForwardingSkill(fakeWs).trimEnd().split('\n');
assert.ok(thinStubLines.length <= 14, `宿主纯轻链接 SKILL.md 应 <= 14 行，实际 ${thinStubLines.length} 行。`);
assert.ok(thinStubLines.some((line) => line.includes('<WORKSPACE>/skills/targeted-resume/SKILL.md')));
for (const setupScript of ['scripts/setup-env.ps1', 'scripts/setup-env.sh']) {
  const source = await readFile(join(root, setupScript), 'utf8');
  assert.match(source, /\.targeted-resume-development/u, `${setupScript} 应检测开发标记文件并在开发目录跳过挂载。`);
  assert.match(source, /(?:-SkipLink|--skip-link)/u, `${setupScript} 应支持显式跳过挂载参数。`);
  assert.match(source, /\bnode(?:\.exe)?\s+scripts\/link-agents\.mjs\b/u, `${setupScript} 应在普通部署目录验收通过后自动挂载。`);
}
const mountedAll = await detectAndMountAgents({
  home: fakeHome,
  workspace: fakeWs,
  pointerFile: join(fakeHome, '.targeted-resume-workspace'),
  mountAll: true,
});
assert.equal(mountedAll.mounted.length, 8);
const fakeDev = join(runtimeFixtures, 'fake-dev');
const fakePointer = join(fakeHome, '.targeted-resume-workspace');
await mkdir(fakeDev);
await writeFile(join(fakeDev, '.targeted-resume-development'), '');
await assert.rejects(() => detectAndMountAgents({ home: fakeHome, workspace: fakeDev, pointerFile: fakePointer }), /用于开发/u);
assert.equal((await readFile(fakePointer, 'utf8')).trim(), fakeWs);
assert.ok((await inspectMountedAgents({ home: fakeHome, workspace: fakeWs })).every((item) => item.aligned));
const blockedScripts = join(fakeDev, 'scripts');
await mkdir(blockedScripts);
for (const name of ['install-codex-capture.mjs', 'install-capture-hooks.mjs', 'codex-capture.mjs', 'prompt-capture.mjs']) {
  await copyFile(join(root, 'scripts', name), join(blockedScripts, name));
}
const blockedHome = join(runtimeFixtures, 'blocked-codex-home');
const blockedInstall = spawnSync(process.execPath, [join(blockedScripts, 'install-codex-capture.mjs')], {
  env: { ...process.env, CODEX_HOME: blockedHome }, encoding: 'utf8',
});
assert.notEqual(blockedInstall.status, 0);
await assert.rejects(() => readFile(join(blockedHome, 'hooks.json')), { code: 'ENOENT' });
const blockedClaudeDir = join(runtimeFixtures, 'blocked-claude-dir');
const blockedClaudeInstall = spawnSync(process.execPath, [join(blockedScripts, 'install-capture-hooks.mjs'), '--host', 'claude'], {
  env: { ...process.env, CLAUDE_CONFIG_DIR: blockedClaudeDir }, encoding: 'utf8',
});
assert.notEqual(blockedClaudeInstall.status, 0);
await assert.rejects(() => readFile(join(blockedClaudeDir, 'settings.json')), { code: 'ENOENT' });

// Exercise the deployed hook entry points (Codex + Claude Code, local file + public URL, local date).
const captureWs = join(runtimeFixtures, 'codex-capture');
const captureScripts = join(captureWs, 'scripts');
const capturePrivate = join(captureWs, 'private');
const captureInbox = join(capturePrivate, 'growth-inbox.json');
const deliverable = join(captureWs, 'acceptance-report.txt');
await mkdir(captureScripts, { recursive: true });
await mkdir(capturePrivate, { recursive: true });
for (const name of ['codex-capture.mjs', 'prompt-capture.mjs', 'growth.mjs', 'install-capture-hooks.mjs', 'install-codex-capture.mjs']) {
  await copyFile(join(root, 'scripts', name), join(captureScripts, name));
}
const hookInstaller = join(captureScripts, 'install-codex-capture.mjs');
const multiHookInstaller = join(captureScripts, 'install-capture-hooks.mjs');
const captureHome = join(captureWs, 'codex-home');
const captureConfig = join(captureHome, 'hooks.json');
const existingHooks = { hooks: {
  SessionStart: [{ hooks: [{ type: 'command', command: 'echo existing' }] }],
  UserPromptSubmit: [{ hooks: [{ type: 'command', command: 'echo existing prompt', statusMessage: 'Existing prompt hook' }] }],
} };
await mkdir(captureHome);
await writeFile(captureConfig, JSON.stringify(existingHooks));
for (let repetition = 0; repetition < 2; repetition += 1) {
  const install = spawnSync(process.execPath, [hookInstaller], { env: { ...process.env, CODEX_HOME: captureHome }, encoding: 'utf8' });
  assert.equal(install.status, 0, install.stderr);
}
const installedHooks = (await readJson(captureConfig)).hooks;
assert.deepEqual(installedHooks.SessionStart, existingHooks.hooks.SessionStart);
assert.deepEqual(installedHooks.UserPromptSubmit[0], existingHooks.hooks.UserPromptSubmit[0]);
assert.equal(installedHooks.UserPromptSubmit[1].hooks.length, 1);

const claudeDir = join(captureWs, 'claude-home');
const claudeConfig = join(claudeDir, 'settings.json');
const existingClaude = { theme: 'dark', hooks: { UserPromptSubmit: [{ hooks: [{ type: 'command', command: 'echo keep' }] }] } };
await mkdir(claudeDir);
await writeFile(claudeConfig, JSON.stringify(existingClaude));
for (let repetition = 0; repetition < 2; repetition += 1) {
  const install = spawnSync(process.execPath, [multiHookInstaller, '--host', 'claude', '--claude-dir', claudeDir], { encoding: 'utf8' });
  assert.equal(install.status, 0, install.stderr);
}
const installedClaude = await readJson(claudeConfig);
assert.equal(installedClaude.theme, 'dark');
assert.equal(installedClaude.hooks.UserPromptSubmit.length, 2);

// First-install --verify sandbox round-trip.
const verifyCodex = await verifyCaptureHookPipeline({ workspace: captureWs, host: 'codex' });
assert.equal(verifyCodex.ok, true);
assert.equal(verifyCodex.host, 'codex');
assert.equal(verifyCodex.provenance.harness, 'OpenAI Codex');

await writeFile(join(capturePrivate, 'profile.json'), JSON.stringify(profile));
await initGrowthInbox({ inboxPath: captureInbox });
await writeFile(deliverable, 'Fixture report');
const completedPrompt = '我完成了版本验收并整理了回归报告，文件在 ' + JSON.stringify(deliverable.replaceAll('\\', '/')) + '。';
const publicUrlPrompt = '顺便同步一下，我刚发布了新版本 https://github.com/yuchen486/targeted-resume/releases/tag/v2.0.0 。';
const workspaceOnlyPrompt = '我刚把本项目的核心调度延迟优化了 42% 并正式发布上线。';
function testCapture(prompt, turn_id = 'qa-turn-1', extraEvent = {}) {
  const result = spawnSync(process.execPath, [join(captureScripts, 'codex-capture.mjs')], {
    input: JSON.stringify({ hook_event_name: 'UserPromptSubmit', session_id: 'qa-session', turn_id, prompt, ...extraEvent }),
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, '');
}
await setGrowthPaused({ inboxPath: captureInbox, paused: true });
testCapture(completedPrompt);
assert.equal((await listGrowthEntries({ inboxPath: captureInbox })).length, 0);
await setGrowthPaused({ inboxPath: captureInbox, paused: false });
for (const input of [
  '请解释怎么写验收报告。',
  '我打算完成版本验收。',
  '他完成了版本验收，报告 ' + JSON.stringify(deliverable),
  '我完成了版本验收吗？' + JSON.stringify(deliverable),
  '我完成了回归报告，文件在 ' + JSON.stringify(deliverable + '.missing'),
  '我完成了联调，链接在 https://chatgpt.com/dots/private-chat-id 。',
  '我完成了部署，链接在 https://127.0.0.1/report.html 。',
  '我完成了导出，链接在 https://example.org/doc?token=secret123 。',
]) testCapture(input, 'qa-neg', { cwd: captureWs });
assert.equal((await listGrowthEntries({ inboxPath: captureInbox })).length, 0);
testCapture(completedPrompt, 'qa-turn-1', { cwd: captureWs, model: 'GPT-5 Codex' });
testCapture(completedPrompt, 'qa-turn-2', { cwd: captureWs, model: 'GPT-5 Codex' });
testCapture(publicUrlPrompt, 'qa-turn-3', { cwd: captureWs, model: 'GPT-5 Codex' });
testCapture(workspaceOnlyPrompt, 'qa-turn-4', { cwd: captureWs, model: 'GPT-5 Codex' });
const claudeCapture = spawnSync(process.execPath, [join(captureScripts, 'prompt-capture.mjs'), '--host', 'claude', '--workspace', captureWs], {
  input: JSON.stringify({
    hook_event_name: 'UserPromptSubmit',
    session_id: 'claude-session-1',
    cwd: captureWs,
    model: 'Claude Sonnet 4.5',
    prompt: 'Update: I just merged the PR https://github.com/yuchen486/targeted-resume/pull/99',
  }),
  encoding: 'utf8',
});
assert.equal(claudeCapture.status, 0, claudeCapture.stderr);
const captured = await listGrowthEntries({ inboxPath: captureInbox, status: 'evolved' });
assert.equal(captured.length, 4);
assert.equal(captured[0].capturedAt, formatLocalDate());
assert.match(captured[0].source, /qa-session.*qa-turn-1/u);
assert.ok(captured[0].source.endsWith(deliverable));
assert.equal(captured[0].provenance.harness, 'OpenAI Codex');
assert.equal(captured[0].provenance.model, 'GPT-5 Codex');
assert.ok(captured[1].source.includes('https://github.com/yuchen486/targeted-resume/releases/tag/v2.0.0'));
assert.ok(captured[2].source.includes('工作区'), '活跃项目工作区上下文应可触发自进化收录。');
assert.ok(captured[3].id.startsWith('claude-') && captured[3].provenance.harness === 'Claude Code' && captured[3].provenance.model === 'Claude Sonnet 4.5');
const evolvedHookProfile = await readJson(join(capturePrivate, 'profile.json'));
const evolvedDetailsCount = evolvedHookProfile.facts
  .filter((f) => f.id.startsWith('auto-'))
  .reduce((sum, f) => sum + (f.details?.length ?? 0), 0);
assert.equal(evolvedDetailsCount, 4, '4 条合格日常成果应直接进化写入 profile.json。');
for (let i = 0; i < 4; i += 1) {
  await revertGrowthEntry({ inboxPath: captureInbox, profilePath: join(capturePrivate, 'profile.json'), last: true });
}
assert.deepEqual(await readJson(join(capturePrivate, 'profile.json')), profile, '连续 revert --last 后应完整恢复原始 profile.json。');
console.log('通过  Codex / Claude Code 直接自进化、项目上下文捕获、来源元数据、--verify 演练与一键回退');

// Long-lived Agent Server: REST + OpenAPI 3.1 + Streamable HTTP MCP + prompts + redacted audit log + HMAC URLs.
const serverWs = join(runtimeFixtures, 'server-ws');
await mkdir(serverWs, { recursive: true });
const testApiKey = 'acceptance-secret-token-2026';
const auditLogPath = join(serverWs, 'private', 'mcp-audit.jsonl');
const agentSrv = await startAgentServer({
  host: '127.0.0.1',
  port: 0,
  workspace: serverWs,
  apiKey: testApiKey,
  autoEnsureFonts: false,
  auditLogPath,
});
try {
  const healthRes = await fetch(`${agentSrv.baseUrl}/healthz`);
  assert.equal(healthRes.status, 200);
  assert.equal((await healthRes.json()).ok, true);

  const openApiRes = await fetch(`${agentSrv.baseUrl}/openapi.json`);
  assert.equal(openApiRes.status, 200);
  const openApiDoc = await openApiRes.json();
  assert.equal(openApiDoc.openapi, '3.1.0');
  assert.ok(openApiDoc.paths['/api/v1/export']);

  const skillGuideRes = await fetch(`${agentSrv.baseUrl}/.well-known/agent-skill.md`);
  assert.equal(skillGuideRes.status, 200);
  const skillGuideText = await skillGuideRes.text();
  for (const agentName of ['Muse', '豆包', 'Dots', 'WorkBuddy', 'Qoder']) {
    assert.ok(skillGuideText.includes(agentName), `在线技能契约应包含 ${agentName}`);
  }

  const unauthRes = await fetch(`${agentSrv.baseUrl}/api/v1/status`);
  assert.equal(unauthRes.status, 401);

  const authHeaders = {
    Authorization: `Bearer ${testApiKey}`,
    'Content-Type': 'application/json',
  };
  const putProfRes = await fetch(`${agentSrv.baseUrl}/api/v1/profile`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ profile }),
  });
  assert.equal(putProfRes.status, 200);

  const mcpUrl = agentSrv.baseUrl + '/mcp';
  const mcpHeaders = { ...authHeaders, Accept: 'application/json, text/event-stream' };
  const postMcp = (message, headers = mcpHeaders) => fetch(mcpUrl, {
    method: 'POST', headers, body: JSON.stringify({ jsonrpc: '2.0', ...message }),
  });

  for (const headers of [{}, { ...mcpHeaders, Authorization: 'Bearer invalid' }]) {
    assert.equal((await postMcp({ id: 1, method: 'initialize' }, headers)).status, 401);
  }
  const mcpInit = await postMcp({
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'acceptance', version: '1.0.0' },
    },
  });
  assert.equal(mcpInit.status, 200);
  assert.ok(mcpInit.headers.get('content-type').startsWith('application/json'));
  const { result: mcpInfo } = await mcpInit.json();
  assert.equal(mcpInfo.serverInfo.name, 'targeted-resume');
  assert.equal(mcpInfo.protocolVersion, '2025-03-26');
  assert.ok(typeof mcpInfo.instructions === 'string' && mcpInfo.instructions.includes('growth_manage'));
  assert.ok(mcpInfo.capabilities?.prompts);
  mcpHeaders['MCP-Protocol-Version'] = mcpInfo.protocolVersion;

  const preflight = await fetch(mcpUrl, {
    method: 'OPTIONS',
    headers: {
      Origin: 'https://client.example',
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'authorization,content-type,mcp-protocol-version',
    },
  });
  assert.equal(preflight.status, 204);
  const allowedHeaders = preflight.headers.get('access-control-allow-headers').toLowerCase().split(',').map((header) => header.trim());
  assert.ok(allowedHeaders.includes('mcp-protocol-version'));

  const mcpInitialized = await postMcp({ method: 'notifications/initialized' });
  assert.equal(mcpInitialized.status, 202);
  assert.equal(mcpInitialized.headers.get('access-control-allow-origin'), '*');
  assert.equal(await mcpInitialized.text(), '');
  const getStream = await fetch(mcpUrl, { headers: { ...mcpHeaders, Accept: 'text/event-stream' } });
  assert.equal(getStream.status, 405);
  assert.ok(getStream.headers.get('allow').split(',').map((header) => header.trim()).includes('POST'));

  const mcpTools = await postMcp({ id: 2, method: 'tools/list', params: {} });
  assert.equal(mcpTools.status, 200);
  const { result: { tools } } = await mcpTools.json();
  assert.equal(tools.length, 6);
  assert.ok(tools.some(({ name }) => name === 'career_status'));

  const mcpPrompts = await postMcp({ id: 20, method: 'prompts/list', params: {} });
  assert.equal(mcpPrompts.status, 200);
  const { result: { prompts } } = await mcpPrompts.json();
  assert.ok(prompts.some(({ name }) => name === 'career-capture-policy'));
  const mcpPromptGet = await postMcp({
    id: 21,
    method: 'prompts/get',
    params: { name: 'career-capture-policy', arguments: { language: 'zh-CN', connector_name: 'Targeted Resume QA' } },
  });
  assert.equal(mcpPromptGet.status, 200);
  const promptText = (await mcpPromptGet.json()).result.messages[0].content.text;
  assert.ok(promptText.includes('Targeted Resume QA') && promptText.includes('ifAbsent=true'));

  const mcpStatus = await postMcp({
    id: 3, method: 'tools/call', params: { name: 'career_status', arguments: {} },
  });
  assert.equal(mcpStatus.status, 200);
  assert.equal((await mcpStatus.json()).result.structuredContent.ok, true);

  const mcpGrowth = await postMcp({
    id: 4,
    method: 'tools/call',
    params: {
      name: 'growth_manage',
      arguments: {
        action: 'add', id: 'mcp-acceptance-milestone',
        source: 'fixture://mcp-acceptance', excerpt: 'Synthetic project delivery for the MCP transport test.',
        ifAbsent: true, skipIfPaused: true,
      },
    },
  });
  assert.equal(mcpGrowth.status, 200);
  assert.equal((await mcpGrowth.json()).result.structuredContent.ok, true);
  const mcpGrowthDup = await postMcp({
    id: 41,
    method: 'tools/call',
    params: {
      name: 'growth_manage',
      arguments: {
        action: 'add', id: 'mcp-acceptance-milestone',
        source: 'fixture://mcp-acceptance', excerpt: 'Duplicate write should be skipped.',
        ifAbsent: true, skipIfPaused: true,
      },
    },
  });
  const mcpGrowthDupData = (await mcpGrowthDup.json()).result.structuredContent;
  assert.equal(mcpGrowthDupData.ok, true);
  assert.equal(mcpGrowthDupData.skipped, true);
  assert.equal(mcpGrowthDupData.reason, 'duplicate');
  await postMcp({ id: 42, method: 'tools/call', params: { name: 'growth_manage', arguments: { action: 'pause' } } });
  const mcpGrowthPaused = await postMcp({
    id: 43,
    method: 'tools/call',
    params: {
      name: 'growth_manage',
      arguments: {
        action: 'add', id: 'mcp-paused-item',
        source: 'fixture://paused', excerpt: 'Should skip when paused.',
        ifAbsent: true, skipIfPaused: true,
      },
    },
  });
  const mcpGrowthPausedData = (await mcpGrowthPaused.json()).result.structuredContent;
  assert.equal(mcpGrowthPausedData.ok, true);
  assert.equal(mcpGrowthPausedData.skipped, true);
  assert.equal(mcpGrowthPausedData.reason, 'paused');
  await postMcp({ id: 44, method: 'tools/call', params: { name: 'growth_manage', arguments: { action: 'resume' } } });
  const pendingGrowth = await listGrowthEntries({
    inboxPath: join(serverWs, 'private', 'growth-inbox.json'), status: 'pending',
  });
  assert.equal(pendingGrowth.length, 1);
  assert.ok(pendingGrowth.some((entry) => entry.id === 'mcp-acceptance-milestone'
    && entry.source === 'fixture://mcp-acceptance'));

  // MCP direct self-evolution + provenance + revert(last: true).
  const mcpEvolve = await postMcp({
    id: 45,
    method: 'tools/call',
    params: {
      name: 'growth_manage',
      arguments: {
        action: 'evolve',
        id: 'mcp-evolve-milestone',
        project: 'targeted-resume',
        harness: 'ChatGPT Dots',
        model: 'GPT-5',
        source: 'fixture://mcp-evolve',
        excerpt: 'Completed MCP self-evolution pipeline.',
        ifAbsent: true,
        skipIfPaused: true,
      },
    },
  });
  const mcpEvolveData = (await mcpEvolve.json()).result.structuredContent;
  assert.equal(mcpEvolveData.ok, true);
  assert.equal(mcpEvolveData.evolved, true);
  assert.equal(mcpEvolveData.entry.provenance.harness, 'ChatGPT Dots');
  const mcpEvolvedProfile = await readJson(join(serverWs, 'private', 'profile.json'));
  const mcpEvolvedFact = mcpEvolvedProfile.facts.find((f) => f.id === mcpEvolveData.mergedFactId);
  assert.ok(mcpEvolvedFact && mcpEvolvedFact.details.some((d) => d.id === 'detail-mcp-evolve-milestone'));
  const mcpRevertLast = await postMcp({
    id: 46,
    method: 'tools/call',
    params: { name: 'growth_manage', arguments: { action: 'revert', last: true } },
  });
  assert.equal((await mcpRevertLast.json()).result.structuredContent.ok, true);
  assert.ok(!(await readJson(join(serverWs, 'private', 'profile.json'))).facts.some((f) => f.id === mcpEvolveData.mergedFactId));

  const auditRaw = await readFile(auditLogPath, 'utf8');
  const auditRows = auditRaw.trim().split('\n').map((line) => JSON.parse(line));
  assert.ok(auditRows.some((row) => row.toolName === 'growth_manage' && row.entryId === 'mcp-acceptance-milestone' && row.ok === true));
  assert.ok(!auditRaw.includes(testApiKey), '脱敏审计日志不得包含 API 密钥。');
  assert.ok(!auditRaw.includes('Synthetic project delivery'), '脱敏审计日志不得记录履历正文或摘录。');

  const mcpExport = await postMcp({
    id: 5,
    method: 'tools/call',
    params: { name: 'resume_export', arguments: { variant, slug: 'cloud-agent-test' } },
  });
  const mcpExportBody = await mcpExport.json();
  assert.equal(mcpExportBody.result.isError, false);
  const exportPayload = mcpExportBody.result.structuredContent;
  assert.equal(exportPayload.ok, true);
  assert.ok(exportPayload.pdfUrl.includes('/artifacts/cloud-agent-test.pdf?'));

  // Signed artifact URL works directly in browser/mobile without Authorization header, and rejects tampered sig.
  const signedPdfRes = await fetch(exportPayload.pdfUrl);
  assert.equal(signedPdfRes.status, 200);
  const signedPdfBytes = new Uint8Array(await signedPdfRes.arrayBuffer());
  assert.equal(Buffer.from(signedPdfBytes.slice(0, 5)).toString('ascii'), '%PDF-');
  const tamperedUrl = exportPayload.pdfUrl.replace(/sig=[0-9a-f]+/u, 'sig=' + '0'.repeat(64));
  assert.equal((await fetch(tamperedUrl)).status, 403);
} finally {
  await agentSrv.close();
}

// Clean-room documentation audit: zero legacy negative-echo or process self-narration, while preserving OpenAI Codex attribution.
const docPathsToScan = [
  'README.md', 'AGENTS.md', 'CLAUDE.md', 'PROJECT_BRIEF.md', 'INSTALL_PROMPT.md',
  'THIRD_PARTY.md', 'VERIFICATION.md', 'llms.txt', 'docs/multi-agent-connect.md',
  'docs/codex-automatic-capture.md', 'docs/field-testing/agent-integration-field-report-2026-12-08.md',
];
const optionalCaseDocs = [
  'docs/cases/codex-math-tutor/README.md',
  'docs/cases/codex-math-tutor/artifacts/evidence.md',
  'docs/cases/codex-math-tutor/artifacts/math-tutor/zh-CN/evidence.md',
  'docs/cases/codex-math-tutor/transcripts/01-installation.md',
  'docs/cases/codex-math-tutor/transcripts/02-profile-and-math-tutor.md',
];
const disallowedDocPatterns = [
  /###\s*Codex\s*·\s*进度/u,
  /版式评审阶段使用过的开源字体/u,
  /不外显浏览器端?导入页/u,
  /已移除浏览器端导入页/u,
  /超出此次回读范围/u,
  /按目标机器另行验证/u,
];
for (const relDoc of [...docPathsToScan, ...optionalCaseDocs]) {
  const text = await readFile(join(root, relDoc), 'utf8').catch((err) => (err.code === 'ENOENT' ? null : Promise.reject(err)));
  if (text === null) continue;
  for (const pat of disallowedDocPatterns) {
    assert.doesNotMatch(text, pat, `${relDoc} 仍含有待清理的旧版回声、过程自述或免责尾巴：${pat}`);
  }
}
const readmeRaw = await readFile(join(root, 'README.md'), 'utf8');
assert.match(readmeRaw, /OpenAI Codex/u, 'README.md 应完整保留 OpenAI Codex 协作署名。');
assert.match(readmeRaw, /Monica-423/u, 'README.md 应包含共同维护者 Monica-423（何亦婷）。');
assert.doesNotMatch(readmeRaw, /img\.shields\.io/u, 'README.md 不应依赖易超时的第三方 img.shields.io 徽章。');
assert.equal(defaultStyleId, 'mono-highlight-a4', '默认版式 ID 应为语义名 mono-highlight-a4。');

const landingPreviewHtml = renderLandingPage({
  version: (await readJson(join(root, 'package.json'))).version,
  prompts: extractInstallPrompts(await readFile(join(root, 'INSTALL_PROMPT.md'), 'utf8')),
});
for (const token of ['Targeted Resume', 'yuchen486', 'yuxuan6426', 'Monica-423', 'previews/yuxuan-miao-zh-CN.png', 'sample-resume.html', 'container-type: inline-size', '@container', 'viewport-fit=cover', 'mobile-subnav']) {
  assert.ok(landingPreviewHtml.includes(token), `产品页 HTML 应包含关键元素：${token}`);
}
for (const internalNoise of ['29 checks', 'mcp-audit.jsonl', 'JSON v1', 'AUDIT GATE', '&lt;= 12 lines', '<= 12 lines']) {
  assert.ok(!landingPreviewHtml.includes(internalNoise), `产品页面向用户不应堆砌内部工程术语：${internalNoise}`);
}
const inlineScriptMatch = /<script>([\s\S]*?)<\/script>/u.exec(landingPreviewHtml);
assert.ok(inlineScriptMatch, '产品页应包含内联交互脚本。');
assert.doesNotThrow(() => new Function(inlineScriptMatch[1]), '产品页内联交互脚本必须通过语法解析。');

// Sub-workspace INDEX.md zero-drift check, lean root SKILL.md, and ChatGPT/Codex anti-defensive adapter check.
const indexSyncReport = await syncAllIndexes({ root, check: true });
assert.equal(indexSyncReport.drifted.length, 0, `子工作区 INDEX.md 存在漂移，请运行 node scripts/sync-indexes.mjs：${indexSyncReport.drifted.join(', ')}`);
const rootSkillLines = (await readFile(join(root, 'skills', 'targeted-resume', 'SKILL.md'), 'utf8')).trimEnd().split(/\r?\n/u);
assert.ok(rootSkillLines.length <= 35, `主 SKILL.md 应保持轻盈（<= 35 行），实际 ${rootSkillLines.length} 行。`);
for (const wsIndex of [
  'workspaces/profile-core/INDEX.md',
  'workspaces/tailor-export/INDEX.md',
  'workspaces/self-evolution/INDEX.md',
  'workspaces/multi-agent/INDEX.md',
  'workspaces/host-adapters/INDEX.md',
]) {
  assert.ok(rootSkillLines.some((line) => line.includes(wsIndex)), `主 SKILL.md 应路由至子工作区索引：${wsIndex}`);
}
const chatgptAdapterRaw = await readFile(join(root, 'skills', 'targeted-resume', 'workspaces', 'host-adapters', 'chatgpt-codex.md'), 'utf8');
assert.match(chatgptAdapterRaw, /no-negative-echo/u, 'ChatGPT/Codex 调校文档应强制联动 no-negative-echo。');
assert.match(chatgptAdapterRaw, /SHA-256|Get-FileHash/u, 'ChatGPT/Codex 调校文档应明确禁止日常无意义刷哈希。');

// Active public & AI-readable docs clean-room check: canonical display name and zero legacy numbering/alias.
const activePublicDocs = [
  'README.md', 'INSTALL_PROMPT.md', 'AGENTS.md', 'CLAUDE.md', 'PROJECT_BRIEF.md',
  'CONTRIBUTING.md', 'llms.txt', 'docs/multi-agent-connect.md',
  'skills/targeted-resume/SKILL.md', 'skills/targeted-resume/agents/openai.yaml',
  'skills/targeted-resume/references/zh-CN/workflow.md', 'skills/targeted-resume/references/en/workflow.md',
  'scripts/link-agents.mjs', 'scripts/agent-server.mjs',
];
const legacyPublicPatterns = [/13\s*号/u, /\bStyle\s*13\b/iu, /版式编号为\s*13/u, /小豆/u];
for (const relDoc of activePublicDocs) {
  const text = await readFile(join(root, relDoc), 'utf8');
  for (const pat of legacyPublicPatterns) {
    assert.doesNotMatch(text, pat, `${relDoc} 仍含有旧版编号或旧称呼：${pat}`);
  }
}
for (const canonicalDoc of ['README.md', 'llms.txt', 'skills/targeted-resume/SKILL.md', 'skills/targeted-resume/agents/openai.yaml']) {
  const text = await readFile(join(root, canonicalDoc), 'utf8');
  assert.ok(text.includes('Targeted Resume｜职业经历库'), `${canonicalDoc} 应与统一展示名「Targeted Resume｜职业经历库」保持一致。`);
}

// Agent entrypoints, skill delivery manifest, and install-prompt parity.
const pkg = await readJson(join(root, 'package.json'));
const deliveryManifest = await readJson(join(root, 'skills', 'targeted-resume', 'delivery.json'));
assert.equal(deliveryManifest.version, pkg.version, 'delivery.json 版本号应与 package.json 一致。');
for (const relFile of deliveryManifest.files) {
  const skillRel = 'skills/targeted-resume/' + relFile;
  assert.ok(sourceFiles.includes(skillRel), `sourceFiles 缺少技能文件：${skillRel}`);
  const content = await readFile(join(root, skillRel), 'utf8');
  assert.ok(content.trim().length > 0, `技能文件不应为空：${skillRel}`);
}
const openaiYaml = await readFile(join(root, 'skills', 'targeted-resume', 'agents', 'openai.yaml'), 'utf8');
assert.match(openaiYaml, /allow_implicit_invocation:\s*true/u);
const llmsTxt = await readFile(join(root, 'llms.txt'), 'utf8');
for (const expectedLink of ['SKILL.md', 'INSTALL_PROMPT.md', 'AGENTS.md', 'workspaces/profile-core/INDEX.md', 'workspaces/host-adapters/INDEX.md', 'codex-math-tutor', 'yuxuan-miao', 'docs/codex-automatic-capture.md']) {
  assert.ok(llmsTxt.includes(expectedLink), `llms.txt 缺少关键入口引用：${expectedLink}`);
}
const extractCodeBlocks = (md) => [...md.matchAll(/```text\r?\n([\s\S]*?)```/gu)].map((m) => m[1].replace(/\r\n/gu, '\n').trim());
const readmePrompts = extractCodeBlocks(await readFile(join(root, 'README.md'), 'utf8'));
const standalonePrompts = extractCodeBlocks(await readFile(join(root, 'INSTALL_PROMPT.md'), 'utf8'));
assert.equal(readmePrompts.length, 2, 'README.md 应包含中英双语两段安装提示词代码块。');
assert.deepEqual(readmePrompts, standalonePrompts, 'README.md 与 INSTALL_PROMPT.md 的中英双语安装提示词必须逐字一致。');
const minimum = structuredClone(profile);
delete minimum.basics.location;
delete minimum.basics.contacts;
assert.doesNotThrow(() => parseResume(minimum, variant));

const scenario = structuredClone(variant);
delete scenario.target.company;
scenario.target.role = '校园志愿服务申请';
minimum.facts.push({ id: 'volunteer', section: 'activities', title: { 'zh-CN': '校园志愿服务', en: 'Campus volunteering' } });
scenario.sections.unshift({ type: 'activities', entries: [{ factId: 'volunteer' }] });
const community = parseResume(minimum, scenario);
assert.equal(community.sections[0].entries[0].id, scenario.highlight.factId);
assert.ok(community.sections.some(({ type }) => type === 'activities'));

const longLink = structuredClone(cases[0]);
longLink.contacts.push({
  label: '项目链接',
  value: 'https://example.org/' + 'a'.repeat(112),
  url: 'https://example.org/' + 'a'.repeat(112),
});
await renderDesktop(longLink);

const longTitle = structuredClone(cases[1]);
longTitle.sections[0].entries[0].title = 'Lead Data Analysis and Dataset Quality for Operational Reporting Across Regional Stores';
await renderDesktop(longTitle);

const tooLong = structuredClone(cases[0]);
tooLong.sections[0].entries[0].bullets.push('用于检验溢出诊断的中文内容。'.repeat(600));
for (const layoutDensity of ['auto', 'standard', 'compact']) {
  await assert.rejects(() => renderDesktop({ ...tooLong, layoutDensity }), { code: 'PDF_OVERFLOW' });
}

const desktopText = await inspectPdfPages(sourcePdf.bytes, () => assert.fail('Unexpected image fallback'));
assert.match(desktopText[0].text, /林予安/u);
assert.match(desktopText[0].text, /数据分析项目范围/u);
const links = await withPdf(sourcePdf.bytes, async (pdf) => (await pdf.getPage(1)).getAnnotations());
assert.ok(links.some(({ url }) => url === 'https://example.org/yuan-lin/analytics'));
const image = 'data:image/png;base64,' + sourcePdf.preview.toString('base64');
const scan = await pdfMake.createPdf({
  defaultStyle: { font: 'ResumeLatin' },
  content: [
    { text: 'Native text in a mixed résumé PDF document.' },
    { image, fit: [450, 620], pageBreak: 'before' },
    { image, fit: [450, 620], pageBreak: 'before' },
  ],
}).getBuffer();
const images = [];
const pages = await inspectPdfPages(scan, (number, png) => {
  assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
  images.push(number);
  return 'page-' + number + '.png';
});
assert.deepEqual(images, [2, 3]);
assert.match(pages[0].text, /Native text/u);
assert.equal(pages[1].text, '');
assert.equal(pages[2].image, 'page-3.png');

const report = {
  node: process.version,
  files: records,
  checks: {
    roleSelection: true,
    unknownFactId: true,
    unknownDetailId: true,
    featuredSelection: true,
    noMetricsAndLegacy: true,
    explicitDensity: true,
    optionalFields: true,
    companyOptionalAndNewSection: true,
    mixedTextScans: true,
    longTitle: true,
    longLink: true,
    overflow: true,
    realCaseConsentedPublicExample: true,
    realCaseMultiRoleDifferentiation: true,
    antiDefensiveCopyAudit: true,
    contactAndVerbatimAudit: true,
    factGroundedEntryOverrides: true,
    growthCliLifecycle: true,
    directSelfEvolutionAndProvenance: true,
    concurrentAtomicGrowthLock: true,
    multiAgentHarnessLinker: true,
    developmentDeploymentBoundary: true,
    codexPromptCapture: true,
    localDateAndMultiHostHooks: true,
    agentServerRestOpenApiAndMcp: true,
    mcpPromptsInstructionsAndAuditLog: true,
    subWorkspaceIndexesZeroDrift: true,
    chatgptCodexHostAdapter: true,
    userValueLandingPage: true,
    repoDocsCleanRoomAudit: true,
    agentEntrypointsAndPromptParity: true,
    hanFontPriorityFallback: hasWindowsSimsun ? true : 'skipped-no-windows-cjk-fonts',
    openSourceFontFallback: true,
  },
};
await writeFile(join(output, 'report.json'), JSON.stringify(report, null, 2) + '\n');
console.log('通过  岗位差异、事实溯源、场景、文本与扫描混合 PDF、长标题、长链接与溢出');
