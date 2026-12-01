import pdfMake from 'pdfmake/build/pdfmake.js';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import { parseResume } from './data.mjs';
import { generateResumePdf } from './pdf.mjs';
import { fontDefinitions, hanCandidates, latinFaces, validateFontFile } from './font-files.mjs';

const id = (name) => document.getElementById(name);
const profileInput = id('profile');
const variantInput = id('variant');
const fontInput = id('local-fonts');
const exampleButton = id('load-example');
const generateButton = id('generate');
const download = id('download-pdf');
const open = id('open-pdf');
const paper = id('preview-paper');
const empty = id('preview-empty');
const status = id('status');
const assetStatus = id('asset-status');
const form = id('resume-form');
pdfMake.setUrlAccessPolicy(() => false);

let profile;
let variant;
let resourcePromise;
let workerUrl;
let pdfUrl;
let inputRevision = 0;
let generating = false;

async function fetchAsset(path) {
  const response = await fetch(new URL(path, import.meta.url));
  if (!response.ok) throw new Error('无法加载 ' + path + '。');
  return response;
}

function prepareResources() {
  if (resourcePromise) return resourcePromise;
  assetStatus.textContent = '正在准备 PDF 资源。';
  resourcePromise = fetchAsset('./pdf.worker.mjs').then((response) => response.blob()).then((worker) => {
    workerUrl = URL.createObjectURL(new Blob([worker], { type: 'text/javascript' }));
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
    assetStatus.textContent = 'PDF 组件已就绪。选齐本机字体和 JSON 后即可离线生成。';
  }).catch((error) => {
    resourcePromise = undefined;
    assetStatus.textContent = 'PDF 资源加载失败。联网后点「生成 PDF」重试。';
    throw error;
  });
  return resourcePromise;
}

function selectedFontNames() {
  return new Set(Array.from(fontInput.files ?? [], ({ name }) => name.toLowerCase()));
}

function readyHanCandidate(selected) {
  return hanCandidates.find((candidate) =>
    selected.has(candidate.regular.file) && selected.has(candidate.bold.file)) ?? undefined;
}

function refreshButton() {
  const selected = selectedFontNames();
  const latinReady = selected.has(latinFaces.regular.file) && selected.has(latinFaces.bold.file);
  generateButton.disabled = !profile || !variant || !readyHanCandidate(selected) || !latinReady || generating;
  generateButton.textContent = generating ? '正在生成…' : '生成 PDF';
}

async function readSelectedFonts() {
  const selected = new Map(Array.from(fontInput.files ?? [], (file) => [file.name.toLowerCase(), file]));
  const han = readyHanCandidate(selectedFontNames());
  if (!han) throw new Error('请选择一套中文字体：微软雅黑（msyh.ttc + msyhbd.ttc）或宋体+黑体（simsun.ttc + simhei.ttf）。');
  const pairs = [han.regular, han.bold, latinFaces.regular, latinFaces.bold];
  const fontData = Object.fromEntries(await Promise.all(pairs.map(async (face) => {
    const bytes = new Uint8Array(await selected.get(face.file).arrayBuffer());
    validateFontFile(face.file, bytes);
    return [face.file, { data: bytes }];
  })));
  return { fontData, han };
}

function resetOutput() {
  if (pdfUrl) URL.revokeObjectURL(pdfUrl);
  pdfUrl = undefined;
  download.removeAttribute('href');
  open.removeAttribute('href');
  for (const name of ['pdf-actions', 'page-information', 'font-status', 'save-help']) id(name).hidden = true;
  empty.textContent = '生成后在这里查看成品。';
  paper.replaceChildren(empty);
  paper.setAttribute('aria-busy', 'false');
}

function changeInputs() {
  inputRevision += 1;
  generating = false;
  status.textContent = '';
  resetOutput();
}

async function changeFile(input, key) {
  const file = input.files?.[0];
  changeInputs();
  if (key === 'profile') profile = undefined;
  else variant = undefined;
  refreshButton();
  if (!file) return;
  try {
    const contents = JSON.parse((await file.text()).replace(/^\uFEFF/u, ''));
    if (input.files?.[0] !== file) return;
    if (key === 'profile') profile = contents;
    else variant = contents;
    status.textContent = profile && variant ? '两份资料已就绪。' : '已导入 ' + file.name + '。';
  } catch {
    if (input.files?.[0] === file) status.textContent = file.name + ' 的 JSON 格式有误。';
  }
  refreshButton();
}

