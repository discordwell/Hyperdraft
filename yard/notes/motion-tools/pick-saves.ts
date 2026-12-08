// Picks the recorded fights capture.ts plays for a gunman's burst and a thrown bottle (notes/motion-design.md 4.6): from
// loops/frames.jsonl (pnpm game:frames), the first fight state at a turn's start whose enemy shows a hit done by that
// means (the intent's `how`) and that the turn can end in with nothing spent. Writes notes/motion-tools/saves/<name>.json.
// Run from yard/: node notes/motion-tools/pick-saves.ts
import { mkdirSync, writeFileSync } from "node:fs";
import type { HowDone } from "../../packages/core/src/index.ts";
import { observe } from "../../packages/core/src/index.ts";
import { noir } from "../../packages/content-noir/src/index.ts";
import { readFrames } from "../../packages/client/gfx/frames.ts";

const WANT: readonly { readonly name: string; readonly how?: HowDone; readonly ids?: readonly string[] }[] = [
  { name: "gun", how: "gun" },
  { name: "bottle", how: "bottle" },
  // A boss's blow, and a regular who paints its attack as a raise (the club up), for the chop.
  { name: "boss-blow", ids: ["ragman", "dunne", "hale", "hales_shadow"] },
  { name: "raise", ids: ["yard_bull", "flatfoot"] },
];

mkdirSync("notes/motion-tools/saves", { recursive: true });
const frames = readFrames(["loops/frames.jsonl"]);
for (const w of WANT) {
  const hit = frames.find((f) => {
    if (!f.tags.includes("turn-start")) return false;
    const o = observe(noir, f.save);
    if (o.screen.view !== "encounter") return false;
    const ends = o.legal.some((l) => l.action.t === "endTurn" && l.action.spend.length === 0 && !l.action.optionalFirst);
    return ends && o.screen.enemies.some((e) => !e.justIn && (w.ids === undefined || w.ids.includes(e.enemy)) && e.intent?.parts.some((p) => p.part === "hit" && (w.how === undefined || p.how === w.how) && p.hits > 0) === true);
  });
  if (hit === undefined) {
    console.log(`${w.name}: no recorded fight`);
    continue;
  }
  writeFileSync(`notes/motion-tools/saves/${w.name}.json`, JSON.stringify(hit.save));
  console.log(`${w.name}: ${hit.id}`);
}
