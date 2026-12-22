// The risk module, `ash` (unit `ash`; synthesis 3.6, 5, 6.2; L62). It keeps only what it owes (types.ts `AshState`),
// hears the train's public events at the turn's end, and bills at the next turn's start through the chassis: Cinders on
// top of the draw pile (core's `addJunk` way: `createCard` then `toDrawTop`), an exhaust, a loss of health (core
// `loseHp`). It never writes a car, Heat, Drag, a flatcar or the order: its `writes` names "ash", "piles" and
// "health", and every member the engine calls runs under the L62 comparison.
//
// - `init`: owes nothing, burning nothing, thrown 0.
// - `hooks.turnEnd(es, s, { heard })`: for each heard `highball`, n Cinders owed, less `arrestor` with Spark Arrestor
//   bolted on (never below 0); for each heard `throw`, n. Then the Cinders in the hand now go to `burning` (under
//   `cinders: "stay"`, none: they go to the discard pile with the hand and stay for the fight). It hears a turn end
//   that wins the fight too, and owes nothing then (the fight is over).
// - `hooks.turnStart(es, s)`: before the draw, each Cinder in `burning` is exhausted from the discard pile and costs
//   Daisy `burn` health (`gloves` with Asbestos Gloves) through `loseHp`; then the owed Cinders go on top of the draw
//   pile; `thrown` adds them; owed and burning are empty.
// - `canPlay`: none (the train refuses the Cinder).
// - `value(es, s)`: minus the burns owed (`burning` times the burn) and what the owed Cinders will cost the next hand
//   (each a card of the five not drawn, at the deck's mean card's worth, a figure the unit states with its reason).
// - `counts`: Cinders (`on: "fight"`, the Cinders in the draw pile and the hand; mechanic "the ash"; says "Ash from
//   running flat out. It clogs my next hand and burns me."; raised by turn; lowered by card and turn; does `hand` and
//   `costs` at turn-start).
// - `observe`, `narrate`, `tell`: what it owes and what will burn ("2 Cinders on your next draw; 1 will burn for 2.").
//
// As built (unit ash): a Cinder in `burning` that is already exhausted when the next turn starts (a count set to 0, or
// anything that burned it after the whistle) burns nothing: a Cinder costs health once, as it burns away. It states no
// `scales`: every card's words are the train's, and the train states what each card grows with (Cinders in your hand
// included, types.ts `SCALE_COUNTS`).

import type { CardUid, CountDef, EncSim, Game, Json, Mechanic, MechEvent, MechFault, MechRule, Words } from "../../../../packages/core/src/index.ts";
import { cardDef, createCard, emitMech, gainPlace, loseHp, toDrawTop, toExhausted, zoneOf } from "../../../../packages/core/src/index.ts";
import type { FittingKey } from "../../content/keys.ts";
import { CINDER, STARTER, fitting } from "../../content/keys.ts";
import { KINDS } from "../train/cards.ts";
import type { Act, AshState, AshTuning } from "../types.ts";
import { ASH, TRAIN } from "../types.ts";
import { ASH_TUNING, ashTuning } from "./tuning.ts";

// ---- what a Cinder costs at the search's leaf ------------------------------------------------------------------------

/**
 * The leaf's price of a point of a foe's health, in the player's health (sim eval.ts `EVAL_WEIGHTS.enemyHp`). Stated
 * here, not imported, so the pack never loads the sim; the ash's test holds it to the leaf's.
 */
export const FOE_HP = 0.6;
/** A point of Block, in health: a Brace's 5 meets a shown hit whole (section 9's foe hits for 6 to 10), so each point saves one. */
export const BLOCK_HP = 1;

/** A Play's worth in health, by its hits and its Block: the starter's acts (any other act is priced at nothing). */
function playWorth(acts: readonly Act[]): number {
  let v = 0;
  for (const a of acts) {
    if (a.do === "hit") v += a.n * (a.times ?? 1) * FOE_HP;
    else if (a.do === "block") v += a.n * BLOCK_HP;
  }
  return v;
}

