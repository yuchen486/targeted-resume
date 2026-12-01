// Han font priority: Microsoft YaHei -> SimSun (bold headings fall back to SimHei,
// the standard Windows sans companion, because SimSun ships no bold face).
// Latin: Times New Roman. Every font is read from the user's device; nothing is bundled.
const hanCandidates = [
  {
    id: 'yahei', label: 'Microsoft YaHei',
    regular: { file: 'msyh.ttc', postScript: 'MicrosoftYaHei' },
    bold: { file: 'msyhbd.ttc', postScript: 'MicrosoftYaHei-Bold' },
  },
  {
    id: 'simsun', label: 'SimSun',
    regular: { file: 'simsun.ttc', postScript: 'SimSun' },
    bold: { file: 'simhei.ttf', postScript: 'SimHei' },
  },
];
const latinFaces = {
  regular: { file: 'times.ttf', postScript: 'TimesNewRomanPSMT' },
  bold: { file: 'timesbd.ttf', postScript: 'TimesNewRomanPS-BoldMT' },
};

export const fontFiles = [...new Set([
  ...hanCandidates.flatMap(({ regular, bold }) => [regular.file, bold.file]),
  latinFaces.regular.file, latinFaces.bold.file,
])];
export const fontNames = { han: 'Microsoft YaHei / SimSun', latin: 'Times New Roman' };

// TTC collections need pdfmake's [path, postScriptName] face-selection syntax;
// plain TTF files take a bare path.
function faceRef(resolve, face) {
  return face.file.endsWith('.ttc') ? [resolve(face.file), face.postScript] : resolve(face.file);
}

export function fontDefinitions(resolve = (file) => file, han = hanCandidates[0]) {
  return {
    ResumeHan: {
      normal: faceRef(resolve, han.regular), bold: faceRef(resolve, han.bold),
      italics: faceRef(resolve, han.regular), bolditalics: faceRef(resolve, han.bold),
    },
    ResumeLatin: {
      normal: resolve(latinFaces.regular.file), bold: resolve(latinFaces.bold.file),
      italics: resolve(latinFaces.regular.file), bolditalics: resolve(latinFaces.bold.file),
    },
  };
}

export function postScriptName(file, bytes) {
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
  if (name === undefined || os2 === undefined) throw new Error('invalid font');
  const decoder = new TextDecoder('utf-16be');
  let found;
  for (let index = 0; index < u16(name + 2); index++) {
    const entry = name + 6 + index * 12;
    if (u16(entry + 6) !== 6 || ![0, 3].includes(u16(entry))) continue;
    const start = name + u16(name + 4) + u16(entry + 10);
    found = decoder.decode(bytes.subarray(start, start + u16(entry + 8)));
    break;
  }
  if (!found) throw new Error('invalid font name table');
  return { postScript: found, fsType: u16(os2 + 8) };
}

// fsType per OS/2 spec: 0 installable; bit 1 (2) restricted; bit 3 (8) editable;
// bit 8 (0x100) preview-print; bit 9 (0x200) no-subset; bit 10 (0x400) bitmap-only.
// Editable and preview-print embedding permit the subsets this project produces.
export function embeddingAllowed(fsType) {
  if (fsType === 0) return true;
  if (fsType & 2) return false;
  return Boolean(fsType & 8) || Boolean(fsType & 0x100);
}

const expectedPostScript = new Map([
  ...hanCandidates.flatMap(({ regular, bold }) => [[regular.file, regular.postScript], [bold.file, bold.postScript]]),
  [latinFaces.regular.file, latinFaces.regular.postScript],
  [latinFaces.bold.file, latinFaces.bold.postScript],
]);

// Windows lists the standard YaHei face first, before YaHei UI in each TTC.
export function validateFontFile(file, bytes) {
  let info;
  try {
    info = postScriptName(file, bytes);
  } catch {
    throw new Error('请选择系统原版字体 ' + file + '。');
  }
  if (info.postScript !== expectedPostScript.get(file)) throw new Error('请选择系统原版字体 ' + file + '。');
  if (!embeddingAllowed(info.fsType)) throw new Error(file + ' 的嵌入许可不支持生成此 PDF。');
}

// Pick the first Han candidate whose regular+bold pair exists, matches and embeds.
// readFile(file) resolves to Uint8Array/Buffer or rejects when the file is absent.
export async function selectHanFont(readFile) {
  const problems = [];
  for (const candidate of hanCandidates) {
    try {
      for (const face of [candidate.regular, candidate.bold]) {
        validateFontFile(face.file, await readFile(face.file));
      }
      return candidate;
    } catch (error) {
      problems.push(candidate.label + '（' + error.message + '）');
    }
  }
  throw new Error('找不到可用的中文字体。请安装微软雅黑或宋体+黑体，或用 RESUME_FONT_DIR 指向已合法取得的字体目录。已尝试：' + problems.join('；'));
}

export { hanCandidates, latinFaces };