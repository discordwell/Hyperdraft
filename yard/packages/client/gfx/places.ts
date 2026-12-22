// Every case at its first turn, one frame each (frames.ts), so its place, its people and a hand of any size can be looked
// at without playing to it: a painted place is only seen in the case staged there.
//
//   node packages/client/gfx/places.ts <out.jsonl> [hand size, 5 unless named] [case,case]
//
// A frame's id is its case's. The deck is the starter's and `HAND`, whose first cards (the pool's longest words among
// them) are the hand.

import { writeFileSync } from "node:fs";
import type { ActNo, CardId, CaseId } from "@yard/core";
import { buildExampleState, cardId, observe } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { Frame } from "./frames.ts";
import { tagsOf } from "./client-frames.ts";

const content = noir.content;
const [, , out, size = "5", only] = process.argv;
if (out === undefined) throw new Error("say where: node packages/client/gfx/places.ts <out.jsonl> [hand size] [case,case]");
const n = Number(size);

/** The pool's cards by the length of their words, longest first, none twice; every third is a short one, as a real hand is mixed. */
const words = Object.values(content.cards)
  .filter((c) => c.type !== "junk")
  .map((c) => c.id as CardId);
const face = (id: CardId): string => {
  const s = buildExampleState(noir, { case: Object.keys(content.cases)[0] as CaseId, difficulty: "regular", hp: 70, gold: 0, relics: [], flags: [], deck: [{ label: "a", card: id, upgraded: false }], shuffles: [], picks: [], enemies: {} } as never);
  const o = observe(noir, s);
  return o.run.deck[0]?.text ?? "";
};
const long = words.map((id) => ({ id, len: face(id).length })).sort((a, b) => b.len - a.len);
const HAND: CardId[] = [];
for (let i = 0; HAND.length < 12; i++) HAND.push(i % 3 === 2 ? long[long.length - 1 - i]!.id : long[i]!.id);
const deck = [...HAND, ...content.starterDeck.map((c) => cardId(c))];

const frames: Frame[] = [];
for (const c of Object.values(content.cases)) {
  if (only !== undefined && !only.split(",").includes(c.id)) continue;
  const labels = deck.map((card, i) => ({ label: `c${i}`, card, upgraded: false }));
  try {
    const save = buildExampleState(noir, { case: c.id, difficulty: "hard", act: c.act as ActNo, hp: 58, gold: 80, relics: [], flags: [], deck: labels, shuffles: [labels.map((l) => l.label)], picks: [], enemies: {} } as never);
    if (save.screen.screen === "encounter") {
      const p = save.screen.enc.piles;
      while (p.hand.length < n && p.unseen.length > 0) p.hand.push({ uid: p.unseen.shift()!, paired: false });
      p.unseen.unshift(...p.hand.splice(n).map((h) => h.uid));
    }
    frames.push({ id: c.id, tags: tagsOf(noir, observe(noir, save), { turnStart: true }), save });
  } catch (e) {
    console.error(`${c.id}: ${(e as Error).message}`);
  }
}
writeFileSync(out, frames.map((f) => JSON.stringify(f)).join("\n") + "\n");
console.log(`${frames.length} places, a hand of ${n}: ${out}`);
