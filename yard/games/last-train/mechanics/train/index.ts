// The defining module, `train`: the units' functions as core's `Mechanic`. Its own work is the fight's state, the moments
// the engine calls, and the acts a player takes inside a turn. Every member works on port.ts `ctxOf`.
//
// - `init`: the Berth's card, and the card Buck has just brought, is moved to the top of the draw pile, so the opening
//   draw takes it (it may order the pile, never change it), and nothing that starts the fight takes them first (`spokenFor`). The Berth's card is drawn beside the hand (`draw`), and couples. Then what the road brings to the fight (mechanics/road/fights.ts).
// - Between fights the train is the road's: `hub`, `run.settle`, `sees`, `economy`, `earned` (mechanics/road/index.ts).
// - `hooks.turnStart` and `hooks.afterDraw`: `turn.ts`. The draw (`draw`) is asked by every reader of the coming one, so it
//   writes nothing: what was promised for it (`next`) is spent after the draw.
// - `hooks.foesDone`: the foes held to what they did have it before them again (foes.ts `movesHeld`).
// - `hooks.turnEnd`: `whistle.ts`. `cardOp`: `acts.ts` `playCard`. A foe's hit and what you keep of your Block: `hits.ts`.
// - `acts`: `lay:<card>@<flatcar>` and `lift:<card>`, a card laid and taken back, `move:<card>@<flatcar>`, a carriage moved
//   (all `lays.ts`), and `aim:<foe>`, the sight (`aim.ts`). The menu lists the sight's moves, a carriage's and the lays a card of the hand counts; a page asks `problem` of any other.
// - What a card costs, what may be played, and where a card goes once it has been: `family/play.ts`.
// - `fellToWin`: each boss whose fall ends the fight now, so the goal line names it and not a count of its helpers.
//   `cleared`: a foe that becomes another as it falls, or has yet to throw, holds the fight open, once. `afterFoeHit`:
//   one at half its health throws what it has to throw, and `aimable`: no card is aimed at that before it is down.
// - `progress` is not stated (a share of the foes' health falls when a model arrives). `secondWay` false: the train cannot
//   end a fight by itself.
//
// `endTurn`'s members are `trainPayloads` over the fight's game. The members core calls with no fight (`name` without
// one, `cards`, `read`) are given a game that throws on any read, so a payload member that needs the game says so.
//
// `train` is exported as core's `Mechanic`, the type `Rules.mechanics` holds (a module typed by its own state is not
// assignable to it); the members are written against the train's own types and cast once, here.

