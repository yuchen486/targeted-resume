import { createHash } from 'node:crypto';
import { stat } from 'node:fs/promises';
import { isAbsolute, join, normalize } from 'node:path';
import { stdin } from 'node:process';
import { text } from 'node:stream/consumers';
import { fileURLToPath } from 'node:url';
import { addGrowthEntry, getGrowthStatus } from './growth.mjs';

const workspace = fileURLToPath(new URL('../', import.meta.url));
const completed = /^(?:今天|昨天|刚才|上周|这周|这个月)?\s*(?:我(?:自己|亲自|已经|刚刚|刚)?(?:完成了|交付了|发布了|上线了|提交了|实现了|修复了|验证了|写完了|做完了|整理好了|通过了)|I\s+(?:(?:just|already)\s+|have\s+)?(?:finished|completed|delivered|released|published|shipped|submitted|implemented|fixed|validated|wrote)\b)/iu;
const uncertainOrPrivate = /(?:假设|假如|如果|示例|模拟数据|测试样例|占位|还没|未完成|准备去|打算|计划要|待完成|身份证|密码|口令|私钥|验证码|手机号|银行卡|access[ _-]?token|api[ _-]?key|password|private key|credit card|synthetic|hypothetical|\bpretend\b|\bsuppose\b|\bexample\b|\bfictional\b|\bgoing to\b|\bnot yet\b|\?|？|[\w.+-]+@[\w.-]+\.[a-z]{2,})/iu;
const pathPattern = /`([^`\r\n]+)`|"([^"\r\n]+)"|“([^”\r\n]+)”|((?:[A-Za-z]:[\\/]|\/)(?![\\/])[^\s，。；、！？?<>"'`]+)\b/gu;

async function findLocalFile(message) {
  for (const match of message.matchAll(pathPattern)) {
    const raw = match.slice(1).find(Boolean)?.replace(/[.,;:]+$/u, '');
    if (!raw || !isAbsolute(raw) || /^[\\/]{2}/u.test(raw)) continue;
    if (process.platform === 'win32' && !/^[A-Za-z]:[\\/]/u.test(raw)) continue;
    const path = normalize(raw);
    if (/[\\/]\.(?:[^\\/]+)(?:[\\/]|$)/u.test(path) || /(?:^|[\\/])(?:id_rsa|id_ed25519|credentials[^\\/]*)(?:[\\/]|$)|\.(?:key|pem|pfx|p12)$/iu.test(path)) continue;
    const info = await stat(path).catch(error => {
      if (['ENOENT', 'ENOTDIR', 'EACCES', 'EPERM'].includes(error.code)) return null;
      throw error;
    });
    if (info?.isFile()) return path;
  }
}

const event = JSON.parse(await text(stdin));
if (event.hook_event_name === 'UserPromptSubmit' && typeof event.prompt === 'string'
    && typeof event.session_id === 'string' && event.session_id
    && typeof event.turn_id === 'string' && event.turn_id) {
  const message = event.prompt.trim();
  if (message.length <= 2500 && completed.test(message) && !uncertainOrPrivate.test(message)) {
    const status = await getGrowthStatus({ workspace });
    if (status.profileExists && status.inboxExists && !status.capturePaused) {
      const claim = message.split(/[。！？!?；;\r\n]/u, 1)[0].trim();
      const path = await findLocalFile(message);
      if (path && claim.length <= 300) {
        const fingerprint = createHash('sha256').update(event.session_id + '\0' + claim + '\0' + path).digest('hex').slice(0, 24);
        await addGrowthEntry({
          inboxPath: join(workspace, 'private', 'growth-inbox.json'),
          id: 'codex-' + fingerprint,
          source: 'Codex 会话 ' + event.session_id + ' · 轮次 ' + event.turn_id + ' · 本地交付物 ' + path,
          excerpt: claim,
          ifAbsent: true,
          skipIfPaused: true,
        });
      }
    }
  }
}
