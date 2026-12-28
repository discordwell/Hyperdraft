// What the page says of a turn (mechanics/train/forecast.ts), held to what the engine then does: every number of a reading
// against core's own step of the same end on the real fight, whose draw pile and seed the reading never saw. ahead.test.ts
// holds it so on many turns of every fight; a card's, a fitting's or a foe's own test holds one turn with `endsAsSaid`, one
// card with `playsAsSaid`.

import { expect } from "vitest";
import type { Game, GameEvent, GameState, LogEntry } from "../../../../packages/core/src/index.ts";
import { legalAction, step } from "../../../../packages/core/src/index.ts";
import { flat } from "../../../../packages/sim/src/index.ts";
import type { Falls, Gone, PlayNow, TurnAhead } from "../../mechanics/train/forecast.ts";
import { playAhead, turnAhead } from "../../mechanics/train/forecast.ts";
import type { AshState } from "../../mechanics/types.ts";
import { ASH, TRAIN } from "../../mechanics/types.ts";
import { trainOf } from "../../players/record.ts";

export { flat };
export const encOf = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc : null);
const ashOf = (s: GameState): AshState | null => (encOf(s)?.mech?.[ASH] ?? null) as unknown as AshState | null;

/**
 * The carriages an end of the turn burned up, in order, with the foes that fell as each went: before the Cinders in the
 * hand burn. `clear`: false where the events do not say which Cinder was the first of those, for a carriage burned one of
 * its own as it went.
 */
function burnsOf(events: readonly LogEntry[]) {
  const told = events.filter((b) => "block" in b && b.block === "endTurn").flatMap((b) => flat([b]));
  const mech = (x: GameEvent, ev: string): boolean => x.e === "mech" && x.by === TRAIN && x.ev === ev;
  const last = told.findLastIndex((x) => mech(x, "burnUp"));
  const cinders = told.flatMap((x, i) => (i > last && mech(x, "burned") ? [i] : []));
  const held = told.flatMap((x) => (x.e === "mech" && mech(x, "held") ? [x.n] : []))[0] ?? 0;
  const gone: { card: number; flatcar: number; fells: number[] }[] = [];
  for (const x of told.slice(0, held > 0 ? cinders[0] : undefined)) {
    if (x.e === "mech" && mech(x, "burnUp")) gone.push({ card: x.about!.card as number, flatcar: x.about!.block! + 1, fells: [] });
    if (x.e === "defeated") gone.at(-1)?.fells.push(x.enemy as number);
  }
  return { gone, clear: cinders.length === held };
}

/** The words the train tells the loss of a carriage by, its card thrown away. */
const LOST: ReadonlySet<string> = new Set(["loose", "saved", "pull", "tip", "cut", "kick"]);
/** The cards of the carriages the foes destroyed in their acts, in order. */
const lostIn = (xs: readonly LogEntry[]): number[] =>
  xs.flatMap((x) => (!("block" in x) ? [] : x.block !== "enemyAct" ? lostIn(x.children) : flat(x.children).flatMap((e) => (e.e === "mech" && e.by === TRAIN && LOST.has(e.ev) ? [e.about!.card as number] : []))));

/** What each foe's act told, in the order they acted. */
const actsIn = (xs: readonly LogEntry[]): (readonly GameEvent[])[] => xs.flatMap((x) => (!("block" in x) ? [] : x.block === "enemyAct" ? [flat(x.children)] : actsIn(x.children)));

/** The Cinders the lever's own Highball dropped, told right after it and in no carriage's block. */
function droppedIn(events: readonly LogEntry[]): number {
  const told = events.flatMap((b) => ("block" in b && b.block === "endTurn" ? b.children : []));
  const lever = told.findIndex((x) => "e" in x && x.e === "mech" && x.by === TRAIN && x.ev === "highball");
  const next = told[lever + 1];
  return lever >= 0 && next !== undefined && "e" in next && next.e === "mech" && next.by === ASH && next.ev === "dropped" ? next.n : 0;
}

