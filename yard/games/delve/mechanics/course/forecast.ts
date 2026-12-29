// The forecast (2.3; promise 3): before Work is pressed each block shows what will fire there and at which tier, and
// "what is shown is what happens". The Work is public and has no chance in it, so the forecast is the turn's end itself,
// run on a copy of the fight. T5 r2 (looker-rules F3, looker-screen S3): the port reported each fire and no screen had a
// source to show it from.
//
// A4 r2 (LN446, LN457: the damage preview and the fight's resolution are one function): every forecast here is one run
// of the step's own turn end (core `runTurnEnd`: the course's Work as the fight lays it, its keepsakes held, then the
// noise hearing it) on a copy, watched through the course's port (port.ts `watchingWork`): each fire as the Work makes
// it, and each hit with the card that made it and the amount core deals the foe, its statuses and Wren's in it. Before,
// the fires came from a second Work run with a port of its own and the page sized each hit from the card's tier, so a
// worked edge fired again (Draw the Edge, Two-Headed Hammer) showed one hit and dealt two, and Rise, Undermined, a lit foe
// and the Stonemason's Gloves were in the fight and not on the card.

import type { CardId, CardUid, EncSim, EventBlock, EventLog, Game, GameEvent, GameState, LogEntry, PayloadFire } from "../../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, forecastTurn, runTurnEnd } from "../../../../packages/core/src/index.ts";
import { weighingTold } from "./cards-now.ts";
import { cardData, courseOf, dataFn, rowView, workRules } from "./data.ts";
import { blocksBack } from "./foes/holds.ts";
import { atPoint, startReads, withHeld } from "./keepsakes.ts";
import { lightsLit } from "./ops/counts.ts";
import { gapsOf } from "./ops/marks.ts";
import { rollOf } from "./ops/roll.ts";
import { guardKept } from "./ops/row.ts";
import { strikeFromBehind, watchingWork } from "./port.ts";
import { rowOf, rowProblem } from "./row.ts";
import type { Count, FoeKind, FoeSign } from "../types.ts";
import { COURSE, FOE_KINDS } from "../types.ts";
import { rollsOffIn } from "./work.ts";

/**
 * One fire the Work would make: its block (from 0, or -1 for a thing beside the course, which fires as the Work starts:
 * T4 round 4, Temper), the card's uid, the tier it fires at, and which fire of the card it is this
 * Work (from 1). An edge's tier holds Temper's lift (promise 30). With `after` it is no fire more: it is what that fire
 * does after this Work (2026-12-22; work.ts, "After this Work"), in its own place in the order, so the hits it deals are
 * its own and the page lights the card's block again as it comes.
 */
export type Fire = { readonly at: number; readonly uid: number; readonly tier: number; readonly times: number; readonly after?: true; /** With `after`: the card in the hand by which a card that dug does what it does elsewhere too, within its own fire (Elbow Grease). */ readonly by?: number; /** It is no fire: the card gives Guard in place of one (2026-12-24, Hunker Down). */ readonly guards?: true };

/** The course's events that begin the entries of `Preview.fires`, one each, in order: what a replay counts to know which is on. */
export const startsFire = (ev: string): boolean => ev === "fired" || ev === "acted" || ev === "hunkered";

/**
 * One hit the Work deals a foe: the card (or thing standing) that made it, the foe, what core's hit was for, and the fire
 * of that card it was dealt in (its index in the preview's fires; -1 for a hit a thing deals in another card's fire, as
 * a lode's ore hits as a Pick digs).
 */
export type Dealt = { readonly card: number; readonly foe: number; readonly amount: number; readonly fire: number; /** Which of that card's strikes it is of, and whether that was at each foe there is of a kind (2026-12-25). */ readonly strike: number; readonly all?: true; /** The piece it struck, of a foe that lies along the course. */ readonly piece?: number; /** It is the card's Guard, which a Drop Your Guard has hit in its place (2026-12-24). */ readonly guard?: true; /** It is what was left of a hit that felled the foe before this one (Long Handle). */ readonly carried?: true };

