// Whether the counting is true, on fights made up for it: one thing that gives an act a turn, one that saves one, one that
// returns one, one that denies one, and one that does none of these. Each must stand in its own column with the right number,
// and with its rule taken out the number must be nought. The one command runs this first, on the build it reads: a build whose
// engine has changed so that the counting is wrong says so here.
//
//   node proof.ts YARD [--log] [--runs 5 --who TWO]
//
// With --runs, whole runs are played from the same starts with the recording and without it: every key must be the same.

import { type Build, flag, load, pilotOf, type Who } from "./build.ts";
import { type TurnRow, Watch } from "./ledger.ts";
import { playRun } from "./runs.ts";

type Made = { readonly parts?: Record<string, any>; readonly people?: Record<string, any>; readonly foes?: Record<string, any>; readonly deck: readonly string[]; readonly aboard?: readonly string[]; readonly meet?: readonly string[]; readonly places?: number };
export type Seen = { readonly turns: readonly TurnRow[]; readonly give: number; readonly save: number; readonly return: number; readonly deny: number; readonly take: number; readonly wrong: number; readonly notes: readonly string[] };

const hand = (id: string, grip: number, on: Record<string, unknown>): any => ({ id, name: id, family: "grown", rarity: "common", looks: "arm", grip, places: 1, n: {}, text: "", job: "", on });
/** A ship that strikes once a turn and is never caught by grip, unless it says otherwise. */
const ship = (o: Record<string, unknown> = {}): any => ({ act: 1, hull: 500, pull: 99, wreck: 5, parts: [], n: {}, text: "", plan: () => [{ t: "shot", rib: 4, n: 1 }], ...o });

/** A made-up fight, played by a script for so many turns: before each act it is asked for the next key; null ends the turn. */
export function made(b: Build, o: Made, turns: number, script: (s: any, can: (key: string) => boolean) => string | null, of: string): Seen {
  const known = b.engine.know({ parts: { plain: hand("plain", 3, {}), ...o.parts }, people: o.people ?? {}, places: {}, foes: { ship: ship(), ...o.foes }, name: (id: string) => id });
  let s = b.engine.start(known, {
    seed: 1, group: "made", act: 1, rank: "fight", foes: o.meet ?? ["ship", "ship"], deck: o.deck.map((id, i) => ({ uid: `c${i}`, id, way: null })), people: (o.aboard ?? []).map((id) => ({ id, counts: {} })), places: Array.from({ length: o.places ?? o.deck.length }, () => "plain"),
    blood: 400, max: 400, containers: 0, lights: 40, city: 0, hits: 1, begins: [], carry: {},
  });
  const watch = new Watch(b.Watched, b.engine.copy, known, s);
  let wrong = 0;
  for (let i = 0; i < 400 && s.over === null && watch.book.turns.length < turns; i++) {
    const key = script(s, (k) => b.engine.can(known, s, k)) ?? "end", f = watch.press(s, key);
    s = b.engine.step(known, s, key).state;
    if (JSON.stringify(s) !== JSON.stringify(f.s)) wrong++;
  }
  const t = watch.book.of(of);
  return { turns: watch.book.turns, give: t.give, save: t.save, return: t.return, deny: t.deny, take: t.take, wrong: wrong + watch.book.wrong, notes: watch.book.notes.map((n) => `turn ${n.turn}: ${n.by} ${n.what} ${n.n}: ${n.how}`) };
}

