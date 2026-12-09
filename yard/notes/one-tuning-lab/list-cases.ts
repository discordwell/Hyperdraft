// Lab script (one-tuning, 2026-12-08): the elite and boss cases by act, and what each pays on closing.
import { noir } from "../../packages/content-noir/src/index.ts";

const c = noir.content;
for (const a of c.acts) console.log("act", a.act, JSON.stringify(a).slice(0, 300));
for (const [id, d] of Object.entries(c.cases)) {
  const x = d as { tier: string; onClose: unknown };
  if (x.tier !== "normal") console.log(id, x.tier, JSON.stringify(x.onClose).slice(0, 120));
}
