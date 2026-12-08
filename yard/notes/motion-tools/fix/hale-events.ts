// Prints the enemy turn's events in recorded fights with a named enemy (motion look defect 4: a -5 landed on Hale in
// his wind-up with no flinch). Run from yard/: node notes/motion-tools/fix/hale-events.ts hale
import { observe, step } from "../../../packages/core/src/index.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";
import { readFrames } from "../../../packages/client/gfx/frames.ts";

const want = process.argv[2] ?? "hale";
const frames = readFrames(["loops/frames.jsonl"]);
let shown = 0;
for (const f of frames) {
  if (!f.tags.includes("turn-start") || shown >= 3) continue;
  const o = observe(noir, f.save as never);
  if (o.screen.view !== "encounter" || !o.screen.enemies.some((e) => e.enemy === want)) continue;
  const end = o.legal.find((l) => l.action.t === "endTurn" && l.action.spend.length === 0 && !l.action.optionalFirst);
  if (end === undefined) continue;
  const r = step(noir, f.save as never, end.action, { events: true });
  if (!r.ok) continue;
  shown++;
  console.log("==", f.id, o.screen.enemies.map((e) => `${e.uid}:${e.enemy}`).join(" "));
  const walk = (xs: readonly unknown[], d: number) => {
    for (const x of xs as any[]) {
      if ("block" in x) {
        console.log(" ".repeat(d * 2) + `[${x.block}${x.enemy !== undefined ? " " + x.enemy : ""}]`);
        walk(x.children, d + 1);
      } else console.log(" ".repeat(d * 2) + JSON.stringify(x).slice(0, 160));
    }
  };
  walk((r as any).events ?? [], 0);
}