/** What the engine did with the same end: the health of each foe that stood, Daisy's as the fight left it, and the counts. */
export function done(game: Game, before: GameState, payload: string) {
  const r = step(game, before, { t: "endTurn", payload });
  if (!r.ok) throw new Error(`the engine refuses endTurn:${payload}`);
  /** The events in order, "foes" where their turn begins and "act" where one of them begins to act. */
  const told = (xs: readonly LogEntry[]): (GameEvent | "act" | "foes")[] => xs.flatMap((x) => ("block" in x ? [...(x.block === "enemyAct" ? ["act" as const] : x.block === "enemyTurn" ? ["foes" as const] : []), ...told(x.children)] : [x]));
  const all = told(r.events);
  const end = all.findIndex((e) => typeof e !== "string" && e.e === "encounterEnded");
  const fightEvents = end < 0 ? all : all.slice(0, end);
  const hp = new Map(encOf(before)!.enemies.map((e) => [e.uid as number, e.hp]));
  let daisy = before.run.hp;
  let stands: number | null = null;
  /** The foes still to act: a block each, in board order, none for one just in, one that has moved or one that has fallen. */
  const row = encOf(before)!.enemies.filter((e) => !e.justIn && e.moved !== true).map((e) => e.uid as number);
  /** The one told to move out of the foes' turn, before a Highball or before it falls, whose block comes next. */
  let early: number | null = null;
  let freed: number | null = null;
  /** How many wait behind the foes after the last that leapt in; null where none did. */
  let waits: number | null = null;
  const acted = new Set<number>();
  const felled = new Map<number, Falls>();
  /** Whether the herd has been spared: who goes after that rides with her, and nobody felled it. */
  let rides = false;
  const came = new Map<number, number>();
  /** The damage her side has dealt the foes so far, whoever came in among them: not what the Town pays of its own health, and no less for what a foe gives back. */
  let damage = 0;
  /** As the foes begin to act, or the fight is over: that, and Daisy's Block; and how many carriages the lever set alight. */
  const by = { damage: 0, block: encOf(before)!.player.block };
  /** Her Block that went on the hits of those who moved in her turn. */
  let met = 0;
  /** What the hits on her came to in all, and what of it her Block took. */
  const hits = { all: 0, blocked: 0 };
  let theirs = false;
  let lit = 0;
  /** The cards that came up from her next turn's start on, and whether a full hand ended a draw there. */
  let drew: { readonly n: number; readonly full: boolean } | null = null;
  /** Whether a foe bursts or a bet of hers is met, its loss told next. */
  let bursting = false;
  for (const e of fightEvents) {
    if (e === "foes") {
      theirs = true;
      by.damage = damage;
      continue;
    }
    if (e !== "act" && e.e === "hit" && e.target.unit === "player") [hits.all, hits.blocked] = [hits.all + e.amount, hits.blocked + e.absorbed];
    if (e !== "act" && !theirs) {
      if (e.e === "block" && e.unit.unit === "player") by.block = e.after;
      if (e.e === "hit" && e.target.unit === "player") met += e.absorbed;
      if (e.e === "mech" && e.by === TRAIN && e.ev === "wide") lit = e.n;
    }
    if (e === "act") {
      if (early !== null) {
        acted.add(early);
        if (row.includes(early)) row.splice(row.indexOf(early), 1);
      } else {
        while (row.length > 0 && (hp.get(row[0]!) ?? came.get(row[0]!)) === 0) row.shift();
        if (row.length > 0) acted.add(row.shift()!);
      }
      early = null;
      continue;
    }
    if (e.e === "mech" && e.by === TRAIN && (e.ev === "quick" || e.ev === "parting")) early = e.about!.foe as number;
    if (e.e === "turnStarted") drew = { n: 0, full: false };
    if (drew !== null && e.e === "handFull") drew = { ...drew, full: true };
    if (drew !== null && e.e === "cardMoved" && e.to === "hand" && (e.from === "window" || e.from === "unseen")) drew = { ...drew, n: drew.n + 1 };
    if (e.e === "hp" && e.unit.unit === "player") daisy = Math.max(0, e.after);
    if (e.e === "mech" && e.ev === "standsUp") stands = e.n;
    // What it loses as it bursts, her Cinders do; and what a met bet costs it, the damage that met it.
    if (e.e === "hp" && e.unit.unit === "enemy" && e.delta < 0 && (e.by?.src !== "enemy" || bursting)) damage -= e.delta;
    bursting = e.e === "mech" && e.by === TRAIN && (e.ev === "bursts" || e.ev === "betMet");
    if (e.e === "hp" && e.unit.unit === "enemy" && hp.has(e.unit.uid as number)) hp.set(e.unit.uid as number, Math.max(0, e.after));
    if (e.e === "arrived") {
      came.set(e.enemy as number, e.hp);
      // One that leaps into the place of one that fell acts there.
      if (freed !== null && row.includes(freed)) row[row.indexOf(freed)] = e.enemy as number;
      freed = null;
    }
    if (e.e === "mech" && e.by === TRAIN && e.ev === "leaps") [freed, waits] = [e.about!.foe as number, e.n];
    if (e.e === "hp" && e.unit.unit === "enemy" && came.has(e.unit.uid as number)) came.set(e.unit.uid as number, Math.max(0, e.after));
    if (e.e === "defeated" && came.has(e.enemy as number)) came.set(e.enemy as number, 0);
    if (e.e === "mech" && e.by === TRAIN && e.ev === "spared") rides = true;
    if (e.e === "defeated" && rides && e.how === "fled") felled.set(e.enemy as number, "spared");
    else if (e.e === "defeated" && hp.has(e.enemy as number)) {
      hp.set(e.enemy as number, 0);
      felled.set(e.enemy as number, !acted.has(e.enemy as number) ? "before" : e.how === "fled" ? "leaves" : "after");
    }
  }
  if (!theirs) by.damage = damage;
  const after = encOf(r.state);
  const ended = all[end];
  const result = typeof ended === "object" && ended.e === "encounterEnded" ? ended.result : null;
  return { events: r.events, state: r.state, by, met, hits, damage, lit, drew, lost: lostIn(r.events), hp, felled, came, waits, daisy, stands, heat: trainOf(r.state)?.heat ?? null, drag: trainOf(r.state)?.drag ?? null, cinders: after === null ? null : (ashOf(r.state)?.thrown ?? 0) - (ashOf(before)?.thrown ?? 0), won: result === "victory", falls: result === "loss" };
}

