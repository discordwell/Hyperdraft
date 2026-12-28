// The Marks family (A3 r1, part P-marks, 2026-12-17; the run's results/A3/r1/p1/author-3-p-marks.md): the pool's
// `marks` words (types.ts `POOL_WORDS.marks`), as synthesis 5.1 to 5.3, 5.11, 7 and 9.13 decided them and its fixer's
// F3 and F9 amended them. Each word's act, words, worth and what it grows with sit together here, with the state they
// keep and the points of the cage's rules they act at (ops/family.ts).
//
// - Jittery N (`jitter`, `jitterLoose`): a mark of the cage's. Each card aimed at the thing frightens it N more, once a
//   card, at the cage's `aim` point; the stacks add, and stay until it is caged (synthesis 7). The Fright lands through
//   the cage's own `frighten`, so it panics and runs things in as any Fright does. `jitterLoose` is for the fight, as its card
//   says: whoever is loose only later has it too. A reader, 2026-12-25: the Doorman unlocked had none of it.
// - Starstruck's readers (`scareByStar`, `unstar`): its stacks are core's (`STARSTRUCK`, content/statuses.ts:
//   no tick, no cap, B6); Meet and Greet reads them and takes them off.
// - Cornered and the count answered (`uncount`): the times it got out are the cage's (`CageState.cornered`); Cornered's
//   stacks are sized from them at each turn's start. The count is core's hit bonus under `COUNTED`. Both come off whole
//   (2026-12-22, Lose Count), and how much is kept for the card's own reader (`softenedBy`).
// - `hushNext` (the next n cards this turn land quiet: the `hush` point, after every lift), `drawMore` (a power: cards more each turn, every
//   copy's added, F4).
// - `rile` (Nowhere to Hide's price, 2026-12-27): for the fight, what is loose hits as a thing does that got out n times
//   more than it did (`harderTimes`). It is no escape: what counts those reads `CageState.cornered` alone.
//
// Load order: the registry (ops/index.ts) loads this file, and rules.ts, words.ts and value.ts load the registry. This
// file imports at run time only what loads nothing of the cage's (core, types.ts, content/keys.ts, content/statuses.ts).
// It never imports words.ts, port.ts or value.ts: loaded from
// here while rules.ts is mid-load, words.ts's rules would read rules.ts's constants before they exist. The leaf's prices
// below are value.ts's, written again for that reason.

import type { CountDef, EncSim, EnemyState, EnemyUid, Game, Json } from "../../../../../packages/core/src/index.ts";
import { changeStacks } from "../../../../../packages/core/src/index.ts";
import { STARSTRUCK } from "../../../content/keys.ts";
import { STARSTRUCK_BPS, makersNamed, makersOf, share } from "../../../content/statuses.ts";
import { CAGE_TUNING, harder } from "../tuning.ts";
import type { CageState, PoolCardEv, ScalesCount } from "../../types.ts";
import { POOL_WORDS, key } from "../../types.ts";
import type { CardFight } from "../value.ts";
import type { Said, Who } from "../words.ts";
import type { Family, PointCtx, Quantity, WordAct } from "./family.ts";

/** The family's fight state (`CageState.fam.marks`), plain JSON. */
export type MarksState = {
  /** Jittery stacks, by thing, beside `loose`; under none for one that a card for everything loose missed whole. */
  jittery: Record<string, number>;
  /** Jittery on everything that is loose, for as long as the fight lasts (Nowhere to Hide). Absent: none. */
  loose?: number;
  /** How many times more than it got out everything loose hits harder, for as long as the fight lasts. Absent: none. */
  riled?: number;
  /** What of `riled` a thing is without: a card that missed it whole, or one that took it off (Lose Count). */
  calmer?: Record<string, number>;
  /** Night Shift: cards more each turn, every copy's added (the fixer's F4). */
  drawMore: number;
  /** Quiet on Set!: the card that made the next card quiet (its uid; -1 where the port names no card), or null. */
  hush: number | null;
  /** The cards it still makes quiet, where they are more than one. */
  hushLeft?: number;
  /** What the card being played took off its thing's hits (`uncount`); absent between cards. */
  softened?: number;
};

const fresh = (): MarksState => ({ jittery: {}, drawMore: 0, hush: null });

