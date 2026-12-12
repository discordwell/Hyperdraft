// The press and the turn's two other rules (synthesis 2.4 to 2.6; promises 3 to 9, 24, 25): pure functions of the pen's
// state, the door's setting and a port (types.ts `PressPort`). They read and write the fight only through the port, so
// the pen module gives them core's verbs and the tests a fake room. Owned by the T4 unit "press".
//
// The pen's events, as the press and the rattle emit them (the narration words them, the risk module hears them, and
// `endTurnPlan` carries the same ones, since it runs this code):
// - `ran` (about a thing, n what it pushes with as it goes in); `lured` (about a thing, n what it took of the pot);
// - `locked` (n the heads behind the door at a hundred days); `shut` (n the heads of the cell: one a cell, on a lock too);
// - `burst` (n the things let out); `held` (about a thing, n 1); `short` (n the things in a short pen that does not
//   burst, under The One with the High Ceiling: none is held, each keeps its move);
// - `rattled` (about a thing, n the bars it took); `chalked` (n the days on the door after the chalk);
// - `walked` (n the things that walk out of a pen with no bars under The One with the High Ceiling);
// - `scared` (n the Fright the scarecrow gives each loose thing at a turn's start). A lock is `locked` alone: the cell it
//   makes is not told again as `shut`.
// Where sim.py and the words differ on a case the words leave open, this follows sim.py and says so.

import { idiv } from "../../../../packages/core/src/index.ts";
import type { Cell, Door, PenState, PenTuning, PressFn, PressPort, PressRules, ThingView } from "../types.ts";
import { key } from "../types.ts";
import { frighten, panicOf, pushInside, pushOf, shaken } from "./fright.ts";

/** What the pen's bars hold at a press: its bars, and in the count-up variant a bar for every `t.countUpEvery` days on its door, which the rattle cannot take (4.2). */
export function holdsOf(pen: PenState, t: PenTuning): number {
  return pen.bars + (t.hundredDays === "count-up" ? idiv(pen.days, t.countUpEvery) : 0);
}

/** One thing the run takes in: its uid, and what it was short of its nerve (0 for one that reached it). */
export type Runner = { readonly uid: number; readonly short: number };

/**
 * Who runs at the press, in the order they go in (2.4 step 1): every loose thing at its nerve, then those the pot
 * covers, nearest first, each paying what it was short by out of what is left (under `t.pot` "taken"; under "stays"
 * the pot counts whole toward every nerve and nothing is spent). sim.py's `bolters`: one sort by nerve less Fright,
 * so the things past their nerve go first, most panicked first, and the pot stops at the first thing it cannot cover.
 * The Porter is never frightened and wants no prize; he is not among them.
 */
export function runners(pen: PenState, things: readonly ThingView[], t: PenTuning): Runner[] {
  const loose = things.filter((x) => !x.porter && !pen.inside.includes(x.uid));
  const order = [...loose].sort((a, b) => a.nerve - a.fright - (b.nerve - b.fright));
  const shortOf = (x: ThingView): number => Math.max(0, x.nerve - x.fright);
  if (t.pot === "stays") return order.filter((x) => x.fright + pen.pot >= x.nerve).map((x) => ({ uid: x.uid, short: shortOf(x) }));
  const out: Runner[] = [];
  let left = pen.pot;
  for (const x of order) {
    const short = shortOf(x);
    if (short > left) break;
    left -= short;
    out.push({ uid: x.uid, short });
  }
  return out;
}

const viewOf = (port: PressPort, uid: number): ThingView => {
  const x = port.things().find((v) => v.uid === uid);
  if (x === undefined) throw new Error(`the pen: no thing ${uid} on the board`);
  return x;
};

/**
 * The pen bursts (2.4 step 3; the Porter's *After you*, 10.4): its bars go, and everything in it is out, riled for the
 * things' turn, its share of the prize spent. By `t.burst`: "half", each falls to half its nerve, its panic gone;
 * "braver", the port cannot raise a nerve, so each falls to a quarter of it, three quarters from running again, as
 * sim.py's nerve a quarter higher at half of the old one; "stays", each keeps its Fright, panic and all; "spent", each
 * loses its panic and stays at its nerve (T7 r4's probe arm, LN156). A thing already under that keeps its Fright
 * (sim.py's `min`). The pack plays "half" since T7 r4 (tuning.ts). Emits `burst` (n the things let out) and returns them.
 *
 * Each burst of a fight costs more than the last, without limit (T5 r4 S21, LN43): the k-th lets what it holds out
 * riled by k halves of its shown hit, half again as hard at the first, twice as hard at the second. Under "stays" a
 * burst keeps the Fright, so a push past every bar a hand can raise bursts at every press; with the same riled hit each
 * time, a deck whose Block covered it could neither cage nor fall, and the fight never ended (Cell Nine, Hard seed
 * 1001515). Growing hits end it: a deck that cannot cage loses. Making what bursts harder to hold (its push up a point
 * each burst) was read beside it and changed nothing, since that push was already past every hand (synthesis 2.4).
 */
