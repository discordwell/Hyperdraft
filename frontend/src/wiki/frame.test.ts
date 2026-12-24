/** Whatever the wiki's frame hangs on in `yard/` has to come into the client's image: the build there sees only what `Dockerfile` copies, and that only what `.dockerignore` lets through. */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { expect, it } from 'vitest';

const ROOT = resolve(__dirname, '../../..');

/** Every file of `yard/` that ours reach, over whatever they import. */
function reached(): string[] {
  const seen = new Set<string>(), left = ['frame.ts', 'room.ts', 'entries.ts'].map((f) => resolve(__dirname, f));
  for (let file = left.pop(); file; file = left.pop()) {
    if (seen.has(file)) continue;
    seen.add(file);
    for (const [, to] of readFileSync(file, 'utf8').matchAll(/(?:from|import)\s*\(?['"](\.[^'"]+)['"]/g)) {
      const at = resolve(dirname(file), to), is = [at, `${at}.ts`, `${at}.tsx`].find((f) => /\.tsx?$/.test(f) && existsSync(f));
      if (is) left.push(is);
    }
  }
  return [...seen].map((f) => relative(ROOT, f)).filter((f) => f.startsWith('yard/')).sort();
}

it('the image gets every file the frame is made of', () => {
  const lets = readFileSync(resolve(ROOT, '.dockerignore'), 'utf8').split('\n').filter((l) => l.startsWith('!yard/')).map((l) => l.slice(1));
  const copies = [...readFileSync(resolve(ROOT, 'Dockerfile'), 'utf8').matchAll(/^COPY (yard\/\S+) /gm)].map((m) => m[1]);
  const files = reached(), within = (all: string[]) => (f: string) => all.some((a) => f === a || f.startsWith(`${a.replace(/\/$/, '')}/`));
  expect(files.length).toBeGreaterThan(20);
  expect(files.filter((f) => !within(lets)(f))).toEqual([]);
  expect(files.filter((f) => !within(copies)(f))).toEqual([]);
});