/** Cards dealt each turn beside the five (Night Shift). */
export const moreDealt = (s: CageState): number => s.fam?.marks?.drawMore ?? 0;

/** This family's state in a fight, made fresh where the fight (or a save made before the pool) has none. */
export function marksOf(s: CageState): MarksState {
  const fam = (s.fam ??= {});
  return (fam.marks ??= fresh());
}

/** The stacks a thing has as one of everything loose: none in the cage. */
const asLoose = (s: CageState, uid: number): number => (s.inCage.includes(uid) ? 0 : (s.fam?.marks?.loose ?? 0));

/** How many times over a loose thing hits harder: once for each time it got out, and what a card made of it (`rile`). */
export const harderTimes = (s: CageState, uid: number): number => (s.cornered[key(uid)] ?? 0) + riledOn(s, uid);

/** What a card made of everything loose, whoever comes in later among them. */
export const riledAll = (s: CageState): number => s.fam?.marks?.riled ?? 0;

/** What a card made of it alone. */
export function riledOn(s: CageState, uid: number): number {
  const m = s.fam?.marks;
  return m?.riled === undefined || s.inCage.includes(uid) ? 0 : Math.max(0, m.riled - (m.calmer?.[key(uid)] ?? 0));
}

/** A thing's Jittery stacks: what rules.ts's list of marks on a thing reads (TT-0.4, One More Thing) and the view's chip shows. */
const jitteryOn = (s: CageState, uid: number): number => Math.max(0, (s.fam?.marks?.jittery[key(uid)] ?? 0) + asLoose(s, uid));

/** The points the card being played took off its thing's hits, each hit softer by them (Lose Count's reader, ops/aims.ts). */
export const softenedBy = (s: CageState): number => s.fam?.marks?.softened ?? 0;

/** Jittery's name where one stands: the cards write it out, so what it does is its name (2026-12-23). */
const AIMED_MORE = "more Fright when aimed at";

/** Jittery's title on a thing with `n`: what it takes more from each card aimed at it. */
export const jitteryTitle = (n: number): string => `Takes ${n} more Fright from each card aimed at it`;

// ---- the words' acts --------------------------------------------------------------------------------------------------

/** A thing's own stacks go up by n, or down. */
const ownJittery = (m: MarksState, uid: number, n: number): void => void (m.jittery[key(uid)] = (m.jittery[key(uid)] ?? 0) + n);

/** And so much of `riled` is off it. */
const calmed = (m: MarksState, uid: number, n: number): void => void ((m.calmer ??= {})[key(uid)] = (m.calmer[key(uid)] ?? 0) + n);

/**
 * A word's act. Only a word that writes this family's state makes it (`marksOf`): one that reads it, or finds nothing
 * to do, leaves the fight's state as it was, so the dry run that refuses a used-up card that would do nothing
 * (index.ts `spentForNothing`, which compares the state before and after) reads no bookkeeping as an act.
 */
