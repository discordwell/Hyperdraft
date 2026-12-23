// Whether the counting is true, on fights made up for it: for each way in which the ledger counts an act given, saved, returned,
// denied or taken (each `book.note` in ledger.ts), a thing that does just that so many times. Each must stand in its own column
// with the right number, and with its rule taken out the number must be nought. The one command runs this first, on the build it
// reads: a build whose engine has changed so that the counting is wrong says so here.
//
//   node proof.ts YARD [--log] [--runs 5 --who TWO]
//
// With --runs, whole runs are played from the same starts with the recording and without it: every key must be the same.

import { type Build, flag, load, pilotOf, type Who } from "./build.ts";
import { type TurnRow, Watch } from "./ledger.ts";
import { playRun } from "./runs.ts";

type Made = { readonly parts?: Record<string, any>; readonly people?: Record<string, any>; readonly foes?: Record<string, any>; readonly deck: readonly string[]; readonly aboard?: readonly string[]; readonly meet?: readonly string[]; readonly places?: number; /** The card that must come first. */ readonly first?: string };
export type Seen = { readonly turns: readonly TurnRow[]; readonly give: number; readonly save: number; readonly return: number; readonly deny: number; readonly take: number; readonly wrong: number; readonly notes: readonly string[] };

const hand = (id: string, grip: number, on: Record<string, unknown>): any => ({ id, name: id, family: "grown", rarity: "common", looks: "arm", grip, places: 1, n: {}, text: "", job: "", on });
/** A ship that strikes once a turn and is never caught by grip, unless it says otherwise. */
const ship = (o: Record<string, unknown> = {}): any => ({ act: 1, hull: 500, pull: 99, wreck: 5, parts: [], n: {}, text: "", plan: () => [{ t: "shot", rib: 4, n: 1 }], ...o });

