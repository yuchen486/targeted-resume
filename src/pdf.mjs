const mmToPoints = 72 / 25.4;
const margin = 14 * mmToPoints;
const separator = '  ·  ';
const hanOrCjkPunctuation = /[\p{Script=Han}\u2e80-\u2fdf\u3000-\u303f\u31c0-\u31ef\ufe10-\ufe1f\ufe30-\ufe4f\uff01-\uff60\uffe0-\uffe6]/u;
const linkProtocols = new Set(['https:', 'http:', 'mailto:', 'tel:']);

const messages = {
  'zh-CN': {
    overflow: '内容超出一页 A4。',
    overflowHint: '请精简以下位置的内容后重新生成',
    overflowGeneral: '请精简内容后重新生成。',
    header: '页首和联系方式',
    size: 'PDF 的纸张尺寸应为 A4 纵向。',
    text: 'PDF 中的文字缺失或阅读顺序异常。请检查字符和字体。',
  },
  en: {
    overflow: 'The content exceeds one A4 page.',
    overflowHint: 'Shorten the content at this location and generate the PDF again',
    overflowGeneral: 'Shorten the content and generate the PDF again.',
    header: 'Header and contact details',
    size: 'The PDF page must be portrait A4.',
    text: 'PDF text is missing or out of order. Check the text and font coverage.',
  },
};

function localize(resume) {
  return messages[resume.language] ?? messages.en;
}

function displayText(value) {
  return value.replace(/[０-９Ａ-Ｚａ-ｚ]/gu, (character) =>
    String.fromCharCode(character.charCodeAt(0) - 0xfee0),
  );
}

function fontForCharacter(character, fonts) {
  return hanOrCjkPunctuation.test(character) ? fonts.han : fonts.latin;
}

function fontRuns(value, fonts, attributes = {}) {
  const runs = [];
  for (const character of displayText(value)) {
    const font = fontForCharacter(character, fonts);
    const lastRun = runs.at(-1);
    if (lastRun?.font === font) {
      lastRun.text += character;
    } else {
      runs.push({ text: character, font, ...attributes });
    }
  }
  return runs;
}

function safeLink(value) {
  if (!value || /[\s\u0000-\u001f\u007f]/u.test(value)) return undefined;
  try {
    const url = new URL(value);
    if (linkProtocols.has(url.protocol)) return url.href;
  } catch {
    return undefined;
  }
  return undefined;
}

function addSeparatedRuns(runs, value, fonts, attributes) {
  if (!value) return;
  if (runs.length) runs.push(...fontRuns(separator, fonts));
  runs.push(...fontRuns(value, fonts, attributes));
}

