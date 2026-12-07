// A process that holds a lease and says what it holds, one JSON line each time that changes. The tests start it,
// read it and kill it.
//   node holder.ts <want> [min] [yield]    ("yield": give back whatever is above its share at once)
// It releases and exits when its stdin closes.

import { lease } from "../../src/index.ts";

const want = Number(process.argv[2]);
const min = Number(process.argv[3] ?? 1);
const yields = process.argv[4] === "yield";
let last = -1;
const report = (): void => {
  if (l.held === last) return;
  last = l.held;
  process.stdout.write(`${JSON.stringify({ held: l.held, polls: l.polls })}\n`);
};
const l = lease(want, {
  min,
  what: "test holder",
  onGrant: report,
  onExcess: (excess) => {
    if (yields) l.give(excess);
    report();
  },
});
setInterval(() => {}, 1 << 30);
process.stdin.on("end", () => {
  l.release();
  process.exit(0);
});
process.stdin.resume();