import type { CardFace, CardUid, EncSim, EndTurnPayloads, EnemyUid, Game, Json, Mechanic } from "../../../../packages/core/src/index.ts";
import { cardDef, cardLabel, createCard, defOf, enemyByUid, enemyDef, gainPlace, tierMark } from "../../../../packages/core/src/index.ts";
import type { TrainCtx, TrainRun, TrainState } from "../types.ts";
import { at, MARKS, TRAIN } from "../types.ts";
import { BOXCAR } from "../../content/keys.ts";
import { trainTuning } from "./tuning.ts";
import { trainCheck } from "./data.ts";
import { namerOf, parsePayload, trainPayloads } from "./payload.ts";
import { aimMenu, aimPayload, aimProblem, aimedAt, aloft, setAim } from "./aim.ts";
import { lay, layCost, layMenu, layName, layOf, layProblem, laysRead, lift, liftName, liftOf, liftProblem, moveCarriage, moveMenu, moveName, moveOf, moveProblem, movesRead, swapMenu, linesLaid } from "./lays.ts";
import { closeUp } from "./places.ts";
import { cinderCount } from "./family/load.ts";
import { cinderCost, cinderHit, costsLess, goesTo, healthFor, playCost, playProblem } from "./family/play.ts";
import { changesGame } from "./foe-words/bets.ts";
import { comesBack } from "./foe-words/beside.ts";
import { encoreAttack } from "./foe-words/bottles.ts";
import { burst } from "./foe-words/bursts.ts";
import { harderFor, keepsAll } from "./foe-words/moon.ts";
import { nextComes } from "./foe-words/behind.ts";
import { songEnds } from "./foe-words/sings.ts";
import { foesCar } from "./foe-words/cars.ts";
import { heatHere, noteHeat } from "./heat-here.ts";
import { beginsMove, endsTheFight, enemyOpApply, enemyOpHit, enemyOpNow, enemyOpText, foeOwn, movesAgain, movesHeld, roomEmpties, settleFoes, smoked, throwsAtHalf } from "./foes.ts";
import { carHit, hitLanded, hitWords, keptBlock } from "./hits.ts";
import type { Spoken } from "./hear.ts";
import { hearWon } from "./hear.ts";
import { leavesOf } from "./leaves.ts";
import { trainThings } from "./coming.ts";
import { trainAtStop } from "../road/stop-words.ts";
import { blowOf } from "./hire.ts";
import { holdsNow } from "./holds.ts";
import { trainValue } from "./value.ts";
import { deckWorth } from "./deck-worth.ts";
import { fittingWorth, trainCardWorth } from "./worth.ts";
import { TRAIN_COUNTS } from "./counts.ts";
import { trainRules } from "./rulebook.ts";
import { trainTell } from "./tells.ts";
import type { ObservedCard, TrainView } from "./view.ts";
import { trainNarrate, trainObserve } from "./view.ts";
import { cardWords, playWords, relicWords } from "./words.ts";
import { trainScales } from "./scales.ts";
import { berthCards, ridersAboard, trainCarried, trainRunClose, trainRunInit } from "./runstate.ts";
import { fightCloses, fightStarts, roadHub, roadNumber, seesUnknown, settleRoad, tabTakes } from "../road/index.ts";
import { standsUp } from "./family/road.ts";
import { carsAimed, ctxOf, inItsPlace, kindOf, portOf, trainIn } from "./port.ts";
import { boltedHolds, boltedOf } from "./bolted.ts";
import { fightFlatcars, whoseCarriages } from "./carriages.ts";
import { noteFirst } from "./couple.ts";
import { drawNow, freshTrain, handDrawn, turnStarts } from "./turn.ts";
import { deadMirror } from "./side.ts";
import { soFar } from "./so-far.ts";
import { loadedCars } from "./who.ts";
import { whistle } from "./whistle.ts";
import { playCard } from "./acts.ts";

/** The train's state in the run, as the contract hands it over. */
const runOf = (es: EncSim): TrainRun | null => (es.run.mech?.[TRAIN] ?? null) as unknown as TrainRun | null;

/** These cards on top of the draw pile, the first topmost (LN284): the pile's order changes, never its cards. */
function onTop(es: EncSim, cards: readonly number[]): void {
  const pile = es.enc.piles.unseen;
  const top = cards.filter((uid) => pile.includes(uid as CardUid)) as CardUid[];
  if (top.length === 0) return;
  es.enc.piles.unseen = [...top, ...pile.filter((uid) => !top.includes(uid))];
}

/** The Berth's card, where it starts this fight: its carriage is one the train has, and stands empty (a boxcar rides on some). */
const berthsIn = (es: EncSim, s: TrainState) => berthCards(es.run, runOf(es)).filter((b) => b.flatcar <= s.flatcars && s.cars[at(b.flatcar)] === undefined);

/** What the Berth and Buck have already as this fight starts. */
function spokenFor(es: EncSim, s: TrainState): Spoken {
  const berths = berthsIn(es, s);
  const brought = runOf(es)?.brought;
  return { places: berths.map((b) => b.flatcar), cards: [...berths.map((b) => b.card), ...(brought === undefined ? [] : [brought])] };
}