function makeLayout(resume, fonts, compact) {
  const locations = new Map();
  const content = [];
  const expected = [];
  let overflowLocation;

  function identify(location) {
    const id = `resume-block-${locations.size}`;
    locations.set(id, location);
    return id;
  }

  function text(value, textStyle, location) {
    expected.push(value);
    return { id: identify(location), text: fontRuns(value, fonts), style: textStyle };
  }

  const header = { section: localize(resume).header };
  const lineWidth = 595.28 - 2 * margin - 1;
  const name = text(resume.name, 'name', header);
  const edition = resume.edition ? text(resume.edition, 'edition', header) : undefined;
  const headline = resume.headline ? [text(resume.headline, 'headline', header)] : [];
  const byline = resume.byline ? [text(resume.byline, 'byline', header)] : [];
  const contactRuns = [];
  addSeparatedRuns(contactRuns, resume.location, fonts);
  expected.push(resume.location);
  for (const { label, value, url } of resume.contacts) {
    const link = safeLink(url);
    if (contactRuns.length) contactRuns.push(...fontRuns('    ', fonts));
    contactRuns.push(...fontRuns(label + '  ', fonts, { bold: true }));
    contactRuns.push(...fontRuns(value, fonts, link ? { link, decoration: 'underline' } : undefined));
    expected.push(label, value);
  }
  const contact = { id: identify(header), text: contactRuns, style: 'contacts' };
  const hairline = (length) => ({
    canvas: [{ type: 'line', x1: 0, y1: 0, x2: length, y2: 0, lineWidth: 0.7, lineColor: '#000000' }],
    margin: [0, 0, 0, 4],
  });
  content.push({
    stack: [
      edition ? { columns: [{ ...name, width: '*' }, { ...edition, width: 158, alignment: 'right' }], columnGap: 14 } : name,
      ...headline, ...byline,
      ...(contactRuns.length ? [contact] : []),
    ],
  });

  function sectionBlock(section, width) {
    const heading = text(section.title, 'section', { section: section.title });
    const entries = [];
    for (const entry of section.entries) {
      const location = { section: section.title, entryId: entry.id, title: entry.title };
      const firstBlock = entries.length;
      const highlight = resume.highlight?.factId === entry.id ? resume.highlight : undefined;
      const supporting = !entry.bullets.length && !entry.link && !highlight && !entry.badge;
      const title = text(entry.title, highlight ? 'featuredTitle' : supporting ? 'supportTitle' : 'entry', location);
      const labels = [entry.badge, entry.date].filter(Boolean);
      const label = labels.length ? text(labels.join(separator), 'edition', location) : undefined;
      const supportingContext = [entry.subtitle, entry.location].filter(Boolean);
      if (supporting && !label && supportingContext.length) {
        const description = supportingContext.join(separator);
        expected.push(description);
        entries.push({ ...title, text: [...title.text.map((run) => ({ ...run, bold: true })),
          ...fontRuns('  ' + description, fonts, { bold: false })] });
      } else {
        entries.push(label ? { columns: [{ ...title, width: '*' }, { ...label, width: 168, alignment: 'right' }], columnGap: 8 } : title);
        if (supportingContext.length) entries.push(text(supportingContext.join(separator), 'meta', location));
      }
      for (const bullet of entry.bullets) entries.push(text(bullet, 'projectText', location));
      if (highlight?.metrics.length) {
        const caption = highlight.caption ? [text(highlight.caption, 'metricCaption', location)] : [];
        const metrics = highlight.metrics.map(({ value, label }) => ({
          width: '*',
          alignment: 'center',
          stack: [text(value, 'metricValue', location), text(label, 'metricLabel', location)],
        }));
        entries.push({ stack: [hairline(width), ...caption, { columns: metrics, columnGap: 8 },
          { ...hairline(width), margin: [0, 5, 0, 2] }], margin: [0, 6, 0, 3] });
      }
      if (entry.link) {
        expected.push(entry.link.label, entry.link.url);
        entries.push({ id: identify(location), style: 'proof', text: [
          ...fontRuns(entry.link.label + '  ', fonts, { bold: true }),
          ...fontRuns(entry.link.url, fonts, { link: safeLink(entry.link.url), decoration: 'underline' }),
        ] });
      }
      if (!supporting) {
        const spacing = highlight ? (compact ? 7 : 10) : (compact ? 3 : 5);
        entries.push({ stack: entries.splice(firstBlock), margin: [0, 0, 0, spacing] });
      }
    }
    const sectionMargin = [0, compact ? 6 : 10, 0, 0];
    const labelWidth = Math.min(225, Math.max(85, [...section.title].reduce(
      (size, character) => size + (hanOrCjkPunctuation.test(character) ? 13.5 : 7), 9,
    )));
    return { stack: [{ columns: [
      { ...heading, width: labelWidth },
      { width: '*', stack: [hairline(width - labelWidth - 9)], margin: [0, 8, 0, 0] },
    ], columnGap: 8 }, ...entries], margin: sectionMargin };
  }

  content.push(...resume.sections.map((section) => sectionBlock(section, lineWidth)));

  return {
    definition: {
      pageSize: 'A4',
      pageOrientation: 'portrait',
      pageMargins: [margin, margin, margin, margin],
      info: { title: displayText(resume.name) },
      defaultStyle: {
        font: fonts.latin,
        fontSize: compact ? 10 : 10.5,
        lineHeight: compact ? 1.1 : 1.2,
        color: '#000000',
      },
      styles: {
        name: { fontSize: compact ? 32 : 34, bold: true, margin: [0, 0, 0, 2] },
        headline: { fontSize: 13.5, bold: true, margin: [0, 0, 0, 3] },
        contacts: { fontSize: 10, margin: [0, 0, 0, compact ? 2 : 5] },
        section: { fontSize: 13, bold: true, margin: [0, 0, 0, 3] },
        entry: { fontSize: 11.5, bold: true, margin: [0, compact ? 2 : 4, 0, 1] },
        featuredTitle: { fontSize: 12.5, bold: true, margin: [0, compact ? 2 : 4, 0, 1] },
        meta: { fontSize: 10, margin: [0, 0, 0, 2] },
        edition: { fontSize: 10, margin: [0, 4, 0, 0] },
        byline: { fontSize: 10.5, margin: [0, 0, 0, 5] },
        projectText: { margin: [0, 0, 0, 1] },
        proof: { fontSize: 9.5, margin: [0, 2, 0, 1] },
        supportTitle: { bold: true, margin: [0, 1, 0, 2] },
        metricCaption: { fontSize: 9, margin: [0, 0, 0, 2] },
        metricValue: { fontSize: compact ? 17 : 19, bold: true },
        metricLabel: { fontSize: 9 },
      },
      content,
      pageBreakBefore(node) {
        if (!overflowLocation && node.pageNumbers.some((page) => page > 1)) {
          overflowLocation = locations.get(node.id);
        }
        return false;
      },
    },
    expected,
    getOverflowLocation: () => overflowLocation,
  };
}

