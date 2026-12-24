// A picture git keeps as a link (Git LFS) is only there for others when the picture store has it, and none of the machines
// that build this game can write to the store. On 2026-12-23 twenty new links pointed at nothing and the site could not be
// built. in-the-store.txt lists the links the store was asked for and has; a new picture goes into git itself.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

const ROOT = join(import.meta.dirname, '../../../../..'), ART = 'art-runs/yard-only-skating';
const git = (args: string[], input = ''): string => execFileSync('git', args, { cwd: ROOT, input, encoding: 'utf8', maxBuffer: 1 << 26 });

// A copy of the tree with an empty repository of its own (a machine that only runs the tests) has no list to ask.
const files = existsSync(join(ROOT, '.git')) ? git(['ls-files', '--', ART]) : '';

it.skipIf(files === '')('links no picture the picture store does not have', () => {
  const kept = new Set(readFileSync(join(ROOT, ART, 'in-the-store.txt'), 'utf8').split('\n'));
  const linked = git(['check-attr', '--stdin', 'filter'], files).split('\n')
    .filter((line) => line.endsWith(': filter: lfs')).map((line) => line.slice(ART.length + 1, -': filter: lfs'.length));
  expect(linked.length).toBeGreaterThan(0);
  expect(linked.filter((path) => !kept.has(path)), "each needs a line '<name> -filter -diff -merge' in its folder's .gitattributes, then git rm --cached and git add").toEqual([]);
});
