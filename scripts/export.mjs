import { parseArgs } from 'node:util';
import { exportResume } from './desktop.mjs';

try {
  const { values } = parseArgs({
    options: {
      profile: { type: 'string' },
      variant: { type: 'string' },
      out: { type: 'string' },
      'html-out': { type: 'string' },
      style: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help || !values.profile || !values.variant || !values.out) {
    console.log('node scripts/export.mjs --profile <底稿.json> --variant <岗位版.json> --out <简历.pdf> [--html-out <成品.html>] [--style mono-highlight-a4]');
    process.exitCode = values.help ? 0 : 1;
  } else {
    const result = await exportResume({
      profile: values.profile,
      variant: values.variant,
      out: values.out,
      htmlOut: values['html-out'],
      styleId: values.style,
    });
    console.log('PDF  ' + result.pdfPath);
    console.log('成品页  ' + result.htmlPath);
    console.log('字体  ' + result.fonts.han + ' / ' + result.fonts.latin);
    console.log('版式  A4 单页' + (result.compact ? ' · 紧凑档' : ''));
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
