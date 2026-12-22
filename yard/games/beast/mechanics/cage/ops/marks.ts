// The Marks family (A3 r1, part P-marks, 2026-12-17; the run's results/A3/r1/p1/author-3-p-marks.md): the pool's
// `marks` words (types.ts `POOL_WORDS.marks`), as synthesis 5.1 to 5.3, 5.11, 7 and 9.13 decided them and its fixer's
// F3 and F9 amended them. Each word's act, words, worth and what it grows with sit together here, with the state they
// keep and the points of the cage's rules they act at (ops/family.ts).
//
// - Jittery N (`jitter`, `jitterLoose`): a mark of the cage's. Each card aimed at the thing frightens it N more, once a
//   card, at the cage's `aim` point; the stacks add, and stay until it is caged (synthesis 7). The Fright lands through
//   the cage's own `frighten`, so it panics and runs things in as any Fright does.
// - Starstruck's readers (`starLoose`, `scareByStar`, `unstar`): its stacks are core's (`STARSTRUCK`, content/statuses.ts:
//   no tick, no cap, B6); Short Circuit reads them and takes them off.
// - Cornered and the count answered (`uncorner`, `uncount`, `unbonus`): the times it got out are the
//   cage's (`CageState.cornered`); Cornered's stacks are sized from them at each turn's start, so taking the stacks off
//   for one move keeps the times, and the turn's start sizes them again. The count is core's hit bonus under `COUNTED`.
//   `uncount` takes both off whole (2026-12-22, Lose Count), and keeps how much for the card's own reader (`softenedBy`).
// - Spooked on the room (`spookLoose`): one more stack on every loose thing, as `spook` adds one (B7, rules.ts).
// - `findAll` (every hider found), `weld` (no move takes bars down until his next turn: the cage's `cut` point),
//   `hushNext` (the next n cards this turn land quiet: the `hush` point, after every lift), `drawMore` (a power: cards more each turn, every
//   copy's added, F4), `barsByHundreds` (bars for each cell A Hundred Days shut this run: the block's, read as the fight
//   starts, and this fight's).
//
// Load order: the registry (ops/index.ts) loads this file, and rules.ts, words.ts and value.ts load the registry. This
// file imports at run time only what loads nothing of the cage's (core, types.ts, content/keys.ts, content/statuses.ts)
// and rules.ts's `corneredStacks`, a function declaration. It never imports words.ts, port.ts or value.ts: loaded from
// here while rules.ts is mid-load, words.ts's rules would read rules.ts's constants before they exist. The leaf's prices
// below are value.ts's, written again for that reason.

import type { CountDef, EncSim, EnemyState, EnemyUid, Game, Json } from "../../../../../packages/core/src/index.ts";
import { changeStacks } from "../../../../../packages/core/src/index.ts";
import { STARSTRUCK } from "../../../content/keys.ts";
import { TROPHY_NUMBERS } from "../../../content/relics.ts";
import { STARSTRUCK_BPS, makersOf, share } from "../../../content/statuses.ts";
import type { CagePort, CageState, PoolCardEv, ScalesCount, ThingView } from "../../types.ts";
import { POOL_WORDS, key } from "../../types.ts";
import { corneredStacks } from "../rules.ts";
import type { CardFight } from "../value.ts";
import type { Said, Who } from "../words.ts";
import type { Family, PointCtx, Quantity, WordAct, WordNow } from "./family.ts";

/** What Cut to Black took off a thing for its next move: the count to give back at the next turn's start, and its Cornered hit bonus a move, for the leaf. */
export type Unbonus = { count: number; extra: number };

