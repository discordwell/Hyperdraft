// The risk module, `ash`. It keeps the Cinders thrown and not drawn yet (types.ts `AshState`, pan.ts), and bills the ones
// held: health there and then. It never writes a car, Heat, Drag, a flatcar or the order, and every member the engine calls
// runs under the L62 comparison.
//
// - `hooks.shuffling`: what is in the ash pan goes into the draw pile with the discard pile.
// - `hooks.turnEnd`: the Cinders the train says are held (`held`) cost Daisy `burn` health each (less with what softens it),
//   in one loss before the foes act. A turn that ends the fight bills nothing. What softens a burn is what the run has
//   bolted on (bolted.ts), read off the run: the ash asks nothing of the train's state.
// - `hooks.turnStart`: before the draw, Cinders owed go on top of the draw pile (the arm `lands: "top"`, and a fight saved
//   while that was the rule).
// - It refuses no card (the train refuses the Cinder) and states no `scales`: every card's words are the train's.

import type { CardUid, CountDef, EncSim, Game, Json, Mechanic, MechEvent, MechFault, MechRule, Words } from "../../../../packages/core/src/index.ts";
import { loseHp } from "../../../../packages/core/src/index.ts";
import { CINDER, STARTER } from "../../content/keys.ts";
import { boltedHolds, boltedOf, relicRules } from "../train/bolted.ts";
import { KINDS } from "../train/cards.ts";
import type { Act, AshState, AshTuning } from "../types.ts";
import { ASH, TRAIN } from "../types.ts";
import type { AshEvent } from "./pan.ts";
import { drawsPast, dropCinders, emitAsh, isCinder, landOwed, nextDraw, tipPan } from "./pan.ts";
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
 * (3.6 + 5) / 2 = 4.3. A Cinder that is drawn takes one card of the hand's five, and the starter's mean card
 * is what a player knows his next hand holds before he has built anything better. Sized from the rules, never fitted.
 */
export const CARD_WORTH = STARTER.reduce((sum, k) => sum + playWorth(KINDS[k].played[0]), 0) / STARTER.length;

/** The health one Cinder burns for now: `burn`, or less with a fitting that softens it. */
export function burnOf(es: EncSim, t: AshTuning = ashTuning(es.game)): number {
  return Math.min(t.burn, boltedHolds(boltedOf(es.game, es.run), "softCinders", t.burn));
}

/**
 * The share of the Cinders in the pan, the discard pile and deep in the draw pile that are ever drawn: most fights end
 * first, or a card uses them up. Counted, never fitted to a win rate: of the 168 a greedy player dropped in six runs on
 * Hard, 43 were drawn.
 */
export const DRAWN_SHARE = 0.25;

/**
 * What the ash's state is worth where a search stops, in the leaf's unit, one point of Daisy's health. A Cinder the next
 * hand will hold costs a card of it (`CARD_WORTH`; the train's value has what it burns, value.ts `leafOf`). One further off
 * costs that and its burn, at the share that is ever drawn (`DRAWN_SHARE`). At a won leaf it is nothing: no next start
 * comes. The ash carries nothing into the run, so `runWorth` multiplies nothing. It writes nothing.
 */
export function ashValue(es: EncSim, s: AshState): number {
  if (es.enc.outcome === "victory") return 0;
  const p = es.enc.piles;
  const all = s.owed + s.pan + [...p.window, ...p.unseen, ...p.discard, ...p.hand.map((h) => h.uid)].filter((uid) => isCinder(es, uid)).length;
  if (all === 0) return 0;
  const next = nextDraw(es).cinders;
  return -(next * CARD_WORTH + Math.max(0, all - next) * DRAWN_SHARE * (CARD_WORTH + burnOf(es)));
}

// ---- the count -------------------------------------------------------------------------------------------------------

