// The defining module, `train` (unit `module` fills it; synthesis 6.1, the contract's members member by member). It
// assembles the units' functions; its own work is the fight's state, the moments the engine calls, and the context
// every function is given (`ctxOf`).
//
// - `init`: `fightFlatcars` from the run state, Heat 0, Drag 0, no cars, the tallies fresh. Each Berth's card (the run
//   state's `berths`) is moved to the top of the draw pile, so the opening hand holds it (it may order the pile, never
//   change it: core `initEncMech`; LN284). `berthsDone` false.
// - `hooks.turnStart`: the turn's tally fresh (`run.ts` `freshTurn`), `named` from the foes' shown intents.
// - `hooks.afterDraw` (core's member after the draw, ask T3-run-after-draw): `turn.drawn` is the hand's size; on the
//   fight's first turn the Berths' cards in the hand couple on their flatcars at no cost (`whistle.ts` `couple`, no
//   first fire: the run fires them), `berthsDone`; the cars that hear `thirdDraw` hear it once 3 are drawn, as the run
//   would hear it, so a car that sits out the run hears nothing (`acts.ts` `hearOpeningDraw`); then the
//   run (`run.ts` `runTrain` "run"); then `settleFoes`.
// - `hooks.turnEnd`: `whistle.ts` `whistle` on the parsed payload.
// - `canPlay`: a Cinder cannot be played (the chassis already refuses junk; this says it in the train's words).
// - `cardOp`: `play` does `acts.ts` `playCard` with the card's target, then `settleFoes`; `turn.played` + 1.
// - `enemyOp`, `beforeBlock`, `hitWords`, `intentHidden`: `foes.ts`. `endTurn`: `payload.ts` `trainPayloads`.
// - `fellToWin`: the Company Town while it stands, whose fall alone wins the fight (LN284), so the goal line names it
//   and not a count of its models (core's member, ask T4-fell-to-win; T4 r1 verifier, finding 6).
// - `standing`: the coupled cards (they stand in the exhausted pile). `value`: `value.ts`. `counts`: `counts.ts`.
// - `cardWorth`: `worth.ts`, what a card is worth to a deck as the run policy prices a face (T5 r1 finding 1).
// - `cardText`, `rules`, `tell`, `observe`, `narrate`: `words.ts`. `scales`: `scales.ts`. `check`: `data.ts`.
// - `run`: `runstate.ts`. `hub`: `runstate.ts` `trainHub` (the Berths, and the acts of the Pick-up and The Offer stops).
// - `draw`: Long Siding's "draw 1 fewer card a turn" (8.3), the turn's draw less `LONG_SIDING_DRAW` while it is bolted on.
// - `progress` is not stated (6.1: a share of the foes' health falls when a model arrives). `secondWay` false: the train
//   cannot end a fight by itself.
// - `writes`: its own id and the chassis parts it writes through core's verbs: "hand", "piles", "energy", "block",
//   "health", "statuses" (the Hangman's Strength), "arrivals" (the Town's models).
//
// Every member works on port.ts `ctxOf`, the train's context on the fight it is given.
//
// `endTurn`'s members are `trainPayloads` over the fight's game. The members core calls with no fight (`name` without
// one, `cards`, `read`) are given a game that throws on any read, so a payload member that needs the game says so.
//
// `train` is exported as core's `Mechanic`, the type `Rules.mechanics` holds (a module typed by its own state is not
// assignable to it); the members are written against the train's own types and cast once, here.

import type { CardUid, EncSim, EndTurnPayloads, EnemyUid, Game, Json, Mechanic } from "../../../../packages/core/src/index.ts";
import { cardDef, defOf } from "../../../../packages/core/src/index.ts";
import type { TrainRun, TrainState } from "../types.ts";
import { TRAIN, at } from "../types.ts";
import { trainTuning } from "./tuning.ts";
import { trainCheck } from "./data.ts";
import { parsePayload, swingOf, swingProblem, trainPayloads } from "./payload.ts";
import { carHit, enemyOpApply, enemyOpText, flatcarNamed, hitWords, settleFoes, smoked } from "./foes.ts";
import { trainValue } from "./value.ts";
import { trainCardWorth } from "./worth.ts";
import { TRAIN_COUNTS } from "./counts.ts";
import type { ObservedCard } from "./words.ts";
import { cardWords, trainNarrate, trainObserve, trainRules, trainTell } from "./words.ts";
import { trainScales } from "./scales.ts";
import { berthCards, fightFlatcars, trainCarried, trainHub, trainRunClose, trainRunInit } from "./runstate.ts";
import { ctxOf, kindOf, portOf } from "./port.ts";
import { freshRun, freshTurn, runTrain } from "./run.ts";
import { couple, swing, whistle } from "./whistle.ts";
import { hearOpeningDraw, playCard } from "./acts.ts";

