// Picks the recorded fights for this stage's strips (a blow reaches the man it hits): for each weight class, a recorded
// turn start whose empty end of turn has a blow get through to Augie from an enemy of that class standing behind another
// in a row of five at most (the back of the row, furthest first), and one where two enemies strike Augie one after the other. From
// loops/frames.jsonl (pnpm game:frames); a fight a few turns on is played on by empty ends of turn, Augie's HP kept full.
// Writes notes/motion-tools/saves/reach-<name>.json and reach/scenes.json (capture.ts: YARD_MOTION_SCENES).
// Run from yard/: node notes/motion-tools/reach/pick.ts
import { writeFileSync } from "node:fs";
import type { GameState } from "../../../packages/core/src/index.ts";
import { observe, step } from "../../../packages/core/src/index.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";
import { readFrames } from "../../../packages/client/gfx/frames.ts";
import { weightOf } from "../../../packages/client/src/shared/theme/weight.ts";

type Ev = { readonly e?: string; readonly block?: string; readonly label?: string; readonly children?: readonly Ev[]; readonly [k: string]: unknown };

const frames = readFrames(["loops/frames.jsonl"]);
const flat = (xs: readonly Ev[], act: string | null = null): { readonly ev: Ev; readonly act: string | null }[] => xs.flatMap((x) => (x.block !== undefined ? flat(x.children ?? [], x.block === "enemyAct" ? (x.label ?? null) : act) : [{ ev: x, act }]));
const endOf = (o: ReturnType<typeof observe>) => o.legal.find((l) => l.action.t === "endTurn" && l.action.spend.length === 0 && !l.action.optionalFirst);
const clone = (s: GameState): GameState => JSON.parse(JSON.stringify(s)) as GameState;
const run = (s: GameState) => (s as unknown as { run: { hp: number; maxHp: number } }).run;
const names = (e: { readonly enemy: string; readonly cast?: string | null }) => [noir.content.enemies[e.enemy as keyof typeof noir.content.enemies]?.name.toLowerCase(), e.cast?.toLowerCase()].filter((n) => n !== undefined);
const MELEE = new Set(["fist", "knife", "club", "hook", "bite", "flame", "water", "earth", "reach"]);

/** The enemies of the row whose blows get through to Augie on the empty end of turn from `s`, in the order they land. */
function strikers(s: GameState): { readonly at: number; readonly id: string; readonly n: number }[] {
  const o = observe(noir, s as never);
  if (o.screen.view !== "encounter") return [];
  const row = o.screen.enemies.filter((e) => !e.justIn);
  const end = endOf(o);
  if (end === undefined) return [];
  const r = step(noir, s as never, end.action, { events: true }) as { ok: boolean; events?: readonly Ev[] };
  if (!r.ok) return [];
  const out: { at: number; id: string; n: number }[] = [];
  for (const { ev, act } of flat(r.events ?? [])) {
    const target = ev["target"] as { unit: string } | undefined;
    if (ev.e !== "hit" || target?.unit !== "player" || act === null || (ev["amount"] as number) <= (ev["absorbed"] as number)) continue;
    const at = row.findIndex((e) => names(e).includes(act.toLowerCase()));
    const e = row[at];
    if (e === undefined || out.some((x) => x.at === at)) continue;
    const hows = new Set((noir.content.enemies[e.enemy as keyof typeof noir.content.enemies]?.pattern.actions ?? []).flatMap((a) => (a.how === undefined ? [] : [a.how])));
    if (![...hows].some((h) => MELEE.has(h))) continue;
    out.push({ at, id: e.enemy, n: row.length });
  }
  return out;
}

const want = { small: null, medium: null, heavy: null, boss: null, pair: null } as Record<string, { s: GameState; from: string; score: number; what: string; strikers: readonly number[] } | null>;
for (const f of frames.filter((x) => x.tags.includes("turn-start"))) {
  let s = clone(f.save as GameState);
  for (let turn = 0; turn < 4; turn++) {
    run(s).hp = run(s).maxHp;
    const hits = strikers(s);
    for (const h of hits) {
      const w = weightOf(h.id, noir.content.enemies[h.id as keyof typeof noir.content.enemies]?.role ?? "");
      // The back of a row of five at most (six rats), the figures the second pass's look named first (a Goon past the
      // Mugger, the Sandhog beside Dunne), then the furthest place.
      const named = ["goon", "sandhog", "bookkeeper", "yard_bull"].includes(h.id) ? 100 : 0;
      const score = named + h.at * 10 + h.n;
      if (h.at >= 1 && h.n <= (w === "small" ? 6 : 5) && (want[w] === null || score > want[w]!.score)) want[w] = { s: clone(s), from: `${f.id} +${turn} turns`, score, what: `${h.id} ${h.at + 1} of ${h.n}`, strikers: [h.at] };
    }
    if (hits.length >= 2 && hits[0]!.at < hits[1]!.at && hits[0]!.n <= 5 && (want["pair"] === null || hits[1]!.at > want["pair"].score)) want["pair"] = { s: clone(s), from: `${f.id} +${turn} turns`, score: hits[1]!.at, what: hits.map((h) => `${h.id} ${h.at + 1} of ${h.n}`).join(", then "), strikers: [hits[0]!.at, hits[1]!.at] };
    const o = observe(noir, s as never);
    const end = o.screen.view === "encounter" ? endOf(o) : undefined;
    if (end === undefined) break;
    const r = step(noir, s as never, end.action) as { ok: boolean; state?: GameState };
    if (!r.ok || r.state === undefined) break;
    s = r.state;
  }
}

const scenes: { name: string; savePath: string; acts: { t: "end" }[]; strikers: readonly number[]; what: string }[] = [];
for (const [name, got] of Object.entries(want)) {
  if (got === null) {
    console.log(`${name}: none`);
    continue;
  }
  const savePath = `notes/motion-tools/saves/reach-${name}.json`;
  writeFileSync(savePath, JSON.stringify(got.s));
  // `strikers`: the places in the row (from the front, 0 first) of the blows the strips follow (reach/strips.py).
  scenes.push({ name: `reach-${name}`, savePath, acts: [{ t: "end" }], strikers: got.strikers, what: got.what });
  console.log(`${name}: ${got.what} (${got.from})`);
}
// Five on the board striking one after another (the client's reference fight with Big Sal): each steps out past those in
// front while the one before walks home.
const crowd = { name: "reach-crowd5", spec: { reference: "v2-crowd5" }, acts: [{ t: "end" as const }], strikers: [0, 1, 2, 3, 4], what: "goon, goon, big_sal, goon, mugger, one after another" };
writeFileSync("notes/motion-tools/reach/scenes.json", `${JSON.stringify([...scenes, crowd], null, 1)}\n`);
