/**
 * The wiki's frame, the same in every game of the house, is yardkit's and lives on the branch `yard-trunk`. This client is made of a copy that
 * nobody edits: this takes the files the frame reaches out of a commit of that branch, byte for byte, into `src/wiki/kit/`, and writes what
 * they promise into `types/` there. Our type check reads that (`@kit` in tsconfig.json), so that it holds how we call them and not how they are
 * written; the client is made of the files themselves (`@kit` in vite.config.ts).
 *
 *   git fetch origin yard-trunk && node kit-wiki.mjs [commit]
 *
 * `tests/wiki/test_what_a_wiki_answers.py` holds the copy to what is written down here (`from.json`).
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), KIT = join(HERE, 'src/wiki/kit'), IN = 'yard/packages';
const git = (...words) => execFileSync('git', ['-C', HERE, ...words], { maxBuffer: 1 << 28 });
const commit = git('rev-parse', '--verify', `${process.argv[2] ?? 'origin/yard-trunk'}^{commit}`).toString().trim();

/** Every file the frame reaches from here, over whatever they import. */
const FROM = ['shell/src/wiki/frame/Root.tsx'], IMPORT = /^(?:import|export)\s[^;]*?from\s+"(\.[^"]+)"/gms;
const files = new Map(), left = [...FROM];
for (let file = left.pop(); file; file = left.pop()) {
  if (files.has(file)) continue;
  const text = git('show', `${commit}:${IN}/${file}`);
  files.set(file, { text, blob: git('rev-parse', `${commit}:${IN}/${file}`).toString().trim() });
  for (const [, to] of text.toString().matchAll(IMPORT)) left.push(posix.join(posix.dirname(file), to));
}

// What an older copy had and this one has not goes; a folder that is empty then goes too.
const clear = (folder) => {
  for (const entry of existsSync(join(KIT, folder)) ? readdirSync(join(KIT, folder), { withFileTypes: true }) : []) {
    const path = posix.join(folder, entry.name);
    if (entry.isDirectory()) { clear(path); if (!readdirSync(join(KIT, path)).length) rmdirSync(join(KIT, path)); }
    else if (!files.has(path)) unlinkSync(join(KIT, path));
  }
};
clear('');
for (const [file, { text }] of files) { mkdirSync(dirname(join(KIT, file)), { recursive: true }); writeFileSync(join(KIT, file), text); }
// What the frame promises is written out also where its own code trips over our older types of React: yardkit checks that code, with React 19.
const typed = spawnSync(process.execPath, [join(HERE, 'node_modules/typescript/bin/tsc'), ...FROM.map((file) => join(KIT, file)),
  ...'--declaration --emitDeclarationOnly --removeComments --strict --skipLibCheck --target es2022 --module esnext --moduleResolution bundler --allowImportingTsExtensions --jsx react-jsx --types react'.split(' '),
  '--rootDir', KIT, '--outDir', join(KIT, 'types')], { encoding: 'utf8' });
if (typed.status) console.log(`${typed.stdout}${typed.stderr}(said of the copy by our TypeScript; what it promises is written all the same)`);
writeFileSync(join(KIT, 'README.md'), `The wiki's frame, copied from \`${IN}\` of the branch \`yard-trunk\` by \`frontend/kit-wiki.mjs\`. Nobody edits it here: changes go to yardkit.\n`);
const list = Object.fromEntries([...files].map(([file, { blob }]) => [file, blob]).sort(([a], [b]) => (a < b ? -1 : 1)));
writeFileSync(join(KIT, 'from.json'), `${JSON.stringify({ commit, files: list }, null, 2)}\n`);
console.log(`${files.size} files of ${commit}`);
