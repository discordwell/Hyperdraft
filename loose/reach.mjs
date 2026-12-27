// Which files kit-wiki.mjs would take from this commit: the same walk, nothing written.
import { execFileSync } from 'node:child_process'; import { posix } from 'node:path';
const git = (...w) => execFileSync('git', ['-C', '~/Hyperdraft', ...w], { maxBuffer: 1 << 28 }).toString(), IN = 'yard/packages';
const IMPORT = /^(?:import|export)\s[^;]*?from\s+"(\.[^"]+)"/gms, seen = new Set(), left = ['shell/src/wiki/frame/Root.tsx'];
for (let f = left.pop(); f; f = left.pop()) { if (seen.has(f)) continue; seen.add(f); for (const [, to] of git('show', `${process.argv[2]}:${IN}/${f}`).matchAll(IMPORT)) left.push(posix.join(posix.dirname(f), to)); }
console.log(seen.size, 'files;', [...seen].filter((f) => !f.includes('/wiki/')).join(' '));