function apply(ev: PoolCardEv, w: WordAct): void {
  const { s, port, n, aim, kit } = w;
  switch (ev) {
    case "jitter":
      if (aim === undefined || n <= 0) return;
      ownJittery(marksOf(s), aim.uid, n);
      port.emit("marks:jittery", jitteryOn(s, aim.uid), aim.uid);
      return;
    case "jitterLoose": {
      if (n <= 0) return;
      const m = marksOf(s), reached = new Set(kit.reached().map((th) => th.uid));
      m.loose = (m.loose ?? 0) + n;
      for (const { uid } of kit.loose()) {
        if (reached.has(uid)) port.emit("marks:jittery", jitteryOn(s, uid), uid);
        else ownJittery(m, uid, -n);
      }
      return;
    }
    case "rile": {
      if (n <= 0) return;
      const m = marksOf(s), reached = new Set(kit.reached().map((th) => th.uid));
      m.riled = (m.riled ?? 0) + n;
      for (const { uid } of kit.loose()) {
        if (reached.has(uid)) port.emit("marks:riled", harderTimes(s, uid), uid);
        else calmed(m, uid, n);
      }
      return;
    }
    case "scareByStar":
      if (aim === undefined) return;
      if (aim.stars === 0) port.emit("marks:noStar", 0, aim.uid);
      kit.frighten(aim.uid, n * aim.stars);
      return;
    case "unstar":
      if (aim !== undefined && aim.stars > 0) port.setStars(aim.uid, 0);
      return;
    case "uncount": {
      if (aim === undefined) return;
      const off = aim.bonus;
      if (off === 0) return port.emit("marks:noCount", 0, aim.uid);
      delete s.cornered[key(aim.uid)];
      const riled = riledOn(s, aim.uid);
      if (riled > 0) calmed(marksOf(s), aim.uid, riled);
      port.corner(aim.uid, 0);
      port.uncount(aim.uid, port.counted(aim.uid));
      marksOf(s).softened = off;
      port.emit("marks:softened", off, aim.uid);
      return;
    }
      return;
    case "hushNext": {
      const m = marksOf(s);
      // This card is itself one of the cards an earlier hush still makes quiet.
      const left = Math.max(n, (m.hush === null ? 0 : (m.hushLeft ?? 1)) - 1);
      m.hush = port.card()?.uid ?? -1;
      delete m.hushLeft;
      if (left > 1) m.hushLeft = left;
      port.emit("marks:hush", left);
      return;
    }
    case "drawMore":
      if (n <= 0) return;
      marksOf(s).drawMore += n;
      port.emit("power", n);
      return;
    default:
      throw new Error(`the marks family has no word ${ev}`);
  }
}

// ---- the words' words -----------------------------------------------------------------------------------------------


/** A word's clause on a card, lower case; an aimed word said of `who` (words.ts `clauseOf`). */
function text(ev: PoolCardEv, k: number, q: Quantity, who: Who, said: Said): string {
  const num = q(() => "");
  const a = who === "a thing";
  switch (ev) {
    case "jitter":
      return `${who} takes ${num} more Fright when aimed at`;
    case "jitterLoose":
      // Exact wording asked for, 2026-12-24.
      return `this fight, loose things take ${num} more Fright when aimed at`;
    case "rile":
      return `this fight, loose things hit ${harder(CAGE_TUNING.cornerBps * k)}`;
    case "scareByStar":
      return `frighten ${who} ${num} for each Starstruck on it`;
    case "unstar":
      return a ? "take a thing's Starstruck off" : "take its Starstruck off";
    case "uncount":
      return `${a ? "a thing's" : "its"} hits lose what bursts and counting added`;
    case "hushNext":
      return k > 1 ? `this turn's next ${num} cards are quiet` : "this turn's next card is quiet";
    case "drawMore":
      return `this fight, draw ${k === 1 ? "1 more card" : `${num} more cards`} each turn`;
    default:
      return ev;
  }
}

/** A family event's line ("marks:jittery"); `names` the thing it is about. */
function line(ev: string, n: number, names: readonly string[]): string | null {
  const it = names[0] ?? "It";
  switch (ev) {
    case "marks:jittery":
      return `Each card you aim at ${it} now frightens it ${n} more.`;
    case "marks:riled":
      return `Each of ${it}'s hits now lands ${harder(CAGE_TUNING.cornerBps * n)}.`;
    case "marks:jitterHit":
      return `${it} takes ${n} more Fright for being aimed at.`;
    case "marks:noStar":
      return `${it} is not Starstruck: there is nothing to cash in.`;
    case "marks:softened":
      return `Each of ${it}'s hits is ${n} softer.`;
    case "marks:noCount":
      return `Nothing has made ${it}'s hits harder, so there is nothing to take off.`;
    case "marks:hush":
      return "The next card you play this turn is quiet.";
    case "marks:nightShift":
      return `Night Shift: you draw ${n} more ${n === 1 ? "card" : "cards"}.`;
    default:
      return null;
  }
}

// ---- worth --------------------------------------------------------------------------------------------------------------

/** The leaf's price of a point of a thing's nerve and of a bar (value.ts `FOE_HP`, `BAR`; see the load order note above). */
const FOE_HP = 0.6;
const BAR = 0.6;
/** A card drawn, as value.ts prices one: the starter's Surprise!, 5 Fright. */
const CARD = 5 * FOE_HP;
/** The probe's fight (value.ts `A_FIGHT`): a thing's hit, things loose, bursts a fight, and the moves a thing has left once marked. */
const HIT = 5;
const LOOSE = 1.5;
const ESCAPES = 0.3;
const MOVES = 1.5;
/** Turns of a fight left after a power goes down. */
const TURNS_LEFT = 2;
/** What a boss's whole count is worth taken off, at the share of cards that meet one. */
const COUNTS = 1.8;

