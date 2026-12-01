import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseResume } from '../src/data.mjs';
import pdfMake from 'pdfmake';
import { OPS } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { exportResume, readJson, renderDesktop } from './desktop.mjs';
import { inspectPdfPages, withPdf } from './pdf-input.mjs';
import { realCaseFiles } from './public-files.mjs';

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
  const expectedFonts = ['TimesNewRomanPS-BoldMT', 'TimesNewRomanPSMT'];
  if (result.resume.language === 'zh-CN') {
    expectedFonts.unshift(...(result.hanFont === 'simsun'
      ? ['SimHei', 'SimSun'] : ['MicrosoftYaHei', 'MicrosoftYaHei-Bold']));
  }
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

// Real case: consented public example shipped with the repository.
const realProfilePath = join(fixtures, 'yuxuan-miao', 'profile.json');
const realProfile = await readJson(realProfilePath);
assert.ok(realCaseFiles.every((file) => !file.startsWith('private/')), '真实案例清单不得包含私有目录。');
for (const language of ['zh-CN', 'en']) {
  const name = 'yuxuan-miao-' + language;
  const result = await exportResume({
    profile: realProfilePath,
    variant: join(fixtures, 'yuxuan-miao', 'variants', 'engineering-' + language + '.json'),
    out: join(output, name + '.pdf'),
  });
  const postScriptNames = await assertEmbeddedDelivery(result);
  assert.equal(result.resume.highlight.factId, 'edgeinfer');
  assert.equal(result.resume.highlight.metrics.length, 3);
  const text = (await inspectPdfPages(result.bytes, () => assert.fail('Unexpected image fallback')))[0].text;
  assert.match(text, language === 'zh-CN' ? /缪雨轩/u : /Yuxuan Miao/u);
  assert.match(text, /EdgeInfer-Optimizer/u);
  assert.match(text, /37\.8%\+/u);
  assert.match(text, /3\.02/u);
  assert.match(text, /74\.9%/u);
  assert.doesNotMatch(JSON.stringify(realProfile), /@|\+86|1[3-9]\d{9}/u, '公开底稿不应含邮箱或电话。');
  records.push({
    name,
    realCase: true,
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
  console.log('通过  ' + name + ' · 真实案例 · A4 · 一页 · HTML/PDF 一致');
}

// Font priority: with only SimSun + SimHei present, the Han face falls back to SimSun.
const simsunDir = join(output, 'simsun-fonts');
await mkdir(simsunDir, { recursive: true });
const windowsFonts = join(process.env.WINDIR || 'C:\\Windows', 'Fonts');
for (const file of ['simsun.ttc', 'simhei.ttf', 'times.ttf', 'timesbd.ttf']) {
  await copyFile(join(windowsFonts, file), join(simsunDir, file));
}
const previousFontDir = process.env.RESUME_FONT_DIR;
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
    hanFontPriorityFallback: true,
  },
};
await writeFile(join(output, 'report.json'), JSON.stringify(report, null, 2) + '\n');
console.log('通过  岗位差异、事实溯源、场景、文本与扫描混合 PDF、长标题、长链接与溢出');
