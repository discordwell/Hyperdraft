// The risk module, `ash`. It makes the Cinders (cinders.ts), and bills the ones held: health there and then. It never writes
// a car, Heat, Drag, a flatcar or the order, and every member the engine calls runs under the L62 comparison.
//
// - `hooks.turnEnd`: the Cinders the train says are held (`held`) cost Daisy `burn` health each (less with what softens it),
//   in one loss before the foes act. A turn that ends the fight bills nothing. What softens a burn is what the run has
//   bolted on (bolted.ts), read off the run: the ash asks nothing of the train's state.
// - It states no `scales` and no play: every card's words are the train's, and so is what a Cinder does played.

import type { CardUid, EncSim, Game, Json, Mechanic, MechEvent, MechFault, MechRule, Words } from "../../../../packages/core/src/index.ts";
import { loseHp } from "../../../../packages/core/src/index.ts";
import { CINDER, STARTER } from "../../content/keys.ts";
import { boltedHolds, boltedOf, relicRules } from "../train/bolted.ts";
import { KINDS } from "../train/cards.ts";
import type { Act, AshState, AshTuning } from "../types.ts";
import { ASH, TRAIN } from "../types.ts";
import type { AshEvent } from "./cinders.ts";
import { DRAWN_SHARE, cindersLying, emitAsh, isCinder, nextDraw } from "./cinders.ts";
import { ASH_TUNING, ashTuning } from "./tuning.ts";

// ---- what a Cinder costs at the search's leaf ------------------------------------------------------------------------

/**
 * The leaf's price of a point of a foe's health, in the player's health (sim eval.ts `EVAL_WEIGHTS.enemyHp`). Stated
 * here, not imported, so the pack never loads the sim; the ash's test holds it to the leaf's.
 */
export const FOE_HP = 0.6;
/** A point of Block, in health: a Brace's 5 meets a shown hit whole (section 9's foe hits for 6 to 10), so each point saves one. */
const BLOCK_HP = 1;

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
 * (3.6 + 5) / 2 = 4.3. A Cinder that is drawn takes one card of the hand's five, and the starter's mean card
 * is what a player knows his next hand holds before he has built anything better. Sized from the rules, never fitted.
 */
const CARD_WORTH = STARTER.reduce((sum, k) => sum + playWorth(KINDS[k].played[0]), 0) / STARTER.length;

/** What the chassis's leaf takes for a Junk card in the draw or the discard pile, whatever it does (eval.ts `EVAL_WEIGHTS.junk`). */
const CHASSIS_JUNK = 1.5;

/** The health one Cinder burns for now: `burn`, or less with a fitting that softens it. */
export function burnOf(es: EncSim, t: AshTuning = ashTuning(es.game)): number {
  return Math.min(t.burn, boltedHolds(boltedOf(es.game, es.run), "softCinders", t.burn));
}

/**
 * What the ash's state is worth where a search stops, in the leaf's unit, one point of Daisy's health. A Cinder the next
 * hand will hold costs a card of it (`CARD_WORTH`; the train's value has what it burns, value.ts `leafOf`). One further off
 * costs that and its burn, at the share that is ever drawn (`DRAWN_SHARE`). What the chassis takes for each that lies in a
 * pile (`CHASSIS_JUNK`) is a part of that, and not beside it. At a won leaf it is nothing: no next start
 * comes. The ash carries nothing into the run, so `runWorth` multiplies nothing. It writes nothing.
 */
function ashValue(es: EncSim): number {
  if (es.enc.outcome === "victory") return 0;
  const { cinders: next, far } = nextDraw(es);
  const p = es.enc.piles;
  const lie = [...p.window, ...p.unseen, ...p.discard].filter((uid) => isCinder(es, uid)).length;
  return next + far === 0 ? 0 : CHASSIS_JUNK * lie - (next * CARD_WORTH + far * DRAWN_SHARE * (CARD_WORTH + burnOf(es)));
}

// ---- the content it reads ---------------------------------------------------------------------------------------------

function tuningFaults(t: AshTuning): MechFault[] {
  const out: MechFault[] = [];
  const path = "tuning.mech.ash";
  for (const k of ["burn", "costs"] as const) if (!Number.isInteger(t[k]) || t[k] < 0) out.push({ code: "tuning", path: `${path}.${k}`, message: `${k} is ${t[k]}: a whole number of 0 or more` });
  if (t.cinders !== "burn" && t.cinders !== "stay") out.push({ code: "tuning", path: `${path}.cinders`, message: `cinders is ${JSON.stringify(t.cinders)}: "burn" or "stay" (fork F2)` });
  return out;
}