/**
 * A card of the next hand, in health: the mean Play of the deck the ash first bills, the starter (content/keys.ts
 * `STARTER`, cards.ts `KINDS` at tier 0): Headbutt's 6 damage at `FOE_HP` and Brace's 5 Block at `BLOCK_HP`, so
 * (3.6 + 5) / 2 = 4.3. A Cinder on top of the draw pile takes one card of the hand's five, and the starter's mean card
 * is what a player knows his next hand holds before he has built anything better. Sized from the rules, never fitted.
 */
export const CARD_WORTH = STARTER.reduce((sum, k) => sum + playWorth(KINDS[k].played[0]), 0) / STARTER.length;

const has = (es: EncSim, key: FittingKey): boolean => es.run.relics.includes(fitting(key));

/** The health one Cinder burns for now: `gloves` with Asbestos Gloves bolted on, else `burn`. */
export function burnOf(es: EncSim, t: AshTuning = ashTuning(es.game)): number {
  return has(es, "asbestos_gloves") ? t.gloves : t.burn;
}

const isCinder = (es: EncSim, uid: number): boolean => es.run.deck[uid as CardUid]?.card === CINDER;

/** A Cinder in `burning` burns at the next start while it is still in the fight and not already exhausted. */
const stillBurns = (es: EncSim, uid: number): boolean => isCinder(es, uid) && zoneOf(es.enc, uid as CardUid) !== "exhausted";

/**
 * What the ash's state is worth where a search stops, in the leaf's unit, one point of Daisy's health: minus each burn
 * owed (the health it will take at the next start) and a card of the next hand for each Cinder owed (`CARD_WORTH`). At
 * a won leaf it is nothing: no next start comes. The ash carries nothing into the run, so `runWorth` multiplies
 * nothing. It reads and writes nothing else.
 */
export function ashValue(es: EncSim, s: AshState): number {
  if (es.enc.outcome === "victory") return 0;
  const cost = s.burning.filter((uid) => stillBurns(es, uid)).length * burnOf(es) + s.owed * CARD_WORTH;
  return cost > 0 ? -cost : 0;
}

// ---- the Cinders ----------------------------------------------------------------------------------------------------

const LIFETIME = { encounter: "encounter", act: "act", never: "run", shop: "run" } as const;

/** A new Cinder on top of the draw pile, as core's `addJunk` puts one there, with its `cardGained` event. */
function landCinder(es: EncSim): CardUid {
  const def = cardDef(es.game.content, CINDER);
  if (def.type !== "junk") throw new Error(`the ash's Cinder ${CINDER} is not a Junk card (ash.check)`);
  const lifetime = LIFETIME[def.leaves];
  const uid = createCard(es.run, CINDER, 0, lifetime, gainPlace(es.state));
  es.log.emit({ e: "cardGained", card: uid, def: CINDER, tier: 0, lifetime });
  toDrawTop(es, uid);
  return uid;
}

/** The Cinders in the hand, in its order. */
const inHand = (es: EncSim): CardUid[] => es.enc.piles.hand.map((h) => h.uid).filter((uid) => isCinder(es, uid));
/** The Cinders in the draw pile, the window first. */
const inDraw = (es: EncSim): CardUid[] => [...es.enc.piles.window, ...es.enc.piles.unseen].filter((uid) => isCinder(es, uid));

/** The count on the screen: the Cinders in the draw pile and the hand. */
export const cindersNow = (es: EncSim): number => inHand(es).length + inDraw(es).length;

/**
 * Sets the Cinders in the draw pile and the hand to n, as a card or a rule would: lowered, the hand's are burned first
 * (exhausted, as an ash card burns them), then the draw pile's; raised, new ones land on top of the draw pile, billed.
 */
function setCinders(es: EncSim, a: AshState, n: number): void {
  const now = [...inHand(es), ...inDraw(es)];
  for (const uid of now.slice(0, Math.max(0, now.length - n))) toExhausted(es, uid);
  for (let k = now.length; k < n; k++) {
    landCinder(es);
    a.thrown += 1;
  }
}