/** The tiers `by` gives `to` in the Work: Temper, a Cairn, a Chisel. */
export type Lift = { readonly by: number; readonly to: number; readonly n: number };

/**
 * What each gives each, all its goes together: of a card that has gone, only what it had by its last go. `from`: the first go
 * the tiers are there for. Regression (a run by mouse, 2026-12-24): Both Hands between two Cairns had them go again after its
 * own hit, and the Cairn before it said "+12" for a hit that three of them had raised.
 */
function inTime(lifts: readonly (Lift & { readonly from: number })[], fires: readonly Fire[]): readonly Lift[] {
  const out = new Map<string, Lift>();
  for (const { by, to, n, from } of lifts) {
    const last = fires.findLastIndex((f) => f.uid === to);
    // A card that gives Guard in place of its fire has nothing of its tiers.
    if (last < 0 || (from <= last && fires[last]!.guards !== true)) out.set(`${by}:${to}`, { by, to, n: n + (out.get(`${by}:${to}`)?.n ?? 0) });
  }
  return [...out.values()];
}

/** The Cracks a foe gets for the hits of `card` from what lies on the card's block (2026-12-24, ops/blocks.ts), all its hits together. */
export type BlockGave = { readonly card: number; readonly foe: number; readonly n: number };

/** The two cards beside `by` that it has go again, the left one first: Both Hands. */
export type Pair = { readonly by: number; readonly twins: readonly [number, number] };

/**
 * A hit as a card's face reads it (`Dealt` without the card that dealt it). The foe is kept so a fire that strikes each
 * foe twice reads as two strikes (A4 carry, 2026-12-19; ADDENDUM 10 item 2: Hail of Stones laid read "5 all").
 */
export type Struck = Pick<Dealt, "amount" | "fire" | "strike" | "all" | "foe" | "piece" | "guard" | "carried">;

/** The hits by what takes them: each foe's, or each piece's of a foe that lies along the course (The Adder, 2026-12-24: Cave-In laid against it read "Hit 119 every foe", the sum of four pieces). */
export function byStruck(hits: readonly Struck[]): readonly (readonly Struck[])[] {
  const by = new Map<string, Struck[]>();
  for (const d of hits) {
    const key = `${d.foe}:${d.piece ?? ""}`;
    by.set(key, [...(by.get(key) ?? []), d]);
  }
  return [...by.values()];
}

/**
 * The seam's ore one fire of the Work digs (ops/dig.ts `take`: the seam's `dug`), by the card that fired and the fire's
 * index in the preview's fires. A fire that digs none has no entry. A4 r2 fixer (2026-12-19; LN446, LN457): the face's
 * chip sized the dig by a rule of its own, and said a Pick dug under Stamp, the Deep Drill too soft, and the ore before
 * a Digging Cairn, Strip the Seam or Follow the Vein changed it.
 */
export type Dug = { readonly card: number; readonly fire: number; readonly n: number };

/** What a card read of each count it reads, and how many foes it found of a kind it names (2026-12-22, Ambush). */
export type Counted = Readonly<Partial<Record<Count | FoeKind, number>>>;

/**
 * The turn's end of a row, as the step makes it, on a copy: its fires in order, every hit dealt to a foe in order with
 * its card, the seam's ore each fire digs, the events said (empty when not asked for), and the fight after it, before the
 * foes' turn.
 */
