// Two things at a time, on trial for one fault: whether they end the play. `bench.ts` weighs one thing at a time and cannot see it.
//
//   node players/pairs.ts --halves people*parts [--how alone|patient|all|real] [--fights handsToYourself,usualChannels] [--seeds 2]
//                         [--pairs coatHooks+luis,hug+coldHands] [--workers 4] [--seconds 900] [--keep file.jsonl] [--show 60]
//   node players/pairs.ts --read file.jsonl [--show 60]
//   node players/pairs.ts --odds davit+coatHooks,agnieszka+cork/own      how early both can have been offered, of 20000 runs dealt
//
// A half is a part (`hug`, `hug/own`), somebody aboard (`luis`) or a kind of place (`davit`). `people*parts` is each of the one with
// each of the other; `parts*parts` each two of them, one twice among them. `parts`, `best` (the 60 that weigh most), `people`, `arms`, or names with commas.
//
// How a fight is fought:
//   alone    only the two act, with the deck she sets out with around them, every other hand idle; no ship ever breaks (its hull is made
//            endless) and the fight goes on for fourteen turns. Her blood is full
//            again after each of the first six, and her wounds are shut once, after the sixth: the pair has come by then, and what follows is its own. What she loses from there on, but for what a
//            ship burns whatever is done, is `sore`, for each turn. Two that hold for ever have none, two that only win fast have.
//   patient  the same, and she looks two turns ahead: she finds habits that pay a turn later.
//   helped   the same, with one Palm and the Great Arm for the two to work with.
//   line     the same, by a line of play that is written down here (LINES), for habits of more turns than two.
//   all      the ship endless, too, and every hand plays (QUICK).
//   real     the fight as it is, every hand plays (QUICK).
//   habit    the fight as it is: the two by the line of play that holds best (tried first on endless ships), then every other hand (QUICK).
//   random   the same, but every other hand does something at random; and
//   idle     the same, but every other hand does nothing. Where these three come out alike there is nothing left to decide.
//
// `same`: the share of what she does in a turn that she did the turn before, by the same hand to the same ship. Each fight is
// fought with the two, with each of them alone and with neither, from the same seed.

import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { PARTS } from "../content/cards.ts";
import { KINDS } from "../content/foes.ts";
import { book } from "../content/index.ts";
import { saves } from "../content/worths.ts";
import type { Door } from "../fight/door.ts";
import { can, copy, Fight, heldBy, type Known, step } from "../fight/engine.ts";
import { player, PLAYERS, value } from "../fight/players.ts";
import type { State } from "../fight/types.ts";
import type { FightDoor } from "../rules/fight-door.ts";
import type { CardInDeck, Way } from "../rules/types.ts";
import { loose } from "../rules/dice.ts";
import { NEVER, roll, type Route, signalsOf, turnsOf } from "../wiki/odds.ts";
import { USUAL } from "../wiki/usual.ts";
import { columns } from "./table.ts";

const door = book.door as FightDoor<State> & Door;
export const k: Known = door.known;

export type How = "alone" | "patient" | "helped" | "line" | "all" | "real" | "habit" | "random" | "idle";
/** `a`, `b`: the halves, "" for none. `sore`: blood lost a turn from the seventh on, but for what a ship burns. `struck`: from when on she lost none. */
export type Fought = {
  readonly how: How; readonly group: string; readonly seed: number; readonly a: string; readonly b: string;
  readonly won: boolean; readonly lost: boolean; readonly turns: number; readonly blood: number; readonly sore: number; readonly same: number; readonly acts: number; readonly did?: readonly string[];
  /** The share of a turn's acts that were done one, two or three turns before as well, whichever is the most: a round of so many turns (`long`). */
  readonly round: number; readonly long: number;
  /** Which of the lines it was. */
  readonly by?: number;
};

const isPart = (h: string): boolean => PARTS[h.split("/")[0] as string] !== undefined;
const isArm = (h: string): boolean => book.arms[h] !== undefined;
const isHalf = (h: string): boolean => h.split("&").every((x) => isPart(x) || isArm(x) || book.people[x] !== undefined);

const LIGHTS = [38, 28, 18];
const ARMS = [5, 6, 7];
/** The fight with these in it, as she would come to it: what she set out with, and as many places and lights as she has by then. */
export function begin(group: string, seed: number, halves: readonly string[]): State {
  const g = book.groups[group];
  if (!g) throw new Error(`there is no fight "${group}"`);
  const { start, rules, foeHits } = book.numbers;
  const card = (h: string, i: number): CardInDeck => { const [id = "", way] = h.split("/"); return { uid: `try${i}`, id, level: way ? 1 : 0, way: (way as Way | undefined) ?? null, from: "start" }; };
  const arms = Array.from({ length: ARMS[g.act - 1] as number }, () => "plain");
  // The places she is given come after those she had.
  halves.filter(isArm).forEach((h, i) => { arms[arms.length - 1 - i] = h; });
  const lights = LIGHTS[g.act - 1] as number;
  return door.start({
    seed, act: g.act, rank: g.rank, group, foes: g.foes, arms, lights, city: g.act === 3 && g.rank === "boss" ? lights : 0,
    deck: [...book.starter.map((id, i): CardInDeck => ({ uid: `u${i}`, id, level: 0, way: null, from: "start" })), ...halves.filter(isPart).map(card)],
    people: halves.filter((h) => book.people[h] !== undefined).map((id) => ({ id, counts: {} })),
    blood: start.blood, bloodMax: start.blood, containers: start.containers, rules: { ...rules, foeHits: rules.foeHits * foeHits.hard }, begins: [], carry: {},
  });
}