export function burstPen(pen: PenState, port: PressPort, t: PenTuning): number[] {
  const out = pen.inside.map((u) => viewOf(port, u));
  // A save from before S21 has no count: its fight had burst no more than the rules then told it.
  pen.bursts = (pen.bursts ?? 0) + 1;
  // The burst is told before what it does to each thing: its calm, then its riled hit (the looker-screen, T7 r5,
  // 2026-12-12: "Hall Moth mends 4, to 4." came before "The pen bursts").
  port.emit("burst", out.length);
  for (const x of out) {
    letOut(pen, port, t, x);
    port.rile(x.uid, pen.bursts);
    if (!pen.riled.includes(x.uid)) pen.riled.push(x.uid);
  }
  pen.bars = 0;
  pen.inside = [];
  return out.map((x) => x.uid);
}

/**
 * A thing let out of the pen, by a burst or by a walk under the Ceiling: its share of the prize and (but under `stays`)
 * its panic gone, and under `half` (or `braver`) its Fright down to half (a quarter) of its nerve, so it never runs back
 * in from Fright that had already landed (LN156 (1)). Regression (looker-rules and the first-timer, T7 r5, 2026-12-12):
 * under the Ceiling a moth 10 past its nerve walked out with its Fright kept and ran back in at the next press, the
 * relapse LN156 took off the burst (Loud-first player, Hard starter and the Ceiling: 1,355 relapses in 525 fights).
 */
function letOut(pen: PenState, port: PressPort, t: PenTuning, x: ThingView): void {
  const k = key(x.uid);
  const left = x.nerve - x.fright + panicOf(pen, x.uid);
  delete pen.took[k];
  if (t.burst !== "stays") delete pen.past[k];
  if (t.burst === "half" || t.burst === "braver") {
    const calm = x.nerve - idiv(x.nerve, t.burst === "half" ? 2 : 4);
    if (left < calm) port.restoreNerve(x.uid, calm);
  }
}

/** A thing goes into the pen: the pot's share taken (its last nerve lowered through the port), its event emitted. */
function runIn(pen: PenState, port: PressPort, t: PenTuning, g: Runner, ran: number[], lured: { uid: number; took: number }[]): void {
  const k = key(g.uid);
  if (g.short > 0) port.loseNerve(g.uid, g.short);
  const took = g.short > 0 && t.pot === "taken" ? g.short : 0;
  if (took > 0) {
    pen.pot -= took;
    pen.took[k] = took;
  } else delete pen.took[k];
  pen.inside.push(g.uid);
  if (g.short > 0) {
    lured.push({ uid: g.uid, took });
    port.emit("lured", took, g.uid);
  } else {
    ran.push(g.uid);
    port.emit("ran", pushOf(pen, viewOf(port, g.uid), t), g.uid);
  }
}

/**
 * The press (2.4), in order: (1) the run: every loose thing whose Fright has reached its nerve runs in (`ran`); then the
 * pot is offered to the rest, nearest its nerve first: a thing it covers runs in (`lured`), its last nerve lowered
 * through the port, and takes what it was short by from the pot (under `t.pot` "taken"); (2) the hundred days, as
 * given: a door at `t.hundred` with anyone behind it locks (`locked`) and everything in it is caught; (3) hold or
 * burst: bars short of the push burst the pen (`burst`): bars 0, everything in it out, riled, at half its nerve (by
 * `t.burst`), its panic and its share of the prize gone; (4) shut: one cell (`shut`, n the head count), bars 0, the
 * days and what is left of the pot stay; held: each thing in it loses its next move (`held`). Under `t.hundredDays`
 * "count-up" there is no lock, and every `t.countUpEvery` days are a bar the push meets and the rattle cannot take.
 * A forced shut (`pen.forcedShut`, the Hall Monitor) shuts whatever the payload. A Porter is never frightened and runs
 * in only into an empty pen held open with nothing else loose. `r` holds the run's trophies (types.ts `PressRules`):
 * under Indoor Voice every loose thing first takes `r.louder` Fright, his last card's extra noise.
 *
 * With the chain down (the power card of 7.4), each thing that goes in frightens every loose thing by the chain for each
 * thing in the pen, and the run is read again after each one (sim.py `endTurn` step 1). Shaken is set again last, so
 * the things act on this turn's Fright (promise 10).
 */