export type Preview = {
  readonly fires: readonly Fire[];
  readonly dealt: readonly Dealt[];
  /** Each hit a foe let do nothing, for what it would have dealt (2026-12-23: the Risen Stone keeps the first card that strikes it). */
  readonly stopped: readonly Dealt[];
  /** The tiers each card or thing gives another in it (2026-12-23), one entry a pair. */
  readonly lifts: readonly Lift[];
  /** The two cards beside one that has them go again for being the same (2026-12-24, Both Hands), by all three uids. */
  readonly pairs: readonly Pair[];
  readonly blockGave: readonly BlockGave[];
  /** The cards on the blocks left and right of a thing that weighs the row (2026-12-24, Rocking Stone), by its uid (`weighingTold`). */
  readonly weighed: Readonly<Record<number, readonly [number, number]>>;
  readonly dug: readonly Dug[];
  /**
   * The lights lit (ops/counts.ts `lightsLit`, the one count of light) as each fire of the Work is done, by the fire's
   * index. A4 r3 fixer (2026-12-19; LN444, LN468): the page asked whether a card with the op `light` had fired, so a
   * Lamp Niche's lit walls left the foes drawn dark through the Work, and a dark foe's mark said nothing of the light.
   */
  readonly lit: readonly number[];
  /** The Guard each fire of the Work gives Wren, by the fire's index, where it gives any (2026-12-22). */
  readonly guards: readonly { readonly card: number; readonly fire: number; readonly n: number }[];
  /** The Guard each block with nothing on it gives as the Work passes it (Straw Bale), left to right. */
  readonly strewn: readonly { readonly at: number; readonly n: number }[];
  /** The laid cards the fight is over before, in a Work that ends it. */
  readonly late: readonly number[];
  /**
   * What each card's last fire read of each count, by its uid (2026-12-22): Burst the Vein's ore after this Work, Night
   * Eyes' foes in the dark. And the most foes any of its fires found of a kind it names, 0 where none found one.
   */
  readonly counts: Readonly<Record<number, Counted>>;
  /** What the foes' own rules do to her things in the Work and as it ends, in order (2026-12-22, course/foes); empty where the events are not asked for. */
  readonly signs: readonly FoeSign[];
  readonly events: readonly EventBlock[];
  readonly after: GameState;
};

/** Whether a foe's blow gave a wall of hers this health in place of taking it (Is That All?, 2026-12-24); a card's own gift to a wall names no foe. */
export const feedsWall = (e: GameEvent): boolean => e.e === "mech" && e.by === COURSE && e.ev === "mended" && e.about?.foe !== undefined;

/** The sign an event of the log carries, if it is one. */
export const signIn = (e: GameEvent): FoeSign | null => (e.e === "mech" && e.by === COURSE && e.ev === "sign" ? ((e.about?.own ?? null) as unknown as FoeSign | null) : null);

/** The blows at Wren that land as they are said, whose number is what they land for. */
const BLOWS: ReadonlySet<FoeSign["kind"]> = new Set(["spear", "jumps", "bite", "pick", "rolls", "treads", "erupts", "answers"]);

/**
 * The signs of a run as it is heard, each blow with what it takes from Wren (`FoeSign.takes`): what is left of the hits that
 * follow it, up to its number, past her walls and her Guard. As asked (2026-12-24): "a number in the colour of harm on a card
 * is exactly health she then loses".
 */
function signsHeard(): { readonly signs: readonly FoeSign[]; readonly hear: (e: GameEvent) => FoeSign | null } {
  const signs: FoeSign[] = [];
  let blow: { readonly at: number; readonly sign: FoeSign; left: number; takes: number } | null = null;
  const hear = (e: GameEvent): FoeSign | null => {
    const sign = signIn(e);
    if (sign !== null) {
      signs.push(sign);
      if (sign.turned === true) {
        blow = null;
        signs[signs.length - 1] = { ...sign, takes: 0 };
      } else if (BLOWS.has(sign.kind) && (sign.n ?? 0) > 0) {
        // A rock that rolls onto a wall comes down on nobody else.
        blow = sign.kind === "rolls" && "card" in sign.on ? null : { at: signs.length - 1, sign, left: sign.n!, takes: 0 };
        signs[signs.length - 1] = { ...sign, takes: 0 };
      }
    }
    if (blow !== null && e.e === "hit" && e.target.unit === "player") {
      blow.left -= e.amount;
      blow.takes += Math.max(0, e.amount - (e.taken ?? 0) - e.absorbed);
      signs[blow.at] = blow.takes < blow.sign.n! ? { ...blow.sign, takes: blow.takes } : blow.sign;
      if (blow.left <= 0) blow = null;
    }
    return sign;
  };
  return { signs, hear };
}