const ENDLESS = 4000;
const LONG = 14;
const COME = 6;
/** No wound that lies open grows beyond this until then, or a ship of the third act would have killed her first. */
const SMALL = 6;
/** No ship of theirs will break. */
export const thicken = (s: State): State => {
  const t = copy(s);
  for (const f of t.foes) if (!KINDS[f.kind]?.meek && f.max < ENDLESS) f.hull = f.max = f.max + ENDLESS;
  return t;
};
/** What the ships burn as this turn ends, whatever she does but keep them still. */
const burns = (s: State): number => s.foes.reduce((n, f) => n + (f.still > 0 ? 0 : f.acts.reduce((m, a) => m + (a.t === "graze" ? (a.n ?? 0) : 0), 0)), 0);

// ---------------------------------------------------------------------------
// A player who may use only the two.

/** The hands on trial, and those that were made in this fight. */
let help: readonly string[] = [];
/** The first Palm and the Great Arm of the deck she sets out with. */
const HELP = ["u0", "u9"];
const ours = (s: State): ReadonlySet<string> => new Set(s.arms.filter((a) => a.uid === null || a.uid.startsWith("try") || help.includes(a.uid)).map((a) => a.id));
const dusk = (s: State): number => {
  if (s.over !== null) return value(k, s);
  const f = new Fight(k, copy(s), true);
  f.peek = true;
  f.night();
  return value(k, f.s);
};
/** What she may do with them, as moves of one act or two. */
function moves(s: State): string[][] {
  const f = new Fight(k, s), mine = ours(s), out: string[][] = [];
  const has = (id: string): boolean => mine.has(id) || s.arms.some((a) => mine.has(a.id) && heldBy(a).includes(id));
  const crates = new Set<string>();
  const ribs = [0, 1, 2, 3, 4].filter((r) => f.front(r) === undefined && s.foes.some((x) => x.acts.some((a) => a.rib === r && a.n !== undefined)));
  for (const key of f.keys()) {
    if (key === "end") continue;
    const [verb = "", who = "", to = ""] = key.split(":");
    if (!(who[0] === "q" || (verb === "throw" || verb === "put" ? has(who) : mine.has(who)))) continue;
    if (verb === "put" && !ribs.includes(Number(to))) continue;
    const x = verb === "grab" || verb === "move" ? f.thing(to) : undefined;
    if (x?.home != null) {
      const like = `${who} ${x.n} ${ribs.includes(x.home) ? x.home : ""}`;
      if (crates.has(like)) continue;
      crates.add(like);
    }
    out.push([key]);
    if (verb === "grab") out.push([key, `drop:${who}`]);
    if (verb === "grab" && (x || f.foe(to))) for (const g of s.foes) if (g.id !== to) out.push([key, `throw:${to}:${g.id}`]);
    if (x) for (const r of ribs) if (r !== x.home) out.push([key, `put:${to}:${r}`]);
    if (verb === "grab" && to[0] === "w") for (const g of s.foes) out.push([key, `throw:${to}:${g.id}`]);
  }
  return out;
}
type Plan = { readonly s: State; readonly keys: readonly string[]; readonly v: number };
const does = (from: State, keys: readonly string[]): State | null => {
  let s = from;
  for (const key of keys) {
    if (s.over !== null || !can(k, s, key)) return null;
    s = step(k, s, key, true).state;
  }
  return s;
};
function greedy(from: Plan): Plan {
  let at = from;
  while (at.keys.length < 12 && at.s.over === null) {
    let top: Plan | null = null;
    for (const move of moves(at.s)) {
      const s = does(at.s, move);
      if (s === null) continue;
      const v = dusk(s);
      if (v > (top?.v ?? at.v + 0.01)) top = { s, keys: [...at.keys, ...move], v };
    }
    if (top === null) break;
    at = top;
  }
  return at;
}
/** The hand goes into the place on trial. */
function sits(s: State): string[] {
  const place = s.places.findIndex((p) => p !== "plain");
  const a = place < 0 ? undefined : s.arms.find((x) => ours(s).has(x.id) && x.on === null && x.at !== place);
  return a && !s.arms.some((x) => ours(s).has(x.id) && x.at === place) && can(k, s, `sit:${a.id}:${place}`) ? [`sit:${a.id}:${place}`] : [];
}
export function alone(s: State, patient: boolean): readonly string[] {
  const sit = sits(s), from = sit.length > 0 ? (does(s, sit) as State) : s;
  const at: Plan = { s: from, keys: sit, v: dusk(from) };
  const plain = greedy(at);
  if (!patient) return plain.keys;
  // Every way to begin, played on by greed; each of them without one of its moves; and nothing at all.
  const plans = new Map<string, Plan>([[at.keys.join(), at], [plain.keys.join(), plain]]);
  const first = moves(from).flatMap((move): Plan[] => { const t = does(from, move); return t === null ? [] : [{ s: t, keys: [...sit, ...move], v: dusk(t) }]; }).sort((p, q) => q.v - p.v).slice(0, 14);
  for (const p of first) for (const t of [p, greedy(p)]) plans.set(t.keys.join(), t);
  let [top, most] = [plain, Number.NEGATIVE_INFINITY];
  for (const p of plans.values()) {
    let t = p.s;
    for (let i = 0; i < 2 && t.over === null; i++) {
      t = step(k, t, "end", true).state;
      if (t.over === null) t = greedy({ s: t, keys: [], v: dusk(t) }).s;
    }
    const v = dusk(t);
    if (v > most) [top, most] = [p, v];
  }
  return top.keys;
}