/** The first of these keys that can be done now. */
const first = (s: any, can: (key: string) => boolean, ...keys: readonly string[]): string | null => s.arms.flatMap((a: any) => keys.map((k) => k.replace("*", a.id))).find(can) ?? null;
const TURNS = 5;
export type Case = { readonly name: string; readonly want: Partial<Record<"give" | "save" | "return" | "deny" | "take", number>>; readonly run: (b: Build, rule: boolean) => Seen };
const only = (on: Record<string, unknown>, rule: boolean): Record<string, unknown> => (rule ? on : {});
export const CASES: readonly Case[] = [
  {
    // It takes hold of one ship and goes over to the other, each turn.
    name: "gives", want: { give: TURNS },
    run: (b, rule) => made(b, { parts: { twice: hand("twice", 1, only({ grab: (c: any, a: any) => { if (a.memo.turn !== c.s.turn) { c.memo(a, "turn", c.s.turn); c.again(a); } } }, rule)) }, deck: ["twice"] }, TURNS, (s, can) => first(s, can, "grab:*:f1", "move:*:f2"), "twice"),
  },
  {
    // One grab, and it never tires: every turn after the first is saved.
    name: "saves", want: { save: TURNS - 1 },
    run: (b, rule) => made(b, { parts: { holds: hand("holds", 1, only({ tire: () => 0 }, rule)) }, deck: ["holds"] }, TURNS, (s, can) => first(s, can, "grab:*:f1"), "holds"),
  },
  {
    // It squeezes as it takes hold, and is off again at once.
    name: "returns", want: { return: TURNS },
    run: (b, rule) => made(b, { parts: { bites: hand("bites", 3, only({ grab: (c: any, a: any) => { c.squeeze(a); c.letGo(a, "made"); } }, rule)) }, deck: ["bites"] }, TURNS, (s, can) => first(s, can, "grab:*:f1"), "bites"),
  },
  {
    // Somebody aboard for whom the first ship never strikes.
    name: "denies", want: { deny: TURNS },
    run: (b, rule) => made(b, { people: { calms: { n: {}, text: "", on: only({ foeActs: (_c: any, _a: any, _n: any, _act: any, f: any) => f.slot !== 0 }, rule) } }, aboard: ["calms"], deck: ["plain"] }, TURNS, () => null, "calms"),
  },
  {
    // Somebody aboard who stills every ship as the turn ends, and only for that night.
    name: "denies, by words said as the turn ends", want: { deny: 2 * TURNS },
    run: (b, rule) => made(b, { people: { hushes: { n: {}, text: "", on: only({ ends: (c: any) => { for (const f of c.s.foes) c.still(f, 1); } }, rule) } }, aboard: ["hushes"], deck: ["plain"] }, TURNS, () => null, "hushes"),
  },
  {
    // Somebody aboard who takes up a place.
    name: "takes a place", want: { take: TURNS },
    run: (b, rule) => made(b, { people: { sits: { n: {}, text: "", on: only({ room: (_c: any, _a: any, _n: any, r: number) => r - 1 }, rule) } }, aboard: ["sits"], deck: ["plain", "plain", "plain"] }, TURNS, () => null, "sits"),
  },
  {
    name: "does none of the four", want: {},
    run: (b) => made(b, { parts: { bareOne: hand("bareOne", 1, {}) }, deck: ["bareOne"] }, TURNS, (s, can) => first(s, can, "grab:*:f1"), "bareOne"),
  },
  {
    // The example: three plain hands and a fourth catch a ship, the fourth throws it at the next in the same turn, both break on each other, and all four are free.
    name: "four hands catch a ship and one throws it in the same turn", want: { give: 1, return: 4, deny: 2 },
    run: (b, rule) => made(b, {
      parts: { flings: hand("flings", 3, only({ again: (c: any, _a: any, _n: any, id: string) => { const f = c.foe(id); return f !== undefined && c.caught(f); }, flies: (c: any, _a: any, _n: any, id: string) => { const f = c.foe(id); return f && c.caught(f) ? true : undefined; } }, rule)) },
      foes: { ship: ship({ hull: 40, pull: 12 }) }, meet: ["ship", "ship", "ship"], deck: ["plain", "plain", "plain", "flings"],
    }, 1, (s, can) => (can("throw:f1:f2") ? "throw:f1:f2" : first(s, can, "grab:*:f1")), "flings"),
  },
];
const KEYS = ["give", "save", "return", "deny", "take"] as const;
export type Told = { readonly name: string; readonly ok: boolean; readonly said: string; readonly notes: readonly string[] };
export function proofs(b: Build): Told[] {
  return CASES.flatMap((c) => [true, false].filter((rule) => rule || Object.keys(c.want).length > 0).map((rule): Told => {
    const got = c.run(b, rule), ok = got.wrong === 0 && KEYS.every((k) => got[k] === (rule ? (c.want[k] ?? 0) : 0));
    return { name: `${c.name}${rule ? "" : ", its rule taken out"}`, ok, said: `${KEYS.map((k) => `${k} ${got[k]}`).join(", ")}; ${got.wrong} steps that were not the fight's own`, notes: got.notes };
  }));
}

/** The keys of a run played with the recording and of the same run without it: how many, and the first at which they part. */
export function unmoved(b: Build, seed: number, who: Who): { keys: number; parts: number | null; wrong: number } {
  const [bare, told] = [[], []] as [string[], string[]], hears = (list: string[], own: (s: any) => string) => (s: any): string => { const key = own(s); list.push(key); return key; };
  let wrong = 0;
  b.runs.play(seed, "hard", hears(bare, pilotOf(b, who, "looks", seed)));
  playRun(b, seed, who, "looks", { fight: (f) => { wrong += f.wrong; } }, hears(told, pilotOf(b, who, "looks", seed)));
  const at = Array.from({ length: Math.max(bare.length, told.length) }, (_, i) => i).find((i) => bare[i] !== told[i]);
  return { keys: bare.length, parts: at ?? null, wrong };
}

if (import.meta.main) {
  const b = await load(process.argv[2] as string), all = proofs(b), who = flag("who", "TWO") as Who;
  for (const p of all) {
    console.log(`${p.ok ? "true " : "FALSE"} ${p.name}: ${p.said}`);
    if (process.argv.includes("--log")) for (const n of p.notes) console.log(`        ${n}`);
  }
  const runs = Array.from({ length: Number(flag("runs", "0")) }, (_, i) => unmoved(b, 1001 + i, who)), same = runs.filter((r) => r.parts === null && r.wrong === 0);
  if (runs.length > 0) console.log(`${same.length === runs.length ? "true " : "FALSE"} the recording changes nothing: ${same.length} of ${runs.length} runs of ${who} the same, act for act, over ${runs.reduce((n, r) => n + r.keys, 0)} keys`);
  if (all.some((p) => !p.ok) || same.length < runs.length) process.exitCode = 1;
}