export const press: PressFn = (pen, door, port, t, r) => {
  const setting: Door = pen.forcedShut ? "shut" : door;
  pen.forcedShut = false;
  const ran: number[] = [];
  const lured: { uid: number; took: number }[] = [];

  // Indoor Voice's price: his last card's extra noise lands on every loose thing as the turn ends, before the run.
  if (r.louder > 0) for (const x of port.things()) frighten(pen, port, x.uid, r.louder, t);

  // (1) The run.
  for (;;) {
    const go = runners(pen, port.things(), t);
    if (go.length === 0) break;
    const now = pen.chain > 0 ? go.slice(0, 1) : go;
    for (const g of now) runIn(pen, port, t, g, ran, lured);
    if (pen.chain === 0) break;
    const n = pen.chain * pen.inside.length;
    for (const x of port.things()) if (!pen.inside.includes(x.uid)) frighten(pen, port, x.uid, n, t);
  }
  // The Porter goes through last: into an empty pen held open, when nothing else is loose (10.4, promise 21).
  if (setting === "hold" && pen.inside.length === 0) {
    const board = port.things();
    const porter = board.find((x) => x.porter);
    if (porter !== undefined && board.every((x) => x.porter)) runIn(pen, port, t, { uid: porter.uid, short: 0 }, ran, lured);
  }

  const things = port.things();
  const inside = pen.inside.map((u) => viewOf(port, u));
  const need = pushInside(pen, things, t);
  const short = inside.length > 0 && holdsOf(pen, t) < need;

  // (2) The hundred days, as given (LN7): whatever the bars.
  const locked = t.hundredDays === "as-given" && inside.length > 0 && pen.days >= t.hundred;
  if (locked) port.emit("locked", inside.length);

  // (3) Hold or burst. The One with the High Ceiling: the pen never bursts, and a short pen cannot be shut.
  const burst = !locked && short && !r.ceiling ? burstPen(pen, port, t) : [];
  // Under the Ceiling a short pen keeps what is in it, but its bars do not hold it: nothing in it loses its move (T5 r2,
  // looker-rules finding 1: a held short pen cost the Counting Man every move with no bars up, so bars stopped mattering).
  const leaks = !locked && short && r.ceiling;

  // (4) Shut or held.
  const cell: number[] = [];
  const held: number[] = [];
  if (leaks) port.emit("short", pen.inside.length);
  else if (pen.inside.length > 0 && (locked || (setting === "shut" && !short))) {
    cell.push(...pen.inside);
    const kinds = [...new Set(inside.map((x) => x.enemy))];
    const made: Cell = { heads: cell.length, kinds, days: pen.days };
    // The Old Padlock: the first door shut each fight leaves its bars standing, said in the shut's line (T5 r4, S25).
    const kept = r.padlock && !pen.spent.padlock;
    // A lock is told once, as `locked` (T5 r3, S19: "The door locks by itself on two" and then "The door shuts on two").
    if (!locked) port.emit("shut", cell.length, undefined, kept && pen.bars > 0 ? "padlock" : undefined);
    port.cage(cell);
    pen.cells.push(made);
    pen.inside = [];
    for (const u of cell) {
      delete pen.took[key(u)];
      delete pen.past[key(u)];
    }
    if (kept) pen.spent.padlock = true;
    else pen.bars = 0;
    // The Tally Stick: each thing shut in leaves days on the next door by its class, told by its name (S25).
    const tally = r.tallyStick ? inside.reduce((n, x) => n + t.tallyStick[x.cls], 0) : 0;
    if (tally > 0) {
      pen.days += tally;
      port.emit("chalked", pen.days, undefined, "tally_stick");
    }
  } else {
    for (const u of pen.inside) {
      port.hold(u);
      port.emit("held", 1, u);
      held.push(u);
    }
  }

  shakeAll(pen, port, t);
  return { ran, lured, locked, burst, cell, held, short: leaks };
};