// ---------------------------------------------------------------------------
// Lines of play, written down: what the players above are too short of sight for.

/** `*greatArm`: hers, not one on trial. */
const mineOf = (s: State, half: string): State["arms"][number] | undefined => { if (half[0] === "*") return s.arms.find((a) => a.uid?.startsWith("u") === true && a.card === half.slice(1)); const [id, way] = half.split("/"); return s.arms.find((a) => a.uid?.startsWith("try") === true && a.card === id && (way === undefined || a.way === way)); };
/** The ribs that will be struck, the worst first, and by how much. */
const struck = (s: State): readonly (readonly [number, number])[] => {
  const f = new Fight(k, s), n = [0, 0, 0, 0, 0];
  for (const x of s.foes) if (!f.caught(x) && x.still <= 0) for (const a of x.acts) if (typeof a.rib === "number" && a.n !== undefined && (a.in ?? 0) <= 0) n[a.rib] = (n[a.rib] as number) + a.n;
  return n.map((x, rib) => [rib, x] as const).filter(([, x]) => x > 0).sort((p, q) => q[1] - p[1]);
};
/** Presses what can be pressed of these, each asked of the fight as the one before left it. */
const wishes = (...of: readonly ((s: State) => string | undefined)[]): Line => (from) => {
  let s = from;
  const out: string[] = [];
  for (const wish of of) {
    const key = s.over === null ? wish(s) : undefined;
    if (key === undefined || !can(k, s, key)) continue;
    out.push(key);
    s = step(k, s, key, true).state;
  }
  return out;
};
/** `rests`: a turn on which no hand at all is to act. */
export type Line = ((s: State) => readonly string[]) & { readonly rests?: (s: State) => boolean };
type Aim = "ship" | "container" | "wound" | "middle";
/** One hand goes on a ship, a container or the largest wound and stays. */
const takes = (half: string, aim: Aim) => (s: State): string | undefined => {
  const a = mineOf(s, half);
  if (!a || a.on !== null) return undefined;
  const to = aim === "ship" ? s.foes.filter((f) => !KINDS[f.kind]?.meek).sort((p, q) => q.most - p.most)[0]?.id
    : aim === "middle" ? [s.wounds[2]?.n ? "w2" : "", ...s.things.filter((x) => x.home === 2).map((x) => x.id)].find((id) => id !== "" && can(k, s, `grab:${a.id}:${id}`))
    : aim === "wound" ? s.wounds.map((w, r) => ({ id: `w${r}`, n: w.n })).filter((w) => w.n > 0).sort((p, q) => q.n - p.n)[0]?.id
    : s.things.filter((x) => x.home !== null && can(k, s, `grab:${a.id}:${x.id}`)).sort((p, q) => q.n - p.n)[0]?.id;
  return to === undefined ? undefined : `grab:${a.id}:${to}`;
};
/** What it holds stands where the worst blow comes: that is free, every turn. */
const stands = (half: string) => (s: State): string | undefined => {
  const a = mineOf(s, half), on = a?.on ?? null, [worst] = struck(s);
  return on === null || worst === undefined || (on[0] !== "c" && on[0] !== "f") ? undefined : `put:${on}:${worst[0]}`;
};
/** What it holds goes before a rib that will be struck and has nothing before it, the worst blow first. */
const walls = (half: string) => (s: State): string | undefined => {
  const on = mineOf(s, half)?.on ?? null, f = new Fight(k, s), bare = struck(s).find(([rib]) => f.front(rib) === undefined);
  return on === null || bare === undefined ? undefined : `put:${on}:${bare[0]}`;
};
/** It throws what it holds at the ship that hits hardest. */
const throwsIt = (half: string) => (s: State): string | undefined => {
  const on = mineOf(s, half)?.on ?? null, to = s.foes.filter((f) => !KINDS[f.kind]?.meek && f.id !== on).sort((p, q) => q.most - p.most)[0]?.id;
  return on === null || on[0] === "w" || to === undefined ? undefined : `throw:${on}:${to}`;
};
/** A hand that holds goes straight over to something else: that is one act. */
const goesTo = (half: string, aim: "ship" | "container" | "other") => (s: State): string | undefined => {
  const a = mineOf(s, half);
  if (!a || a.on === null) return undefined;
  const ships = s.foes.filter((f) => !KINDS[f.kind]?.meek && f.id !== a.on).sort((p, q) => q.most - p.most).map((f) => f.id);
  const rest = [...s.wounds.map((_, r) => `w${r}`), ...s.things.filter((x) => x.home !== null).sort((p, q) => q.n - p.n).map((x) => x.id)];
  return (aim === "ship" ? ships : aim === "container" ? rest.slice(5) : rest).map((id) => `move:${a.id}:${id}`).find((key) => can(k, s, key));
};
/** The one hand takes hold of the other. */
const grips = (half: string, other: string) => (s: State): string | undefined => {
  const [a, b] = [mineOf(s, half), mineOf(s, other)];
  return a && b && a !== b && a.on === null && b.on !== null ? `grab:${a.id}:${b.id}` : undefined;
};
const drops = (half: string) => (s: State): string | undefined => { const a = mineOf(s, half); return a?.on ? `drop:${a.id}` : undefined; };
const intoPlace = (half: string) => (s: State): string | undefined => { const a = mineOf(s, half), at = s.places.findIndex((p) => p !== "plain"); return a && at >= 0 && a.at !== at && a.on === null ? `sit:${a.id}:${at}` : undefined; };
/** The lines worth trying for two halves: the best of them stands for the pair. */
export function linesOf(a: string, b: string): Line[] {
  const out: Line[] = [() => []];
  // Copies of one hand, or two of a kind: one at a time on the ship, the next when it is gone; or all of them at once.
  const all = [a, b].flatMap((h) => h.split("&")).filter(isPart);
  if (all.length > 1) out.push((s) => (s.arms.some((x) => x.uid?.startsWith("try") === true && x.on !== null) ? [] : wishes(...all.map((h) => (t: State) => (t.arms.some((x) => x.uid?.startsWith("try") === true && x.on !== null) ? undefined : takes(h, "ship")(t))))(s)), wishes(...all.map((h) => takes(h, "ship"))));
  for (const [p, q] of [[a, b], [b, a]] as const) {
    if (!isPart(q)) continue;
    // Containers left standing, one after another; and containers thrown, one after another. The other half, if it is a hand, keeps to the ship or helps with the wall.
    const wall = [walls(q), drops(q), takes(q, "container"), walls(q), drops(q), takes(q, "container"), walls(q)], cast = [throwsIt(q), takes(q, "container"), throwsIt(q), takes(q, "container")];
    for (const does of [wall, cast]) {
      out.push(wishes(intoPlace(q), ...does));
      if (isPart(p)) out.push(wishes(...does, takes(p, "ship"), stands(p)), wishes(...does, takes(p, "container"), walls(p)), wishes(takes(p, "container"), ...does, grips(p, q)));
    }
    for (const aim of ["ship", "container", "wound", "middle"] as const) {
      const holds = [intoPlace(q), takes(q, aim), ...(aim === "wound" || aim === "middle" ? [] : [stands(q)])];
      out.push(wishes(...holds), wishes(...holds, drops(q)));
      if (isPart(p)) out.push(wishes(...holds, grips(p, q)), wishes(...holds, takes(p, aim), stands(q)));
    }
  }
  // Neither is a hand: then one of the deck she sets out with goes on a ship and stays, or lets go; or nobody does anything.
  if (!isPart(a) && !isPart(b)) for (const hand of ["*greatArm", `*${book.starter[0]}`]) {
    const holds = [intoPlace(hand), takes(hand, "ship"), stands(hand)];
    out.push(wishes(...holds), wishes(...holds, drops(hand)), (s) => (s.turn % 2 === 1 ? [] : wishes(...holds)(s)));
  }
  // Her Great Arm on a ship, one half on the Great Arm, and the other half on that one, or by its side.
  for (const [p, q] of [[a, b], [b, a]] as const) {
    if (!isPart(q)) continue;
    const arm = [takes("*greatArm", "ship"), grips(q, "*greatArm")];
    out.push(wishes(...arm, ...(isPart(p) ? [grips(p, q)] : [])), wishes(...arm, ...(isPart(p) ? [takes(p, "ship")] : [])));
  }
  // The Great Shoulder: its hand acts twice, on the ship and again, or on the ship and then on a container; or her Great Arm lies in it, or holds, and the part holds that one.
  if (a === "crane" || b === "crane") for (const q of all.length > 0 ? all : ["*greatArm", `*${book.starter[0]}`]) {
    const at = intoPlace(q);
    // Away and back, or on it and away: a hand lets go of something each time it goes over.
    for (const off of ["container", "other"] as const) out.push(wishes(at, takes(q, "ship"), goesTo(q, off), goesTo(q, "ship"), stands(q)), wishes(at, takes(q, "ship"), goesTo(q, "ship"), goesTo(q, off), stands(q)), wishes(at, takes(q, "container"), goesTo(q, "ship"), stands(q)));
    for (const p of ["ship", "container", "wound"] as const) for (const then of ["ship", "container", "wound"] as const) {
      out.push(wishes(at, drops(q), takes(q, p), stands(q), drops(q), takes(q, then), stands(q)), wishes(at, takes(q, p), stands(q), drops(q), takes(q, then), stands(q)), wishes(at, takes(q, p), drops(q), takes(q, then), stands(q), drops(q)));
    }
    if (isPart(q)) for (const hand of ["*greatArm", `*${book.starter[0]}`]) out.push(wishes(intoPlace(hand), takes(hand, "ship"), grips(q, hand)), wishes(at, takes(hand, "ship"), grips(q, hand)), wishes(at, takes(hand, "ship"), grips(q, hand), drops(q), grips(q, hand)));
  }
  // Ifeoma keeps the ships still on a turn without an act, never two running: so act on every other one.
  if (a === "ifeoma" || b === "ifeoma") for (const line of out.slice()) {
    for (const odd of [0, 1]) out.push(Object.assign((s: State) => (s.turn % 2 === odd ? line(s) : []), { rests: (s: State) => s.turn % 2 !== odd }));
    // Or whenever the two have nothing to do, if she may.
    out.push(Object.assign((s: State) => line(s), { rests: (s: State) => s.didLast.some((d) => d.verb !== "drop") && line(s).every((key) => key.startsWith("put")) && !s.foes.every((f) => new Fight(k, s).caught(f)) }));
  }
  return out;
}

