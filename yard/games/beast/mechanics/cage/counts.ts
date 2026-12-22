// Every count the cage keeps on a fight's screen (core mechanic.ts `CountDef`; BRIEF 5.33; LN172, LN174, LN229,
// LN232), as section 2.9 of the synthesis says it. Owned by the T4 unit "worth": the list's ids and core mechanics are
// the architect's.
//
// The core mechanics (`CountDef.mechanic`, what `content.core-share` counts the pool against) are section 3's two:
// "the cage" (Fright in, bars to hold it) and "the show" (Hype). The chassis's own counts (health, Block, an intent,
// a card's Loud on its face) are not the module's to declare; a thing's push is a fixed number of the thing (2.1), not
// a count, and its sum in the cage is.
//
// Each count reads what the screen shows (words.ts `cageView`): a thing's Fright with its panic in it, as the bar runs
// past its nerve; Hype and the big noise only where the screen draws them. Each `set` changes the state as a card
// or a rule would, so the state stays one the rules can reach: a thing under its nerve is not in the cage, a thing with
// panic is at its nerve, and Cornered's stacks are sized from the times it got out. The push in the cage is the things'
// own push, which nothing moves, and their panic: `set` moves it through the panic alone, and no lower than their own.
//
// This file does not import index.ts: index.ts reads `cageCounts()` as it loads, so a cycle through it would call the
// list before this file has run.

import type { CountDef, EncSim, EnemyState, EnemyUid, Json } from "../../../../packages/core/src/index.ts";
import { andList } from "../../../../packages/core/src/index.ts";
import type { CageState, RuleCtx } from "../types.ts";
import { key } from "../types.ts";
import { NOISE_CARRIERS, TROPHIES } from "../../content/relics.ts";
import { makersOf } from "../../content/statuses.ts";
import { trophiesOf } from "./data.ts";
import { poolCounts } from "./ops/index.ts";
import { cagePort, viewOf } from "./port.ts";
import { cagePush, corneredStacks, frightOf, ownPanic, spookedOn } from "./rules.ts";
import { cageTuning } from "./tuning.ts";
import type { CageView } from "./words.ts";
import { cageObserve } from "./words.ts";

/** The cage's core mechanics, by the names its counts and its families' give them (A3 r1 synthesis 11: used up is the Giveaway's). */
export const CORE_MECHANICS = ["the cage", "the show", "used up"] as const;
export type CoreMechanic = (typeof CORE_MECHANICS)[number];

/** The ids of the counts the cage declares, in the order 2.9 lists them, then Spooked (A3 r1, B7: it stacks, so its number is a count). */
export const CAGE_COUNT_IDS = ["fright", "panic", "own", "push", "bars", "hype", "cornered", "noise", "spooked"] as const;
export type CageCountId = (typeof CAGE_COUNT_IDS)[number];

const stateOf = (s: Json): CageState => s as unknown as CageState;
/** index.ts `ruleCtx`, made here: index.ts loads this file. */
const ctxOf = (es: EncSim): RuleCtx => ({ t: cageTuning(es.game), r: trophiesOf(es) });
const whole = (n: number): number => Math.max(0, Math.round(n));
/** The cage as the screen draws it. */
const shown = (es: EncSim, s: CageState): CageView => cageObserve(es, s) as unknown as CageView;

/** Each thing on the board, by uid, read by `f`. */
function onEach(es: EncSim, f: (e: EnemyState) => number): Readonly<Record<number, number>> {
  const out: Record<number, number> = {};
  for (const e of es.enc.enemies) out[e.uid] = f(e);
  return out;
}

/** The things a foe count's `set` names: the one given, or every thing on the board. */
const named = (es: EncSim, foe: EnemyUid | undefined): EnemyState[] => es.enc.enemies.filter((e) => foe === undefined || e.uid === foe);

/** A thing leaves the cage at once when its Fright falls under its nerve, its panic with it (2.4: a thing in the cage is at its nerve). */
function leave(s: CageState, uid: number): void {
  s.inCage = s.inCage.filter((u) => u !== uid);
  delete s.panic[key(uid)];
}

