const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (value) => String(value).replace(/[&<>"']/gu, (character) => entities[character]);

function accessibleResume(resume) {
  const paragraph = (values) => values.filter(Boolean).map(escapeHtml).join(' · ');
  function entries(entry) {
    const highlight = resume.highlight?.factId === entry.id ? resume.highlight : undefined;
    return '<h3' + (highlight ? ' data-featured="true"' : '') + '>' + escapeHtml(entry.title) + '</h3><p>'
      + paragraph([entry.badge, entry.subtitle, entry.date, entry.location]) + '</p>'
      + (entry.bullets.length ? '<ul>'
        + entry.bullets.map((value) => '<li>' + escapeHtml(value) + '</li>').join('') + '</ul>' : '')
      + (highlight?.metrics.length ? '<p>' + paragraph([highlight.caption]) + '</p><dl>' + highlight.metrics.map(({ value, label }) =>
        '<dt>' + escapeHtml(label) + '</dt><dd>' + escapeHtml(value) + '</dd>').join('') + '</dl>' : '')
      + (entry.link ? '<p>' + paragraph([entry.link.label, entry.link.url]) + '</p>' : '');
  }
  return '<article class="sr"><h1>' + escapeHtml(resume.name) + '</h1><p>'
    + paragraph([resume.edition, resume.headline, resume.byline, resume.location,
      ...resume.contacts.map(({ label, value }) => label + ' ' + value)])
    + '</p>' + resume.sections.map((section) => '<section><h2>' + escapeHtml(section.title) + '</h2>'
      + section.entries.map(entries).join('') + '</section>').join('') + '</article>';
}

export function deliveryHtml(resume, filename, bytes, preview) {
  const zh = resume.language === 'zh-CN';
  const title = escapeHtml(resume.name + (zh ? '的简历' : ' · Résumé'));
  const pdfBase64 = Buffer.from(bytes).toString('base64');
  const previewBase64 = preview.toString('base64');
  return '<!doctype html>\n<html lang="' + resume.language + '"><head><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>' + title + '</title>'
    + '<style>'
    + '*{box-sizing:border-box}'
    + ':root{color-scheme:light;background:#f1f1f1;color:#000;font:16px system-ui,sans-serif}'
    + 'html,body{margin:0;overflow-x:clip}.sheet{width:min(49rem,100%);margin:auto;background:white;box-shadow:0 6px 25px #0000001c}'
    + 'main{padding:clamp(8px,3vw,36px) clamp(8px,3vw,36px) 96px}'
    + '.sheet img{display:block;width:100%;height:auto;aspect-ratio:210/297}'
    + '.sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}'
    + '.actions{position:fixed;right:max(18px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));padding:5px;background:white;border:1px solid #d9d9d9;border-radius:12px;box-shadow:0 4px 20px #00000025}'
    + '.actions a{display:inline-flex;min-height:44px;align-items:center;justify-content:center;gap:8px;padding:0 16px;border-radius:8px;background:#000;color:#fff;font-weight:650;text-decoration:none}'
    + '.actions a:hover{background:#222}.actions a:focus-visible{outline:3px solid #000;outline-offset:5px}'
    + '@media(max-width:71rem){body{height:100svh;height:100dvh;display:grid;grid-template-rows:minmax(0,1fr) auto}.actions{position:static;justify-self:end;margin:8px 12px max(12px,env(safe-area-inset-bottom))}main{overflow:auto;-webkit-overflow-scrolling:touch;padding-bottom:14px}}'
    + '@media(max-width:36rem){main{padding:8px 8px 12px}.actions{justify-self:stretch;margin:8px max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))}.actions a{width:100%}}'
    + '@media print{@page{size:A4;margin:0}body{display:block;height:auto}.actions{display:none}main{padding:0;overflow:visible}.sheet{width:210mm;box-shadow:none}}'
    + '</style></head><body><main><div class="sheet"><img alt="" src="data:image/png;base64,' + previewBase64 + '"></div>'
    + accessibleResume(resume) + '</main><div class="actions">'
    + '<a id="download" download="' + escapeHtml(filename) + '">'
    + '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M10 2v10m-4-4 4 4 4-4M4 13v4h12v-4"/></svg>'
    + (zh ? '下载 PDF' : 'Download PDF') + '</a></div>'
    + '<script id="pdf-data" type="application/octet-stream">' + pdfBase64 + '</script>'
    + '<script>const raw=atob(document.querySelector("#pdf-data").textContent);'
    + 'const bytes=Uint8Array.from(raw,char=>char.charCodeAt(0));'
    + 'const url=URL.createObjectURL(new Blob([bytes],{type:"application/pdf"}));'
    + 'document.querySelector("#download").href=url;</script></body></html>\n';
}
