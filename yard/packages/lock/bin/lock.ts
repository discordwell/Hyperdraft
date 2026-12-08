// The worker lock as it stands: the machine's slots, and each live holder with what it holds and its share.
//   node packages/lock/bin/lock.ts          (from yard/)

import { holders } from "../src/index.ts";

const h = holders();
console.log(`worker lock: ${h.held} of ${h.slots} slots held (${h.dir})`);
for (const x of h.holders) {
  const since = new Date(x.since).toTimeString().slice(0, 8);
  console.log(`  pid ${x.pid}  ${x.what}: holds ${x.held}, wants ${x.want}, least ${x.min}, share ${x.target}, since ${since}`);
}
