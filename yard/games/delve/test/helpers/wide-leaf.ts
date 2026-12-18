// One payload search at a wide course with a large hand, run by test/wide-course.soak.test.ts in a child process under
// a small heap (the A3 r1 fixer, 2026-12-12). The search kept the whole fight state of every payload it scored, and at
// fifteen blocks and fifteen cards a census worker ran out of memory; it keeps a small read of each now.
//
//   node --max-old-space-size=N games/delve/test/helpers/wide-leaf.ts BLOCKS

import { EVAL_WEIGHTS, NO_CONTEXT, leafValue } from "../../../../packages/sim/src/index.ts";
import type { CardUid } from "../../../../packages/core/src/index.ts";
import type { Entry } from "./course-fixture.ts";
import { edit, fightOf, fixture } from "./course-fixture.ts";

const blocks = Number(process.argv[2] ?? 10);
const kinds: readonly Entry[] = ["pick", "mattock", "chisel", "brace", "wall", "cairn", "drive", "swing", "grain", "lamp", "prop", "sledge", "temper", "fold", "pick"];
const deck = Array.from({ length: blocks }, (_, i) => kinds[i % kinds.length]!);
const s = edit(fightOf("halltor", deck), (es, c) => {
  c.len = blocks;
  const piles = es.enc.piles as unknown as { hand: { uid: CardUid; paired: boolean }[]; unseen: CardUid[] };
  piles.hand = [...piles.hand, ...piles.unseen.map((uid) => ({ uid, paired: false }))];
  piles.unseen = [];
});
const counter = { steps: 0 };
const leaf = leafValue(fixture, s, EVAL_WEIGHTS, counter, false, NO_CONTEXT, 8, true);
console.log(JSON.stringify({ steps: counter.steps, payload: leaf.payload, heapMB: Math.round(process.memoryUsage().heapUsed / 1e6) }));