/** Holds a reading to what was done; returns whether every number of it was sure. */
export function hold(where: string, a: TurnAhead, d: ReturnType<typeof done>): boolean {
  let sure = a.daisy.sure && a.heat.sure;
  for (const [uid, f] of Object.entries(a.foes)) {
    const hp = d.hp.get(Number(uid));
    if (hp === undefined) {
      // The card played first felled it, or one nobody knew that it coupled did.
      if (f.sure) expect(f, `${where}: foe ${uid}`).toEqual({ n: 0, sure: true, falls: "before" });
      continue;
    }
    if (f.sure) expect(`${where}: foe ${uid} ${hp} ${d.felled.get(Number(uid)) ?? "stands"}`).toBe(`${where}: foe ${uid} ${f.n} ${f.falls ?? "stands"}`);
    else {
      expect(hp, `${where}: foe ${uid} at most ${f.n}`).toBeLessThanOrEqual(f.n);
      // A player by hand, 28 December: "≤0" on a foe's plate, and no skull.
      expect(f.n, `${where}: foe ${uid} has none left and is not said to fall`).toBeGreaterThan(0);
    }
    sure &&= f.sure;
  }
  // One draw's number, or the least of what the draws played come to.
  const gains = (at: "foes" | "next", k: "damage" | "block"): { readonly n: number; readonly sure: boolean } => {
    const ns = a.gains.on.map((x) => x[at][k]);
    return { n: Math.min(...ns), sure: a.gains.sure[at] && ns.every((n) => n === ns[0]) };
  };
  for (const [k, n] of Object.entries(d.by) as ["damage" | "block", number][]) {
    const f = gains("foes", k);
    if (f.sure) expect(`${where}: by the foes' turn ${k} ${n}`).toBe(`${where}: by the foes' turn ${k} ${f.n}`);
    else expect(n, `${where}: by the foes' turn ${k} at least ${f.n}`).toBeGreaterThanOrEqual(f.n);
  }
  if (gains("next", "damage").sure) expect(`${where}: by the next turn damage ${d.damage}`).toBe(`${where}: by the next turn damage ${gains("next", "damage").n}`);
  expect(`${where}: set alight ${d.lit}`).toBe(`${where}: set alight ${a.lit}`);
  // The status a foe's move ends by giving it, by what it had then: no more stands on its sign than comes. Where she falls,
  // a Cinder nobody saw being drawn may have her fall one foe sooner, and the others never move.
  const acts = actsIn(d.events);
  if (sure && !d.falls) for (const [i, x] of a.acts.entries()) {
    const gains = acts[i]!.flatMap((e) => (e.e === "status" && e.unit.unit === "enemy" && (e.unit.uid as number) === x.foe ? [e.delta] : []));
    expect(`${where}: foe ${x.foe} gains ${gains.at(-1) ?? 0}`).toBe(`${where}: foe ${x.foe} gains ${x.grows?.n ?? 0}`);
    const sung = acts[i]!.flatMap((e) => (e.e === "mech" && e.by === TRAIN && e.ev === "sung" ? [e.n] : []));
    expect(`${where}: its song brings foe ${x.foe} back to ${sung}`).toBe(`${where}: its song brings foe ${x.foe} back to ${x.sung ?? ""}`);
  }
  if (sure) expect(`${where}: the lever drops ${droppedIn(d.events)}`).toBe(`${where}: the lever drops ${a.drops}`);
  // One that came in by the card played first stood there as the turn was ended, and is said by the same health there.
  const arrives = a.arrives.filter((x) => !d.hp.has(x.foe));
  for (const x of a.arrives) if (!arrives.includes(x)) expect(`${where}: foe ${x.foe}, just in, ${x.hp}`).toBe(`${where}: foe ${x.foe}, just in, ${a.foes[String(x.foe)]!.n}`);
  if (sure && arrives.every((x) => x.sure)) expect(`${where}: came ${JSON.stringify([...d.came])}`).toBe(`${where}: came ${JSON.stringify(arrives.map((x) => [x.foe, x.hp]))}`);
  if (a.behind !== null && d.waits !== null) expect(`${where}: ${d.waits} still wait behind`).toBe(`${where}: ${a.behind} still wait behind`);
  for (const x of arrives) if (!x.sure && d.came.has(x.foe)) expect(d.came.get(x.foe), `${where}: foe ${x.foe}, just in, at most ${x.hp}`).toBeLessThanOrEqual(x.hp);
  if (a.daisy.sure) expect(`${where}: Daisy ${d.daisy}, stood up with ${d.stands}`).toBe(`${where}: Daisy ${a.daisy.n}, stood up with ${a.daisy.stands?.n ?? null}`);
  else expect(d.daisy, `${where}: Daisy at most ${a.daisy.n}`).toBeLessThanOrEqual(a.daisy.n);
  if (sure && !d.falls) expect(`${where}: hits ${d.hits.all}, blocked ${d.hits.blocked}`).toBe(`${where}: hits ${a.daisy.hits}, blocked ${a.daisy.blocked}`);
  expect(`${where}: falls ${d.falls}`).toBe(`${where}: falls ${a.daisy.sure ? a.daisy.falls : d.falls}`);
  if (a.daisy.sure) expect(`${where}: won ${d.won}`).toBe(`${where}: won ${a.won || (d.won && !sure)}`);
  // What comes up to a hand that is kept.
  const { drawn } = a.next;
  if (drawn !== null && d.drew !== null && !d.won && !d.falls) {
    if (drawn.sure) expect(`${where}: draws ${d.drew.n}, full ${d.drew.full}`).toBe(`${where}: draws ${drawn.n}, full ${drawn.full}`);
    else expect(d.drew.n, `${where}: draws at least ${drawn.n}`).toBeGreaterThanOrEqual(drawn.n);
  }
  const all = flat(d.events);
  const trains = (ev: string, from = 0) => all.slice(from).flatMap((e) => (e.e === "mech" && e.by === TRAIN && e.ev === ev ? [e] : []));
  if (sure) expect(`${where}: hires ${trains("hire").map((e) => `${e.about!.foe} for ${e.n}`)}`).toBe(`${where}: hires ${a.hires.map((h) => `${h.foe} for ${h.blow}`).slice(-trains("hire").length || a.hires.length)}`);
  if (sure && d.heat !== null && !d.won && !d.falls) {
    const from = all.findIndex((e) => e.e === "turnStarted");
    expect(`${where}: starts with ${trains("run", from).length} passes, no hand ${trains("noHand", from).length}`).toBe(`${where}: starts with ${a.starts.passes} passes, no hand ${a.starts.hand ? 0 : 1}`);
  }
  if (d.heat !== null && !d.won) {
    if (a.heat.sure) expect(`${where}: heat ${d.heat}`).toBe(`${where}: heat ${a.heat.n}`);
    if (sure) expect(`${where}: loses ${d.lost}`).toBe(`${where}: loses ${a.acts.flatMap((x) => x.loses)}`);
    // Read on several draws, it may hang on the Cinders that come up, which it does not say: no card of the pack lays Drag for one.
    if (sure && a.gains.on.length === 1) expect(`${where}: drag ${d.drag}`).toBe(`${where}: drag ${a.drag}`);
    if (a.cinders.sure) expect(`${where}: cinders ${d.cinders}`).toBe(`${where}: cinders ${a.cinders.n}`);
  }
  return sure;
}

