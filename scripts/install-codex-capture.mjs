import { fileURLToPath } from 'node:url';
import { installCodexCaptureHook } from './install-capture-hooks.mjs';

const workspace = fileURLToPath(new URL('../', import.meta.url));
try {
  const result = await installCodexCaptureHook({ workspace });
  console.log('已安装 ' + result.configFile);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