/** The ash's one count on a fight's screen (12.4; BRIEF 5.33, LN172): the Cinders in the pan. Set higher, more drop in. */
export const ASH_COUNTS: readonly CountDef<AshState>[] = [
  {
    id: "cinders",
    name: "Ash pan",
    on: "fight",
    read: (_es, s) => s.pan,
    set: (es, s, n) => {
      if (n > s.pan) dropCinders(es, n - s.pan);
      else s.pan = Math.max(0, n);
    },
    // 2026-12-23, LN227: the owner's words.
    says: "A Highball drops Cinders into my ash pan. They come back when I shuffle.",
    claims: {
      raisedBy: ["card", "turn"],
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

const LANDS: readonly AshTuning["lands"][] = ["pan", "top", "discard"];

function tuningFaults(t: AshTuning): MechFault[] {
  const out: MechFault[] = [];
  const path = "tuning.mech.ash";
  if (!Number.isInteger(t.burn) || t.burn < 0) out.push({ code: "tuning", path: `${path}.burn`, message: `burn is ${t.burn}: a whole number of 0 or more` });
  if (!Number.isInteger(t.per) || t.per < 1) out.push({ code: "tuning", path: `${path}.per`, message: `per is ${t.per}: a whole number of 1 or more, the carriages a highball throws one Cinder for` });
  if (!LANDS.includes(t.lands)) out.push({ code: "tuning", path: `${path}.lands`, message: `lands is ${JSON.stringify(t.lands)}: one of ${LANDS.join(", ")}` });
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
  if (def === undefined) return [{ code: "cinder", path, message: "the content has no Cinder, which the ash throws" }];
  if (def.type !== "junk") return [{ code: "cinder", path, message: `${def.name} is a card that can be played: a Cinder is Junk` }];
  if (def.leaves !== "encounter") return [{ code: "cinder", path, message: `${def.name} leaves the deck at "${def.leaves}": Cinders are gone when the fight ends` }];
  return [];
}

// ---- what a player sees ----------------------------------------------------------------------------------------------

/**
 * `observe`'s view: the Cinders in the ash pan and those in the hand, whether the coming turn's draw will bring the pan's
 * back as things stand (`tips`), the Cinders owed to the next draw (the arm `lands: "top"`), and the health each one held burns for.
 */
export type AshView = { readonly pan: number; readonly held: number; readonly tips: boolean; readonly owed: number; readonly burn: number };

const cinders = (n: number): string => `${n} ${n === 1 ? "Cinder" : "Cinders"}`;

/** The text game's lines for the ash's view. */
export function ashNarrate(view: Json): readonly string[] {
  const v = view as unknown as AshView;
  return [
    ...(v.owed > 0 ? [`${cinders(v.owed)} thrown, to land on top of your draw pile.`] : []),
    ...(v.pan > 0 ? [`Your ash pan: ${cinders(v.pan)}. ${v.tips ? `Your next draw shuffles, and brings ${v.pan === 1 ? "it" : "them"} back.` : `${v.pan === 1 ? "It comes" : "They come"} back when you shuffle.`}`] : []),
  ];
}

const TELLS: Readonly<Record<AshEvent, (n: number) => string>> = {
  dropped: (n) => `${cinders(n)} ${n === 1 ? "drops" : "drop"} into your ash pan.`,
  tipped: (n) => `Your ash pan is emptied into your draw pile: ${cinders(n)}.`,
  out: () => "",
  // The chassis says the health on the next line.
  burned: (n) => (n === 1 ? "The Cinder still in your hand burns you." : `The ${n} Cinders still in your hand burn you.`),
  thrown: (n) => `${cinders(n)} thrown.`,
  landed: (n) => `${cinders(n)} ${n === 1 ? "lands" : "land"} on top of your draw pile.`,
};

/** The ash's line for one of its events. */
export function ashTell(ev: MechEvent, _words?: Words): string | null {
  return ev.by === ASH && ev.ev in TELLS ? TELLS[ev.ev as AshEvent](ev.n) : null;
}

const T = ASH_TUNING;

/** One rule an entry, as 3.6 says it, at the ash's decided numbers. */
const RULES: readonly MechRule[] = [
  { id: "ash.throw", text: `A Highball drops one Cinder into your ash pan for every ${T.per} carriages that activated in it, rounded up.` },
  { id: "ash.pan", text: "When you shuffle your discard pile into your draw pile, every Cinder in your ash pan goes in with it. With no discard pile there is no shuffle, and they stay in the pan." },
  { id: "ash.hand", text: "What burns, counts, discards or plays Cinders takes those in your hand first, then those in your ash pan." },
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
  init: () => ({ pan: 0, owed: 0, thrown: 0 }),
  hooks: {
    turnStart: (es, s) => landOwed(es, s),
    shuffling: (es, s) => tipPan(es, s),
    // After the train's whistle, before the foes act.
    turnEnd: (es, _s, end) => {
      if (es.enc.outcome !== null) return;
      // The Cinder a loss is credited to, so the log says a Cinder's work: the last that burned before `held`.
      let last: CardUid | undefined;
      for (const ev of end.heard) {
        if (ev.by !== TRAIN) continue;
        if (ev.ev === "burned") last = ev.about?.card;
        if (ev.ev !== "held" || ev.n <= 0) continue;
        emitAsh(es, "burned", ev.n, last);
        loseHp(es, { unit: "player" }, ev.n * burnOf(es), last === undefined ? undefined : { src: "card", card: last, attack: false });
        if (es.enc.outcome !== null) return;
      }
    },
  },
  value: (es, s) => ashValue(es, s),
  counts: ASH_COUNTS,
  observe: (es, s) => {
    const view: AshView = { pan: s.pan, held: es.enc.piles.hand.filter((h) => isCinder(es, h.uid)).length, tips: s.pan > 0 && drawsPast(es) > 0, owed: s.owed, burn: burnOf(es) };
    return view as unknown as Json;
  },
  narrate: (view) => ashNarrate(view),
  tell: (ev, words) => ashTell(ev, words),
};