function comparable(value) {
  return displayText(value).normalize('NFKC').replace(/[\s\p{Cf}]/gu, '');
}

function makePdfError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

export async function validateResumePdf(bytes, resume, pdfjs, expected) {
  const copy = Uint8Array.from(bytes);
  const task = pdfjs.getDocument({ data: copy, stopAtErrors: true });
  const words = localize(resume);

  try {
    const pdf = await task.promise;
    if (pdf.numPages !== 1) {
      throw makePdfError('PDF_OVERFLOW', words.overflow);
    }
    const page = await pdf.getPage(1);
    const { width, height } = page.getViewport({ scale: 1 });
    const widthMm = width / mmToPoints;
    const heightMm = height / mmToPoints;
    if (Math.abs(widthMm - 210) > 0.5 || Math.abs(heightMm - 297) > 0.5) {
      throw makePdfError('PDF_SIZE', words.size);
    }

    const { items } = await page.getTextContent();
    let contents = '';
    for (const item of items) {
      if (!item.str) continue;
      const x = item.transform[4];
      if (item.str.trim() && (x < margin - 1 || x + item.width > width - margin + 1)) {
        throw makePdfError('PDF_OVERFLOW', words.overflow);
      }
      contents += item.str;
    }
    const extracted = comparable(contents);
    let start = 0;
    for (const value of expected.filter(Boolean).map(comparable).filter(Boolean)) {
      const found = extracted.indexOf(value, start);
      if (found === -1) {
        throw makePdfError('PDF_TEXT', words.text);
      }
      start = found + value.length;
    }
    return { pageCount: pdf.numPages, widthMm, heightMm };
  } finally {
    await task.destroy();
  }
}

export async function generateResumePdf(resume, {
  pdfMake,
  pdfjs,
  fontNames = { han: 'ResumeHan', latin: 'ResumeLatin' },
}) {
  let location;
  const densities = { auto: [false, true], standard: [false], compact: [true] };
  for (const compact of densities[resume.layoutDensity ?? 'auto']) {
    const layout = makeLayout(resume, fontNames, compact);
    const buffer = await pdfMake.createPdf(layout.definition).getBuffer();
    const bytes = Uint8Array.from(buffer);
    try {
      await validateResumePdf(bytes, resume, pdfjs, layout.expected);
      return { bytes, compact };
    } catch (error) {
      if (error.code !== 'PDF_OVERFLOW') throw error;
      location = layout.getOverflowLocation() ?? location;
    }
  }

  const words = localize(resume);
  const detail = location
    ? `${words.overflowHint} — ${[location.section, location.title].filter(Boolean).join(' / ')}`
    : words.overflowGeneral;
  throw Object.assign(makePdfError('PDF_OVERFLOW', `${words.overflow} ${detail}`), location);
}