/** The family's fight state (`CageState.fam.marks`), plain JSON. */
export type MarksState = {
  /** Jittery stacks, by thing. */
  jittery: Record<string, number>;
  /** Night Shift: cards more each turn, every copy's added (the fixer's F4). */
  drawMore: number;
  /** Steel Bars' weld: no move takes bars down until his next turn. */
  welded: boolean;
  /** Quiet on Set!: the card that made the next card quiet (its uid; -1 where the port names no card), or null. */
  hush: number | null;
  /** The cards it still makes quiet, where they are more than one. */
  hushLeft?: number;
  /** Cut to Black: the things whose next move takes no hit bonus this turn, by thing. */
  unbonus: Record<string, Unbonus>;
  /** What the card being played took off its thing's hits (`uncount`); absent between cards. */
  softened?: number;
  /** Cells A Hundred Days shut on the block before this fight (the run's), read as the fight starts. */
  hundreds: number;
};

const fresh = (): MarksState => ({ jittery: {}, drawMore: 0, welded: false, hush: null, unbonus: {}, hundreds: 0 });

/** This family's state in a fight, made fresh where the fight (or a save made before the pool) has none. */
export function marksOf(s: CageState): MarksState {
  const fam = (s.fam ??= {});
  return (fam.marks ??= fresh());
}

/** A thing's Jittery stacks: what rules.ts's list of marks on a thing reads (TT-0.4, Never Seen This Before) and the view's chip shows. */
export const jitteryOn = (s: CageState, uid: number): number => s.fam?.marks?.jittery[key(uid)] ?? 0;

/** The points the card being played took off its thing's hits, each hit softer by them (Lose Count's reader, ops/aims.ts). */
export const softenedBy = (s: CageState): number => s.fam?.marks?.softened ?? 0;

/** Jittery's chip as the fight page says it (TT-0.6: a count drawn on the page; graphics draws it). */
export const jitteryTip = (n: number, lamp = false): string => {
  const hit = n * (lamp ? TROPHY_NUMBERS.seekers_lamp.times : 1);
  return `Jittery ${n}: each card you aim at it frightens it ${hit} more.`;
};

/** Cells A Hundred Days shut this run: the block's before this fight, and this fight's. */
export const hundredsShut = (s: CageState): number => (s.fam?.marks?.hundreds ?? 0) + s.cells.filter((c) => c.hundred).length;

/** What Museum of Cages' word would give now, as `apply` reads it (ops/family.ts `Family.now`). */
const now = (ev: PoolCardEv, n: number, { cells }: WordNow): number | null => (ev === "barsByHundreds" ? n * cells.filter((c) => c.hundred).length : null);

// ---- the count's stacks ----------------------------------------------------------------------------------------------

/** The count's stacks on a thing (core `hitBonus` under `COUNTED`). */
const countedOf = (port: CagePort, uid: number): number => port.counted(uid);

// ---- the words' acts --------------------------------------------------------------------------------------------------

function addJittery(m: MarksState, port: CagePort, uid: number, n: number): void {
  if (n <= 0) return;
  const now = (m.jittery[key(uid)] ?? 0) + n;
  m.jittery[key(uid)] = now;
  port.emit("marks:jittery", now, uid);
}

/** Cut to Black (synthesis 9.13; the fixer's F9): the thing's next move takes no hit bonus, Cornered's or the count's; its escapes and its count stay. */
function unbonus(w: WordAct, th: ThingView): void {
  const { s, port, ctx } = w;
  const m = marksOf(s);
  const times = s.cornered[key(th.uid)] ?? 0;
  const counted = countedOf(port, th.uid);
  const had = m.unbonus[key(th.uid)];
  const extra = times > 0 ? corneredStacks(th, times, ctx) * Math.max(1, th.times) : 0;
  // Cornered's stacks off for its next move: the times it got out stay, so the turn's start sizes them again.
  if (times > 0) port.corner(th.uid, 0);
  if (counted > 0) port.uncount(th.uid, counted);
  m.unbonus[key(th.uid)] = { count: (had?.count ?? 0) + counted, extra: Math.max(had?.extra ?? 0, extra) };
  port.emit("marks:unbonus", 0, th.uid);
}

