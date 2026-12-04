import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const source = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const screenshotCount = readdirSync(join(source, 'screenshots')).filter(name => !name.startsWith('.')).length;
if (screenshotCount < 3 || screenshotCount > 4) throw new Error('Expected three or four screenshots');

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const src = join(from, entry.name), dest = join(to, entry.name);
    if (entry.isDirectory()) copyTree(src, dest);
    else if (entry.isFile()) writeFileSync(dest, readFileSync(src));
    else throw new Error('Only regular files are allowed: ' + entry.name);
  }
}
mkdirSync(output, { recursive: true });
for (const name of ['game', 'screenshots']) {
  copyTree(join(source, name), join(output, name));
}
const dossier = buildDossier(output, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
if (Buffer.byteLength(dossier) > 1572864) throw new Error('Dossier too large');
writeFileSync(join(output, 'dossier.json'), dossier);