/** A thing's Fright set to n: its nerve first, the rest panic; under its nerve it is out of the cage. */
function setFright(s: CageState, e: EnemyState, n: number): void {
  const to = whole(n);
  e.hp = Math.max(0, e.maxHp - to);
  if (e.hp > 0) leave(s, e.uid);
  else if (to > e.maxHp) s.panic[key(e.uid)] = to - e.maxHp;
  else delete s.panic[key(e.uid)];
}

/** A thing's panic set to n: a thing with panic is at its nerve. */
function setPanic(s: CageState, e: EnemyState, n: number): void {
  const to = whole(n);
  if (to === 0) {
    delete s.panic[key(e.uid)];
    return;
  }
  e.hp = 0;
  s.panic[key(e.uid)] = to;
}

/** The cage's own panic set to n; the cards that gave it stay counted. */
function setOwn(s: CageState, n: number): void {
  const cards = s.dug?.cards ?? 0;
  if (whole(n) === 0 && cards === 0) delete s.dug;
  else s.dug = { cards, panic: whole(n) };
}

/**
 * The push in the cage set to n, through its panic: the last thing in takes what is added, and what is taken comes off
 * the last thing in first, then off the cage's own. The things' own push stays, so the push falls no lower than it; with
 * panic "off" nothing moves it.
 */
function setPush(es: EncSim, s: CageState, n: number): void {
  const ctx = ctxOf(es);
  if (ctx.t.panic !== "on" || s.inCage.length === 0) return;
  let change = whole(n) - cagePush(s, cagePort(es, null), ctx);
  if (change > 0) {
    const last = key(s.inCage[s.inCage.length - 1]!);
    s.panic[last] = (s.panic[last] ?? 0) + change;
    return;
  }
  for (const uid of [...s.inCage].reverse()) {
    if (change >= 0) return;
    const has = s.panic[key(uid)] ?? 0;
    const off = Math.min(has, -change);
    if (off === has) delete s.panic[key(uid)];
    else s.panic[key(uid)] = has - off;
    change += off;
  }
  if (change < 0) setOwn(s, ownPanic(s) + change);
}

/** A thing's Cornered set to n times it got out, its stacks sized from its shown hit as a burst sizes them. */
function setCornered(es: EncSim, s: CageState, e: EnemyState, n: number): void {
  const to = whole(n);
  if (to === 0) delete s.cornered[key(e.uid)];
  else s.cornered[key(e.uid)] = to;
  cagePort(es, null).corner(e.uid, corneredStacks(viewOf(es, e), to, ctxOf(es)));
}

/**
 * The cage's counts (`Mechanic.counts`), one for each of `CAGE_COUNT_IDS`, in that order. Each `says` is 2.9's sentence
 * as a player would say it after a run, and each `claims` what that sentence says raises it, lowers it, and what it
 * does and where in the turn, in core's terms (sim counts.ts reads each in play).
 */