/**
 * A word's act. Only a word that writes this family's state makes it (`marksOf`): one that reads it, or finds nothing
 * to do, leaves the fight's state as it was, so the dry run that refuses a used-up card that would do nothing
 * (index.ts `spentForNothing`, which compares the state before and after) reads no bookkeeping as an act.
 */
function apply(ev: PoolCardEv, w: WordAct): void {
  const { s, port, n, aim, kit } = w;
  const owedOn = (uid: number): Unbonus | undefined => s.fam?.marks?.unbonus[key(uid)];
  switch (ev) {
    case "jitter":
      if (aim !== undefined && n > 0) addJittery(marksOf(s), port, aim.uid, n);
      return;
    case "jitterLoose":
      for (const th of kit.loose()) if (n > 0) addJittery(marksOf(s), port, th.uid, n);
      return;
    case "starLoose":
      for (const th of kit.loose()) port.setStars(th.uid, th.stars + 1);
      return;
    case "scareByStar":
      if (aim === undefined) return;
      if (aim.stars === 0) port.emit("marks:noStar", 0, aim.uid);
      kit.frighten(aim.uid, n * aim.stars);
      return;
    case "unstar":
      if (aim !== undefined && aim.stars > 0) port.setStars(aim.uid, 0);
      return;
    case "uncorner": {
      if (aim === undefined) return;
      if ((s.cornered[key(aim.uid)] ?? 0) === 0) return port.emit("marks:noCornered", 0, aim.uid);
      delete s.cornered[key(aim.uid)];
      port.corner(aim.uid, 0);
      const owed = owedOn(aim.uid);
      if (owed !== undefined) owed.extra = 0;
      port.emit("marks:uncornered", 0, aim.uid);
      return;
    }
    case "uncount": {
      if (aim === undefined) return;
      // What Cut to Black holds back this turn goes too: it is what the thing would get back.
      const owed = owedOn(aim.uid);
      const times = s.cornered[key(aim.uid)] ?? 0;
      const held = owed === undefined ? 0 : owed.count + (times > 0 ? corneredStacks(aim, times, w.ctx) : 0);
      const off = aim.bonus + held;
      if (off === 0) return port.emit("marks:noCount", 0, aim.uid);
      delete s.cornered[key(aim.uid)];
      port.corner(aim.uid, 0);
      port.uncount(aim.uid, countedOf(port, aim.uid));
      const m = marksOf(s);
      delete m.unbonus[key(aim.uid)];
      m.softened = off;
      port.emit("marks:softened", off, aim.uid);
      return;
    }
    case "unbonus":
      if (aim !== undefined) unbonus(w, aim);
      return;
    case "spookLoose":
      // B7: a uid stands once for each Spooked on it (types.ts `CageState.spooked`).
      for (const th of kit.loose()) s.spooked.push(th.uid);
      return;
    case "findAll":
      for (const th of port.things()) {
        if (!th.hides || s.found.includes(th.uid)) continue;
        s.found.push(th.uid);
        port.emit("found", 0, th.uid);
      }
      return;
    case "weld":
      marksOf(s).welded = true;
      port.emit("marks:welded", 0);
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
    case "barsByHundreds": {
      const cells = hundredsShut(s);
      if (cells === 0) port.emit("marks:noHundreds", 0);
      kit.addBars(n * cells);
      return;
    }
    default:
      throw new Error(`the marks family has no word ${ev}`);
  }
}

// ---- the words' words -----------------------------------------------------------------------------------------------

const barsNoun = (k: number): string => (k === 1 ? "bar" : "bars");

