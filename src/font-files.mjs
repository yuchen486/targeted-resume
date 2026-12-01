const fonts = {
  'msyh.ttc': 'MicrosoftYaHei',
  'msyhbd.ttc': 'MicrosoftYaHei-Bold',
  'times.ttf': 'TimesNewRomanPSMT',
  'timesbd.ttf': 'TimesNewRomanPS-BoldMT',
};

export const fontFiles = Object.keys(fonts);
export const fontNames = { han: 'Microsoft YaHei', latin: 'Times New Roman' };

export function fontDefinitions(resolve = (file) => file) {
  const families = [
    ['ResumeHan', [resolve('msyh.ttc'), fonts['msyh.ttc']], [resolve('msyhbd.ttc'), fonts['msyhbd.ttc']]],
    ['ResumeLatin', resolve('times.ttf'), resolve('timesbd.ttf')],
  ];
  return Object.fromEntries(families.map(([family, normal, bold]) => [
    family, { normal, bold, italics: normal, bolditalics: bold },
  ]));
}

// Windows lists the standard YaHei face first, before YaHei UI in each TTC.
export function validateFontFile(file, bytes) {
  try {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const u16 = (offset) => view.getUint16(offset);
    const u32 = (offset) => view.getUint32(offset);
    const sfnt = file.endsWith('.ttc') && u32(0) === 0x74746366 ? u32(12) : 0;
    const tables = new Map();
    for (let index = 0; index < u16(sfnt + 4); index++) {
      const entry = sfnt + 12 + index * 16;
      tables.set(u32(entry), u32(entry + 8));
    }
    const name = tables.get(0x6e616d65);
    const os2 = tables.get(0x4f532f32);
    if (name === undefined || os2 === undefined) throw new Error();
    const decoder = new TextDecoder('utf-16be');
    let matched = false;
    for (let index = 0; index < u16(name + 2); index++) {
      const entry = name + 6 + index * 12;
      if (u16(entry + 6) !== 6 || ![0, 3].includes(u16(entry))) continue;
      const start = name + u16(name + 4) + u16(entry + 10);
      if (decoder.decode(bytes.subarray(start, start + u16(entry + 8))) === fonts[file]) {
        matched = true;
        break;
      }
    }
    if (!matched) throw new Error();
    const embedding = u16(os2 + 8);
    if (embedding === 0 || ((embedding & 8) && !(embedding & 0x300))) return;
  } catch {
    throw new Error('请选择系统原版字体 ' + file + '。');
  }
  throw new Error(file + ' 的嵌入许可不支持生成此 PDF。');
}