// ---------------------------------------------------------------------------
// One fight.

/** `line`: a player's own way to play a turn. */
export function fight(how: How, group: string, seed: number, a: string, b: string, line?: Line, tell = false): Fought {
  const endless = how === "alone" || how === "patient" || how === "helped" || how === "line" || how === "all";
  help = how === "helped" ? HELP : [];
  // "x&y" is two hands in one half.
  let s = begin(group, seed, [a, b].flatMap((h) => h.split("&")).filter((h) => h !== ""));
  if (endless) s = thicken(s);
  const next = how === "all" || how === "real" || how === "habit" ? player(k, PLAYERS.QUICK, seed) : null;
  const d = loose(seed * 77 + 5);
  let sore = 0, turns = 0, same = 0, acts = 0, said = new Set<string>();
  const each: ReadonlySet<string>[] = [], rounds = [0, 0, 0];
  const did: string[] = [];
  const most = endless ? LONG : 40;
  while (s.over === null && s.turn <= most) {
    const now = new Set<string>();
    const press = (key: string): void => {
      const [verb = "", who = "", to = ""] = key.split(":");
      const hand = s.arms.find((x) => x.id === who) ?? s.arms.find((x) => heldBy(x).includes(who));
      if (verb !== "put" && verb !== "sit") now.add(`${hand ? `${hand.card}${hand.way ? `/${hand.way}` : ""}` : who} ${verb} ${verb === "drop" ? "" : (s.foes.some((f) => f.id === to) ? to : (to[0] ?? ""))}`);
      s = step(k, s, key, true).state;
    };
    if (how === "habit" || how === "random" || how === "idle") {
      const quiet = line?.rests?.(s) === true;
      if (!quiet) for (const key of line?.(s) ?? []) if (s.over === null && can(k, s, key)) press(key);
      // Bernadette's ship is left to the one hand that holds it: a second hand there would lose it.
      const hers = (to: string): boolean => { const f = s.foes.find((x) => x.id === to), by = s.arms.filter((x) => heldBy(x).includes(to)); return f !== undefined && by.length === 1 && f.memo["lifted"] === by[0]?.id; };
      const spared = (key: string): boolean => { const [verb = "", who = "", to = ""] = key.split(":"), mine = ours(s); return ((verb === "grab" || verb === "move" || verb === "pass") && s.people.some((p) => p.id === "bernadette") && hers(to)) || mine.has(who) || s.arms.some((x) => mine.has(x.id) && heldBy(x).includes(who) && key.startsWith("throw")); };
      if (quiet) { /* Nobody acts. */ }
      else if (next) for (let key = next(s); key !== "end"; key = next(s)) { if (!spared(key)) press(key); }
      else if (how === "random") for (let i = 0; i < 4 && s.over === null; i++) {
        const all = door.legal(s).map((x) => x.key).filter((key) => key !== "end" && !/^(put|sit|drop)/.test(key) && !spared(key));
        if (all.length === 0) break;
        press(all[Math.floor(d() * all.length)] as string);
      }
    } else if (next && !line) for (let key = next(s); key !== "end"; key = next(s)) press(key);
    else for (const key of line ? line(s) : alone(s, how === "patient" || how === "helped")) if (s.over === null && can(k, s, key)) press(key);
    if (s.over !== null) break;
    const [blood, burn, turn] = [s.blood, burns(s), s.turn];
    s = step(k, s, "end", true).state;
    if (tell) did.push(`${turn}: ${[...now].join(", ") || "-"} | blood ${blood} to ${s.blood}, burnt ${burn} | ${s.arms.filter((x) => x.on !== null).map((x) => `${x.card} ${x.grip} on ${x.on}`).join(", ")}`);
    if (turn > COME) {
      sore += Math.max(0, blood - s.blood - burn);
      turns++;
      const all = new Set([...now, ...said]);
      same += all.size === 0 ? 1 : [...now].filter((x) => said.has(x)).length / all.size;
      acts += now.size;
    }
    if (turn > COME) for (const p of [1, 2, 3]) {
      const was = each.at(-p) ?? new Set<string>(), all = new Set([...now, ...was]);
      rounds[p - 1] = (rounds[p - 1] as number) + (all.size === 0 ? 1 : [...now].filter((x) => was.has(x)).length / all.size);
    }
    each.push(now);
    said = now;
    if (endless && s.over === null) {
      s = thicken(s);
      if (turn <= COME) {
        s.blood = s.max;
        for (const [r, w] of s.wounds.entries()) if (!s.arms.some((x) => heldBy(x).includes(`w${r}`))) Object.assign(w, turn < COME ? { n: Math.min(w.n, SMALL) } : { n: 0, was: 0, by: null });
      }
    }
  }
  // Who dies early has lost all she had in the turns she did not see.
  const left = endless && s.over === "lost" ? LONG - COME - turns : 0;
  return {
    how, group, seed, a, b, won: s.over === "won", lost: s.over === "lost", turns: Math.min(s.turn, most), blood: s.blood,
    sore: turns + left === 0 ? 0 : (sore + left * 15) / (turns + left), same: turns === 0 ? 0 : same / turns, round: turns === 0 ? 0 : Math.max(...rounds) / turns, long: rounds.indexOf(Math.max(...rounds)) + 1, acts: turns === 0 ? 0 : acts / turns, ...(tell ? { did } : {}),
  };
}

