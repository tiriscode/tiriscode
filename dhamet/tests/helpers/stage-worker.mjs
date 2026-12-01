import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = process.env.DHAMET_ROOT || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

export function stageWorker() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dhamet-worker-'));
  fs.cpSync(path.join(root, 'worker', 'src'), path.join(dir, 'src'), { recursive: true });
  fs.cpSync(path.join(root, 'shared'), path.join(dir, 'shared'), { recursive: true });
  process.on('exit', () => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_) {  } });
  return {
    dir,
    importModule: (relative) => import(pathToFileURL(path.join(dir, 'src', relative)).href),
  };
}
