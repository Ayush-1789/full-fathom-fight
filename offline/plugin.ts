import { createHash } from 'node:crypto';
import { copyFileSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';

/** Only for links shared elsewhere, or for the offline worker itself. */
const SKIP = ['preview.jpg', 'sw.js', 'files.json', '.nojekyll'];
const hash = (data: Buffer | string) => createHash('sha256').update(data).digest('hex').slice(0, 16);

/** Adds the offline worker, and a list of everything that was built with a fingerprint of each file. */
export function offline(): Plugin {
  let out = 'dist';
  return {
    name: 'offline',
    apply: 'build',
    configResolved(c) { out = c.build.outDir; },
    closeBundle() {
      const paths = readdirSync(out, { recursive: true, withFileTypes: true }).filter((f) => f.isFile())
        .map((f) => join(f.parentPath, f.name).slice(join(out).length + 1).replaceAll('\\', '/'))
        .filter((f) => !SKIP.includes(f)).sort();
      const files = Object.fromEntries(paths.map((f) => [f, hash(readFileSync(join(out, f)))]));
      writeFileSync(join(out, 'files.json'), JSON.stringify({ version: hash(JSON.stringify(files)), files }));
      copyFileSync(fileURLToPath(new URL('./sw.js', import.meta.url)), join(out, 'sw.js'));
    },
  };
}
