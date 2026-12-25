// Every card and relic as the page words it, one a line: both faces.
import { begin, noir, observe } from "./lib.ts";
import { relicView } from "../../../packages/core/src/index.ts";

const s = begin("strong:0", "the_pot") as any;
for (const tier of [0, 1]) {
  const t = structuredClone(s);
  let uid = 1000;
  for (const id of Object.keys(noir.content.cards)) t.run.deck[uid] = { uid: uid++, card: id, tier, lifetime: "run", origin: String(uid) };
  const v = (observe(noir, t) as any).run.deck.filter((c: any) => c.uid >= 1000);
  for (const c of v) console.log(`CARD ${c.card}${tier ? "+" : ""} [${c.rarity} ${c.type} ${c.cost}] ${(c.symbols ?? []).join("/")} | ${c.text}`);
}
for (const id of Object.keys(noir.content.relics)) {
  const r = relicView(noir, id as never, s.run);
  console.log(`RELIC ${id} | ${r.name}: ${r.text}`);
}