/** Long Siding's price (8.3): the cards it takes off each turn's draw. */
export const LONG_SIDING_DRAW = 1;

/** The train's state in the run, as the contract hands it over. */
const runOf = (es: EncSim): TrainRun | null => (es.run.mech?.[TRAIN] ?? null) as unknown as TrainRun | null;

/** A fight's train as it starts: no car, no Heat, no Drag, the tallies fresh. */
function freshTrain(flatcars: number): TrainState {
  return { flatcars, cars: {}, holds: {}, heat: 0, drag: 0, boarders: {}, hook: [], aim: null, weakest: false, built: 0, run: freshRun(), turn: freshTurn(), lastRun: {}, berthsDone: false };
}

/** Each Berth's card on top of the draw pile, the first flatcar's topmost (LN284): the pile's order changes, never its cards. */
function berthsOnTop(es: EncSim, cards: readonly number[]): void {
  const pile = es.enc.piles.unseen;
  const top = cards.filter((uid) => pile.includes(uid as CardUid)) as CardUid[];
  if (top.length === 0) return;
  es.enc.piles.unseen = [...top, ...pile.filter((uid) => !top.includes(uid))];
}

/** The Berths that start this fight: those whose flatcar the train has. */
const berthsIn = (es: EncSim, s: TrainState) => berthCards(es.run, runOf(es)).filter((b) => b.flatcar <= s.flatcars);

/** The coupled cards and the hooked ones, by uid, with their names, kinds and tiers: what the view names. */
function cardsOf(es: EncSim, s: TrainState): Record<string, ObservedCard> {
  const out: Record<string, ObservedCard> = {};
  for (const uid of [...Object.values(s.cars), ...s.hook]) {
    const c = es.run.deck[uid as CardUid];
    if (c === undefined) continue;
    const def = defOf(es.game, es.run, uid as CardUid);
    out[String(uid)] = { name: def.name, key: kindOf(def).key, tier: c.tier };
  }
  return out;
}

/** The train's words for a Cinder played. */
const CINDER_REFUSED = "A Cinder can't be played. Lay it on an empty carriage, or it burns at the end of the turn.";

const payloadsByGame = new WeakMap<Game, EndTurnPayloads>();

/** The train's end of the turn in this game. */
function payloadsIn(game: Game): EndTurnPayloads {
  let p = payloadsByGame.get(game);
  if (p === undefined) {
    p = trainPayloads(game, ctxOf);
    payloadsByGame.set(game, p);
  }
  return p;
}

/** The game a member core calls with no fight is given: reading it throws, naming what read it. */
const NO_GAME = new Proxy({} as Game, {
  get: (_t, k) => {
    throw new Error(`the train's end of the turn read the game's ${String(k)} in a member core calls with no fight (name without one, cards, read)`);
  },
});

let gameless: EndTurnPayloads | null = null;

/** The train's end of the turn for the members core calls with no fight. */
function payloadsWithNoGame(): EndTurnPayloads {
  gameless ??= trainPayloads(NO_GAME, ctxOf);
  return gameless;
}

