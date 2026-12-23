// The risk module, `ash`. It keeps only what it owes (types.ts `AshState`), hears the train's public events as the turn
// ends, and bills through the chassis: health there and then, Cinders on top of the draw pile at the next turn's start. It
// never writes a car, Heat, Drag, a flatcar or the order, and every member the engine calls runs under the L62 comparison.
//
// - `hooks.turnEnd`: the Cinders the train burned in the hand (`held`) cost Daisy `burn` health each (less with what
//   softens it), in one loss before the foes act. Each `highball` owes one Cinder for every `per` cars that ran, rounded
//   up, less what throws fewer; each `throw`, its number. A turn that ends the fight bills nothing. What softens a burn or
//   throws fewer is what the run has bolted on (bolted.ts), read off the run: the ash asks nothing of the train's state.
// - `hooks.turnStart`: before the draw, the owed Cinders go on top of the draw pile.
// - Under `cinders: "stay"` the train burns none: a held Cinder goes to the discard pile and stays for the fight.
// - It refuses no card (the train refuses the Cinder) and states no `scales`: every card's words are the train's.

import type { CardUid, CountDef, EncSim, Game, Json, Mechanic, MechEvent, MechFault, MechRule, Words } from "../../../../packages/core/src/index.ts";
import { cardDef, createCard, emitMech, gainPlace, loseHp, toDrawTop, toExhausted } from "../../../../packages/core/src/index.ts";
import { CINDER, STARTER } from "../../content/keys.ts";
import { boltedHolds, boltedOf, relicRules } from "../train/bolted.ts";
import { KINDS } from "../train/cards.ts";
import type { Act, AshState, AshTuning } from "../types.ts";
import { ASH, TRAIN } from "../types.ts";
import { ASH_TUNING, ashTuning, cindersThrown } from "./tuning.ts";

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

/** The health one Cinder burns for now: `burn`, or less with a fitting that softens it. */
export function burnOf(es: EncSim, t: AshTuning = ashTuning(es.game)): number {
  return Math.min(t.burn, boltedHolds(boltedOf(es.game, es.run), "softCinders", t.burn));
}

const isCinder = (es: EncSim, uid: number): boolean => es.run.deck[uid as CardUid]?.card === CINDER;

/**
 * What the ash's state is worth where a search stops, in the leaf's unit, one point of Daisy's health: minus a card of the
 * next hand for each Cinder owed (`CARD_WORTH`). At a won leaf it is nothing: no next start comes. The ash carries nothing
 * into the run, so `runWorth` multiplies nothing. It reads and writes nothing else.
 */
export function ashValue(es: EncSim, s: AshState): number {
  return es.enc.outcome === "victory" || s.owed <= 0 ? 0 : -s.owed * CARD_WORTH;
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
        { move: "costs", when: "turn-end" },
      ],
    },
    mechanic: "the ash",
  },
];

// ---- the content it reads ---------------------------------------------------------------------------------------------

function tuningFaults(t: AshTuning): MechFault[] {
  const out: MechFault[] = [];
  const path = "tuning.mech.ash";
  if (!Number.isInteger(t.burn) || t.burn < 0) out.push({ code: "tuning", path: `${path}.burn`, message: `burn is ${t.burn}: a whole number of 0 or more` });
  if (!Number.isInteger(t.per) || t.per < 1) out.push({ code: "tuning", path: `${path}.per`, message: `per is ${t.per}: a whole number of 1 or more, the carriages a highball throws one Cinder for` });
  if (t.cinders !== "burn" && t.cinders !== "stay") out.push({ code: "tuning", path: `${path}.cinders`, message: `cinders is ${JSON.stringify(t.cinders)}: "burn" or "stay" (fork F2)` });
  return out;
}