/** Holds which of the carriages that burned up have their card come back to the hand as the turn after starts: a full hand takes no more. */
function heldBack(game: Game, where: string, burned: readonly Gone[], after: GameState, events: readonly LogEntry[]): void {
  if (!burned.every((g) => g.sure)) return;
  const back = flat(events).flatMap((e) => (e.e === "mech" && e.by === TRAIN && e.ev === "returned" ? [e.about!.card as number] : []));
  const full = encOf(after)!.piles.hand.length >= game.content.economy.handCap;
  for (const g of burned) if (!full || !g.back) expect(`${g.card} back ${back.includes(g.card)}`, where).toBe(`${g.card} back ${g.back}`);
}

/** Holds what a reading says of the fires, and of each foe a turn later, to this end and, the fight still on, to the next one with nothing done in it. Returns how many carriages it saw burn up as the next turn ended. */
export function holdFire(game: Game, where: string, a: TurnAhead, d: ReturnType<typeof done>): number {
  const at = (when: "this" | "next") => (a.fire?.gone ?? []).filter((g) => g.at === when);
  const now = burnsOf(d.events);
  if (now.clear && at("this").every((g) => g.sure)) expect(now.gone, `${where}: burns up`).toEqual(at("this").map(({ card: c, flatcar, fells }) => ({ card: c, flatcar, fells })));
  if (encOf(d.state) === null || encOf(d.state)!.pending !== null) return 0;
  heldBack(game, where, at("this"), d.state, d.events);
  const r = step(game, d.state, { t: "endTurn", payload: "" });
  if (!r.ok) throw new Error(`${where}: the engine refuses the plain end after it`);
  // The Boiler can fell Daisy before the fires count.
  if (r.state.screen.screen === "over" && !r.events.some((b) => b.block === "enemyTurn")) return 0;
  const then = done(game, d.state, "");
  // Where she falls in it, the page speaks of a turn that never comes.
  if (!then.falls)
    for (const [uid, f] of Object.entries(a.fire?.foes ?? {})) {
      const n = then.hp.get(Number(uid)) ?? then.came.get(Number(uid)) ?? 0;
      if (f.sure) expect(`${where}: foe ${uid} after the next turn ${n}`).toBe(`${where}: foe ${uid} after the next turn ${f.n}`);
      else expect(n, `${where}: foe ${uid} at most ${f.n} after the next turn`).toBeLessThanOrEqual(f.n);
    }
  const { gone, clear } = burnsOf(r.events);
  if (!clear) return gone.length;
  // A card off the draw pile may set one alight, or put one out.
  if (at("next").every((g) => g.sure) && a.heat.sure) expect(gone.map((g) => [g.card, g.flatcar]), `${where}: burns up a turn later`).toEqual(at("next").map((g) => [g.card, g.flatcar]));
  if (at("next").every((g) => g.sure)) for (const g of at("next")) expect(gone.find((o) => o.card === g.card)?.fells.filter((uid) => a.fire!.foes![String(uid)]?.sure), `${where}: fells`).toEqual(g.fells);
  if (encOf(r.state) !== null && encOf(r.state)!.pending === null) heldBack(game, `${where}, a turn later`, at("next"), r.state, r.events);
  return gone.length;
}