/**
 * The turn's end of `payload` on `es` itself (a copy the caller owns), watched. Null for a row the module refuses
 * (`rowProblem`). With `said` the events are kept, said as the step says them; without, the log stays quiet and only
 * the fires are read (a hit's amount is read off core's `hit` event, which a quiet log does not keep).
 */
function watched(es: EncSim, payload: string, said: boolean): Preview | null {
  const row = rowOf(payload);
  if (row === null || rowProblem(rowView(es, courseOf(es)), row) !== null) return null;
  const fires: Fire[] = [];
  const dealt: Dealt[] = [], stopped: Dealt[] = [], lifts: (Lift & { readonly from: number })[] = [], pairs: Pair[] = [], blockGave: { card: number; foe: number; n: number }[] = [];
  const { signs, hear } = signsHeard(), weighed: Record<number, readonly [number, number]> = {};
  const strewn: { at: number; n: number }[] = [], late: number[] = [];
  let ofGuard = false, goesOn = false;
  let striking: Omit<Dealt, "amount"> | null = null;
  const log = createLog(said);
  // Core's hit on the foe the port is hitting is that card's hit: one event, the amount with every status in it.
  const seen: EventLog = {
    ...log,
    emit: (e) => {
      if (striking !== null && e.e === "hit" && e.target.unit === "enemy" && (e.target.uid as number) === striking.foe) {
        dealt.push({ ...striking, amount: e.amount });
        striking = null;
      }
      hear(e);
      log.emit(e);
    },
  };
  const run = encSim({ game: es.game, state: es.state, log: seen });
  // The seam's ore dug as each fire starts (the course's own state, which the Work changes in place): what it rose by
  // until the next fire starts, or the turn's end, is the fire's.
  const c = courseOf(es);
  const dug: Dug[] = [];
  let mark = c.dug;
  const lit: number[] = [];
  const guards: { card: number; fire: number; n: number }[] = [];
  const counts: Record<number, Partial<Record<Count | FoeKind, number>>> = {};
  const data = dataFn(es.game);
  /** The strike each card is at, and the foes it has been at where it is made one foe at a time. */
  const struckBy = new Map<number, { readonly strike: number; readonly all?: true; readonly on?: Set<number> }>();
  let strikes = 0;
  const strikeOf = (card: number): Pick<Dealt, "strike" | "all"> => ((s) => ({ strike: s?.strike ?? 0, ...(s?.all === true ? { all: true as const } : {}) }))(struckBy.get(card));
  /** The fire a hit of `card` is dealt in: the one being made, where that is its own. */
  const fireOf = (card: number): number => (fires.at(-1)?.uid === card ? fires.length - 1 : -1);
  const settle = (): void => {
    const fire = fires.length - 1;
    if (fire >= 0 && c.dug > mark) dug.push({ card: fires[fire]!.uid, fire, n: c.dug - mark });
    if (fire >= 0) lit[fire] = lightsLit(c, data);
    mark = c.dug;
  };
  watchingWork(
    {
      fired: (at, uid, tier, times) => {
        settle();
        fires.push({ at, uid, tier, times });
      },
      acts: (at, uid, tier, times, by) => {
        settle();
        fires.push({ at, uid, tier, times, after: true, ...(by === undefined ? {} : { by }) });
      },
      covers: (at, uid, tier) => {
        settle();
        fires.push({ at, uid, tier, times: 1, guards: true });
      },
      weighs: (by, left, right) => void (weighed[by] = weighingTold(weighed[by], left, right)),
      guardHits: (_by, deal) => {
        ofGuard = true;
        deal();
        ofGuard = false;
      },
      lifts: (by, to, n) => void lifts.push({ by, to, n, from: fires.length - (fires.at(-1)?.uid === to ? 1 : 0) }),
      pairs: (by, twins) => void pairs.push({ by, twins }),
      blockGives: (card, foe, n) => {
        const had = blockGave.find((g) => g.card === card && g.foe === foe);
        if (had === undefined) blockGave.push({ card, foe, n });
        else had.n += n;
      },
      strikes: (card, all, one) => {
        const on = struckBy.get(card)?.on;
        if (one !== undefined && on !== undefined && !on.has(one)) on.add(one);
        else struckBy.set(card, { strike: ++strikes, ...(all ? { all: true as const } : {}), ...(one === undefined ? {} : { on: new Set([one]) }) });
      },
      stopped: (card, foe, amount) => stopped.push({ card, foe, amount, fire: fireOf(card), ...strikeOf(card) }),
      carries: () => void (goesOn = true),
      strewn: (at, n) => void strewn.push({ at, n }),
      unfired: (cards) => void late.push(...cards),
      hitting: (card, foe, deal, piece) => {
        striking = { card, foe, fire: fireOf(card), ...strikeOf(card), ...(piece === undefined ? {} : { piece }), ...(ofGuard ? { guard: true as const } : {}), ...(goesOn ? { carried: true as const } : {}) };
        goesOn = false;
        try {
          deal();
        } finally {
          striking = null;
        }
      },
      guarded: (n, by) => {
        const fire = by === undefined ? fires.length - 1 : fires.findLastIndex((f) => f.uid === by);
        if (fire < 0 || n <= 0) return;
        // A card that fired twice is owed twice (Brace): each to a fire of its own, the one with the least so far.
        const given = guards.filter((g) => (by === undefined ? g.fire === fire : g.card === by));
        if (given.length > 0) given.reduce((a, b) => (b.n < a.n ? b : a)).n += n;
        else guards.push({ card: fires[fire]!.uid, fire, n });
      },
      counts: (card, count, n) => {
        const read = (counts[card] ??= {});
        read[count] = FOE_KINDS.some((k) => k === count) ? Math.max(n, read[count] ?? 0) : n;
      },
    },
    () => {
      seen.open("endTurn", "Forecast of the Work");
      runTurnEnd(run, payload);
      seen.close();
    },
  );
  settle();
  return { fires, dealt, stopped, lifts: inTime(lifts, fires), pairs, blockGave, weighed, dug, lit, guards, strewn, late, counts, signs, events: seen.take(), after: es.state };
}