/** A made-up fight, played by a script for so many turns: before each act it is asked for the next key; null ends the turn. */
export function made(b: Build, o: Made, turns: number, script: (s: any, can: (key: string) => boolean) => string | null, of: string): Seen {
  const known = b.engine.know({ parts: { plain: hand("plain", 3, {}), ...o.parts }, people: o.people ?? {}, places: {}, foes: { ship: ship(), ...o.foes }, name: (id: string) => id });
  const start = (seed: number): any => b.engine.start(known, {
    seed, group: "made", act: 1, rank: "fight", foes: o.meet ?? ["ship", "ship"], deck: o.deck.map((id, i) => ({ uid: `c${i}`, id, way: null })), people: (o.aboard ?? []).map((id) => ({ id, counts: {} })), places: Array.from({ length: o.places ?? o.deck.length }, () => "plain"),
    blood: 400, max: 400, containers: 0, lights: 40, city: 0, hits: 1, begins: [], carry: {},
  });
  let s = start(1);
  for (let seed = 2; o.first !== undefined && s.arms[0].card !== o.first; seed++) s = start(seed);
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
/** The same for the plain hands only. */
const plainly = (s: any, can: (key: string) => boolean, ...keys: readonly string[]): string | null => first({ arms: s.arms.filter((a: any) => a.card === "plain") }, can, ...keys);
const TURNS = 5;
export type Case = { readonly name: string; /** What the build's fight must have for it. */ readonly needs?: string; readonly want: Partial<Record<"give" | "save" | "return" | "deny" | "take", number>>; readonly run: (b: Build, rule: boolean) => Seen };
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
    // Somebody aboard for whom a hand that is left empty hits a ship.
    name: "saves, by words over an empty hand", want: { save: 2 * TURNS },
    run: (b, rule) => made(b, { people: { drives: { n: {}, text: "", on: only({ empty: (c: any, a: any) => { c.hurt(c.s.foes[0], 1, a); } }, rule) } }, aboard: ["drives"], deck: ["plain", "plain"] }, TURNS, () => null, "drives"),
  },
  {
    // It does nothing itself, and hits each time the hand beside it takes hold. That one lets go again, and is a fresh hand the next turn.
    name: "saves, by a part that hits as another hand grabs", want: { save: TURNS },
    run: (b, rule) => made(b, { parts: { joins: hand("joins", 1, only({ otherGrab: (c: any, a: any, _n: any, _b: any, id: string) => { c.hurt(c.foe(id), 2, a); } }, rule)) }, deck: ["joins", "plain"] }, TURNS, (s, can) => plainly(s, can, "grab:*:f1", "drop:*"), "joins"),
  },
  {
    // Somebody aboard for whom a ship that is hit, but not by a squeeze, is squeezed at once by the hand that holds it. One hand holds, the other hits.
    name: "saves, by words that make a hand squeeze once more", want: { save: 2 },
    run: (b, rule) => made(b, {
      parts: { hits: hand("hits", 1, { strikes: () => true, strike: (c: any, a: any, _n: any, id: string) => { c.hurt(c.foe(id), 1, a); } }) },
      people: { shoves: { n: {}, text: "", on: only({ anyHurt: (c: any, _a: any, _n: any, f: any, _x: number, by: any) => { if (by !== "hands") for (const a of c.holders(f.id)) c.squeeze(a); } }, rule) } }, aboard: ["shoves"], deck: ["hits", "plain"],
    }, 2, (s, can) => plainly(s, can, "grab:*:f1") ?? first(s, can, "strike:*:f1"), "shoves"),
  },
  {
    // Somebody aboard who has a line on a ship: it is squeezed with no hand on it.
    name: "saves, by a line that holds with no hand", needs: "moored", want: { save: TURNS },
    run: (b, rule) => made(b, { people: { ties: { n: {}, text: "", on: only({ moors: (_c: any, _a: any, _n: any, f: any) => (f.slot === 0 ? 1 : 0) }, rule) } }, aboard: ["ties"], deck: ["plain"] }, TURNS, () => null, "ties"),
  },
  {
    // Somebody aboard for whom a hand that has let go may act in the same turn. It takes hold in the first, and lets go and takes hold in the next two.
    name: "returns, by words that let a hand act though it has let go", want: { return: 2 },
    run: (b, rule) => made(b, { people: { wakes: { n: {}, text: "", on: only({ letGo: (c: any, a: any) => { if (!a.acted) c.again(a); } }, rule) } }, aboard: ["wakes"], deck: ["plain"] }, 3, (s, can) => (s.did.length === 0 ? first(s, can, "drop:*") : null) ?? first(s, can, "grab:*:f1"), "wakes"),
  },
  {
    // One that has its full grip back as it lets go. It holds for one turn's end, and lets go in the next turn.
    name: "returns, by words that give the grip back", want: { return: 2 },
    run: (b, rule) => made(b, { parts: { rests: hand("rests", 3, only({ letGo: (c: any, a: any) => { c.refresh(a); } }, rule)) }, deck: ["rests"] }, 4, (s, can) => (s.turn % 2 === 0 ? first(s, can, "drop:*") : first(s, can, "grab:*:f1")), "rests"),
  },
  {
    // Somebody aboard with whom she has a place more than three. All four hands take hold.
    name: "gives, by a place more", want: { give: 2 },
    run: (b, rule) => made(b, { people: { widens: { n: {}, text: "", on: only({ room: (_c: any, _a: any, _n: any, r: number) => r + 1 }, rule) } }, aboard: ["widens"], deck: ["plain", "plain", "plain", "plain"], places: 3 }, 2, (s, can) => first(s, can, "grab:*:f1"), "widens"),
  },
  {
    // It brings another hand as it takes hold, and that one acts in the same turn.
    name: "gives, by a hand that comes in the turn", want: { give: 1 },
    run: (b, rule) => made(b, { parts: { calls: hand("calls", 3, only({ grab: (c: any) => { c.draw(1); } }, rule)) }, deck: ["calls", "plain", "plain"], places: 2, first: "calls" }, 1, (s, can) => first(s, can, "grab:*:f1"), "calls"),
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
    // Somebody aboard for whom any hand has the ship it holds: the first ship is held, and by its grip nobody could catch it.
    name: "denies, a ship caught by words alone", want: { deny: TURNS },
    run: (b, rule) => made(b, { people: { lifts: { n: {}, text: "", on: only({ catches: () => true }, rule) } }, aboard: ["lifts"], deck: ["plain"] }, TURNS, (s, can) => first(s, can, "grab:*:f1"), "lifts"),
  },
  {
    // It takes a ship's pull away as it takes hold, for good: a hand of its grip has it from then on. That is work beside its squeeze, and its one act pays for one of the two.
    name: "denies, a ship made weak enough to catch", want: { deny: 3, save: 1 },
    run: (b, rule) => made(b, { parts: { loosens: hand("loosens", 3, only({ grab: (c: any, _a: any, _n: any, id: string) => { c.pull(c.foe(id), -98); } }, rule)) }, deck: ["loosens"] }, 3, (s, can) => first(s, can, "grab:*:f1"), "loosens"),
  },
  {
    // It breaks a ship as it takes hold, before that has fired: one act of one ship.
    name: "denies, a ship broken by words before it acts", want: { deny: 1 },
    run: (b, rule) => made(b, { parts: { breaks: hand("breaks", 3, only({ grab: (c: any, a: any, _n: any, id: string) => { c.hurt(c.foe(id), 500, a); } }, rule)) }, deck: ["breaks"] }, 1, (s, can) => first(s, can, "grab:*:f1"), "breaks"),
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
  return CASES.filter((c) => c.needs === undefined || c.needs in b.engine.Fight.prototype).flatMap((c) => [true, false].filter((rule) => rule || Object.keys(c.want).length > 0).map((rule): Told => {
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
