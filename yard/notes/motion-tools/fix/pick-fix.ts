// Picks the recorded fights the fix stage captures (notes/motion-look.md): a wave of three walking in across a row of
// three (the hallway), and Hale's act opening on a Bleeding tick before his blow. Writes notes/motion-tools/saves/.
// Run from yard/: node notes/motion-tools/fix/pick-fix.ts
import { writeFileSync } from "node:fs";
import { observe, step } from "../../../packages/core/src/index.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";
import { readFrames } from "../../../packages/client/gfx/frames.ts";

const frames = readFrames(["loops/frames.jsonl"]);
const endOf = (o: ReturnType<typeof observe>) => o.legal.find((l) => l.action.t === "endTurn" && l.action.spend.length === 0 && !l.action.optionalFirst);
const has = (xs: readonly unknown[], e: string): boolean => (xs as any[]).some((x) => ("block" in x ? has(x.children, e) : x.e === e));
const tick = (xs: readonly unknown[]): boolean => (xs as any[]).some((x) => ("block" in x ? (x.block === "enemyAct" && x.children[0]?.e === "hp" && x.children[0]?.cause === "bleeding" && x.children.some((c: any) => c.e === "hit")) || tick(x.children) : false));
let wave = false;
let hale = false;
for (const f of frames) {
  if (!f.tags.includes("turn-start")) continue;
  const o = observe(noir, f.save as never);
  if (o.screen.view !== "encounter") continue;
  const end = endOf(o);
  if (end === undefined) continue;
  const waiting = o.screen.stage.waiting.length;
  if (!wave && o.screen.enemies.length === 3 && waiting === 3 && f.tags.includes("tell")) {
    const r = step(noir, f.save as never, end.action, { events: true });
    if (r.ok && has((r as any).events, "waveIn") && o.screen.enemies.every((e) => e.hp > 12)) {
      writeFileSync("notes/motion-tools/saves/wave.json", JSON.stringify(f.save));
      console.log("wave:", f.id, o.screen.case.id);
      wave = true;
    }
  }
  if (!hale && o.screen.enemies.some((e) => e.enemy === "hale")) {
    const r = step(noir, f.save as never, end.action, { events: true });
    if (r.ok && tick((r as any).events)) {
      writeFileSync("notes/motion-tools/saves/hale.json", JSON.stringify(f.save));
      console.log("hale:", f.id);
      hale = true;
    }
  }
  if (wave && hale) break;
}