/**
 * The preview of the row `payload` (A4 r2, LN446, LN457): the step's own turn end on a copy of `state`, watched, with its
 * events said. The page reads every number it previews of the Work off it: the fires and their tiers, each hit a laid
 * card deals, what is said, and the fight after. Null for a row the module refuses. Reads `state` and writes nothing.
 */
export function preview(game: Game, state: GameState, payload: string): Preview | null {
  const after = cloneState(state);
  return watched(encSim({ game, state: after, log: createLog(false) }), payload, true);
}

/** After a card's id: the same card, that does nothing as it activates. */
const BLANK = "~blank";
const blanked = new WeakMap<Game, Game>();
/** The game with such a card beside each that is not built. */
function withBlanks(game: Game): Game {
  let g = blanked.get(game);
  if (g === undefined) {
    const blanks = Object.entries(game.content.cards).flatMap(([id, def]) => {
      if (def.type === "junk") return [];
      const data = cardData(game, id);
      if (data === null || data.kind === "stands" || data.kind === "spike" || data.wall !== undefined) return [];
      const { digs: _digs, onFace: _onFace, deep: _deep, ...rest } = data;
      return [[`${id}${BLANK}`, { ...def, mech: { ...def.mech, [COURSE]: { ...rest, ops: [] } } }]];
    });
    blanked.set(game, (g = { ...game, content: { ...game.content, cards: { ...game.content.cards, ...(Object.fromEntries(blanks) as Game["content"]["cards"]) } } }));
  }
  return g;
}

/**
 * The laid cards that do nothing in the Work of `payload` (2026-12-25): with a card in its place that does nothing as it activates, the
 * Work says the same and leaves the fight the same. Of two that do the same for the row, the left one is told and the other does it.
 * One that hits, digs, gives Guard or levels is not asked about, nor is one that is built: that it stands is what it does.
 */
