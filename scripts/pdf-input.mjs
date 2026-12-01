import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';

export async function withPdf(bytes, inspect) {
  const task = pdfjs.getDocument({ data: Uint8Array.from(bytes), useWasm: false, stopAtErrors: true });
  try {
    return await inspect(await task.promise);
  } finally {
    await task.destroy();
  }
}

export async function renderPagePng(pdf, page, dpi) {
  const base = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: Math.min(dpi / 72, 5000 / Math.max(base.width, base.height)) });
  const target = pdf.canvasFactory.create(Math.ceil(viewport.width), Math.ceil(viewport.height));
  try {
    await page.render({ canvas: target.canvas, canvasContext: target.context, viewport }).promise;
    return target.canvas.toBuffer('image/png');
  } finally {
    pdf.canvasFactory.destroy(target);
  }
}

export function renderPdfPreview(bytes) {
  return withPdf(bytes, async (pdf) => renderPagePng(pdf, await pdf.getPage(1), 180));
}

export async function inspectPdfPages(bytes, writeImage, { scan = false, imagePages = [] } = {}) {
  const requested = new Set(imagePages);
  return withPdf(bytes, async (pdf) => {
    if (imagePages.some((number) => number < 1 || number > pdf.numPages)) {
      throw new Error('图像页码超出 PDF 范围。');
    }
    const pages = [];
    for (let number = 1; number <= pdf.numPages; number++) {
      const page = await pdf.getPage(number);
      try {
        const { items } = await page.getTextContent();
        const text = items.map((item) => (item.str ?? '') + (item.hasEOL ? '\n' : ' ')).join('').trim();
        const visuallyReview = scan || requested.has(number)
          || text.replace(/\s/gu, '').length < 24 || /[\uFFFD\u0000]/u.test(text);
        const image = visuallyReview ? await writeImage(number, await renderPagePng(pdf, page, 300)) : undefined;
        pages.push({ number, text, image });
      } finally {
        page.cleanup();
      }
    }
    return pages;
  });
}
