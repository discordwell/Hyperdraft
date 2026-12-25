// node hand.ts <boards:k> <case> [hp=N] [regular] [deal=N] [all|turns|legal] -- move move ...
import { begin, goKey, legalActions, noir, observe } from "./lib.ts";
import type { GameState } from "./lib.ts";

const args = process.argv.slice(2);
const at = args.indexOf("--");
const [ref, id, ...o] = (at < 0 ? args : args.slice(0, at)) as [string, string, ...string[]];
const moves = at < 0 ? [] : args.slice(at + 1);
const num = (k: string): number | undefined => {
  const x = o.find((y) => y.startsWith(k + "="));
  return x === undefined ? undefined : Number(x.slice(k.length + 1));
};
const start = begin(ref, id, { hp: num("hp"), deal: num("deal"), ...(num("day") === undefined ? {} : { day: num("day") }), ...(o.some((y) => y.startsWith("job=")) ? { job: o.find((y) => y.startsWith("job="))!.slice(4) } : {}), difficulty: o.includes("regular") ? "regular" : "hard" } as never);

const st = (x: any): string => Object.entries(x).filter(([, v]) => typeof v === "number" && v !== 0).map(([k, v]) => `${k} ${v}`).join(" ");
const sym = (c: any): string => (Array.isArray(c.symbols) ? c.symbols.map((x: any) => (typeof x === "string" ? x : JSON.stringify(x))).join("/") : JSON.stringify(c.symbols));

function ended(s: GameState): void {
  const r = s.run;
  console.log(`== ENDED -> ${s.screen.screen} way ${r.lastEncounter?.way} turns ${r.lastEncounter?.turns} | hp ${r.hp}/${r.maxHp} $${r.gold}`);
  if (s.screen.screen === "reward") console.log("   choices", JSON.stringify(s.screen.queue).slice(0, 500), "later", JSON.stringify(s.screen.later).slice(0, 300));
  const was = start.run;
  const cards = (d: any): string[] => Object.values(d).filter((c: any) => c.lifetime !== "encounter").map((c: any) => `${c.uid}:${c.card}${c.tier ? "+" : ""}`);
  const a = new Set(cards(was.deck));
  const b = new Set(cards(r.deck));
  console.log("   deck gained", [...b].filter((x) => !a.has(x)).join(" ") || "-", "lost", [...a].filter((x) => !b.has(x)).join(" ") || "-");
  console.log("   relics", r.relics.length - was.relics.length, "favors", JSON.stringify(r.favors ?? []), "was", JSON.stringify(was.favors ?? []), "kit", (r.kit ?? []).length, "worn", JSON.stringify(r.worn ?? {}));
}

export function show(s: GameState): void {
  const r = s.run;
  if (s.screen.screen !== "encounter") return ended(s);
  const v = (observe(noir, s) as any).screen;
  console.log(`-- turn ${v.turn} hp ${r.hp}/${r.maxHp} $${r.gold} block ${v.block} energy ${v.energy} spend ${v.spendLimit} drunk ${v.drunk} [${st(v.statuses)}] draw ${v.unseenCount} disc ${v.discard.length} exh ${v.exhausted.length} habits ${JSON.stringify(v.habits.map((h: any) => h.name ?? h))}`);
  console.log(`   room: ${v.mech?.case?.says?.line ?? ""} | now ${JSON.stringify(v.mech?.case?.now)} | pays ${(v.paying?.ways ?? []).map((w: any) => w.text).join(" / ")} | incoming ${JSON.stringify(v.incoming)}`);
  if (v.scene?.intent) console.log("   scene:", v.scene.name, v.scene.intent.text);
  for (const e of v.enemies) console.log(`   e${e.uid} ${e.name} ${e.hp}/${e.maxHp} blk ${e.block} [${st(e.statuses)}] -> ${e.intent?.text ?? "-"}${e.justIn ? " (just in)" : ""}`);
  v.beats.forEach((b: any, i: number) => {
    const steps = b.steps.map((x: any) => `${x.key} "${x.name}" ${x.text} ${x.placed}/${x.size}${x.filled ? " FULL" : ""}${x.onFill ? " => " + JSON.stringify(x.onFill) : ""}`);
    console.log(`   beat ${i} ${b.state}${b.any ? " ANY" : ""}: ${steps.join(" || ")}`);
  });
  if (v.optional) console.log("   optional", JSON.stringify(v.optional).slice(0, 300));
  if (v.meter) console.log("   meter", JSON.stringify(v.meter));
  if (v.held.symbols.length + v.held.wilds > 0) console.log("   held", JSON.stringify(v.held));
  if (v.pending) console.log("   PENDING", JSON.stringify(v.pending).slice(0, 400));
  for (const c of v.hand) console.log(`   #${c.uid} ${c.name}${c.tier ? "+" : ""} (${c.cost}) ${sym(c)} ${c.text}${c.playable ? "" : " [no: " + c.why + "]"}`);
  if (v.rack) console.log("   rack", JSON.stringify(v.rack));
  const l = legalActions(noir, s).map((x) => x.key);
  const other = l.filter((k) => !k.startsWith("endTurn") && !k.startsWith("play:"));
  if (other.length > 0) console.log("   other:", other.slice(0, 40).join(" "));
  if (o.includes("legal")) console.log(l.join(" "));
}

let s = start;
if (moves.length === 0 || o.includes("all")) show(s);
moves.forEach((m, i) => {
  s = goKey(s, m);
  if (i === moves.length - 1 || o.includes("all") || (o.includes("turns") && m.startsWith("endTurn"))) show(s);
});