/**
 * n empty boxcars stand on the back flatcars (`boxcars`) before anything of the fight is told or heard: no card of hers
 * coupled, so nothing hears one, and the cows that wait in the cab wait on for the first that does.
 */
function boxcarsRide(es: EncSim, s: TrainState, n: number): void {
  for (let f = s.flatcars - n + 1; f <= s.flatcars; f++) {
    const uid = createCard(es.run, BOXCAR, 0, "encounter", gainPlace(es.state));
    es.enc.piles.exhausted.push(uid);
    s.cars[at(f)] = uid;
    s.order.push(uid);
    if (trainTuning(es.game).carHit === "hold") s.holds[at(f)] = trainTuning(es.game).hold;
  }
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

/** The cards coupled, laid and hooked, by uid, with their names, kinds and tiers: what the view names. */
function cardsOf(es: EncSim, s: TrainState): Record<string, ObservedCard> {
  const out: Record<string, ObservedCard> = {};
  for (const uid of [...Object.values(s.cars), ...s.laid.map((l) => l.card), ...s.hook, ...(s.plays ?? [])]) {
    const c = es.run.deck[uid as CardUid];
    if (c === undefined) continue;
    const def = defOf(es.game, es.run, uid as CardUid);
    out[String(uid)] = { name: cardLabel({ name: def.name, tierMark: tierMark(es.game, def, c.tier) }), key: kindOf(def).key, tier: c.tier };
  }
  return out;
}

/** The face a Cinder is played with: the train's own play, aimed at a foe where something makes it hit. */
function cinderFace(ctx: TrainCtx): CardFace {
  const op = { op: "mech" as const, id: TRAIN, ev: "play", n: 0 };
  return { cost: cinderCost(ctx), keywords: [], effect: [cinderHit(ctx) === 0 ? op : { ...op, target: { sel: "chosen" } }] };
}

/** The cards that were upgraded for the fight alone (`fight.tuned`) are as they were. */
function asTheyWere(es: EncSim, s: TrainState): void {
  for (const uid of s.fight.tuned) {
    const c = es.run.deck[uid as CardUid];
    if (c !== undefined) es.run.deck[c.uid] = { ...c, tier: 0 };
  }
}

/** The run as it goes on from a fight, which keeps that Heat was something to it. */
const withHeat = (es: EncSim, s: TrainState | null, r: TrainRun): TrainRun => (s === null || r.heat === true || !heatHere(es, s) ? r : { ...r, heat: true });

/** A fight closes: its upgrades end with it. One won is heard by what the run carries, and the cows it spared ride with the run from now on (`notes.spared`, which the foes keep). Then the road's part (mechanics/road/fights.ts). */
function closes(es: EncSim, s: TrainState | null, before: TrainRun): TrainRun {
  const r = withHeat(es, s, before);
  if (s !== null) asTheyWere(es, s);
  if (s === null || es.enc.outcome !== "victory") return fightCloses(es, s, r, trainRunClose(es, s, r));
  // The cards made for the fight alone (a Cinder laid, a copy) have left the deck, and take their carriages with them.
  for (const [k, uid] of Object.entries(s.cars)) if (es.run.deck[uid as CardUid] === undefined) delete s.cars[k];
  s.laid = s.laid.filter((l) => es.run.deck[l.card as CardUid] !== undefined);
  // Read anew: a card upgraded for the fight pays as the card it is again.
  const after: TrainCtx = { ...ctxOf(es, s), port: portOf(es) };
  noteFirst(after);
  hearWon(after);
  // What that pays goes to what she owes first (`earned`), which is written to the run as it is earned.
  const { road } = runOf(es) ?? before;
  const paid: TrainRun = road === undefined ? r : { ...r, road };
  const spared = s.fight.notes["spared"] ?? 0;
  return fightCloses(es, s, r, trainRunClose(es, s, { ...paid, ...(spared === 0 ? {} : { cows: (r.cows ?? 0) + spared }) }));
}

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
    const bolted = boltedOf(es.game, es.run, es.enc.tier);
    const s = freshTrain(fightFlatcars(t, r, bolted), r.cows);
    const whose = whoseCarriages(t, r, bolted);
    if (whose !== undefined) s.whose = whose;
    boxcarsRide(es, s, boltedHolds(bolted, "boxcars", 0));
    onTop(es, [...berthsIn(es, s).map((b) => b.card), ...(r.brought === undefined ? [] : [r.brought])]);
    fightStarts(es, s, r);
    noteHeat(es, s);
    return s;
  },
  run: { init: trainRunInit, close: closes, carried: (game, r, _fight, run) => (run === undefined ? null : trainCarried(game, r, run)), holds: ridersAboard, atStop: trainAtStop, settle: settleRoad },
  hub: roadHub,
  sees: seesUnknown,
  economy: roadNumber,
  earned: (sim, r, n) => tabTakes(sim, r ?? trainRunInit(sim.game, sim.state.run), n),
  hooks: {
    turnStart: (es, s) => {
      noteHeat(es, s);
      turnStarts(ctxOf(es, s), spokenFor(es, s));
    },
    afterDraw: (es, s) => handDrawn(ctxOf(es, s), berthsIn(es, s)),
    foesDone: (es, s) => movesHeld(ctxOf(es, s)),
    turnEnd: (es, s, end) => whistle(ctxOf(es, s), parsePayload(end.payload) ?? { lays: [], lever: "end" }),
  },
  junkFace: (es, s, card) => (portOf(es).card(card).cinder ? cinderFace(ctxOf(es, s)) : null),
  costLess: (es, s, card) => costsLess(ctxOf(es, s), card),
  shortOf: { health: (es, s, short) => healthFor(ctxOf(es, s), short), pay: (es, _s, health) => portOf(es).loseHp(health, null) },
  playedTo: (es, s, card) => goesTo(ctxOf(es, s), card),
  canPlay: (es, s, card) => playProblem(ctxOf(es, s), card),
  cardOp: {
    apply: (es, s, ev, _n, played) => {
      if (ev !== "play") throw new Error(`a card says ${ev} to the train, which hears only play (train.check refuses it)`);
      const ctx = ctxOf(es, s);
      playCard(ctx, played.card, played.target);
      settleFoes(ctx);
      closeUp(ctx);
    },
    text: () => "does what its words say",
  },
  enemyOp: {
    apply: (es, s, ev, n, by) => enemyOpApply(ctxOf(es, s), ev, n, by),
    text: enemyOpText,
    now: (es, s, ev, n, by) => enemyOpNow(ctxOf(es, s), ev, n, by),
    hit: (es, s, ev, n, by) => enemyOpHit(ctxOf(es, s), ev, n, by),
  },
  foes: {
    gone: (es, s, foe, fell) => {
      const ctx = ctxOf(es, s);
      if (!fell.left) nextComes(ctx, foe, ctx.foe(fell.was.enemy), () => inItsPlace(es, fell));
    },
    again: (es, s, foe) => movesAgain(ctxOf(es, s), foe),
    acts: (es, s, foe) => {
      // As it drops back it makes no move, and what it is to do again is the next it makes.
      if (comesBack(ctxOf(es, s), foe)) return true;
      beginsMove(ctxOf(es, s), foe);
      songEnds(ctxOf(es, s), foe);
      return burst(ctxOf(es, s), foe);
    },
    attack: (es, s, foe, as) => {
      const ctx = ctxOf(es, s);
      const more = harderFor(ctx, foeOwn(ctx, foe));
      return more === 0 ? encoreAttack(ctx, foe, as) : { amount: as.amount + more, times: as.times };
    },
  },
  hitWords: (_game, flag, at) => {
    const s = at?.es.enc.mech?.[TRAIN] as unknown as TrainState | undefined;
    return hitWords(flag, at === undefined || s === undefined ? undefined : foesCar(ctxOf(at.es, s), "mine", at.enemy));
  },
  marks: MARKS,
  beforeBlock: (es, s, hit) => carHit(ctxOf(es, s), { amount: hit.amount, flags: hit.flags, source: hit.source.src === "enemy" ? hit.source.enemy : null }, es.enc.player.block),
  afterHit: (es, s, hit) => hitLanded(ctxOf(es, s), hit.source.src === "enemy" ? hit.source.enemy : null),
  afterFoeHit: (es, s, hit) => {
    const e = enemyByUid(es, hit.foe);
    if (e === null) return;
    throwsAtHalf(ctxOf(es, s), { uid: e.uid, key: e.enemy, hp: e.hp, maxHp: e.maxHp });
    changesGame(ctxOf(es, s), e.uid);
  },
  aimable: (_es, s, enemy) => !aloft(s, enemy),
  keepsBlock: (es, s) => keptBlock(ctxOf(es, s)),
  keepsUp: (es) => standsUp(es),
  keepsHand: (es, s) => (holdsNow(ctxOf(es, s), "keepHand") || keepsAll(ctxOf(es, s)) ? es.enc.piles.hand.map((h) => h.uid) : []),
  intentHidden: (es, s, enemy) => smoked(ctxOf(es, s), enemy),
  fellToWin: (es, s) => endsTheFight(ctxOf(es, s)).map((f) => f.uid as EnemyUid),
  cleared: { most: 1, say: (es, s) => roomEmpties(ctxOf(es, s), es.enc.defeated.map((d) => d.enemy)) },
  draw: (es, s, chassis) => drawNow(ctxOf(es, s), chassis) + (s.berthsDone ? 0 : berthsIn(es, s).length),
  endTurn: {
    none: (es) => payloadsIn(es.game).none(es),
    menu: (es) => payloadsIn(es.game).menu(es),
    problem: (es, payload) => payloadsIn(es.game).problem(es, payload),
    name: (payload, card, fight) => (fight === undefined ? payloadsWithNoGame() : payloadsIn(fight.game)).name(payload, card, fight),
    cards: (payload) => payloadsWithNoGame().cards(payload),
    read: (typed, card) => payloadsWithNoGame().read?.(typed, card) ?? null,
    forecast: (es, payload) => payloadsIn(es.game).forecast?.(es, payload) ?? null,
    leaves: (es, payload) => leavesOf(es, payload, (uid) => foeLabel(es, uid)),
    search: {
      seeds: (es, all) => payloadsIn(es.game).search.seeds(es, all),
      grow: (es, payload) => payloadsIn(es.game).search.grow?.(es, payload) ?? [],
    },
  },
  acts: {
    menu: (es, s) => [...aimMenu(ctxOf(es, s)), ...moveMenu(ctxOf(es, s)), ...layMenu(ctxOf(es, s))],
    // The sight and the lays are no plays, but a lay that gives a card to play is weighed with them.
    play: { is: () => false, menu: (es, s) => swapMenu(ctxOf(es, s)) },
    problem: (es, s, payload) => {
      const ctx = ctxOf(es, s);
      const [laid, lifted, moved] = [layOf(payload), liftOf(payload), moveOf(payload)];
      if (laid !== null) return layProblem(ctx, laid, namerOf(es));
      if (moved !== null) return moveProblem(ctx, moved, namerOf(es));
      if (lifted !== null) return liftProblem(ctx, lifted, namerOf(es));
      if (payload.startsWith("aim:")) return aimProblem(ctx, payload, (foe) => foeLabel(es, foe));
      return `"${payload}" is nothing the train does inside a turn: write lay:card@carriage, lift:card, move:card@carriage or aim:foe`;
    },
    name: (es, s, payload) => {
      const [laid, lifted, moved, foe] = [layOf(payload), liftOf(payload), moveOf(payload), aimedAt(payload)];
      if (laid !== null) return layName(laid, namerOf(es));
      if (moved !== null) return moveName(moved, namerOf(es));
      if (lifted !== null) return liftName(lifted, s.laid.find((l) => l.card === lifted)?.flatcar ?? null, namerOf(es));
      return foe === null ? payload : `Set the sight on ${foeLabel(es, foe)}`;
    },
    read: (typed, at) => {
      const { flatcars } = at.view as unknown as TrainView;
      const act = laysRead(typed, at.card, flatcars.flatMap((f) => (f.laid === null ? [] : [{ uid: f.laid.uid, name: f.laid.name, flatcar: f.flatcar }])));
      if (act !== null) return act;
      const moved = movesRead(typed, flatcars.flatMap((f) => (f.card === null ? [] : [{ uid: f.card.uid, name: f.card.name, flatcar: f.flatcar }])));
      if (moved !== null) return moved;
      const named = AIM_TYPED.exec(typed.trim());
      if (named === null) return null;
      const foe = at.foe(named[1]!);
      return foe === null ? { refused: `${named[1]!} is not a foe in this fight` } : aimPayload(foe);
    },
    apply: (es, s, payload) => {
      const ctx = ctxOf(es, s);
      const [laid, lifted, moved, foe] = [layOf(payload), liftOf(payload), moveOf(payload), aimedAt(payload)];
      if (laid !== null) lay(ctx, laid);
      else if (moved !== null) moveCarriage(ctx, moved);
      else if (lifted !== null) lift(ctx, lifted);
      else if (foe !== null) setAim(ctx, foe);
      else throw new Error(`the train takes no act "${payload}" inside a turn`);
      closeUp(ctx);
    },
  },
  standing: (es, s) => Object.values(loadedCars(ctxOf(es, s))) as CardUid[],
  value: (es, s, runWorth) => trainValue(es, s, runWorth),
  cardWorth: (game, card, upgraded) => trainCardWorth(game, cardDef(game.content, card), upgraded ? 1 : 0),
  deckWorth,
  cardText: (game, card, tier, held, now) => {
    const es = now?.inHand == null ? null : now.fight;
    const s = es === null ? null : trainIn(es);
    if (es === null || s === null) return cardWords(game, card, tier, held);
    const ctx = ctxOf(es, s);
    const uid = now!.inHand as unknown as number;
    return cardWords(game, card, tier, held, { deals: cinderHit(ctx), cinders: cinderCount(ctx), costs: playCost(ctx, uid), lays: layCost(ctx, uid), lines: linesLaid(ctx, uid), dead: deadMirror({ ...ctx, s: { ...s, cars: { ...loadedCars(ctx) } } }), ...blowOf(s, uid), counts: soFar(ctx, uid, null) });
  },
  relicInDeck: fittingWorth,
  relicText: (game, relic, run) => relicWords(game, relic, run),
  scales: (game, card) => trainScales(game, card),
  counts: TRAIN_COUNTS,
  observe: (es, s) => trainObserve(es.game, s, cardsOf(es, s), carsAimed(es, s), holdsNow(ctxOf(es, s), "seeTwo"), ctxOf(es, s), heatHere(es, s)),
  things: (_view, es) => trainThings(es),
  narrate: (view, words, es) => trainNarrate(view, words, {
    onIt: (flatcar) => ((foe) => (foe === undefined ? null : foeLabel(es, foe)))((es.enc.mech?.[TRAIN] as unknown as TrainState | undefined)?.boarders[at(flatcar)]),
    played: ({ uid, key }) => playWords(es.game, key, es.run.deck[uid as CardUid]?.tier ?? 0),
  }),
  tell: (ev, words) => trainTell(ev, words),
};

/** The defining module, as `Rules.mechanics` holds it. */
export const train: Mechanic = typed as unknown as Mechanic;

/** The train's fight state, as the contract hands it over. */
export const trainOf = (s: Json): TrainState => s as unknown as TrainState;