// ---------------------------------------------------------------------------
// Many.

const every = (id: string): string[] => [id, ...(book.cards[id]?.ways ? [`${id}/own`, `${id}/metal`] : [])];
const fights = (id: string): boolean => (book.people[id] as { fight?: { on: object } } | undefined)?.fight !== undefined;
/** What it saves her in a fight, as it was measured. */
const weighs = (h: string): number => { const [id = "", way] = h.split("/"); return saves(id, (way as Way | undefined) ?? null); };
const named = (what: string): string[] =>
  what === "best" ? named("parts").sort((p, q) => weighs(q) - weighs(p)).slice(0, 60)
  : what === "parts" ? Object.values(PARTS).filter((p) => !p.brief && p.id !== "itStuck").flatMap((p) => every(p.id))
  : what === "people" ? Object.keys(book.people).filter(fights)
  : what === "arms" ? Object.keys(book.arms).filter((a) => a !== "plain")
  : what.split(",").filter(Boolean);
export function pairsOf(say: string): [string, string][] {
  const [p = "", q = ""] = say.split("*");
  const [ps, qs] = [named(p), named(q)];
  const out: [string, string][] = [];
  const seen = new Set<string>();
  for (const a of ps) for (const b of qs) {
    const id = [a, b].sort().join("+");
    if (seen.has(id) || (a === b && !isPart(a))) continue;
    seen.add(id);
    out.push([a, b]);
  }
  return out;
}

