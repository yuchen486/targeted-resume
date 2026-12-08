import { fileURLToPath } from 'node:url';
import { handlePromptCaptureStdin } from './prompt-capture.mjs';

const workspace = fileURLToPath(new URL('../', import.meta.url));
await handlePromptCaptureStdin({ workspace, host: 'codex' });