/** The ash's one count on a fight's screen (12.4; BRIEF 5.33, LN172). */
export const ASH_COUNTS: readonly CountDef<AshState>[] = [
  {
    id: "cinders",
    name: "Cinders",
    on: "fight",
    read: (es) => cindersNow(es),
    set: (es, s, n) => setCinders(es, s, n),
    says: "Ash from running flat out. It clogs my next hand and burns me.",
    claims: {
      raisedBy: ["turn"],
      loweredBy: ["card", "turn"],
      does: [
        { move: "hand", when: "turn-start" },
        { move: "costs", when: "turn-start" },
      ],
    },
    mechanic: "the ash",
  },
];

// ---- the content it reads ---------------------------------------------------------------------------------------------

function tuningFaults(t: AshTuning): MechFault[] {
  const out: MechFault[] = [];
  const path = "tuning.mech.ash";
  for (const k of ["burn", "gloves", "arrestor"] as const)
    if (!Number.isInteger(t[k]) || t[k] < 0) out.push({ code: "tuning", path: `${path}.${k}`, message: `${k} is ${t[k]}: a whole number of 0 or more` });
  // Gloves at the burn soften nothing, and passed every test (T4 r1 verifier, finding 8).
  if (t.gloves >= t.burn) out.push({ code: "tuning", path: `${path}.gloves`, message: `Asbestos Gloves burn a Cinder for ${t.gloves}, not less than ${t.burn} without them: the fitting softens the burn` });
  if (t.cinders !== "burn" && t.cinders !== "stay") out.push({ code: "tuning", path: `${path}.cinders`, message: `cinders is ${JSON.stringify(t.cinders)}: "burn" or "stay" (fork F2)` });
  return out;
}

/** The Cinder the ash bills: in the content, Junk (it cannot be played), and gone when the fight ends (3.6, promise 10). */
function cinderFaults(game: Game): MechFault[] {
  const def = game.content.cards[CINDER];
  const path = `cards.${CINDER}`;
  if (def === undefined) return [{ code: "cinder", path, message: "the content has no Cinder, which the ash puts on the draw pile" }];
  if (def.type !== "junk") return [{ code: "cinder", path, message: `${def.name} is a card that can be played: a Cinder is Junk` }];
  if (def.leaves !== "encounter") return [{ code: "cinder", path, message: `${def.name} leaves the deck at "${def.leaves}": Cinders are gone when the fight ends` }];
  return [];
}

// ---- what a player sees ----------------------------------------------------------------------------------------------

/**
 * `observe`'s view: the Cinders owed to the next draw and those that will burn at the next start (both shown only
 * between the turn's end and the next start, when the ash has billed and not landed), the health each burns for, the
 * count on the screen, and whether a Cinder held at the end of the turn burns (fork F2's `burn` arm) or stays.
 */
export type AshView = { readonly owed: number; readonly burning: number; readonly burn: number; readonly cinders: number; readonly burns: boolean };

const cinders = (n: number): string => `${n} ${n === 1 ? "Cinder" : "Cinders"}`;

/** The text game's lines for the ash's view. */
export function ashNarrate(view: Json): readonly string[] {
  const v = view as unknown as AshView;
  if (v.owed > 0 || v.burning > 0) {
    const parts = [...(v.owed > 0 ? [`${cinders(v.owed)} on your next draw`] : []), ...(v.burning > 0 ? [`${v.owed > 0 ? v.burning : cinders(v.burning)} will burn for ${v.burn}`] : [])];
    return [`${parts.join("; ")}.`];
  }
  if (v.cinders === 0) return [];
  return [v.burns ? `Cinders: ${v.cinders}. Each one in your hand when your turn ends burns for ${v.burn}.` : `Cinders: ${v.cinders}.`];
}

/** The ash's public events: `thrown` at the turn's end (Cinders owed), `burned` and `landed` at the next start. */
export type AshEvent = "thrown" | "burned" | "landed";