export function idleIn(game: Game, state: GameState, payload: string, p: Preview): readonly number[] {
  const acts = new Set([...[p.dealt, p.stopped, p.dug, p.guards, p.blockGave].flatMap((all) => all.map((x) => x.card)), ...[p.lifts, p.pairs].flatMap((all) => all.map((x) => x.by))]);
  const asked = (rowOf(payload) ?? []).flatMap(({ uid }) => (acts.has(uid) || !p.fires.some((f) => f.uid === uid && f.guards !== true) ? [] : [uid as CardUid]));
  if (asked.length === 0) return [];
  const blanks = withBlanks(game), said = (x: Preview): string => JSON.stringify([allOf(x.events).filter((e) => e.e !== "mech" || !IDLE_SAID.has(e.ev)), x.after], (key, v: unknown) => (key === "told" ? undefined : v)).replaceAll(BLANK, "");
  const whole = said(p), out: CardUid[] = [];
  for (const uid of asked) {
    const deck = { ...state.run.deck };
    for (const x of [...out, uid]) deck[x] = { ...deck[x]!, card: `${deck[x]!.card}${BLANK}` as CardId };
    const without = blanks.content.cards[deck[uid]!.card] === undefined ? null : preview(blanks, { ...state, run: { ...state.run, deck } }, payload);
    if (without !== null && said(without) === whole) out.push(uid);
  }
  return out;
}
/** What the course says of a card that finds nothing, which a blank one does not. */
const IDLE_SAID: ReadonlySet<string> = new Set(["nothing", "alone", "short"]);
const allOf = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? allOf(x.children) : [x]));

/**
 * The course's `endTurn.forecast` (core `EndTurnPayloads.forecast`; LN38, harness HG-B item 1): what the row `payload`
 * would fire on the course, block by block in the Work's order. Core's `payloadForecast` calls it on a copy of the fight
 * drawn from public information, only for a row `problem` takes, and drops the copy after, so the turn's end runs on it.
 * A thing beside the course fires from no block, and the contract's fire has a place from 0 (`mechanic.forecast`), so
 * the member leaves those fires out: the edges' tiers still hold Temper's lift, and `forecast` below keeps them for the
 * page's marks beside the course. What a card does after this Work is no fire, nor is the Guard it gives in place of one, and both are left out too. Ask A1-forecast-bounds (to the harness) asks the contract for a fire from no place;
 * with it, these fires join the member.
 */
export function fires(es: EncSim, payload: string): PayloadFire[] | null {
  const seen = watched(es, payload, false);
  if (seen === null) return null;
  return seen.fires.flatMap((f) => (f.at < 0 || f.after === true || f.guards === true ? [] : [{ at: f.at, card: f.uid as CardUid, tier: f.tier, times: f.times }]));
}

/**
 * What the row `payload` would fire, block by block in the Work's order, laid cards and built things alike, those beside
 * the course at -1; the fires stop where the fight would end. Null for a row the module refuses (`rowProblem`). Reads
 * `state` and writes nothing. Its fires on the course are the contract's member's (`fires`).
 */
export function forecast(game: Game, state: GameState, payload: string): Fire[] | null {
  const seen = watched(encSim({ game, state: cloneState(state), log: createLog(false) }), payload, false);
  return seen === null ? null : [...seen.fires];
}

/**
 * The Work of the row `payload` as it would happen, said (T5 r3, LN32 (4); looker-rules R8, looker-first-timer F2,
 * looker-screen S3): its events, as the step's own turn end makes them (the course's Work, then the noise hearing it),
 * on a copy of the fight with the log on, and the state after it, before the foes' turn. Each fire names its block, its
 * card and its tier; each hit, snap, shy, wall, dig and ring is there, and a fire into an empty next block shows as its
 * one fire. The text game narrates them; the session's `forecast` prints them. Null for a row the module refuses.
 * Reads `state` and writes nothing. The preview's own run (`preview`).
 */
export function forecastWork(game: Game, state: GameState, payload: string): { readonly events: readonly EventBlock[]; readonly after: GameState } | null {
  const seen = preview(game, state, payload);
  return seen === null ? null : { events: seen.events, after: seen.after };
}