/** The fights a line of play is chosen on. */
const TRIED = [["handsToYourself", 101], ["thankYouForWaiting", 102], ["lanesTurnAbout", 103], ["leastSaid", 104], ["lightsOutAtNine", 105]] as const;
const chosen = new Map<string, Line>();
/** The way to play the two that loses least while no ship breaks: one of the lines, or what she thinks of by herself. */
function bestLine(a: string, b: string): Line {
  const id = `${a}+${b}`, had = chosen.get(id);
  if (had) return had;
  const lines: Line[] = [...linesOf(a, b), (s) => alone(s, false)];
  const sore = (line: Line): number => mean(TRIED.map(([group, seed]) => fight("line", group, seed, a, b, line).sore));
  // Of those that lose as little, the one that wins the most real fights: a Great Arm may hold no better than a Palm, and take two places.
  const tried = lines.map((line) => ({ line, v: sore(line) })), least = Math.min(...tried.map((t) => t.v));
  const wins = (line: Line): number => mean(TRIED.map(([group, seed]) => { const f = fight("habit", group, seed, a, b, line); return f.won ? 1 + f.blood / 100 : 0; }));
  const best = tried.filter((t) => t.v <= least + 0.2).map((t) => ({ ...t, w: wins(t.line) })).reduce((p, q) => (q.w > p.w ? q : p)).line;
  chosen.set(id, best);
  return best;
}

type Job = { readonly how: How; readonly tasks: readonly (readonly [string, string])[]; readonly groups: readonly string[]; readonly seeds: readonly number[]; readonly until: number };
function work(job: Job): void {
  for (const seed of job.seeds) for (const [a, b] of job.tasks) for (const group of job.groups) {
    if (Date.now() > job.until) return void parentPort?.postMessage(null);
    const least = (fs: readonly Fought[]): Fought => fs.reduce((p, q) => (q.sore < p.sore ? q : p));
    parentPort?.postMessage(job.how === "line" ? least(linesOf(a, b).map((line, i) => ({ ...fight("line", group, seed, a, b, line), by: i }))) : fight(job.how, group, seed, a, b, job.how === "habit" || job.how === "random" || job.how === "idle" ? bestLine(a, b) : undefined));
  }
  parentPort?.postMessage(null);
}

