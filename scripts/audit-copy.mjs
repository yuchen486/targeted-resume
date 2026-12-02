import { readFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { parseResume } from '../src/data.mjs';

const defensiveRules = [
  {
    id: 'self-sabotage',
    label: '自我拆台或缺陷自曝',
    pattern: /数据限制|样本不足|样本有限|仅为原型|仅作原型|尚处于早期|存在局限|局限性|仅在本地测试|未上线|尚未商用|data limitations?|limited sample|preliminary prototype|subject to limitations?|known limitations?|not yet deployed|proof of concept only/iu,
    hint: '改为说明已验证范围、基线对照与可核实交付物，不在简历条目中主动自曝短板。',
  },
  {
    id: 'meta-disclaimer',
    label: '防御性声明或免责话术',
    pattern: /并非虚构|绝非夸大|仅供参考|如有不妥|请指正|恕不|不保证|客观说明|坦诚地说|not fabricated|not exaggerated|for reference only|disclaimer|please advise if|to be transparent/iu,
    hint: '删除姿态性自证与免责套话，直接陈述事实、机制与结果。',
  },
  {
    id: 'passive-downgrade',
    label: '被动降级或弱化表达',
    pattern: /参与过一些|在指导下尝试|有所涉猎|初步了解|基本了解|可能有助于|一定程度上|协助部分|helped a bit|assisted slightly|tried to|some exposure to|may help|basic familiarity with/iu,
    hint: '在事实边界内写清你实际主导、构建、交付或验证的闭环动作与结果。',
  },
];

function normalizeCompare(value) {
  return String(value ?? '').normalize('NFKC').replace(/[\s\p{P}]/gu, '').toLowerCase();
}

function hasDirectContact(profile) {
  const contacts = profile?.basics?.contacts ?? [];
  return contacts.some(({ url, value }) =>
    /^(mailto|tel):/iu.test(String(url ?? ''))
    || /@|\+?\d[\d\s-]{6,}/u.test(String(value ?? '')));
}

export function auditVariantCopy(variant, profile) {
  if (profile) parseResume(profile, variant);
  const findings = [];
  const inspect = (path, value) => {
    if (typeof value !== 'string' || !value.trim()) return;
    for (const rule of defensiveRules) {
      const match = rule.pattern.exec(value);
      if (match) {
        findings.push({
          path,
          rule: rule.id,
          label: rule.label,
          matched: match[0],
          hint: rule.hint,
        });
      }
    }
  };

  if (profile && !hasDirectContact(profile)) {
    findings.push({
      path: 'profile.basics.contacts',
      rule: 'missing-contact',
      label: '缺少直接联系方式',
      matched: '(空或仅含主页链接)',
      hint: '简历页首须至少保留一项直接联系方式（邮箱或电话），确保招聘方拿到 PDF 即可联系。',
    });
  }

  inspect('variant.headline', variant.headline);
  inspect('variant.edition', variant.edition);
  inspect('variant.highlight.caption', variant.highlight?.caption);

  const factMap = new Map((profile?.facts ?? []).map((fact) => [fact.id, fact]));
  const language = variant.language;
  let totalBullets = 0;
  let verbatimBullets = 0;

  for (const [sectionIndex, section] of (variant.sections ?? []).entries()) {
    inspect(`variant.sections[${sectionIndex}].title`, section.title);
    for (const [entryIndex, entry] of (section.entries ?? []).entries()) {
      const base = `variant.sections[${sectionIndex}].entries[${entryIndex}]`;
      inspect(`${base}.title`, entry.title);
      inspect(`${base}.subtitle`, entry.subtitle);
      inspect(`${base}.badge`, entry.badge);
      const fact = factMap.get(entry.factId);
      for (const [bulletIndex, bullet] of (entry.bullets ?? []).entries()) {
        inspect(`${base}.bullets[${bulletIndex}].text`, bullet.text);
        if (fact) {
          totalBullets += 1;
          const rawDetail = (fact.details ?? []).find((detail) => detail.id === bullet.detailId);
          const sourceText = rawDetail?.text?.[language];
          if (sourceText && normalizeCompare(sourceText) === normalizeCompare(bullet.text)) {
            verbatimBullets += 1;
          }
        }
      }
    }
  }

  if (profile && totalBullets >= 3 && verbatimBullets / totalBullets >= 0.8) {
    findings.push({
      path: 'variant.sections',
      rule: 'verbatim-copy',
      label: '底稿照抄率过高',
      matched: `${verbatimBullets}/${totalBullets} 条 bullet 与底稿字面完全一致`,
      hint: '按目标岗位硬判据重构动词焦点与业务角度，不要将底稿原文整段照搬进岗位版。',
    });
  }

  return findings;
}

export function auditRoleDifferentiation(variants) {
  const issues = [];
  for (let i = 0; i < variants.length; i++) {
    for (let j = i + 1; j < variants.length; j++) {
      const a = variants[i];
      const b = variants[j];
      if (a.variant.language !== b.variant.language) continue;
      if (a.variant.target?.role === b.variant.target?.role) continue;
      const sig = (variant) => JSON.stringify({
        headline: variant.headline ?? '',
        highlight: variant.highlight?.factId ?? '',
        entries: (variant.sections ?? []).flatMap((section) => section.entries.map((entry) => ({
          id: entry.factId,
          subtitle: entry.subtitle ?? '',
          bullets: (entry.bullets ?? []).map((bullet) => bullet.text),
        }))),
      });
      if (sig(a.variant) === sig(b.variant)) {
        issues.push(`${a.name} 与 ${b.name} 面向不同岗位但选材与改写完全一致。`);
      }
    }
  }
  return issues;
}

async function readJsonFile(path) {
  const raw = await readFile(path, 'utf8');
  return JSON.parse(raw.replace(/^\uFEFF/u, ''));
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const { values } = parseArgs({
    options: {
      profile: { type: 'string' },
      variant: { type: 'string', multiple: true, default: [] },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help) {
    console.log('npm run audit:copy -- [--profile <底稿.json>] --variant <岗位版.json> [--variant <岗位版2.json>]');
    process.exit(0);
  }
  const root = fileURLToPath(new URL('../', import.meta.url));
  const groups = values.variant.length
    ? [{ profilePath: values.profile, variantPaths: values.variant }]
    : [
        {
          profilePath: resolve(root, 'examples/profile.json'),
          variantPaths: [
            'examples/variants/data-analyst-zh-CN.json',
            'examples/variants/data-analyst-en.json',
            'examples/variants/math-education-zh-CN.json',
            'examples/variants/math-education-en.json',
          ].map((file) => resolve(root, file)),
        },
        {
          profilePath: resolve(root, 'examples/yuxuan-miao/profile.json'),
          variantPaths: [
            'examples/yuxuan-miao/variants/engineering-zh-CN.json',
            'examples/yuxuan-miao/variants/engineering-en.json',
            'examples/yuxuan-miao/variants/ai4s-simulation-zh-CN.json',
            'examples/yuxuan-miao/variants/ai4s-simulation-en.json',
          ].map((file) => resolve(root, file)),
        },
      ];

  let totalFindings = 0;
  for (const group of groups) {
    const profile = group.profilePath ? await readJsonFile(group.profilePath) : undefined;
    const loaded = [];
    for (const variantPath of group.variantPaths) {
      const variant = await readJsonFile(variantPath);
      const name = basename(variantPath);
      loaded.push({ name, variant });
      const findings = auditVariantCopy(variant, profile);
      if (findings.length) {
        totalFindings += findings.length;
        for (const item of findings) {
          console.error(`失败  ${name} · ${item.path} · [${item.label}] 命中「${item.matched}」— ${item.hint}`);
        }
      } else {
        console.log(`通过  ${name} · 联系方式完备 · 无防御性表述与整段照抄`);
      }
    }
    const diffIssues = auditRoleDifferentiation(loaded);
    for (const issue of diffIssues) {
      totalFindings += 1;
      console.error(`失败  ${issue}`);
    }
  }
  if (totalFindings > 0) process.exitCode = 1;
}