/**
 * What the foes' turn after the Work does to them and to the walls, and what it leaves Wren: each hit it deals a foe, in
 * order, by the walls they strike (Bounce Back), by the block she burnt (Burn That Bridge), by a thing of hers a foe pushed off the end (Runaway Cart), by a foe she threw a bone (`from`, Throw It a Bone), by its own gas as that goes off, by what was left of the hit before it as its foe fell (`rest`, Long Handle), or, as Wren's next turn starts, by her Guard (Get Behind the Wall); each wall it strikes, with the health it leaves it and, where it brings it down with a Rebuild standing, the
 * tiers it comes back higher; and the Guard she starts her next turn with.
 */
export type FoesTurn = {
  readonly hits: readonly { readonly foe: number; readonly amount: number; readonly by: "wall" | "guard" | "gas" | "gap" | "cart" | "bone" | "rest"; readonly from?: number }[];
  readonly walls: readonly { readonly uid: number; readonly health: number; readonly back: number }[];
  readonly guard: number;
  /** The health each foe's Cracks take as its turn starts, with those a foe before it left it (Fault Line). */
  readonly bites: readonly { readonly foe: number; readonly n: number }[];
  /** And what they take again as Wren's next turn starts (Splitting Wedges, 2026-12-25); `last`: he falls by it. */
  readonly splits: readonly { readonly foe: number; readonly n: number; readonly last: boolean }[];
  /** What the foes' own rules do to her things in their turn, in order (2026-12-22, course/foes). */
  readonly signs: readonly FoeSign[];
  /** Each foe a Swinging Gate sends to the end of the line, by the gate's uid (2026-12-24). */
  readonly sent: readonly { readonly by: number; readonly foe: number }[];
  /** 2026-12-24: each thing that rolls (Runaway Cart) by its uid: the Works after this one until it is off the end, 0 where a foe pushes it off, and what it hits every foe for then. */
  readonly rolls: readonly { readonly uid: number; readonly works: number; readonly hits: number }[];
  /** What each foe's hits in it take from Wren, past her walls and her Guard, by the foe. */
  readonly past: ReadonlyMap<number, number>;
};

/**
 * The foes' turn after the row's Work (2026-12-22: Bounce Back hits back in it, and a Standing Stone keeps half the Guard it
 * leaves), as core plays it on a copy (`forecastTurn`, the run Incoming's numbers come from). `after` is the fight as the
 * Work leaves it. A hidden move does nothing there, as in Incoming.
 */