/** A word's clause on a card, lower case; an aimed word said of `who` (words.ts `clauseOf`). */
function text(ev: PoolCardEv, k: number, q: Quantity, who: Who, said: Said): string {
  const num = q(() => "");
  const a = who === "a thing";
  const softer = said.softer === null ? "softer" : `${said.softer} softer`;
  switch (ev) {
    // A3 r2 (TT-4): under The Seeker's Lamp each Jittery counts its times.
    case "jitter":
      return `give ${who} ${num} Jittery: each card you aim at it frightens it ${said.held.has("seekers_lamp") ? TROPHY_NUMBERS.seekers_lamp.times : 1} more for each Jittery`;
    case "jitterLoose":
      return `give every loose thing ${num} Jittery: each card you aim at one frightens it ${said.held.has("seekers_lamp") ? TROPHY_NUMBERS.seekers_lamp.times : 1} more for each Jittery`;
    case "starLoose":
      // As `star` says it (words.ts, B6): it stacks, and softens its hits until it is caged.
      return `make every loose thing Starstruck: its hits are ${softer} until it is caged`;
    case "scareByStar":
      return `frighten ${who} ${num} for each Starstruck on it`;
    case "unstar":
      return a ? "take a thing's Starstruck off" : "take its Starstruck off";
    case "uncorner":
      return `take ${a ? "a thing's" : "its"} Cornered off, and forget the times it got out`;
    case "uncount":
      return `take ${a ? "a thing's" : "its"} Cornered and its whole count off`;
    case "unbonus":
      // The fixer's F9: Cut to Black leads with its answer, so it opens as no Frighten card does (B5.29-look-alike).
      return `${a ? "pick a thing: " : ""}Cornered and the count add nothing to its next move`;
    case "spookLoose":
      // As `spook` says it (words.ts, B7).
      return "make every loose thing Spooked: every Loud number lands on it once more for each Spooked";
    case "findAll":
      return "find every hiding thing: each shows its intent";
    case "weld":
      // No word of what stays or leaves ("move" is one to page.look-alike's reader): the guard's move is Cut the Bars.
      return "weld the bars: nothing can cut them until your next turn";
    case "hushNext":
      return k > 1 ? `the next ${num} cards you play this turn are quiet` : "the next card you play this turn is quiet";
    case "drawMore":
      return `for the rest of the fight, draw ${k === 1 ? "1 more card" : `${num} more cards`} at the start of each turn`;
    case "barsByHundreds":
      return `put up ${q(barsNoun)} for each cell A Hundred Days shut this run`;
    default:
      return ev;
  }
}

/** A family event's line ("marks:jittery"); `names` the thing it is about. */
function line(ev: string, n: number, names: readonly string[]): string | null {
  const it = names[0] ?? "It";
  switch (ev) {
    case "marks:jittery":
      return `${it} is Jittery ${n}: each card you aim at it frightens it ${n} more.`;
    case "marks:jitterHit":
      return `Jittery: ${it} takes ${n} more Fright.`;
    case "marks:noStar":
      return `${it} is not Starstruck: there is nothing to cash in.`;
    case "marks:noCornered":
      return `${it} is not Cornered.`;
    case "marks:uncornered":
      return `${it} is no longer Cornered, and the times it got out are forgotten.`;
    case "marks:softened":
      return `Each of ${it}'s hits is ${n} softer.`;
    case "marks:noCount":
      return `${it} is not Cornered and has no count to take off.`;
    case "marks:unbonus":
      return `${it}'s next move takes no hit bonus.`;
    case "marks:welded":
      return "The bars are welded: nothing can cut them until your next turn.";
    case "marks:hush":
      return "The next card you play this turn is quiet.";
    case "marks:nightShift":
      return `Night Shift: you draw ${n} more ${n === 1 ? "card" : "cards"}.`;
    case "marks:noHundreds":
      return "A Hundred Days has shut no cell yet this run.";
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
/** The sim's leaf prices each stack of the count (the classic Grit key) at this, in health (sim eval.ts `EVAL_WEIGHTS.enemyStatus.grit`). */
const COUNT_AT_LEAF = 1.5;
/** The probe's fight (value.ts `A_FIGHT`): a thing's hit, things loose, bursts a fight, and the moves a thing has left once marked. */
const HIT = 5;
const LOOSE = 1.5;
const ESCAPES = 0.3;
const MOVES = 1.5;
/** Turns of a fight left after a power goes down, and the cells A Hundred Days has shut when Tally Marks is drawn. */
const TURNS_LEFT = 2;
const HUNDREDS = 1;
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
    case "starLoose":
      return HIT * (1 - STARSTRUCK_BPS / 10000) * LOOSE * MOVES;
    case "scareByStar":
      return fright(n);
    case "unstar":
      return -HIT * (1 - STARSTRUCK_BPS / 10000);
    case "uncorner":
      return HIT * 0.5 * ESCAPES * MOVES;
    // Cornered's answer (as `uncorner`), and a boss's count.
    case "uncount":
      return HIT * 0.5 * ESCAPES * MOVES + COUNTS;
    case "unbonus":
      return HIT * 0.5 * ESCAPES;
    case "spookLoose":
      return fright(k.loudAfter) * LOOSE;
    case "findAll":
      return 1;
    case "weld":
      return BAR;
    // Its noise would have panicked the cage, a bar a point, as Duck's calm is priced.
    case "hushNext":
      return BAR * 2 * k.caged * Math.max(1, n);
    case "drawMore":
      return n * CARD * TURNS_LEFT;
    case "barsByHundreds":
      return BAR * Math.min(n * HUNDREDS, 2 * k.push);
    default:
      return 0;
  }
}