const typed: Mechanic<TrainState, TrainRun> = {
  id: TRAIN,
  role: "defining",
  secondWay: false,
  writes: [TRAIN, "hand", "piles", "energy", "block", "health", "statuses", "arrivals"],
  tuning: {},
  rules: trainRules(),
  check: (game) => trainCheck(game),
  init: (es, run) => {
    const t = trainTuning(es.game);
    const r = run ?? trainRunInit(es.game, es.run);
    const s = freshTrain(fightFlatcars(t, r, portOf(es).fittings()));
    berthsOnTop(es, berthsIn(es, s).map((b) => b.card));
    return s;
  },
  run: { init: trainRunInit, close: trainRunClose, carried: (game, r, fight, run) => trainCarried(game, r, fight?.s ?? null, run ?? null) },
  hub: trainHub,
  hooks: {
    turnStart: (es, s) => {
      s.turn = freshTurn();
      const named = new Set<number>();
      for (const f of portOf(es).foes()) for (const n of f.names) named.add(n);
      s.turn.named = [...named].sort((a, b) => a - b).map(at);
    },
    afterDraw: (es, s) => {
      const ctx = ctxOf(es, s);
      s.turn.drawn = es.enc.piles.hand.length;
      if (!s.berthsDone) {
        const hand = new Set(es.enc.piles.hand.map((h) => h.uid as number));
        for (const b of berthsIn(es, s)) if (hand.has(b.card) && s.cars[at(b.flatcar)] === undefined) couple(ctx, { card: b.card, flatcar: b.flatcar });
        s.berthsDone = true;
      }
      hearOpeningDraw(ctx);
      runTrain(ctx, "run");
      settleFoes(ctx);
    },
    turnEnd: (es, s, end) => whistle(ctxOf(es, s), parsePayload(end.payload) ?? { lays: [], highball: false }),
  },
  canPlay: (es, _s, card) => (portOf(es).card(card).cinder ? CINDER_REFUSED : null),
  cardOp: {
    apply: (es, s, ev, _n, played) => {
      if (ev !== "play") throw new Error(`a card says ${ev} to the train, which hears only play (train.check refuses it)`);
      const ctx = ctxOf(es, s);
      playCard(ctx, played.card, played.target);
      settleFoes(ctx);
      s.turn.played += 1;
    },
    text: () => "does what its words say",
  },
  enemyOp: {
    apply: (es, s, ev, n, by) => enemyOpApply(ctxOf(es, s), ev, n, by),
    text: (ev, n) => enemyOpText(ev, n),
  },
  hitWords: (_game, flag, at) => {
    const s = at?.es.enc.mech?.[TRAIN] as unknown as TrainState | undefined;
    return hitWords(flag, at === undefined || s === undefined ? undefined : flatcarNamed(s, "car:mine", at.enemy));
  },
  beforeBlock: (es, s, hit) => carHit(ctxOf(es, s), { amount: hit.amount, flags: hit.flags, source: hit.source.src === "enemy" ? hit.source.enemy : null }, es.enc.player.block),
  intentHidden: (es, s, enemy) => smoked(ctxOf(es, s), enemy),
  fellToWin: (es) => portOf(es)
    .foes()
    .filter((f) => f.role === "town")
    .map((f) => f.uid as EnemyUid),
  draw: (es, _s, chassis) => (portOf(es).fittings().has("long_siding") ? Math.max(0, chassis - LONG_SIDING_DRAW) : chassis),
  endTurn: {
    none: (es) => payloadsIn(es.game).none(es),
    menu: (es) => payloadsIn(es.game).menu(es),
    problem: (es, payload) => payloadsIn(es.game).problem(es, payload),
    name: (payload, card, fight) => (fight === undefined ? payloadsWithNoGame() : payloadsIn(fight.game)).name(payload, card, fight),
    cards: (payload) => payloadsWithNoGame().cards(payload),
    read: (typed, card) => payloadsWithNoGame().read?.(typed, card) ?? null,
    forecast: (es, payload) => payloadsIn(es.game).forecast?.(es, payload) ?? null,
    search: {
      seeds: (es, all) => payloadsIn(es.game).search.seeds(es, all),
      grow: (es, payload) => payloadsIn(es.game).search.grow?.(es, payload) ?? [],
    },
  },
  // A card laid over a loaded carriage (Swing Coupling), taken inside the turn. Its menu lists nothing, so the searches
  // play as they did; a page that offers one asks `problem`.
  acts: {
    menu: () => [],
    problem: (es, s, payload) => swingProblem(ctxOf(es, s), payload),
    name: (es, _s, payload) => {
      const lay = swingOf(payload);
      return lay === null ? payload : `Lay ${defOf(es.game, es.run, lay.card as CardUid).name} over the card on carriage ${lay.flatcar}`;
    },
    apply: (es, s, payload) => swing(ctxOf(es, s), payload),
  },
  standing: (_es, s) =>
    Object.keys(s.cars)
      .map(Number)
      .sort((a, b) => a - b)
      .map((f) => s.cars[at(f)]! as CardUid),
  value: (es, s, runWorth) => trainValue(es, s, runWorth),
  cardWorth: (game, card, upgraded) => trainCardWorth(game, cardDef(game.content, card), upgraded ? 1 : 0),
  cardText: (game, card, tier) => cardWords(game, card, tier),
  scales: (game, card) => trainScales(game, card),
  counts: TRAIN_COUNTS,
  observe: (es, s) => trainObserve(es.game, s, cardsOf(es, s)),
  narrate: (view, words) => trainNarrate(view, words),
  tell: (ev, words) => trainTell(ev, words),
};

/** The defining module, as `Rules.mechanics` holds it. */
export const train: Mechanic = typed as unknown as Mechanic;

/** The train's fight state, as the contract hands it over. */
export const trainOf = (s: Json): TrainState => s as unknown as TrainState;