/** Holds what a reading says a card does now to what playing it did. */
export function holdNow(where: string, now: PlayNow, before: GameState, events: readonly LogEntry[]): void {
  const hp = new Map(encOf(before)!.enemies.map((e) => [String(e.uid), e.hp]));
  const left = new Map(hp);
  let block = encOf(before)!.player.block;
  for (const e of flat(events)) {
    // One that comes in by the card may be hit by it too.
    if (e.e === "arrived") for (const of of [hp, left]) of.set(String(e.enemy), e.hp);
    if (e.e === "hp" && e.unit.unit === "enemy") left.set(String(e.unit.uid), Math.max(0, e.after));
    if (e.e === "block" && e.unit.unit === "player") block = e.after;
  }
  // Who is hit, for something or for nothing, has a number.
  for (const e of flat(events)) if (e.e === "hit" && e.target.unit === "enemy") expect(Object.keys(now.foes), `${where}: hit`).toContain(String(e.target.uid));
  for (const [uid, n] of left) {
    const f = now.foes[uid];
    if (f === undefined) expect(n, `${where}: foe ${uid} is not hit`).toBe(hp.get(uid));
    else if (f.sure) expect([n, f.took], `${where}: foe ${uid}`).toEqual([f.n, hp.get(uid)! - n]);
    else expect([n <= f.n, hp.get(uid)! - n >= f.took], `${where}: foe ${uid} at most ${f.n}, for ${f.took} or more`).toEqual([true, true]);
  }
  if (now.block.sure) expect(block, `${where}: Block`).toBe(now.block.n);
}