/** Aimed cards in a hand at the starter's share (value.ts `CardFight.aimed`), from the game's own starter. */
function aimedAHand(game: Game): number {
  const starter = game.content.starterDeck.map((id) => game.content.cards[id]).filter((d) => d !== undefined && d.type !== "junk");
  return starter.length === 0 ? 0 : (starter.filter((d) => d!.type === "attack").length / starter.length) * game.content.tuning.draw;
}

/** The family's state at a search's leaf, in health: Jittery on what is loose, Night Shift down, and the hit bonus Cut to Black gives back. */
function value(es: EncSim, s: CageState): number {
  const m = s.fam?.marks;
  if (m === undefined) return 0;
  const loose = es.enc.enemies.filter((e) => !s.inCage.includes(e.uid));
  const aimed = aimedAHand(es.game);
  let v = 0;
  for (const e of loose) {
    const j = m.jittery[key(e.uid)] ?? 0;
    if (j > 0) v += FOE_HP * Math.min(j * aimed, e.hp);
  }
  if (m.drawMore > 0 && loose.length > 0) v += m.drawMore * CARD;
  // The leaf is read after the things' turn: the move went without its bonus, which comes back as the next turn starts.
  for (const e of es.enc.enemies) {
    const owed = m.unbonus[key(e.uid)];
    if (owed !== undefined) v -= owed.extra + COUNT_AT_LEAF * owed.count;
  }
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
      name: "Jittery",
      on: "foe",
      read: (es, s) => Object.fromEntries(es.enc.enemies.map((e) => [e.uid, jitteryOn(stateOf(s), e.uid)])),
      set: (es, s, n, foe) => {
        const m = marksOf(stateOf(s));
        for (const e of named(es, foe)) {
          if (whole(n) === 0) delete m.jittery[key(e.uid)];
          else m.jittery[key(e.uid)] = whole(n);
        }
      },
      // Synthesis 7's sentence. Raised by Peekaboo and Musical Chairs; it goes only with the thing, into a cell. Taken
      // away, the next card aimed at it frightens it less. A3 r2 (TT-7): its makers named from the pack.
      says: `${makersOf(["jitter", "jitterLoose"], { one: "makes", many: "make" })} it jumpy. Each card I aim at it frightens it that much more, until I cage it.`,
      claims: { raisedBy: ["card"], loweredBy: [], does: [{ move: "hurts", when: "card" }] },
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
      // Synthesis 7's sentence (B6: no tick, no cap). Raised by Selfie, Free Samples and Cut to Black; Short Circuit takes
      // it off. Taken away, its hits land harder. Its makers named from the pack (A3 r2, TT-7). A3 r2 measured a second
      // job, a lighter push in the cage: content.count-twice read it as the bars' job (raising bars gave back what taking
      // it away took on 25 of 30 steps), so it was taken out again.
      says: `${makersOf(["star", "starLoose"], { one: "puts", many: "put" })} it on. Until it is caged its hits are ${share(10000 - STARSTRUCK_BPS)} softer, and Short Circuit cashes it in.`,
      claims: { raisedBy: ["card"], loweredBy: ["card"], does: [{ move: "guards", when: "foes" }] },
      mechanic: "the cage",
    },
  ];
}