const mean = (xs: readonly number[]): number => xs.reduce((n, x) => n + x, 0) / Math.max(1, xs.length);
export type Row = { readonly a: string; readonly b: string; readonly n: number; readonly sore: number; readonly half: number; readonly bare: number; readonly held: readonly string[]; readonly same: number; readonly turns: number; readonly won: number; readonly blood: number; readonly acts: number; /** Won and blood left with the better half alone, and with neither. */ readonly alone: readonly [number, number]; readonly none: readonly [number, number] };
/** A ship that never breaks is beaten all the same when another is thrown at it, or by a hand that wins with nothing broken: that is no hold, so it does not count as one. */
/** For each pair: how sore she is with the two, with the better of them alone, with neither; and the fights in which they hold. */
export function rows(all: readonly Fought[]): Row[] {
  const by = new Map<string, Fought[]>();
  for (const f of all) { const id = `${f.a}+${f.b}`; const had = by.get(id); if (had) had.push(f); else by.set(id, [f]); }
  const of = (a: string, b: string): readonly Fought[] => by.get(`${a}+${b}`) ?? by.get(`${b}+${a}`) ?? [];
  const bare = of("", "");
  return [...by.values()].flatMap((fs): Row[] => {
    const { a, b } = fs[0] as Fought;
    if (a === "" || b === "") return [];
    const like = (gs: readonly Fought[]): number => mean(gs.filter((g) => fs.some((f) => f.group === g.group && f.seed === g.seed)).map((g) => g.sore));
    const groups = [...new Set(fs.map((f) => f.group))];
    const real = (gs: readonly Fought[]): readonly [number, number] => { const xs = gs.filter((g) => fs.some((f) => f.group === g.group && f.seed === g.seed)); return [mean(xs.map((x) => Number(x.won))), mean(xs.map((x) => x.blood))]; };
    const [p, q] = [real(of(a, "")), real(of(b, ""))];
    const held = groups.filter((g) => { const x = fs.filter((f) => f.group === g); return x.filter((f) => !f.lost && !f.won && f.sore <= HOLDS).length >= x.length * 0.75; });
    return [{ a, b, n: fs.length, sore: mean(fs.map((f) => f.sore)), half: Math.min(like(of(a, "")), like(of(b, ""))), bare: like(bare), held, same: mean(fs.map((f) => f.same)), turns: mean(fs.map((f) => f.turns)), won: mean(fs.map((f) => Number(f.won))), blood: mean(fs.map((f) => f.blood)), acts: mean(fs.map((f) => f.acts)), alone: p[1] > q[1] ? p : q, none: real(bare) }];
  });
}
/** Blood a turn, beyond the burn, at which nothing is lost to speak of. */
const HOLDS = 0.5;

const nameOf = (h: string): string => { const [id = "", way] = h.split("/"); const p = PARTS[id]; return p ? (way === "own" || way === "metal" ? `${p.name}, ${p[way]?.name ?? ""}` : p.name) : h; };
export function sheet(all: readonly Fought[], show: number): string {
  const list = rows(all).sort((p, q) => q.held.length - p.held.length || p.sore - q.sore);
  const f = (x: number): string => x.toFixed(1);
  return columns([["", "holds in", "sore", "better half", "neither", "same", "acts", "won", "turns", "blood", "half: won, blood", "neither: won, blood", "fights"], ...list.slice(0, show).map((r) => [`${r.a} + ${r.b}  (${nameOf(r.a)} + ${nameOf(r.b)})`, r.held.join(" "), f(r.sore), f(r.half), f(r.bare), `${Math.round(100 * r.same)}%`, f(r.acts), `${Math.round(100 * r.won)}%`, f(r.turns), f(r.blood), ...[r.alone, r.none].map(([w, x]) => `${Math.round(100 * w)}% ${f(x)}`), String(r.n)])]);
}

// ---------------------------------------------------------------------------
// How early.