export function foesTurn(game: Game, state: GameState, payload: string, after: GameState): FoesTurn {
  const hits: { foe: number; amount: number; by: FoesTurn["hits"][number]["by"]; from?: number }[] = [], rolls: { uid: number; works: number; hits: number }[] = [];
  const left = encSim({ game, state: after, log: createLog(false) });
  const { signs, hear } = signsHeard(), bites: { foe: number; n: number }[] = [], splits: { foe: number; n: number; last: boolean }[] = [], sent: { by: number; foe: number }[] = [];
  // While a block she burnt is a gap no hit comes to a wall, so what hits a foe there is that (Burn That Bridge).
  let by: "wall" | "guard" | "gap" = gapsOf(courseOf(left)).length > 0 ? "gap" : "wall";
  if (left.enc.outcome !== null) return { hits, walls: [], guard: 0, bites, splits, signs, sent, rolls, past: new Map() };
  const walls = new Map(courseOf(left).built.map((b) => [b.uid as number, { uid: b.uid as number, health: b.health, back: 0 }]));
  const struck = new Set<number>();
  let guard = left.enc.player.block;
  // The foe whose own gas goes off now, until that has struck it.
  let burst: number | null = null;
  // The foe she threw a bone whose hit on another comes next.
  let turned: number | null = null;
  // The foes a cart pushed off the end has hit, once one is off: the next hit on each is its.
  let run: Set<number> | null = null;
  // What was left of a hit whose foe fell hits the next one now.
  let rest = false;
  const { bySource } = forecastTurn(encSim({ game, state, log: createLog(false) }), {
    payload,
    listen: (e, enemyTurn) => {
      if (!enemyTurn) return;
      const sign = hear(e);
      if (sign?.kind === "blows") burst = sign.foe;
      if (e.e === "hit" && e.target.unit === "enemy") {
        const foe = e.target.uid as number;
        const cart = !rest && run !== null && !run.has(foe);
        hits.push({ foe, amount: e.amount, ...(turned !== null ? { by: "bone", from: turned } : { by: rest ? "rest" : foe === burst ? "gas" : cart ? "cart" : by }) });
        turned = null;
        rest = false;
        if (cart) run!.add(foe);
        if (foe === burst) burst = null;
      }
      if (e.e === "hp" && e.unit.unit === "enemy" && e.cause === "bleeding") {
        if (by === "guard") splits.push({ foe: e.unit.uid as number, n: -e.delta, last: e.after <= 0 });
        else bites.push({ foe: e.unit.uid as number, n: -e.delta });
      }
      if (e.e === "block" && e.unit.unit === "player") guard = e.after;
      if (e.e === "mech" && e.by === COURSE && e.ev === "sentBack" && e.about?.card !== undefined && e.about.foe !== undefined) sent.push({ by: e.about.card, foe: e.about.foe });
      if (e.e === "mech" && e.by === COURSE && e.ev === "turnsOn") turned = e.about!.foe!;
      if (e.e === "mech" && e.by === COURSE && e.ev === "carried") rest = true;
      if (e.e === "mech" && e.by === COURSE && e.ev === "rolledOff") {
        rolls.push({ uid: e.about!.card!, works: 0, hits: e.n });
        run = new Set();
      }
      const wall = e.e === "mech" && e.by === COURSE ? walls.get(e.about?.card ?? -1) : undefined;
      if (e.e !== "mech" || wall === undefined || (e.ev !== "walled" && e.ev !== "mended" && e.ev !== "rebuilt")) return;
      walls.set(wall.uid, e.ev === "rebuilt" ? { ...wall, back: e.n } : { ...wall, health: wall.health + (e.ev === "mended" ? e.n : -e.n) });
      struck.add(wall.uid);
    },
    after: (es) => {
      if (es.enc.outcome !== null) return;
      by = "guard";
      const c = courseOf(es), r = withHeld(workRules(game, c.place), es.run.relics);
      for (const { uid } of c.built.filter((b) => rollOf(r.data(b.card)) !== undefined)) {
        const off = rollsOffIn(c, uid, es.enc.turn + 1, r, startReads(es, c));
        if (off !== null) rolls.push({ uid, ...off });
      }
      // Her turn is on from here: a foe's rule may read it (the Geode is shut in it).
      es.enc.turn += 1;
      es.enc.phase = "player";
      strikeFromBehind(es, c);
      if (es.enc.outcome !== null) return;
      // Regression (2026-12-26): without the block she gets back first, a man the King calls in there was shown a block too far left.
      blocksBack(es, c);
      atPoint("turnStart", { es, c, n: 0 });
    },
  });
  return { hits, walls: [...struck].map((uid) => walls.get(uid)!), guard: guardKept(courseOf(left), dataFn(game), guard, left.run.relics), bites, splits, signs, sent, rolls, past: new Map(bySource.flatMap((x) => (x.actor === null ? [] : [[x.actor as number, x.pastBlock] as const]))) };
}

/**
 * Every sign of the turn, the Work's and then the foes' turn's. A Lake Eel's Shock is said as the Work ends and lands in the
 * foes' turn, where it is all that eel does, so what it takes from her is told there.
 */
export const turnSigns = (work: Pick<Preview, "signs"> | null, then: Pick<FoesTurn, "signs" | "past">): readonly FoeSign[] => [
  ...(work?.signs ?? []).map((s) => (s.kind !== "stretch" ? s : ((takes) => (takes < (s.n ?? 0) ? { ...s, takes } : s))(then.past.get(s.foe) ?? 0))),
  ...then.signs,
];