export function cageCounts(): readonly CountDef[] {
  return [
    {
      id: "fright",
      name: "Fright",
      on: "foe",
      read: (es, s) => {
        const c = stateOf(s);
        return onEach(es, (e) => frightOf(c, viewOf(es, e)));
      },
      set: (es, s, n, foe) => {
        for (const e of named(es, foe)) setFright(stateOf(s), e, n);
      },
      // A3 r1 (synthesis 9.1, judge-true-text): Creeped Out's tick lands Fright with his first card each turn too.
      says: "My scares and my noise fill it, and Creeped Out adds to it with my first card each turn. Full, it runs into my cage, and the door shuts it in at the end of my turn.",
      // A burst lets it out at half its nerve (the turn); a calm takes the panic out of it, or half (a card). Taken away, what is in
      // the cage is under its nerve and out of it, and the door does not shut on it.
      claims: { raisedBy: ["card"], loweredBy: ["card", "turn"], does: [{ move: "out", when: "turn-end" }] },
      mechanic: "the cage",
    },
    {
      id: "panic",
      name: "panic",
      on: "foe",
      read: (es, s) => {
        const c = stateOf(s);
        return onEach(es, (e) => c.panic[key(e.uid)] ?? 0);
      },
      set: (es, s, n, foe) => {
        for (const e of named(es, foe)) setPanic(stateOf(s), e, n);
      },
      // TT-0.2 (A3 r1, a built defect): it named noise alone, while a scare bigger than the nerve left panics too (Jump
      // Scare 12 on a Hall Moth of nerve 8).
      says: "Fright past its nerve: a scare bigger than the nerve it has left, or noise once it is full. It pushes harder for it, so the door costs me health or the cage bursts. Duck takes half of it off, and other cards that calm the cage take it all.",
      // Raised by a card's noise or scare; lowered by Duck, Hold Still and Reaction Shot (cards) and by the turn's end,
      // which empties the cage. Taken away, a short cage holds: the door costs nothing and nothing bursts out.
      claims: { raisedBy: ["card"], loweredBy: ["card", "turn"], does: [{ move: "costs", when: "turn-end" }] },
      mechanic: "the cage",
      // Only a thing in the cage holds panic (a loose thing at its nerve runs in), and every turn's end empties the cage:
      // the door forgets it, a burst lets it out with none (LN354).
      empties: "turn-end",
    },
    {
      id: "own",
      name: "the cage's own panic",
      on: "fight",
      read: (_es, s) => ownPanic(stateOf(s)),
      set: (_es, s, n) => setOwn(stateOf(s), n),
      says: "The first card I draw after my five is free, and each one after it that turn adds 1 more than the last. It pushes on the bars with what is in my cage, so the door costs me health or the cage bursts. It stays until I calm the cage or the door shuts.",
      // Raised by a card that draws; lowered by a calm (a card) and by the turn's door. Taken away, a short cage holds.
      claims: { raisedBy: ["card"], loweredBy: ["card", "turn"], does: [{ move: "costs", when: "turn-end" }] },
      mechanic: "the cage",
    },
    {
      id: "push",
      name: "push",
      on: "fight",
      read: (es, s) => cagePush(stateOf(s), cagePort(es, null), ctxOf(es)),
      set: (es, s, n) => setPush(es, stateOf(s), n),
      says: "What is in my cage pushes on the bars: big old things push hard, and panic adds to it, the cage's own too. If it is more than my bars, the door costs me health or the cage bursts.",
      // Raised as a thing runs in or panics after a card; lowered by a calm or a cell (cards) and by the turn's end.
      claims: { raisedBy: ["card"], loweredBy: ["card", "turn"], does: [{ move: "costs", when: "turn-end" }] },
      mechanic: "the cage",
      // Every turn's end empties the cage, by a door or a burst, so the push is none as each turn starts (LN354).
      empties: "turn-end",
    },
    {
      id: "bars",
      name: "bars",
      on: "fight",
      read: (_es, s) => stateOf(s).bars,
      set: (_es, s, n) => void (stateOf(s).bars = whole(n)),
      says: "Bar cards put them up. If they cover the push, the door shuts on everything in my cage for free; short, I pay health for each bar missing or the cage bursts. A cell takes them all.",
      // Lowered by Rattle the Bars, Behind the Bars and a door in the middle of a turn (cards), and by the turn's end (a
      // door, a burst) and a guard's cut. Taken away, a cage they held bursts, and what was in it stays in the fight and
      // hits him; a door he holds costs more.
      claims: { raisedBy: ["card"], loweredBy: ["card", "turn"], does: [{ move: "out", when: "turn-end" }, { move: "guards", when: "turn-end" }] },
      mechanic: "the cage",
      // No `empties` (T5 r7, a decision on LN354, which named the bars with the push): an empty cage keeps its bars
      // (promise 5), so a turn spent building is kept, and the bars are not back where they began each turn whatever he
      // did. Stated, the fight-ends reading would no longer see bars piled over turns and then cut by a guard's Cut the
      // Bars, the undoing LN154 asks it to find.
    },
    {
      id: "hype",
      name: "Hype",
      on: "fight",
      // As the plate shows it (words.ts `cageView`): 0 while it is not drawn.
      read: (es, s) => shown(es, stateOf(s)).hype ?? 0,
      set: (_es, s, n) => void (stateOf(s).hype = whole(n)),
      // A3 r2 (TT-9): Turn It Up draws with it, and Teleprompter, a trophy, reads it.
      says: "Hype cards raise it. It never falls by itself. The cards and trophies that name it turn it into Fright, bars, Block or cards.",
      // Spent only by The Big Reveal and Cool Down. Taken away, The Unboxing, The Big Reveal and Megaphone frighten less.
      claims: { raisedBy: ["card"], loweredBy: ["card"], does: [{ move: "hurts", when: "card" }] },
      mechanic: "the show",
    },
    {
      id: "cornered",
      name: "Cornered",
      on: "foe",
      read: (es, s) => {
        const c = stateOf(s);
        return onEach(es, (e) => c.cornered[key(e.uid)] ?? 0);
      },
      set: (es, s, n, foe) => {
        for (const e of named(es, foe)) setCornered(es, stateOf(s), e, n);
      },
      // A3 r1: the pool's There, There takes it off (P-marks), so the sentence and its claims say a card lowers it.
      says: "It got out of my cage. It hits half again as hard for each time, until I cage it or a card takes it off.",
      // Raised by a burst at the turn's end; lowered by There, There, and gone with the thing into a cell. Taken away, its
      // hits land softer.
      claims: { raisedBy: ["turn"], loweredBy: ["card"], does: [{ move: "costs", when: "foes" }] },
      mechanic: "the cage",
    },
    {
      id: "noise",
      name: "big noise",
      on: "fight",
      // Shown only while a card in his hand reads it and can use it now (2.9; words.ts `cageView`, T5 r6 and r7): 0 while
      // not shown.
      read: (es, s) => shown(es, stateOf(s)).noise ?? 0,
      set: (_es, s, n) => void (stateOf(s).noise = whole(n)),
      // TT-0.4 (A3 r1): the cards that read it are named by what they say, not listed here.
      // A3 r2 referee (G4): the trophies that carry it are named from the pack (`NOISE_CARRIERS`), as a mark's makers are,
      // so the sentence stays true under Feedback Loop, which carries all of it.
      says: `The Loud of my big cards this turn, the ones of 3 or more, added up. The cards that name it read it. It is gone when the turn ends, but for what ${andList(NOISE_CARRIERS.map((k) => TROPHIES[k].name))} ${NOISE_CARRIERS.length === 1 ? "carries" : "carry"} over.`,
      // Raised by a card of Loud 3 or more, and as a turn starts by Echo Chamber's carry (A3 r1 fixer: the reading met it,
      // content.counts-explained); gone as the next turn starts. Taken away, Air Horn frightens less.
      claims: { raisedBy: ["card", "turn"], loweredBy: ["turn"], does: [{ move: "hurts", when: "card" }] },
      mechanic: "the cage",
    },
    {
      // A3 r1 (synthesis 7, B7): Spooked stacks, so the chip carries its number, a count of its own (LN172). It asks for
      // loud cards aimed at one thing, where Jittery asks for many aimed cards (LN174).
      id: "spooked",
      name: "Spooked",
      on: "foe",
      read: (es, s) => {
        const c = stateOf(s);
        return onEach(es, (e) => spookedOn(c, e.uid));
      },
      set: (es, s, n, foe) => {
        const c = stateOf(s);
        for (const e of named(es, foe)) c.spooked = [...c.spooked.filter((u) => u !== e.uid), ...Array.from({ length: whole(n) }, () => e.uid)];
      },
      // A3 r2 (TT-7): its makers named from the pack.
      says: `${makersOf(["spook", "spookLoose"], { one: "puts", many: "put" })} it on. Every Loud lands on it once more for each, in the cage or out, until I cage it.`,
      // Raised by a card that spooks; it goes only with the thing, into a cell. Taken away, the Loud lands on it once.
      claims: { raisedBy: ["card"], loweredBy: [], does: [{ move: "hurts", when: "card" }] },
      mechanic: "the cage",
    },
    // A3 r1: each family's counts (ops/family.ts `counts`), each naming its core mechanic.
    ...poolCounts(),
  ] satisfies readonly CountDef[];
}