/** The way the test players go, and the same with quiet water in the first act, for one who looks for what grows. */
const WAYS: Readonly<Record<string, Route>> = {
  usual: USUAL.map((a) => a.stops.flatMap((kind) => (kind === "boss" ? [] : [{ kind }]))),
  // One hard ship in the third act, where the usual way goes past them.
  bold: USUAL.map((a, i) => a.stops.flatMap((kind) => (kind === "boss" ? (i === 2 ? [{ kind: "hard" as const }] : []) : [{ kind }]))),
  quiet: USUAL.map((a, i) => [...(i === 0 ? [{ kind: "quiet" as const }] : []), ...a.stops.flatMap((kind) => (kind === "boss" ? [] : [{ kind }]))]),
};
const DEALT = 20_000;
/** Somebody who only comes back because of a signal: so many acts after the one it stands in. */
const LATER: Readonly<Record<string, readonly [signal: string, acts: number]>> = { usher: ["usher", 2], maud: ["sister", 1], wilf: ["sister", 2] };
/** By the end of each act, the share of runs in which both were offered and could be had; a way wants a dock or quiet water after the part, to grow it in. */
export function odds(pairs: readonly (readonly [string, string])[]): string {
  const out: string[][] = [["", ...Object.keys(WAYS).flatMap((w) => [`${w}, act 1`, "act 2", "act 3"])]];
  const dealt = Object.values(WAYS).map((route) => ({ turns: turnsOf(route), rolls: roll(book, route, { held: 1, containers: book.numbers.start.containers }, DEALT, 7) }));
  for (const [a, b] of pairs) {
    const cells = dealt.flatMap(({ turns, rolls }) => {
      const ends = [1, 2, 3].map((act) => turns.findLastIndex((t) => t.act === act));
      const when = (half: string): ((run: number) => number) => {
        const [id = "", way] = half.split("/"), boss = (book.arms[id] as { boss?: number } | undefined)?.boss, later = LATER[id];
        if (boss !== undefined) return () => ends[boss - 1] as number;
        if (id === "" || (PARTS[id]?.family === "start" && !way)) return () => 0;
        if (later) {
          // Which signal stands at a stop is dealt here: each of an act's is as likely.
          const at = turns.findIndex((t) => t.kind === "signal"), share = 1 / signalsOf(book, 1).length, d = loose(id.length * 31);
          const has = Array.from({ length: DEALT }, () => d() < share);
          return (run) => (has[run] ? (turns.findIndex((t) => t.act === (turns[at]?.act ?? 1) + later[1] && t.kind === "signal")) : NEVER);
        }
        const first = PARTS[id]?.family === "start" ? new Uint8Array(DEALT) : rolls.first(id, true);
        if (!way) return (run) => first[run] as number;
        return (run) => { const from = first[run] as number, i = from === NEVER ? -1 : turns.findIndex((t, j) => j >= from && (t.kind === "port" || t.kind === "quiet")); return i < 0 ? NEVER : i; };
      };
      const [p, q] = [when(a), when(b)];
      const both = Array.from({ length: DEALT }, (_, run) => Math.max(p(run), q(run)));
      return ends.map((end) => `${((100 * both.filter((x) => x <= end).length) / DEALT).toFixed(1)}%`);
    });
    out.push([`${a} + ${b}`, ...cells]);
  }
  return columns(out);
}

const flag = (name: string, or: string): string => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : (process.argv[i + 1] ?? or); };
const read = (file: string): Fought[] => readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Fought);

if (!isMainThread && workerData && "tasks" in (workerData as object)) work(workerData as Job);
else if (import.meta.main && isMainThread) {
  const show = Number(flag("show", "60"));
  if (flag("odds", "") !== "") console.log(odds(flag("odds", "").split(",").map((p) => { const [a = "", b = ""] = p.split("+"); return [a, b]; })));
  else if (flag("read", "") !== "") console.log(sheet(read(flag("read", "")), show));
  else {
    const said = flag("pairs", "");
    const pairs: (readonly [string, string])[] = said !== "" ? said.split(",").map((p) => p.split("+") as [string, string]) : pairsOf(flag("halves", "people*parts"));
    for (const h of new Set(pairs.flat())) if (!isHalf(h)) throw new Error(`there is no part, nobody and no place "${h}"`);
    const halves = [...new Set(pairs.flat())];
    const [from, of] = flag("share", "0/1").split("/").map(Number) as [number, number];
    const tasks = [["", ""] as const, ...halves.map((h) => [h, ""] as const), ...pairs].filter((_, i) => i <= halves.length || i % of === from);
    const how = flag("how", "alone") as How, keep = flag("keep", ""), workers = Number(flag("workers", "4")), first = Number(flag("seed", "1"));
    const groups = flag("fights", "handsToYourself,usualChannels,thankYouForWaiting,lanesTurnAbout").split(",");
    const done = keep !== "" && existsSync(keep) ? read(keep) : [];
    const had = new Set(done.map((f) => `${f.how} ${f.a} ${f.b}`));
    const left = flag("more", "") === "" ? tasks.filter(([a, b]) => !had.has(`${how} ${a} ${b}`)) : tasks;
    const got: Fought[] = done.filter((f) => f.how === how);
    const until = Date.now() + Number(flag("seconds", "900")) * 1000, began = Date.now();
    let lines: string[] = [];
    const flush = (): void => { if (keep !== "" && lines.length > 0) appendFileSync(keep, `${lines.join("\n")}\n`); lines = []; };
    await Promise.all(Array.from({ length: workers }, (_, i) => new Promise<void>((good, bad) => {
      const w = new Worker(fileURLToPath(import.meta.url), { workerData: { how, tasks: left.filter((_, j) => j % workers === i), groups, seeds: Array.from({ length: Number(flag("seeds", "1")) }, (_, j) => first + j), until } satisfies Job });
      w.on("message", (f: Fought | null) => {
        if (f === null) return good();
        got.push(f);
        lines.push(JSON.stringify(f));
        if (lines.length > 200) flush();
      });
      w.once("error", bad);
    })));
    flush();
    console.log(`${got.length} fights in ${Math.round((Date.now() - began) / 1000)} s, ${left.length} of ${tasks.length} to do\n\n${sheet(got, show)}`);
  }
}