/** A fitting that softens the burn softens it. Regression (T4 r1 verifier, finding 8): gloves at the burn soften nothing, and passed every test. */
function softFaults(game: Game, t: AshTuning): MechFault[] {
  return Object.values(game.content.relics).flatMap((relic) =>
    relicRules(relic).flatMap((r) => (r.do === "while" && r.what === "softCinders" && r.n >= t.burn ? [{ code: "tuning", path: `relics.${relic.id}.mech.rules`, message: `${relic.name} burns a Cinder for ${r.n}, not less than ${t.burn} without it: the fitting softens the burn` }] : [])),
  );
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
 * `observe`'s view: the Cinders owed to the next draw (shown only between the turn's end and the next start, when the ash
 * has billed and not landed), the health each one held burns for, the count on the screen, and whether a Cinder held at
 * the end of the turn burns (fork F2's `burn` arm) or stays.
 */
export type AshView = { readonly owed: number; readonly burn: number; readonly cinders: number; readonly burns: boolean };

const cinders = (n: number): string => `${n} ${n === 1 ? "Cinder" : "Cinders"}`;

/** The text game's lines for the ash's view. */
export function ashNarrate(view: Json): readonly string[] {
  const v = view as unknown as AshView;
  if (v.owed > 0) return [`${cinders(v.owed)} on your next draw.`];
  if (v.cinders === 0) return [];
  return [v.burns ? `Cinders: ${v.cinders}. Each one in your hand when your turn ends burns for ${v.burn}.` : `Cinders: ${v.cinders}.`];
}

/** The ash's public events: `burned` (n the Cinders held, said before the health they cost) and `thrown` (n owed) at the turn's end, `landed` at the next start. */
export type AshEvent = "thrown" | "burned" | "landed";

const TELLS: Readonly<Record<AshEvent, (n: number) => string>> = {
  thrown: (n) => `${cinders(n)} will land on your next draw.`,
  // The train has said each Cinder that burned, and the chassis says the health on the next line.
  burned: (n) => (n === 1 ? "The Cinder you held burns you." : `The ${n} Cinders you held burn you.`),
  landed: (n) => `${cinders(n)} ${n === 1 ? "lands" : "land"} on top of your draw pile.`,
};

/** The ash's line for one of its events. */
export function ashTell(ev: MechEvent, _words?: Words): string | null {
  return ev.by === ASH && ev.ev in TELLS ? TELLS[ev.ev as AshEvent](ev.n) : null;
}

const T = ASH_TUNING;

/** One rule an entry, as 3.6 says it, at the ash's decided numbers. */
const RULES: readonly MechRule[] = [
  { id: "ash.throw", text: `A highball throws one Cinder for every ${T.per} carriages that activated in it, rounded up. They land on top of your draw pile at the start of your next turn, before you draw.` },
  { id: "ash.burn", text: `A Cinder still in your hand when your turn ends burns away, and you lose ${T.burn} health, before the foes act.` },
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
  check: (game) => [...tuningFaults(ashTuning(game)), ...softFaults(game, ashTuning(game)), ...cinderFaults(game)],
  init: () => ({ owed: 0, thrown: 0 }),
  hooks: {
    // Before the train's start and the draw (the engine's order), so the next hand holds them.
    turnStart: (es, s) => {
      const owed = s.owed;
      s.owed = 0;
      if (owed <= 0 || es.enc.outcome !== null) return;
      for (let k = 0; k < owed; k++) landCinder(es);
      s.thrown += owed;
      emit(es, "landed", owed);
    },
    // After the train's whistle, before the foes act.
    turnEnd: (es, s, end) => {
      if (es.enc.outcome !== null) return;
      const t = ashTuning(es.game);
      const heard = end.heard.filter((ev) => ev.by === TRAIN);
      // The Cinder a loss is credited to, so the log says a Cinder's work: the last that burned before `held`.
      let last: CardUid | undefined;
      let owed = 0;
      for (const ev of heard) {
        if (ev.ev === "burned") last = ev.about?.card;
        else if (ev.ev === "held" && ev.n > 0) {
          emit(es, "burned", ev.n, last);
          loseHp(es, { unit: "player" }, ev.n * burnOf(es, t), last === undefined ? undefined : { src: "card", card: last, attack: false });
          if (es.enc.outcome !== null) return;
        } else if (ev.ev === "highball") owed += cindersThrown(ev.n, t, boltedHolds(boltedOf(es.game, es.run), "fewerCinders", 0));
        else if (ev.ev === "throw") owed += Math.max(0, ev.n);
      }
      if (owed <= 0) return;
      s.owed += owed;
      emit(es, "thrown", owed);
    },
  },
  value: (es, s) => ashValue(es, s),
  counts: ASH_COUNTS,
  observe: (es, s) => {
    const t = ashTuning(es.game);
    const view: AshView = { owed: s.owed, burn: burnOf(es, t), cinders: cindersNow(es), burns: t.cinders === "burn" };
    return view as unknown as Json;
  },
  narrate: (view) => ashNarrate(view),
  tell: (ev, words) => ashTell(ev, words),
};
