// Han font priority: Microsoft YaHei -> SimSun (+ SimHei bold) -> Noto Sans CJK SC (SIL OFL fallback).
// Latin font priority: Times New Roman -> Liberation Serif (SIL OFL metric-compatible fallback).
// Windows device fonts always take precedence when present; open-source fallback keeps macOS/Linux/cloud Agent runs working.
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
  {
    id: 'noto-sans-cjk', label: 'Noto Sans CJK SC',
    regular: { file: 'NotoSansCJKsc-Regular.otf', postScript: 'NotoSansCJKsc-Regular' },
    bold: { file: 'NotoSansCJKsc-Bold.otf', postScript: 'NotoSansCJKsc-Bold' },
  },
];

const latinCandidates = [
  {
    id: 'times', label: 'Times New Roman',
    regular: { file: 'times.ttf', postScript: 'TimesNewRomanPSMT' },
    bold: { file: 'timesbd.ttf', postScript: 'TimesNewRomanPS-BoldMT' },
  },
  {
    id: 'liberation-serif', label: 'Liberation Serif',
    regular: { file: 'LiberationSerif-Regular.ttf', postScript: 'LiberationSerif' },
    bold: { file: 'LiberationSerif-Bold.ttf', postScript: 'LiberationSerif-Bold' },
  },
];

const latinFaces = latinCandidates[0];

export const fontFiles = [...new Set([
  ...hanCandidates.flatMap(({ regular, bold }) => [regular.file, bold.file]),
  ...latinCandidates.flatMap(({ regular, bold }) => [regular.file, bold.file]),
])];
export const fontNames = { han: 'Microsoft YaHei / SimSun / Noto Sans CJK SC', latin: 'Times New Roman / Liberation Serif' };

// TTC collections need pdfmake's [path, postScriptName] face-selection syntax;
// plain TTF/OTF files take a bare path.
function faceRef(resolve, face) {
  return face.file.endsWith('.ttc') ? [resolve(face.file), face.postScript] : resolve(face.file);
}

export function fontDefinitions(resolve = (file) => file, han = hanCandidates[0], latin = latinCandidates[0]) {
  return {
    ResumeHan: {
      normal: faceRef(resolve, han.regular), bold: faceRef(resolve, han.bold),
      italics: faceRef(resolve, han.regular), bolditalics: faceRef(resolve, han.bold),
    },
    ResumeLatin: {
      normal: faceRef(resolve, latin.regular), bold: faceRef(resolve, latin.bold),
      italics: faceRef(resolve, latin.regular), bolditalics: faceRef(resolve, latin.bold),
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
export function embeddingAllowed(fsType) {
  if (fsType === 0) return true;
  if (fsType & 2) return false;
  return Boolean(fsType & 8) || Boolean(fsType & 0x100);
}

const expectedPostScript = new Map([
  ...hanCandidates.flatMap(({ regular, bold }) => [[regular.file, regular.postScript], [bold.file, bold.postScript]]),
  ...latinCandidates.flatMap(({ regular, bold }) => [[regular.file, regular.postScript], [bold.file, bold.postScript]]),
]);

// Windows lists the standard YaHei face first, before YaHei UI in each TTC.
export function validateFontFile(file, bytes) {
  let info;
  try {
    info = postScriptName(file, bytes);
  } catch {
    throw new Error('请选择受支持的原版字体 ' + file + '。');
  }
  if (info.postScript !== expectedPostScript.get(file)) throw new Error('请选择受支持的原版字体 ' + file + '。');
  if (!embeddingAllowed(info.fsType)) throw new Error(file + ' 的嵌入许可不支持生成此 PDF。');
}

async function selectCandidate(candidates, readFile, missingMessage) {
  const problems = [];
  for (const candidate of candidates) {
    try {
      for (const face of [candidate.regular, candidate.bold]) {
        validateFontFile(face.file, await readFile(face.file));
      }
      return candidate;
    } catch (error) {
      problems.push(candidate.label + '（' + error.message + '）');
    }
  }
  throw new Error(missingMessage + '已尝试：' + problems.join('；'));
}

export function selectHanFont(readFile) {
  return selectCandidate(
    hanCandidates,
    readFile,
    '找不到可用的中文字体。请安装微软雅黑或宋体+黑体，或提供开源字体 NotoSansCJKsc-Regular.otf / Bold.otf，或用 RESUME_FONT_DIR 指定字体目录。',
  );
}

export function selectLatinFont(readFile) {
  return selectCandidate(
    latinCandidates,
    readFile,
    '找不到可用的西文字体。请安装 Times New Roman（times.ttf / timesbd.ttf），或提供开源字体 LiberationSerif-Regular.ttf / Bold.ttf，或用 RESUME_FONT_DIR 指定字体目录。',
  );
}

export { hanCandidates, latinCandidates, latinFaces };