/** A fitting that softens the burn softens it. Regression (T4 r1 verifier, finding 8): gloves at the burn soften nothing, and passed every test. */
function softFaults(game: Game, t: AshTuning): MechFault[] {
  return Object.values(game.content.relics).flatMap((relic) =>
    relicRules(relic).flatMap((r) => (r.do === "while" && r.what === "softCinders" && r.n >= t.burn ? [{ code: "tuning", path: `relics.${relic.id}.mech.rules`, message: `${relic.name} burns a Cinder for ${r.n}, not less than ${t.burn} without it: the fitting softens the burn` }] : [])),
  );
}

/** The Cinder the ash bills: in the content, Junk (it has no face of its own: the train gives it one), and gone when the fight ends (3.6, promise 10). */
function cinderFaults(game: Game): MechFault[] {
  const def = game.content.cards[CINDER];
  const path = `cards.${CINDER}`;
  if (def === undefined) return [{ code: "cinder", path, message: "the content has no Cinder, which the ash throws" }];
  if (def.type !== "junk") return [{ code: "cinder", path, message: `${def.name} is a card of the deck: a Cinder is Junk` }];
  if (def.leaves !== "encounter") return [{ code: "cinder", path, message: `${def.name} leaves the deck at "${def.leaves}": Cinders are gone when the fight ends` }];
  return [];
}

// ---- what a player sees ----------------------------------------------------------------------------------------------

/** `observe`'s view: the Cinders in the discard pile and those in the hand, and the health each one held burns for. */
export type AshView = { readonly lying: number; readonly held: number; readonly burn: number };

const cinders = (n: number): string => `${n} ${n === 1 ? "Cinder" : "Cinders"}`;

/** The text game's lines for the ash's view. */
function ashNarrate(view: Json): readonly string[] {
  const { lying } = view as unknown as AshView;
  return lying > 0 ? [`In your discard pile: ${cinders(lying)}.`] : [];
}

const TELLS: Readonly<Record<AshEvent, (n: number) => string>> = {
  // The chassis says each card that comes, and where it goes.
  dropped: () => "",
  out: () => "",
  gone: (n) => `The ${cinders(n)} in your discard pile ${n === 1 ? "is" : "are"} gone.`,
  // The chassis says the health on the next line.
  burned: (n) => (n === 1 ? "The Cinder still in your hand burns you." : `The ${n} Cinders still in your hand burn you.`),
};

/** The ash's line for one of its events. */
function ashTell(ev: MechEvent, _words?: Words): string | null {
  return ev.by === ASH && ev.ev in TELLS ? TELLS[ev.ev as AshEvent](ev.n) : null;
}

const T = ASH_TUNING;

/** One rule an entry, as 3.6 says it, at the ash's decided numbers. */
const RULES: readonly MechRule[] = [
  { id: "ash.throw", text: "A Highball puts one Cinder in your discard pile for every carriage that activated in it." },
  { id: "ash.play", text: `A Cinder costs ${T.costs} energy to play. It does nothing else by itself, and is gone for the fight.` },
  { id: "ash.have", text: "The Cinders you have are those in your hand and in your discard pile. What burns them takes your hand's first." },
  { id: "ash.burn", text: `A Cinder still in your hand when your turn ends burns away, and you lose ${T.burn} health, before the foes act.` },
  { id: "ash.gone", text: "Cinders are gone when the fight ends." },
  { id: "ash.apart", text: "The ash never touches the train: it costs you cards you would have drawn and health, never a carriage, Heat or Drag." },
];

// ---- the module ------------------------------------------------------------------------------------------------------

export const ash: Mechanic<AshState> = {
  id: ASH,
  role: "risk",
  secondWay: false,
  writes: [ASH, "piles", "health"],
  tuning: ASH_TUNING,
  rules: RULES,
  check: (game) => [...tuningFaults(ashTuning(game)), ...softFaults(game, ashTuning(game)), ...cinderFaults(game)],
  init: () => ({ thrown: 0 }),
  hooks: {
    // After the train's whistle, before the foes act.
    turnEnd: (es, _s, end) => {
      if (es.enc.outcome !== null) return;
      // The Cinder a loss is credited to, so the log says a Cinder's work: the last that burned before `held`.
      let last: CardUid | undefined;
      for (const ev of end.heard) {
        if (ev.by !== TRAIN) continue;
        if (ev.ev === "burned") last = ev.about?.card;
        const burn = burnOf(es);
        // Nothing burns her for 0: what is told of a burn is told of the health it costs.
        if (ev.ev !== "held" || ev.n <= 0 || burn === 0) continue;
        emitAsh(es, "burned", ev.n, last);
        loseHp(es, { unit: "player" }, ev.n * burn, last === undefined ? undefined : { src: "card", card: last, attack: false });
        if (es.enc.outcome !== null) return;
      }
    },
  },
  value: (es) => ashValue(es),
  observe: (es) => {
    const view: AshView = { lying: cindersLying(es).length, held: es.enc.piles.hand.filter((h) => isCinder(es, h.uid)).length, burn: burnOf(es) };
    return view as unknown as Json;
  },
  narrate: (view) => ashNarrate(view),
  tell: (ev, words) => ashTell(ev, words),
};
