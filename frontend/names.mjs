/**
 * On a Mac `Lesson.tsx` and `lesson.ts` are one name: there `./lesson` finds the wrong one of the two, and the page can neither be built nor
 * type checked. (The owner's Mac, 2026-12-24.) This refuses such a pair, before the type check: `npm run build`, `npm run names`.
 */
import { readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.argv[2] ?? 'src', CODE = /(\.d)?\.[cm]?[jt]sx?$/;
const met = new Map(), pairs = [];
const walk = (folder) => {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    if (entry.name === 'node_modules') continue;
    const path = join(folder, entry.name);
    // Code is asked for without its ending, so two files of code are twins with whatever endings; of anything else the whole name counts.
    const name = entry.isDirectory() ? `${path}/` : CODE.test(path) ? path.replace(CODE, '') : path, was = met.get(name.toLowerCase());
    if (was && was.name !== name) pairs.push([was.path, path]); // `sky.js` and its `sky.d.ts` are written alike and belong together
    else met.set(name.toLowerCase(), { name, path });
    if (entry.isDirectory()) walk(path);
  }
};
walk(root);
for (const [one, other] of pairs) console.error(`${relative('.', one)} and ${relative('.', other)} are one name on a Mac. Rename one of them by what it holds (board.ts beside Board.tsx became board-state.ts).`);
process.exit(pairs.length ? 1 : 0);