/** A word's worth in one play, in health, on the fight a card meets (value.ts `opWorth`). */
function worth(ev: PoolCardEv, n: number, k: CardFight): number {
  const fright = (x: number): number => FOE_HP * Math.min(x, k.nerve);
  switch (ev) {
    // Each aimed card of the hands after it, once a card.
    case "jitter":
      return fright(n * k.aimed);
    case "jitterLoose":
      return fright(n * k.aimed) * LOOSE;
    // The share it adds to a hit of each loose thing on every move it has left.
    case "rile":
      return (-HIT * n * CAGE_TUNING.cornerBps * LOOSE * MOVES) / 10000;
    case "scareByStar":
      return fright(n);
    case "unstar":
      return -HIT * (1 - STARSTRUCK_BPS / 10000);
    // Cornered's answer, and a boss's count.
    case "uncount":
      return HIT * 0.5 * ESCAPES * MOVES + COUNTS;
    // Its noise would have panicked the cage, a bar a point, as Duck's calm is priced.
    case "hushNext":
      return BAR * 2 * k.caged * Math.max(1, n);
    case "drawMore":
      return n * CARD * TURNS_LEFT;
    default:
      return 0;
  }
}

/** Aimed cards in a hand at the starter's share (value.ts `CardFight.aimed`), from the game's own starter. */
function aimedAHand(game: Game): number {
  const starter = game.content.starterDeck.map((id) => game.content.cards[id]).filter((d) => d !== undefined && d.type !== "junk");
  return starter.length === 0 ? 0 : (starter.filter((d) => d!.type === "attack").length / starter.length) * game.content.tuning.draw;
}

/** The family's state at a search's leaf, in health: Jittery on what is loose, and Night Shift down. */
function value(es: EncSim, s: CageState): number {
  const m = s.fam?.marks;
  if (m === undefined) return 0;
  const loose = es.enc.enemies.filter((e) => !s.inCage.includes(e.uid));
  const aimed = aimedAHand(es.game);
  let v = 0;
  for (const e of loose) {
    const j = jitteryOn(s, e.uid);
    if (j > 0) v += FOE_HP * Math.min(j * aimed, e.hp);
  }
  if (m.drawMore > 0 && loose.length > 0) v += m.drawMore * CARD;
  return v;
}

// ---- counts on the screen ------------------------------------------------------------------------------------------------

const stateOf = (s: Json): CageState => s as unknown as CageState;
const named = (es: EncSim, foe: EnemyUid | undefined): EnemyState[] => es.enc.enemies.filter((e) => foe === undefined || e.uid === foe);
const whole = (n: number): number => Math.max(0, Math.round(n));
const starsOf = (e: EnemyState): number => (e.statuses as unknown as Readonly<Record<string, number>>)[STARSTRUCK] ?? 0;

