// The defining module, `train`: the units' functions as core's `Mechanic`. Its own work is the fight's state, the moments
// the engine calls, and the acts a player takes inside a turn. Every member works on port.ts `ctxOf`.
//
// - `init`: each Berth's card is moved to the top of the draw pile, so the opening hand holds it (it may order the pile,
//   never change it).
// - `hooks.turnStart`: the turn's tally fresh, and the cars the foes' shown intents name.
// - The draw (`draw`): the chassis's, less Long Siding's card, and the cards kept as the last turn ended (`next`). It is
//   asked by every reader of the coming draw, so it writes nothing: `next` is spent after the draw.
// - `hooks.afterDraw`: the kept energy (core has set the turn's by now); on the fight's first turn the Berths' cards
//   couple at no cost, and the named cars are read again, for the foes' intents name them; then the third card is heard,
//   the train runs, and the foes are settled.
// - `hooks.turnEnd`: `whistle.ts`. `cardOp`: `acts.ts` `playCard`.
// - `acts`: `swing:<card>@<flatcar>`, a card laid over a loaded carriage (Swing Coupling), and `aim:<foe>`, the sight
//   (`aim.ts`). The menu lists the sight's moves only; a page that offers a swing asks `problem`.
// - `fellToWin`: each boss whose fall ends the fight now, so the goal line names it and not a count of its helpers.
// - `progress` is not stated (a share of the foes' health falls when a model arrives). `secondWay` false: the train cannot
//   end a fight by itself.
//
// `endTurn`'s members are `trainPayloads` over the fight's game. The members core calls with no fight (`name` without
// one, `cards`, `read`) are given a game that throws on any read, so a payload member that needs the game says so.
//
// `train` is exported as core's `Mechanic`, the type `Rules.mechanics` holds (a module typed by its own state is not
// assignable to it); the members are written against the train's own types and cast once, here.

import type { CardUid, EncSim, EndTurnPayloads, EnemyUid, Game, Json, Mechanic } from "../../../../packages/core/src/index.ts";
import { cardDef, defOf, enemyByUid, enemyDef } from "../../../../packages/core/src/index.ts";
import type { TrainCtx, TrainRun, TrainState } from "../types.ts";
import { TRAIN, at } from "../types.ts";
import { trainTuning } from "./tuning.ts";
import { trainCheck } from "./data.ts";
import { parsePayload, swingOf, swingProblem, trainPayloads } from "./payload.ts";
import { aimMenu, aimPayload, aimProblem, aimedAt, setAim } from "./aim.ts";
import { carHit, endsTheFight, enemyOpApply, enemyOpText, flatcarNamed, hitStopped, hitWords, settleFoes, smoked } from "./foes.ts";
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
  return { flatcars, cars: {}, holds: {}, heat: 0, drag: 0, boarders: {}, hook: [], aim: null, alight: {}, cows: {}, cab: 0, next: { draw: 0, energy: 0 }, built: 0, run: freshRun(), turn: freshTurn(), lastRun: {}, berthsDone: false };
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

/** The cars the foes' shown intents name, kept for the turn (`turn.named`). */
function readNamed(ctx: TrainCtx): void {
  ctx.s.turn.named = [...new Set(ctx.port.foes().flatMap((f) => f.names))].sort((a, b) => a - b).map(at);
}

/** A foe as the screens name it (core `Words.foeNumbers`): its cast name or its kind's, with its number where the game numbers every foe or a twin stands beside it. */
function foeLabel(es: EncSim, uid: number): string {
  const e = enemyByUid(es, uid as EnemyUid);
  if (e === null) return `foe ${uid}`;
  const shown = (x: { readonly cast: string | null; readonly enemy: typeof e.enemy }) => x.cast ?? enemyDef(es.game.content, x.enemy).name;
  const twin = es.enc.enemies.some((o) => o.uid !== e.uid && shown(o) === shown(e));
  return es.game.words?.foeNumbers === "twins" && !twin ? shown(e) : `${shown(e)} ${uid}`;
}

/** The sight's move typed as its name says it, or with "aim" alone before the foe. */
const AIM_TYPED = /^(?:set the sight on|aim(?: at)?) (.+)$/i;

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
      const ctx = ctxOf(es, s);
      settleFoes(ctx);
      readNamed(ctx);
    },
    afterDraw: (es, s) => {
      const ctx = ctxOf(es, s);
      ctx.port.gainEnergy(s.next.energy);
      s.next = { draw: 0, energy: 0 };
      s.turn.drawn = es.enc.piles.hand.length;
      if (!s.berthsDone) {
        const hand = new Set(es.enc.piles.hand.map((h) => h.uid as number));
        for (const b of berthsIn(es, s)) if (hand.has(b.card) && s.cars[at(b.flatcar)] === undefined) couple(ctx, { card: b.card, flatcar: b.flatcar });
        s.berthsDone = true;
        readNamed(ctx);
      }
      hearOpeningDraw(ctx);
      runTrain(ctx, "run");
      settleFoes(ctx);
    },
    turnEnd: (es, s, end) => whistle(ctxOf(es, s), parsePayload(end.payload) ?? { lays: [], lever: "end" }),
  },
  canPlay: (es, _s, card) => (portOf(es).card(card).cinder ? CINDER_REFUSED : null),
  cardOp: {
    apply: (es, s, ev, _n, played) => {
      if (ev !== "play") throw new Error(`a card says ${ev} to the train, which hears only play (train.check refuses it)`);
      const ctx = ctxOf(es, s);
      playCard(ctx, played.card, played.target);
      settleFoes(ctx);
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
  afterHit: (es, s) => hitStopped(ctxOf(es, s)),
  intentHidden: (es, s, enemy) => smoked(ctxOf(es, s), enemy),
  fellToWin: (es) => endsTheFight(portOf(es).foes()).map((f) => f.uid as EnemyUid),
  draw: (es, s, chassis) => (portOf(es).fittings().has("long_siding") ? Math.max(0, chassis - LONG_SIDING_DRAW) : chassis) + s.next.draw,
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
  acts: {
    menu: (es, s) => aimMenu(ctxOf(es, s)),
    problem: (es, s, payload) => (payload.startsWith("aim:") ? aimProblem(ctxOf(es, s), payload, (foe) => foeLabel(es, foe)) : swingProblem(ctxOf(es, s), payload)),
    name: (es, _s, payload) => {
      const foe = aimedAt(payload);
      if (foe !== null) return `Set the sight on ${foeLabel(es, foe)}`;
      const lay = swingOf(payload);
      return lay === null ? payload : `Lay ${defOf(es.game, es.run, lay.card as CardUid).name} over the card on carriage ${lay.flatcar}`;
    },
    read: (typed, at) => {
      const named = AIM_TYPED.exec(typed.trim());
      if (named === null) return null;
      const foe = at.foe(named[1]!);
      return foe === null ? { refused: `${named[1]!} is not a foe in this fight` } : aimPayload(foe);
    },
    apply: (es, s, payload) => {
      const foe = aimedAt(payload);
      if (foe === null) swing(ctxOf(es, s), payload);
      else setAim(ctxOf(es, s), foe);
    },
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
