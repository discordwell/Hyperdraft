// For every frame whose wave tell shows, whether any figure stands for who is coming (a waiting figure in the
// observation; the client draws told figures for a wave with `via` or `waits`). Usage from yard/:
// node notes/screen-look-5-tools/tells.ts [frames.jsonl]
import { readFileSync } from "node:fs";
import { observe } from "../../packages/core/src/index.ts";
import { noir } from "../../packages/content-noir/src/index.ts";
const file = process.argv[2] ?? new URL("../../loops/frames.jsonl", import.meta.url).pathname;
const seen = new Map<string, string>();
for (const l of readFileSync(file, "utf8").split("\n")) {
  if (!l.trim()) continue;
  const f = JSON.parse(l) as { id: string; save: never };
  const o = observe(noir, f.save);
  if (o.screen.view !== "encounter") continue;
  const e = o.screen;
  const tells = e.enemies.length >= 0 ? (e as unknown as { tell?: unknown }).tell : null;
  const c = (noir as unknown as { content: { cases: Record<string, { waves: { via?: unknown; waits?: unknown }[] }> } }).content.cases[e.case.id]!;
  for (const t of [e.scene.tell].filter((x) => x !== null)) {
    const w = c.waves[t!.wave];
    const how = w?.via !== undefined ? `via ${String(w.via)}` : w?.waits !== undefined ? `waits ${String(w.waits)}` : "NONE";
    const k = `${e.case.id} wave ${t!.wave}`;
    if (!seen.has(k)) seen.set(k, `${how}; drawn waiting now: ${e.stage.waiting.length}; e.g. ${f.id}`);
  }
  void tells;
}
for (const [k, v] of seen) console.log(k, "|", v);