const TELLS: Readonly<Record<AshEvent, (n: number) => string>> = {
  thrown: (n) => `${cinders(n)} will land on your next draw.`,
  // The chassis says the health it costs on the next line.
  burned: () => "A Cinder you held burns away.",
  landed: (n) => `${cinders(n)} ${n === 1 ? "lands" : "land"} on top of your draw pile.`,
};

/** The ash's line for one of its events. */
export function ashTell(ev: MechEvent, _words?: Words): string | null {
  return ev.by === ASH && ev.ev in TELLS ? TELLS[ev.ev as AshEvent](ev.n) : null;
}

const T = ASH_TUNING;

/** One rule an entry, as 3.6 says it, at the ash's decided numbers. */
const RULES: readonly MechRule[] = [
  { id: "ash.throw", text: "A highball throws one Cinder for each carriage that ran in it. They land on top of your draw pile at the start of your next turn, before you draw." },
  { id: "ash.burn", text: `A Cinder still in your hand when your turn ends burns away: at the start of your next turn it is gone and you lose ${T.burn} health.` },
  { id: "ash.gone", text: "Cinders are gone when the fight ends." },
  { id: "ash.apart", text: "The ash never touches the train: it costs you cards in your next hand and health, never a carriage, Heat or Drag." },
];

// ---- the module ------------------------------------------------------------------------------------------------------

const emit = (es: EncSim, ev: AshEvent, n: number, card?: CardUid): void => emitMech(es, ASH, ev, n, undefined, card === undefined ? undefined : { card });

export const ash: Mechanic<AshState> = {
  id: ASH,
  role: "risk",
  secondWay: false,
  writes: [ASH, "piles", "health"],
  tuning: ASH_TUNING,
  rules: RULES,
  check: (game) => [...tuningFaults(ashTuning(game)), ...cinderFaults(game)],
  init: () => ({ owed: 0, burning: [], thrown: 0 }),
  hooks: {
    // Before the train's start and the draw (the engine's order): what burns, then what lands, so the next hand pays.
    turnStart: (es, s) => {
      const burning = s.burning;
      s.burning = [];
      const n = burnOf(es);
      for (const uid of burning) {
        if (es.enc.outcome !== null) return;
        if (!stillBurns(es, uid)) continue;
        emit(es, "burned", n, uid as CardUid);
        toExhausted(es, uid as CardUid);
        loseHp(es, { unit: "player" }, n, { src: "card", card: uid as CardUid, attack: false });
      }
      if (es.enc.outcome !== null) return;
      const owed = s.owed;
      s.owed = 0;
      if (owed <= 0) return;
      for (let k = 0; k < owed; k++) landCinder(es);
      s.thrown += owed;
      emit(es, "landed", owed);
    },
    // After the train's whistle: its highballs' and acts' Cinders are owed, and the Cinders in the hand will burn.
    turnEnd: (es, s, end) => {
      if (es.enc.outcome !== null) return;
      const t = ashTuning(es.game);
      const arrestor = has(es, "spark_arrestor") ? t.arrestor : 0;
      let owed = 0;
      for (const ev of end.heard) {
        if (ev.by !== TRAIN) continue;
        if (ev.ev === "highball") owed += Math.max(0, ev.n - arrestor);
        else if (ev.ev === "throw") owed += Math.max(0, ev.n);
      }
      if (owed > 0) {
        s.owed += owed;
        emit(es, "thrown", owed);
      }
      if (t.cinders === "burn") s.burning.push(...inHand(es).filter((uid) => !s.burning.includes(uid)));
    },
  },
  value: (es, s) => ashValue(es, s),
  counts: ASH_COUNTS,
  observe: (es, s) => {
    const t = ashTuning(es.game);
    const view: AshView = { owed: s.owed, burning: s.burning.filter((uid) => stillBurns(es, uid)).length, burn: burnOf(es, t), cinders: cindersNow(es), burns: t.cinders === "burn" };
    return view as unknown as Json;
  },
  narrate: (view) => ashNarrate(view),
  tell: (ev, words) => ashTell(ev, words),
};