// ---- the family --------------------------------------------------------------------------------------------------------

/** Each word that grows, and what it grows with (`plan.scalesSaid` holds its words). */
const GROWS: Partial<Readonly<Record<PoolCardEv, ScalesCount>>> = {
  scareByStar: "Starstruck on it",
  barsByHundreds: "cells A Hundred Days shut",
};

export const marks: Family = {
  id: "marks",
  part: "P-marks",
  words: POOL_WORDS.marks,
  fresh: fresh as () => Json,
  apply,
  text,
  worth,
  now,
  grows: GROWS,
  line,
  counts,
  value: (es, s) => value(es, s),
  at: {
    init: ({ s, block }) => {
      const hundreds = block.filter((c) => c.hundred).length;
      if (hundreds > 0) marksOf(s).hundreds = hundreds;
    },
    turnStart: ({ s, port, kit }: PointCtx & { readonly turn: number }) => {
      const m = s.fam?.marks;
      if (m === undefined) return;
      m.welded = false;
      m.hush = null;
      delete m.hushLeft;
      const board = new Set(port.things().map((th) => th.uid));
      // Cut to Black's move is made: the count comes back after the cage counts the move (its Cornered, the cage sized
      // again from the times it got out).
      for (const [k, owed] of Object.entries(m.unbonus)) if (owed.count > 0 && board.has(Number(k))) port.count(Number(k), owed.count);
      m.unbonus = {};
      for (const k of Object.keys(m.jittery)) if (!board.has(Number(k))) delete m.jittery[k];
      if (m.drawMore > 0) {
        port.emit("marks:nightShift", m.drawMore);
        kit.draw(m.drawMore);
      }
    },
    // Quiet on Set!: the next card lands quiet, after every lift (Up to Eleven, Superfan); its own card's Loud is its own.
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
    // A3 r2 (judge-sameness 1.3): under The Seeker's Lamp each Jittery counts its times (content/relics.ts).
    aim: ({ s, port, ctx, kit, th }) => {
      const j = jitteryOn(s, th.uid) * (ctx.r.seekers_lamp ? TROPHY_NUMBERS.seekers_lamp.times : 1);
      if (j <= 0) return;
      port.emit("marks:jitterHit", j, th.uid);
      kit.frighten(th.uid, j);
    },
    // A burst Corners a thing again; Cut to Black's move still takes no hit bonus.
    burst: ({ s, port, ctx, th }) => {
      const owed = s.fam?.marks?.unbonus[key(th.uid)];
      if (owed === undefined) return;
      port.corner(th.uid, 0);
      owed.extra = corneredStacks(th, s.cornered[key(th.uid)] ?? 0, ctx) * Math.max(1, th.times);
    },
    cut: ({ s, n }) => (s.fam?.marks?.welded === true ? 0 : n),
  },
  trophies: {},
  shown: (s, _ctx, say) => {
    const m = s.fam?.marks;
    if (m === undefined) return { fight: [], turn: [] };
    return { fight: m.drawMore > 0 ? [say("drawMore", m.drawMore)] : [], turn: [...(m.welded ? [say("weld", 1)] : []), ...(m.hush !== null ? [say("hushNext", m.hushLeft ?? 1)] : [])] };
  },
  // Jittery, for Never Seen This Before's and Prop Box's list (TT-0.4).
  marks: { names: ["Jittery"], on: (s, th) => (jitteryOn(s, th.uid) > 0 ? ["Jittery"] : []) },
};