/**
 * The rattle (2.5, promise 6), as the things' turn ends (the pen runs it at the next turn's start, first): each held
 * thing takes its class's rattle off the bars, and a day is chalked for each bar taken (`rattled`, `chalked`). With
 * `pen.still` nothing rattles, and `still` clears. In the count-up variant the days' bars are not the rattle's to take.
 * The One with the High Ceiling: a pen short of its push rattles twice as hard, and once the rattle has taken its last
 * bar, or a short pen has none left to take, everything in it walks out, not riled, calmed as a burst's are (`letOut`).
 */
export function rattle(pen: PenState, port: PressPort, t: PenTuning, r: PressRules): void {
  if (pen.still) {
    pen.still = false;
    return;
  }
  if (pen.inside.length === 0) {
    openPen(pen, port, t);
    return;
  }
  const things = port.things();
  const short = holdsOf(pen, t) < pushInside(pen, things, t);
  const twice = r.ceiling && short ? 2 : 1;
  let chalked = 0;
  for (const u of pen.inside) {
    const x = viewOf(port, u);
    const took = Math.min(pen.bars, t.rattle[x.cls] * twice);
    if (took === 0) continue;
    pen.bars -= took;
    pen.days += took;
    chalked += took;
    port.emit("rattled", took, u);
  }
  if (chalked > 0) port.emit("chalked", pen.days);
  // A short pen with no bars left (Cut the Bars took the last, or none went up) walks out too (T5 r2, looker-rules
  // finding 1: it held for ever, rattling nothing).
  if (r.ceiling && pen.bars === 0 && (chalked > 0 || short)) {
    port.emit("walked", pen.inside.length);
    for (const u of pen.inside) letOut(pen, port, t, viewOf(port, u));
    pen.inside = [];
  }
}

/**
 * An empty pen's bars as the things' turn ends (`t.openBars`; LN37 (1)): they stand; or sag by half, rounded up; or each
 * loose thing but the Porter knocks its class's rattle off them. No day is chalked: days rise only by a held door.
 * Emits `sagged` (n the bars that came down).
 */
function openPen(pen: PenState, port: PressPort, t: PenTuning): void {
  const took = openLoss(pen, port.things(), t);
  if (took <= 0) return;
  pen.bars -= took;
  port.emit("sagged", took);
}

/** The bars an empty pen loses as the things' turn ends (`openPen`), read without changing anything: 0 for a pen with someone in it, or under Hold the Door. */
export function openLoss(pen: PenState, things: readonly ThingView[], t: PenTuning): number {
  if (pen.still || pen.inside.length > 0 || pen.bars <= 0 || t.openBars === "stand") return 0;
  const down = t.openBars === "sag" ? Math.ceil(pen.bars / 2) : things.reduce((n, x) => n + (x.porter ? 0 : t.rattle[x.cls]), 0);
  return Math.min(pen.bars, down);
}

/**
 * The scarecrow (2.6, promise 7): each loose thing takes `t.scarecrow` Fright for each thing in the pen. Told first
 * (`scared`, n the Fright each takes), so the Fright lines after it have a cause (T5 r3, S15 and N4).
 */
export function scarecrow(pen: PenState, port: PressPort, t: PenTuning): void {
  const n = t.scarecrow * pen.inside.length;
  if (n <= 0) return;
  const loose = port.things().filter((x) => !x.porter && !pen.inside.includes(x.uid));
  if (loose.length === 0) return;
  port.emit("scared", n);
  for (const x of loose) frighten(pen, port, x.uid, n, t);
}

/** Shaken set again from each loose thing's Fright (2.1, promise 10): after the scarecrow, and in the press before the things act. */
export function shakeAll(pen: PenState, port: PressPort, t: PenTuning): void {
  for (const x of port.things()) port.shake(x.uid, shaken(x, t));
}

/** An empty pen as a fight starts (11.1 `init`), before the run's trophies change it. */
export function emptyPen(written: number): PenState {
  return {
    bars: 0, inside: [], days: 0, pot: 0, hype: 0, megaphone: false, chain: 0, still: false, past: {}, took: {}, found: [], riled: [],
    forcedShut: false, cells: [], written, spent: { padlock: false, biscuit: false, bullhorn: false }, playedThisTurn: 0, bursts: 0,
  };
}
