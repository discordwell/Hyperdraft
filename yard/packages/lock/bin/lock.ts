// The worker lock as it stands: the machine's slots, and each live holder with what it holds and its share; then the
// browser slots and each browser job that holds one.
//   node packages/lock/bin/lock.ts          (from yard/)

import { browserHolders, browserSlots, holders } from "../src/index.ts";

const h = holders();
console.log(`worker lock: ${h.held} of ${h.slots} slots held (${h.dir})`);
for (const x of h.holders) {
  const since = new Date(x.since).toTimeString().slice(0, 8);
  console.log(`  pid ${x.pid}  ${x.what}: holds ${x.held}, wants ${x.want}, least ${x.min}, share ${x.target}, since ${since}`);
}
const b = browserHolders();
console.log(`browser slots: ${b.length} of ${browserSlots()} held`);
for (const x of b) console.log(`  pid ${x.pid}  ${x.what}, since ${new Date(x.since).toTimeString().slice(0, 8)}`);