/** The counts this family keeps on a fight's screen (synthesis 7; LN172, LN174): Jittery and Starstruck's stacks. */
function counts(): readonly CountDef[] {
  return [
    {
      id: "jittery",
      name: AIMED_MORE,
      on: "foe",
      read: (es, s) => Object.fromEntries(es.enc.enemies.map((e) => [e.uid, jitteryOn(stateOf(s), e.uid)])),
      set: (es, s, n, foe) => {
        const m = marksOf(stateOf(s));
        for (const e of named(es, foe)) {
          const own = whole(n) - asLoose(stateOf(s), e.uid);
          if (own === 0) delete m.jittery[key(e.uid)];
          else m.jittery[key(e.uid)] = own;
        }
      },
      // Synthesis 7's sentence. Raised by Peekaboo and Nowhere to Hide; it goes with the thing into a cell, and what everything
      // loose has, as it runs in. Taken away, the next card aimed at it frightens it less. A3 r2 (TT-7): its makers named from the pack.
      says: `It comes from ${makersNamed(["jitter", "jitterLoose"])}. Each card I aim at it frightens it that much more, until I cage it.`,
      claims: { raisedBy: ["card"], loweredBy: ["card"], does: [{ move: "hurts", when: "card" }] },
      mechanic: "the cage",
    },
    {
      id: "starstruck",
      name: "Starstruck",
      on: "foe",
      read: (es) => Object.fromEntries(es.enc.enemies.map((e) => [e.uid, starsOf(e)])),
      set: (es, _s, n, foe) => {
        for (const e of named(es, foe)) changeStacks(es, { unit: "enemy", uid: e.uid }, STARSTRUCK, whole(n) - starsOf(e));
      },
      // Synthesis 7's sentence (B6: no tick, no cap). Raised by Selfie; Meet and Greet takes
      // it off. Taken away, its hits land harder. Its makers named from the pack (A3 r2, TT-7). A3 r2 measured a second
      // job, a lighter push in the cage: content.count-twice read it as the bars' job (raising bars gave back what taking
      // it away took on 25 of 30 steps), so it was taken out again.
      says: `${makersOf(["star"], { one: "puts", many: "put" })} it on. Until it is caged its hits are ${share(10000 - STARSTRUCK_BPS)} softer, and Meet and Greet cashes it in.`,
      claims: { raisedBy: ["card"], loweredBy: ["card"], does: [{ move: "guards", when: "foes" }] },
      mechanic: "the cage",
    },
  ];
}

// ---- the family --------------------------------------------------------------------------------------------------------

/** Each word that grows, and what it grows with (`plan.scalesSaid` holds its words). */
const GROWS: Partial<Readonly<Record<PoolCardEv, ScalesCount>>> = {
  scareByStar: "Starstruck on it",
};

export const marks: Family = {
  id: "marks",
  part: "P-marks",
  words: POOL_WORDS.marks,
  fresh: fresh as () => Json,
  apply,
  text,
  // One sentence with what it pays for (the price, as asked, 2026-12-27).
  joins: (ev, k, _q, last) => (ev === "rile" && last.ev === "jitterLoose" ? `${last.text} and hit ${harder(CAGE_TUNING.cornerBps * k)}` : null),
  worth,
  grows: GROWS,
  line,
  counts,
  value: (es, s) => value(es, s),
  at: {
    turnStart: ({ s, port, kit }: PointCtx & { readonly turn: number }) => {
      const m = s.fam?.marks;
      if (m === undefined) return;
      m.hush = null;
      delete m.hushLeft;
      const board = new Set(port.things().map((th) => th.uid));
      for (const its of [m.jittery, m.calmer ?? {}]) for (const k of Object.keys(its)) if (!board.has(Number(k))) delete its[k];
      if (m.drawMore > 0) {
        port.emit("marks:nightShift", m.drawMore);
        kit.deal(m.drawMore);
      }
    },
    // Quiet on Set!: the next card lands quiet, after every lift (Turn It Up, Superfan); its own card's Loud is its own.
    hush: ({ s, card, n }) => {
      const hush = s.fam?.marks?.hush ?? null;
      return hush !== null && card !== null && card.uid !== hush ? 0 : n;
    },
    played: ({ s, card }) => {
      const m = s.fam?.marks;
      if (m?.softened !== undefined) delete m.softened;
      if (m === undefined || m.hush === null || card === null || card.uid === m.hush) return;
      const left = (m.hushLeft ?? 1) - 1;
      delete m.hushLeft;
      if (left > 1) m.hushLeft = left;
      if (left < 1) m.hush = null;
    },
    aim: ({ s, port, kit, th }) => {
      const j = jitteryOn(s, th.uid);
      if (j <= 0) return;
      port.emit("marks:jitterHit", j, th.uid);
      kit.frighten(th.uid, j);
    },
  },
  trophies: {},
  shown: (s, _ctx, say) => {
    const m = s.fam?.marks;
    if (m === undefined) return { fight: [], turn: [] };
    return { fight: m.drawMore > 0 ? [say("drawMore", m.drawMore)] : [], turn: m.hush !== null ? [say("hushNext", m.hushLeft ?? 1)] : [] };
  },
  // Jittery, for One More Thing's and Prop Box's list (TT-0.4).
  marks: { names: [AIMED_MORE], on: (s, th) => (jitteryOn(s, th.uid) > 0 ? [AIMED_MORE] : []) },
};