async function showPreview(bytes, revision) {
  const task = pdfjs.getDocument({ data: bytes.slice(), useWasm: false });
  try {
    const pdf = await task.promise;
    const page = await pdf.getPage(1);
    const room = Math.max(240, paper.clientWidth || 595);
    const size = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: room / size.width * Math.min(window.devicePixelRatio || 1, 2) });
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', '已校验的一页简历');
    await page.render({ canvasContext: canvas.getContext('2d'), viewport, canvas }).promise;
    if (revision === inputRevision) paper.replaceChildren(canvas);
  } finally {
    await task.destroy();
  }
}

profileInput.addEventListener('change', () => { void changeFile(profileInput, 'profile'); });
variantInput.addEventListener('change', () => { void changeFile(variantInput, 'variant'); });
fontInput.addEventListener('change', () => {
  changeInputs();
  const selected = selectedFontNames();
  const han = readyHanCandidate(selected);
  const missingLatin = [latinFaces.regular.file, latinFaces.bold.file].filter((file) => !selected.has(file));
  if (!han && missingLatin.length) {
    status.textContent = '请选择一套中文字体（微软雅黑 msyh.ttc+msyhbd.ttc，或宋体 simsun.ttc+黑体 simhei.ttf），并选齐 times.ttf、timesbd.ttf。';
  } else if (!han) {
    status.textContent = '缺少中文字体：微软雅黑（msyh.ttc+msyhbd.ttc）或宋体+黑体（simsun.ttc+simhei.ttf）任选一套。';
  } else if (missingLatin.length) {
    status.textContent = '已选中 ' + han.label + '。缺少西文字体 ' + missingLatin.join('、') + '。';
  } else {
    status.textContent = '字体已就绪：' + han.label + ' + Times New Roman。';
  }
  refreshButton();
});

exampleButton.addEventListener('click', async () => {
  changeInputs();
  const revision = inputRevision;
  profile = undefined;
  variant = undefined;
  profileInput.value = '';
  variantInput.value = '';
  refreshButton();
  exampleButton.disabled = true;
  try {
    const [sampleProfile, sampleVariant] = await Promise.all([
      fetchAsset('./examples/profile.json').then((response) => response.json()),
      fetchAsset('./examples/variants/data-analyst-zh-CN.json').then((response) => response.json()),
    ]);
    if (revision !== inputRevision) return;
    profile = sampleProfile;
    variant = sampleVariant;
    status.textContent = '已载入虚构样例。';
  } catch (error) {
    if (revision === inputRevision) status.textContent = error.message;
  } finally {
    exampleButton.disabled = false;
    refreshButton();
  }
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!profile || !variant || generating) return;
  changeInputs();
  const revision = inputRevision;
  generating = true;
  refreshButton();
  paper.setAttribute('aria-busy', 'true');
  status.textContent = '正在生成和校验 PDF。';
  try {
    const resume = parseResume(profile, variant);
    const [, { fontData, han }] = await Promise.all([prepareResources(), readSelectedFonts()]);
    if (revision !== inputRevision) return;
    pdfMake.addVirtualFileSystem(fontData);
    pdfMake.setFonts(fontDefinitions(undefined, han));
    const { bytes, compact } = await generateResumePdf(resume, { pdfMake, pdfjs });
    if (revision !== inputRevision) return;
    const filename = (resume.name + '-' + (resume.headline || '简历')).replace(/[<>:"/\\|?*\u0000-\u001f]/gu, '-').slice(0, 100) + '.pdf';
    pdfUrl = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    download.href = pdfUrl;
    download.download = filename;
    open.href = pdfUrl;
    for (const name of ['pdf-actions', 'page-information', 'font-status', 'save-help']) id(name).hidden = false;
    status.textContent = 'PDF 已通过 A4 单页校验。' + (compact ? '已采用紧凑排版。' : '');
    try {
      await showPreview(bytes, revision);
    } catch {
      if (revision === inputRevision) empty.textContent = '可通过「打开或打印 PDF」查看成品。';
    }
  } catch (error) {
    if (revision === inputRevision) status.textContent = error.message;
  } finally {
    if (revision === inputRevision) {
      generating = false;
      paper.setAttribute('aria-busy', 'false');
      refreshButton();
    }
  }
});

window.addEventListener('pagehide', (event) => {
  if (event.persisted) return;
  if (pdfUrl) URL.revokeObjectURL(pdfUrl);
  if (workerUrl) URL.revokeObjectURL(workerUrl);
});

void prepareResources().catch(() => {});