/** Holds what was said of an end of the turn to what it did, and of the turn after to a plain end after it. Returns the fight as the next turn starts. */
export function keeps(game: Game, said: TurnAhead, s: GameState, payload: string): GameState {
  const d = done(game, s, payload);
  hold(`endTurn:${payload}`, said, d);
  holdFire(game, `endTurn:${payload}`, said, d);
  return d.state;
}

/** Ends the turn, and holds everything the page said of it to what it did. Returns what was said, and the fight as the next turn starts. */
export function endsAsSaid(game: Game, s: GameState, payload = ""): { readonly said: TurnAhead; readonly state: GameState } {
  const said = turnAhead(game, s, payload);
  if (said === null) throw new Error(`the page says nothing of endTurn:${payload}, which the train refuses`);
  return { said, state: keeps(game, said, s, payload) };
}

/** Plays a card (`play:12`, `play:12:e3`), and holds what the page said of it, and of a plain end after it, to what each did. Returns the fight with the card played. */
export function playsAsSaid(game: Game, s: GameState, key: string): GameState {
  const said = playAhead(game, s, key, "");
  const l = legalAction(game, s, key);
  const r = l === null ? null : step(game, s, l.action);
  if (said === null || r === null || !r.ok) throw new Error(`${key} is refused`);
  holdNow(key, said.now, s, r.events);
  if (encOf(r.state) === null) return r.state;
  // One the card brought in and felled too is told of with the card, and is not there as the turn ends.
  const [came, fell] = (["arrived", "defeated"] as const).map((k) => flat(r.events).flatMap((e) => (e.e === k ? [e.enemy as number] : []))) as [number[], number[]];
  const both = came.filter((uid) => fell.includes(uid));
  const [gone, arrives] = [said.arrives.filter((x) => both.includes(x.foe)), said.arrives.filter((x) => !both.includes(x.foe))];
  expect(gone.map((x) => [x.foe, x.hp, x.falls]), `${key}: came in and fell`).toEqual(both.map((uid) => [uid, 0, "before"]));
  keeps(game, { ...said, arrives }, r.state, "");
  return r.state;
}
