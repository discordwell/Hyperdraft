// Last Train's engine as the browser sees it (packages/shell/src/game.ts `Engine`): the chassis with the game's pack, the
// way the bench fixture wraps the chassis (packages/shell/test/bench/engine.tsx). The contract is shape.tsx and the early
// slice's contract.md, section 3.
//
// Every action is the pack's, by its key, but for two the page names shortly: `lay:<uid>@<flatcar>` lays a card and
// `lift:<uid>` takes it back, the train's own acts in the turn (mechanics/train/lays.ts). The fight holds the cards laid,
// with what each cost, so END TURN is `endTurn:`, HIGHBALL `endTurn::hb` and Wide open `endTurn::wo`. The train's own
// `problem`s are the only rule for what may be laid (B5.29-page-says): the page keeps none of its own. The sight's moves
// are the pack's too, each foe the train can reach offered at any time in the turn, where the pack's own list stops at one
// a turn for the players that take whatever is listed.
//
// The presented view adds the train's cars and boarders and the cards laid to the pack's view, folded from the train's
// events, so a car coupled at the whistle stands on the stage before it fires. The shown log wraps each car's fire and
// its acts in a `car` block, so the cue table sets the car's pose and shot before its hits (contract.md, `shown`).

import type { Action, CardUid, EncSim, EnemyUid, EventBlock, Game, GameEvent, GameState, LogEntry, Observation, Profile, RelicId, RunState, View } from "../../../packages/core/src/index.ts";
import {
  NEW_PROFILE,
  actionKey,
  SCHEMA,
  cardLabel,
  contentHash,
  continueRetired,
  createLog,
  encSim,
  cloneState,
  foldEvents,
  gameForRun,
  intentNow,
  legalAction,
  mechActProblem,
  newRun,
  bossCase,
  observe,
  payloadsOf,
  playerEvents,
  playerView,
  profileAfterRun,
  seed,
  statusTableOf,
  step,
  takesBack,
  variantsOf,
  withOpened,
} from "../../../packages/core/src/index.ts";
import { coreMarks, coreOpening, narrate, spokenName } from "../../../packages/protocol/src/index.ts";
import type { ActionKey, Did, Engine, Legal, Log, Stepped, Variant } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { BOTTLE_KEYS, BOXCAR, CINDER, bottle, fight } from "../content/keys.ts";
import { RIDERS, isRider } from "../content/riders.ts";
import type { StartId } from "../content/starts.ts";
import { STARTS, openFight, startRun, startState } from "../content/starts.ts";
import { asKeptNow, laidAgain } from "./carried.ts";
import { roadOf, trainRunOf } from "../mechanics/road/state.ts";
import { stopNow, stopsAhead } from "../mechanics/road/stops.ts";
import { BUCKS, bucksSaid, riderWords } from "../mechanics/road/terms.ts";
import { standsOnTrain } from "../mechanics/road/train.ts";
import { aimOf, aimPayload, aimedAt } from "../mechanics/train/aim.ts";
import { betsOn } from "../mechanics/train/foe-words/bets.ts";
import { burstIn } from "../mechanics/train/foe-words/bursts.ts";
import { asNow } from "../mechanics/train/foe-words/table.ts";
import { foesComing } from "../mechanics/train/coming.ts";
import { decoyAt, foesCar } from "../mechanics/train/foe-words/cars.ts";
import { dataOf, foeDataOf } from "../mechanics/train/data.ts";
import { actAhead, aimAhead, layAhead, liftAhead, playAhead, movesAfter, movesAgain, turnAhead } from "../mechanics/train/forecast.ts";
import { holding, holdsNow } from "../mechanics/train/holds.ts";
import { idleNow } from "../mechanics/train/idle.ts";
import { layPayload, layProblem, liftPayload, liftProblem, movePayload } from "../mechanics/train/lays.ts";
import { leverCost, parsePayload, payloadOf, whistleEnds, whistlePrice } from "../mechanics/train/payload.ts";
import { BEHIND } from "../mechanics/train/foe-words/behind.ts";
import { BESIDE } from "../mechanics/train/foe-words/beside.ts";
import { isCopied } from "../mechanics/train/foe-words/copies.ts";
import { isOut } from "../mechanics/train/foe-words/moon.ts";
import { ctxOf, trainIn } from "../mechanics/train/port.ts";
import { BUCKS_CARRIAGE, boltedOf, paysOnWin } from "../mechanics/train/bolted.ts";
import { countingFirst, fightFlatcars, trainCount, whoseCarriages } from "../mechanics/train/carriages.ts";
import type { LineNow } from "../mechanics/train/lines-now.ts";
import { linesNow } from "../mechanics/train/lines-now.ts";
import { NO_MARKS, marksAt } from "../mechanics/train/marks.ts";
import { playsNow } from "../mechanics/train/plays-now.ts";
import { backCarGoesAt, berthCards } from "../mechanics/train/runstate.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import type { Lever, TrainCtx, TrainRun, TrainState } from "../mechanics/types.ts";
import { ASH, LEVERS, TRAIN, at } from "../mechanics/types.ts";
import type { End, Held, LeverThen, Paid, PlaysIn } from "./ahead.tsx";
import { keepAhead } from "./ahead.tsx";
import type { Riding } from "./rail/parts.ts";
import { NO_RIDING, ridingAfter, ridingNext, withCopies } from "./rail/parts.ts";
import { moonBy, moonOf } from "./moonlight.ts";
import { lastWordsOf } from "./said.ts";
import type { AshView, BurntBackEvent, FightObs, Lay, LeavesEvent, LtAction, LtEvent, LtObs, LtState, LtView, Pays, Pull, PullPrice, RidesEvent, RoadDid, RoadObs, RunTrain, Shape, SoakEvent, Started, StopSeen, TakenEvent, TrainView, TurnAhead } from "./shape.tsx";
import { BLOCK, PAGED, berthOfPayload, isHouse, layKey, liftKey, moveOf, ofBurnUp, openKey, readKey } from "./shape.tsx";
import { TRIAL } from "./trying.ts";
import { ALIGHT_ALREADY } from "./words.tsx";

const STATUSES = statusTableOf(game);
const VARIANTS: readonly Variant[] = variantsOf(game).map((v) => ({ name: v.name, title: v.title, isDefault: v.isDefault }));
const REFUSED = "That is no longer possible.";
const END = "endTurn:";

const played = (s: GameState): Game => gameForRun(game, s.run);
/** The fight on `s`, read with the log off: nothing written to it reaches the state's log. */
const quiet = (g: Game, s: GameState): EncSim => encSim({ game: g, state: s, log: createLog(false) });

/** The pack's state is a fight's player turn with no choice open and no outcome: where cards are laid. */
function onTurn(s: GameState): boolean {
  if (s.screen.screen !== "encounter") return false;
  const enc = s.screen.enc;
  return enc.phase === "player" && enc.pending === null && enc.outcome === null;
}

const byFlatcar = (lays: readonly Lay[]): Lay[] => [...lays].sort((a, b) => a.flatcar - b.flatcar);
/** The cards laid this turn on `s`, front to back; none off a fight. */
const laidOn = (g: Game, s: GameState): Lay[] => (s.screen.screen === "encounter" ? byFlatcar((trainIn(quiet(g, s))?.laid ?? []).map((l) => ({ card: l.card, flatcar: l.flatcar }))) : []);

/** The end of the turn with the lever at a notch: whatever is laid is on the train already. */
const endKey = (lever: Lever): ActionKey => `${END}${payloadOf({ lays: [], lever })}` as ActionKey;

/** Whether the module takes this end of the turn on `s` now: core `legalAction` of `endTurn:<payload>`, read straight from the module's `problem`. */
const takes = (g: Game, s: GameState, lever: Lever): boolean => onTurn(s) && payloadsOf(g).problem(quiet(g, s), payloadOf({ lays: [], lever })) === null;

/** The lever's notches past End turn: HIGHBALL and Wide open. */
const PULLS: readonly Pull[] = ["highball", "wide"];

/** Whether the lever's notch is offered: the module takes it, and it does something (a car to run or Drag to clear; a car not alight yet). */
function pulls(g: Game, s: GameState, lever: Pull): boolean {
  if (!takes(g, s, lever)) return false;
  const es = quiet(g, s);
  const ts = trainIn(es);
  return ts !== null && whistleEnds(ctxOf(es, ts)).includes(payloadOf({ lays: [], lever }));
}

const sentence = (x: string): string => `${x.charAt(0).toUpperCase()}${x.slice(1)}.`;

/** Why the lever can't be pulled to a notch now, in the module's own words, or null where it can: what no energy would mend before the energy it lacks. */
function pullRefused(g: Game, s: GameState, ctx: TrainCtx, lever: Pull): string | null {
  if (!onTurn(s) || pulls(g, s, lever)) return null;
  const paid = paidFor(s, leverCost(ctx, lever));
  const why = payloadsOf(g).problem(quiet(g, pulls(g, paid, lever) ? s : paid), payloadOf({ lays: [], lever }));
  if (why !== null) return sentence(why);
  return lever === "wide" ? ALIGHT_ALREADY : "No carriage holds a card yet.";
}

/**
 * The Cinders a pull drops: those it drops in that turn, and only where it would do nothing the module's reckoning off the
 * train as it stands (payload.ts `whistlePrice`). Regression (a player's look, 2026-12-24): it said 4 and 3 fell, for a
 * carriage had taken another off the train before the Highball came.
 */
const dropsOf = (ctx: TrainCtx, lever: Pull, would: TurnAhead | null): number => would?.drops ?? whistlePrice(ctx, { lays: [], lever }).cinders ?? 0;

/** Whether no energy would pull the lever there: a fitting forbids it, or the whole train is alight already. */
const barredIn = (g: Game, s: GameState, ctx: TrainCtx, lever: Pull): { readonly barred?: true } =>
  lever === "wide" && (holdsNow(ctx, "noWideOpen") || pullRefused(g, s, ctx, lever) === ALIGHT_ALREADY) ? { barred: true } : {};

/** A pull's price, why it can't be made, and what it would do. */
function pullPrice(g: Game, s: GameState, ctx: TrainCtx, lever: Pull, pulled: TurnAhead | null): PullPrice {
  const energy = leverCost(ctx, lever);
  const would = pulled ?? wereItPaid(g, s, lever, energy);
  return { energy, cinders: dropsOf(ctx, lever, would), why: pullRefused(g, s, ctx, lever), would, ...barredIn(g, s, ctx, lever) };
}

/** What each card of the hand would do played now, for those whose words do not say it by themselves. */
const playsOf = (g: Game, s: GameState): PlaysIn =>
  new Map((s.screen.screen === "encounter" ? s.screen.enc.piles.hand : []).flatMap(({ uid }) => {
    const does = playsNow(g, s, uid);
    return does === null ? [] : [[uid as unknown as number, does] as const];
  }));

/** The fight with at least so much energy left in it. */
function paidFor(s: GameState, energy: number): GameState {
  const paid = cloneState(s);
  if (paid.screen.screen === "encounter") paid.screen.enc.player.energy = Math.max(energy, paid.screen.enc.player.energy);
  return paid;
}

/** What a pull there is too little energy for would do, were there just enough; null for one that does nothing. */
function wereItPaid(g: Game, s: GameState, lever: Pull, energy: number): TurnAhead | null {
  const paid = paidFor(s, energy);
  return pulls(g, paid, lever) ? turnAhead(g, paid, payloadOf({ lays: [], lever })) : null;
}

/** Any end of the turn the page may ask for, with at least `least` energy for it once what goes before it is done. */
function readEnd(g: Game, s: GameState, w: End, least?: number): TurnAhead | null {
  const payload = payloadOf({ lays: [], lever: w.lever });
  if (w.play !== undefined) return playAhead(g, s, w.play, payload, least);
  if (w.lay !== undefined) return layAhead(g, s, w.lay, payload, least);
  if (w.lift !== undefined) return liftAhead(g, s, w.lift, payload, least);
  return w.sight === undefined ? turnAhead(g, s, payload) : aimAhead(g, s, w.sight, payload);
}

/**
 * The lever as a card held would leave it, let go where it is. Why a pull can't be made is not said again: nothing has
 * changed till the card is let go. A fight the card ends leaves no pull that does anything. Null where the card can't go
 * there, or leaves a choice open.
 */
function leverAfter(g: Game, s: GameState, held: Held): LeverThen | null {
  const next = actAhead(g, s, heldKey(held));
  const end = readEnd(g, s, { lever: "end", ...held });
  if (next === null || end === null) return null;
  const es = onTurn(next) ? quiet(g, next) : null;
  const ts = es === null ? null : trainIn(es);
  const pull = (lever: Pull): LeverThen["pulls"][Pull] => {
    if (es === null || ts === null) return null;
    const ctx = ctxOf(es, ts);
    const energy = leverCost(ctx, lever);
    const would = pulls(g, paidFor(next, energy), lever) ? readEnd(g, s, { lever, ...held }, energy) : null;
    return { energy, cinders: dropsOf(ctx, lever, would), would, ...barredIn(g, next, ctx, lever) };
  };
  return { end, pulls: { highball: pull("highball"), wide: pull("wide") } };
}

const MECH = `mech:${TRAIN}:`;
/** The act a card held makes, let go where it is, by core's own key. */
const heldKey = (held: Held): string => ("play" in held ? held.play : `${MECH}${"lay" in held ? layPayload(held.lay) : liftPayload(held.lift)}`);

/** The Play lines carriages do before the next turn, as the turn stands or with what is held let go where it is. */
function linesAfter(g: Game, s: GameState, held: Held | null): readonly LineNow[] {
  if (held === null) return linesNow(g, s);
  const key = heldKey(held);
  const a = legalAction(g, s, key)?.action;
  return linesNow(g, s, { key, play: a?.t === "play" ? { card: a.card, target: a.target } : null });
}

/** The energy a card played or laid leaves, and the notches that is too little for: none where it wins the fight. */
function paidAfter(g: Game, s: GameState, key: ActionKey): Paid {
  const k = readKey(key);
  const next = actAhead(g, s, k?.t === "lay" ? `${MECH}${layPayload(k)}` : key);
  if (next?.screen.screen !== "encounter" || next.screen.enc.outcome !== null) return { energy: null, shuts: [] };
  const es = quiet(g, next);
  const ts = trainIn(es);
  const { energy } = next.screen.enc.player;
  return { energy, shuts: ts === null ? [] : PULLS.filter((n) => leverCost(ctxOf(es, ts), n) > energy) };
}

/** The sight set on a foe, as the pack's own act. */
const aimAct = (foe: number): Action => ({ t: "mech", id: TRAIN, payload: aimPayload(foe) });
/** The foe an action of the pack's sets the sight on, or null. */
const aimed = (a: Action): number | null => (a.t === "mech" && a.id === TRAIN ? aimedAt(a.payload) : null);
/** Each foe standing but the one in the sight, and why the sight can't be set on it: null where it can. */
function sights(g: Game, s: GameState): readonly { readonly foe: number; readonly why: string | null }[] {
  if (!onTurn(s)) return [];
  const es = quiet(g, s);
  const ts = trainIn(es);
  if (ts === null) return [];
  const now = aimOf(ctxOf(es, ts));
  return es.enc.enemies.map((e) => e.uid as number).filter((foe) => foe !== now).map((foe) => ({ foe, why: mechActProblem(es, TRAIN, aimPayload(foe)) }));
}

/** Each carriage moved to each place that takes it now. The pack lists only some of them (its menu is for one who takes whatever is listed), so the train is asked of each, as it is of the sight. */
function movesNow(es: EncSim, ts: TrainState): readonly Action[] {
  const out: Action[] = [];
  for (const card of Object.values(ts.cars))
    for (let flatcar = 1; flatcar <= ts.flatcars; flatcar++) {
      const payload = movePayload({ card, flatcar });
      if (mechActProblem(es, TRAIN, payload) === null) out.push({ t: "mech", id: TRAIN, payload });
    }
  return out;
}

const NAMELESS = (): string => "";

/** Whether the card coupled there is what lets her couple on a loaded carriage. */
function letsSwing(s: GameState, flatcar: number): boolean {
  const uid = s.screen.screen === "encounter" ? (s.screen.enc.mech?.[TRAIN] as unknown as TrainState | undefined)?.cars[at(flatcar)] : undefined;
  const c = uid === undefined ? undefined : s.run.deck[uid as unknown as CardUid];
  return c !== undefined && dataOf(game)(c.card)?.coupled[c.tier > 0 ? 1 : 0].some((a) => a.do === "while" && a.what === "swingLay") === true;
}
/** A lay and a lift as the train's own acts (core `Mechanic.acts`). */
const actOf = (a: LtAction & { readonly t: "lay" | "lift" }): Action => ({ t: "mech", id: TRAIN, payload: a.t === "lay" ? layPayload(a) : liftPayload(a.card) });

const innerLegal = (o: Observation): Legal<Shape>[] => o.legal.map((l) => ({ key: l.key as string as ActionKey, action: { t: "inner", action: l.action } }));

/** The lay of a card the train takes now, or null. */
function layNow(ctx: TrainCtx, card: number, flatcar: number): LtAction | null {
  if (layProblem(ctx, { card, flatcar }, NAMELESS) !== null) return null;
  return { t: "lay", card, flatcar, ...(ctx.s.cars[String(flatcar)] === undefined ? {} : { over: true as const }) };
}

/** Where a start stands, or null in a run. */
function startAt(s: LtState): Started | null {
  if (s.start === undefined) return null;
  const { screen } = s.inner;
  const at = !s.start.opened ? "door" : screen.screen === "encounter" ? "fight" : screen.screen === "over" ? "lost" : "won";
  return { id: s.start.id, at };
}

/** The legal actions, in the order the page draws them: plays, END TURN, HIGHBALL, Wide open, the sight's moves, lays, lifts, a coupled carriage's moves on a turn; the pack's anywhere else, but that a Berth asks for its card on the chart, never over an offer. A start is its one fight: it opens, and past it nothing is legal. */
function legalOf(g: Game, s: LtState, o: Observation): Legal<Shape>[] {
  const start = startAt(s);
  if (start !== null && start.at !== "fight") return start.at === "door" ? [{ key: openKey(start.id), action: { t: "open" } }] : [];
  if (!onTurn(s.inner)) return innerLegal(o).filter((l) => o.screen.view !== "reward" || l.action.t !== "inner" || l.action.action.t !== "mech" || berthOfPayload(l.action.action.payload) === null);
  const es = quiet(g, s.inner);
  const ts = trainIn(es);
  const out: Legal<Shape>[] = innerLegal(o).filter((l) => l.action.t === "inner" && l.action.action.t === "play");
  const end = (lever: Lever) => out.push({ key: endKey(lever), action: { t: "inner", action: { t: "endTurn", payload: payloadOf({ lays: [], lever }) } } });
  if (takes(g, s.inner, "end")) end("end");
  for (const lever of PULLS) if (pulls(g, s.inner, lever)) end(lever);
  for (const x of sights(g, s.inner)) if (x.why === null) out.push({ key: actionKey(aimAct(x.foe)) as string as ActionKey, action: { t: "inner", action: aimAct(x.foe) } });
  if (ts === null) return out;
  const ctx = ctxOf(es, ts);
  for (const h of es.enc.piles.hand)
    for (let flatcar = 1; flatcar <= ts.flatcars; flatcar++) {
      const card = h.uid as number;
      const lay = layNow(ctx, card, flatcar);
      if (lay !== null) out.push({ key: layKey({ card, flatcar }), action: lay });
    }
  for (const { card } of byFlatcar(ts.laid)) if (liftProblem(ctx, card, NAMELESS) === null) out.push({ key: liftKey(card), action: { t: "lift", card } });
  for (const action of movesNow(es, ts)) out.push({ key: actionKey(action) as string as ActionKey, action: { t: "inner", action } });
  return out;
}

/** The fight as the screen reads it beside the pack's encounter view; null off a fight, and before the train is made. */
function fightOf(g: Game, s: LtState, o: Observation, legal: readonly Legal<Shape>[]): FightObs | null {
  if (o.screen.view !== "encounter" || s.inner.screen.screen !== "encounter") return null;
  const train = o.screen.mech?.[TRAIN] as unknown as TrainView | undefined;
  const es = quiet(g, s.inner);
  const ts = trainIn(es);
  if (train === undefined || ts === null) return null;
  const ctx = ctxOf(es, ts);
  const decoy = decoyAt(ctx);
  const third = foesCar(ctx, "third", null);
  const took = holdsNow(ctx, "swingLay") ? Object.keys(ts.cars).map(Number).filter((f) => ts.turn.swung.includes(ts.cars[at(f)]!)) : [];
  // What holds once the cards laid are coupled, as they are before the lever's pass.
  const then: TrainCtx = { ...ctx, s: { ...ts, cars: { ...ts.cars, ...Object.fromEntries(ts.laid.map((l) => [at(l.flatcar), l.card])) } } };
  const ahead = (lever: Lever) => (legal.some((l) => l.key === endKey(lever)) ? turnAhead(g, s.inner, payloadOf({ lays: [], lever })) : null);
  const [highball, wide] = [ahead("highball"), ahead("wide")];
  const struck = o.screen.enemies.flatMap((e) => (e.intent?.nothing === "falls" ? [[String(e.uid), intentNow(es, e.uid)!] as const] : []));
  const end = ahead("end"), coming = foesComing(es, (uid) => end?.foes[String(uid)]?.falls ?? null);
  const fight: FightObs = {
    train,
    ash: (o.screen.mech?.[ASH] ?? null) as unknown as AshView | null,
    energy: o.screen.energy,
    highballCost: leverCost(ctx, "highball"),
    fewerCinders: holding(ctx, "fewerCinders", 0),
    end,
    highball,
    wide,
    pulls: { highball: pullPrice(g, s.inner, ctx, "highball", highball), wide: pullPrice(g, s.inner, ctx, "wide", wide) },
    makes: { passes: 1 + holding(then, "morePasses", 0), alight: holding(then, "alightTimes", 2), turns: 1 + holding(then, "burnLate", 0) },
    unreached: Object.fromEntries(sights(g, s.inner).flatMap((x) => (x.why === null ? [] : [[String(x.foe), sentence(x.why)]]))),
    aim: aimOf(ctx),
    foes: Object.fromEntries(o.screen.enemies.map((e) => [String(e.enemy), asNow(ctx, String(e.enemy), e.uid as number)])),
    coming: Object.fromEntries([...coming].map(([uid, moves]) => [String(uid), moves])),
    ...(decoy === null ? {} : { decoy }),
    ...(third === null || third === 3 ? {} : { third }),
    ...(took.length === 0 ? {} : { took }),
    ...(train.seesTwo ? { after: movesAfter(g, s.inner) } : {}),
    ...(struck.length === 0 ? {} : { struck: Object.fromEntries(struck) }),
  };
  // A turn played out keeps the page on this fight till it has, while the next turn's cards are dealt and can be picked up:
  // one of those is not in this hand, and nothing is said of it played here. Regression (played on a phone, 2026-12-24):
  // every END TURN stopped the page.
  const { hand } = s.inner.screen.enc.piles;
  const inHand = (card: number): boolean => hand.some((h) => (h.uid as number) === card);
  // Any other end of the turn (a card held over a carriage, a foe or the ground), and what a card held is about there, is
  // read when the page asks for it, from this state.
  // Regression (Doctor Sulfur's second turn, 2026-12-24): the hand is the turn's to come while the fight behind it is still
  // the one that ends, and a bottle made in between stopped the page. A card this state doesn't know has nothing to say yet.
  keepAhead(fight, {
    plays: () => playsOf(g, s.inner),
    read: (w) => readEnd(g, s.inner, w),
    lever: (held) => leverAfter(g, s.inner, held),
    paid: (key) => paidAfter(g, s.inner, key),
    marks: ({ card, on, foe }) => (on === null && !inHand(card) ? NO_MARKS : marksAt(g, s.inner, card as CardUid, on, foe as EnemyUid | null)),
    idle: (card) => (inHand(card) ? idleNow(g, s.inner, card as CardUid) : null),
    again: (act) => movesAgain(g, s.inner, act),
    lines: (held) => linesAfter(g, s.inner, held),
  });
  return fight;
}

/** The action a key names on `s`, or null: a lay and a lift by the train's rule, the lever's notches as offered, every other key as the pack reads it. */
function actionOf(g: Game, s: LtState, key: ActionKey): LtAction | null {
  const start = startAt(s);
  if (start !== null && start.at !== "fight") return start.at === "door" && key === openKey(start.id) ? { t: "open" } : null;
  const k = readKey(key);
  const turn = onTurn(s.inner);
  if (k !== null) {
    const es = quiet(g, s.inner);
    const ts = turn ? trainIn(es) : null;
    if (ts === null) return null;
    const ctx = ctxOf(es, ts);
    if (k.t === "lay") return layNow(ctx, k.card, k.flatcar);
    return liftProblem(ctx, k.card, NAMELESS) === null ? { t: "lift", card: k.card } : null;
  }
  if (turn && key.startsWith(END)) {
    const lever = LEVERS.find((l) => key === endKey(l));
    const taken = lever !== undefined && (lever === "highball" ? pulls(g, s.inner, lever) : takes(g, s.inner, lever));
    return taken ? { t: "inner", action: { t: "endTurn", payload: key.slice(END.length) } } : null;
  }
  const l = legalAction(g, s.inner, key);
  return l === null ? null : { t: "inner", action: l.action };
}

// ---- the log -------------------------------------------------------------------------------------------------------

const blocksOf = (log: Log<LtEvent>): readonly EventBlock[] => log as unknown as readonly EventBlock[];

function walk(entries: readonly LogEntry[], test: (e: GameEvent) => boolean): boolean {
  for (const x of entries) if ("block" in x ? walk(x.children, test) : test(x)) return true;
  return false;
}

/** Events that empty the presented lays as they fold: a new turn, a fight's start or end. */
const clearsLays = (e: GameEvent): boolean => e.e === "turnStarted" || e.e === "encounterStarted" || e.e === "encounterEnded";

/** The act seam a step played: its `actEnded` panels, then its `actStarted` panels. */
export function seamOf(entries: readonly LogEntry[]): LtState["seam"] {
  const out: LtState["seam"][number][] = [];
  walk(entries, (e) => {
    if (e.e === "actEnded" || e.e === "actStarted") out.push(...e.panels);
    return false;
  });
  return out;
}

/** What she healed between two acts in a step (core days.ts `endDay`), 0 where it started none. */
function healedAt(entries: readonly LogEntry[]): number {
  let [between, healed] = [false, 0];
  walk(entries, (e) => {
    if (e.e === "actEnded") between = true;
    if (e.e === "actStarted") between = false;
    if (e.e === "hp" && between && e.cause === "heal" && e.unit.unit === "player") healed += e.delta;
    return false;
  });
  return healed;
}

type Train = Extract<GameEvent, { readonly e: "mech" }>;
const trainEvent = (e: LtEvent): e is Train => e.e === "mech" && (e as Train).by === TRAIN;
/** The flatcar (from 1) a train event is about, or null. */
const flatcarOf = (e: Train): number | null => (e.about?.block === undefined ? null : e.about.block + 1);

/** What opens each thing a carriage does, by what closes it: its activation, its card's Play line, and its answer to something that has happened. */
const OPENS: Readonly<Record<string, string>> = { fire: "firing", lined: "line", replied: "reply" };

/** Whether an entry of the log is a train event of this name, about this card where one is given. */
const isTold = (x: LogEntry, ev: string, card?: unknown): x is Train => !("block" in x) && trainEvent(x) && x.ev === ev && (card === undefined || x.about?.card === card);
/** Whether an entry of the shown log is a carriage's own block that ends with one of these. */
const isCarOf = (x: LogEntry, ends: ReadonlySet<string>, card?: unknown): x is EventBlock => "block" in x && (x.block as string) === BLOCK.car && x.children.some((y) => !("block" in y) && trainEvent(y) && ends.has(y.ev) && (card === undefined || y.about?.card === card));
const FIRED: ReadonlySet<string> = new Set(["fire"]);
const LINED: ReadonlySet<string> = new Set(["lined"]);
/** What a carriage may still do as it is taken off the train. */
const LASTLY: ReadonlySet<string> = new Set(["lined", "replied"]);

/**
 * What each carriage does, wrapped in a `car` block labelled with its flatcar, in every block's children (contract.md
 * `shown`), and in it whatever that sets off:
 * - Its activation, from its `firing`, or from the last carriage it set off itself, to its `fire`. Regression (2026-12-23):
 *   a carriage that burned three Cinders began its act at the third, and the first two were burned and hit before it was
 *   seen to do anything; (2026-12-24) a Slag Shot hit, dropped its Cinder, and only then had its turn, with nothing left to do.
 * - Its card's Play line, from its `line` to its `lined`.
 * - Its answer to something, from its `reply` to its `replied` (mechanics/train/hear.ts). One that comes to nothing is none:
 *   the carriage stands still. Nor is one that only activates the carriage itself, which is seen to do that; nor what one
 *   does as it burns up, which lands with its burst (beats.tsx `ridingBeats`).
 * What is bolted on is told as it answers (`works`), where something comes of it, and what it strikes a foe with is a
 * `bolted` block after that; but in a carriage's burning up all that lands on them lands with its burst. The order of all
 * that is told is kept, so the fold ends where it did.
 */
function carBlocks(entries: readonly LogEntry[]): LogEntry[] {
  const out: LogEntry[] = [];
  // Where each thing bolted on that is answering began to.
  const works: number[] = [];
  const last = (ev: string, card?: unknown): number => out.findLastIndex((y) => isTold(y, ev, card));
  for (const x of entries) {
    if ("block" in x) {
      out.push({ ...x, children: carBlocks(x.children) });
      continue;
    }
    const e = trainEvent(x) ? x : null;
    if (e?.ev === "works") works.push(out.length);
    if (e?.ev === "worked") {
      const [told, ...did] = out.splice(works.pop()!) as [Train, ...LogEntry[]];
      const strikes = did.some((y) => !("block" in y) && y.e === "hit" && y.target.unit === "enemy");
      const before = out.findLast((y) => !("block" in y) && !ofBurnUp(y));
      if (strikes && (before === undefined || !isTold(before, "burnUp"))) out.push(told, { block: BLOCK.bolted, label: String(told.n), children: did } as unknown as EventBlock);
      else if (did.length > 0 || e.n > 0) out.push(told, ...did);
      continue;
    }
    const [flatcar, opening] = e === null ? [null, undefined] : [flatcarOf(e), OPENS[e.ev]];
    if (e === null || flatcar === null || opening === undefined) {
      out.push(x);
      continue;
    }
    const card = e.about?.card;
    const opens = last(opening, e.ev === "lined" ? undefined : card);
    const acts = out.splice(e.ev === "fire" ? Math.max(opens, out.findLastIndex((y) => isCarOf(y, FIRED))) + 1 : Math.max(0, opens));
    if (e.ev === "replied") {
      acts.shift();
      if ((acts.length === 0 && e.n === 0) || (acts[0] !== undefined && isTold(acts[0], "firing", card)) || last("burnUp", card) >= 0) {
        out.push(...acts);
        continue;
      }
    }
    out.push({ block: BLOCK.car, label: String(flatcar), children: [...acts, x] } as unknown as EventBlock);
  }
  return out;
}

/** Whether an entry of the log is such an event, or a block with one in it. */
const holdsOne = (x: LogEntry, test: (e: GameEvent) => boolean): boolean => ("block" in x ? walk(x.children, test) : test(x));

/** What puts carriages at other places of the train, and what takes one off it. */
const PLACES: ReadonlySet<string> = new Set(["lay", "lift", "couple", "swap", "moved", "turned", "closeUp", "build", "board", "off"]);
const LEAVES: ReadonlySet<string> = new Set(["loose", "saved", "uncouple", "hook", "pull", "tip", "cut", "kick"]);
const inPlaces = (e: GameEvent): boolean => trainEvent(e) && PLACES.has(e.ev);
const offTrain = (e: GameEvent): boolean => trainEvent(e) && LEAVES.has(e.ev);

/**
 * A carriage stands on the train while it does its Play line, and while it answers its own loss. One destroyed is told off
 * it before either, and one coupled is told onto it after its line: so the first is told to leave once it has done them,
 * and the second to couple before it, where nothing between the two changes what stands where. A coupled one's own line that
 * takes a carriage off the train is told first, as it is done: that carriage was the back one while the new one did not
 * stand yet. One that a foe's word takes off, with no hit that lands on it, is struck where it was told to leave (a `soak`
 * of nothing), or it would answer before the foe has done anything.
 */
function linesStanding(entries: readonly LogEntry[], inAct = false): LogEntry[] {
  const out = entries.map((x): LogEntry => ("block" in x ? { ...x, children: linesStanding(x.children, (x.block as string) === "enemyAct") } : x));
  for (const e of [...out]) {
    if ("block" in e || !trainEvent(e)) continue;
    const i = out.indexOf(e);
    if (e.ev === "couple") {
      const from = out.findIndex((x, j) => j < i && isCarOf(x, LINED, e.about?.card));
      if (from < 0 || out.slice(from, i).some((x) => holdsOne(x, (y) => inPlaces(y) || offTrain(y)))) continue;
      out.splice(i, 1);
      out.splice(from, 0, e);
    } else if (LEAVES.has(e.ev)) {
      const to = out.findLastIndex((x, j) => j > i && isCarOf(x, LASTLY, e.about?.card));
      if (to < 0 || out.slice(i + 1, to + 1).some((x) => holdsOne(x, inPlaces))) continue;
      const flatcar = flatcarOf(e);
      const struck = out.slice(0, i).some((x) => ((y: Partial<SoakEvent>) => y.e === "soak" && y.flatcar === flatcar)(x as object));
      out.splice(to + 1, 0, e);
      out.splice(i, 1, ...(inAct && flatcar !== null && !struck ? [{ e: "soak", flatcar, n: 0 } as unknown as GameEvent] : []));
    }
  }
  return out;
}

/** Daisy's own Block or health moving, by itself or in what a carriage does. */
const onDaisy = (x: LogEntry): boolean => holdsOne(x, (e) => (e.e === "block" || e.e === "hp") && e.unit.unit === "player");

/**
 * A foe's hit on a carriage in the order it is taken: her Block spent first, then what the carriage takes of it (a
 * `soak`), the carriage knocked loose, and what is left for Daisy (a `through`). Core tells the carriage's leaving before
 * the hit. Regression (two players' looks, 2026-12-21): the carriage was gone, one number stood over Daisy, and nothing
 * showed that Block had been spent or that the carriage had taken anything. Where the carriage's leaving sets others off
 * and they change her Block, the leaving stays first, as it was, its `soak` before it. Of a hit that goes on from one
 * carriage into the next, the first of them soaks it all. Of a hit that was softened, or that a carriage took and stayed,
 * no carriage leaves: her Block and what is left for her are told. Where neither had any of it the hit is told as one
 * stopped whole. Regression (filmed, 2026-12-25): of a Slag Ladle's 7 that a Cow Pie took nothing was told, so no blow
 * landed, and the ladle stood tipped until the next page. What is bolted on answers the leaving once the whole blow is told:
 * its sign is on its way for longer than the foe has his arm out.
 */
function soaks(entries: readonly LogEntry[]): LogEntry[] {
  const out: LogEntry[] = [];
  // Where the first carriage a hit destroys begins to leave: its card's move, then the train's `loose` or `saved`.
  let leaving: { readonly at: number; readonly flatcar: number } | null = null;
  for (let i = 0; i < entries.length; i++) {
    const x = entries[i]!;
    if ("block" in x) {
      out.push({ ...x, children: soaks(x.children) });
      continue;
    }
    if (leaving === null && trainEvent(x) && (x.ev === "loose" || x.ev === "saved")) {
      const prev = out.at(-1);
      const flatcar = flatcarOf(x);
      const moved = prev !== undefined && !("block" in prev) && prev.e === "cardMoved" && prev.card === x.about?.card;
      if (flatcar !== null) leaving = { at: out.length - (moved ? 1 : 0), flatcar };
    }
    if (x.e !== "hit" || x.target.unit !== "player") {
      out.push(x);
      continue;
    }
    const took = x.taken ?? 0;
    if (took === 0) {
      out.push(x);
      leaving = null;
      continue;
    }
    if (leaving === null && took === x.amount) {
      out.push({ ...x, absorbed: x.amount, taken: 0 });
      continue;
    }
    const left = leaving === null ? [] : out.splice(leaving.at);
    const soak = leaving === null ? [] : [{ e: "soak", flatcar: leaving.flatcar, n: took } as unknown as GameEvent];
    const next = entries[i + 1];
    const spent = next !== undefined && !("block" in next) && next.e === "block" && next.unit.unit === "player" ? [next] : [];
    i += spent.length;
    const through = x.amount - x.absorbed - took;
    const rest = through > 0 ? [{ e: "through", n: through } as unknown as GameEvent] : [];
    if (left.some(onDaisy)) out.push(...soak, ...left, x, ...spent, ...rest);
    else {
      const works = left.findIndex((y) => isTold(y, "works")), at = works < 0 ? left.length : works;
      const lost = entries[i + 1];
      const hers = rest.length > 0 && lost !== undefined && !("block" in lost) && lost.e === "hp" && lost.unit.unit === "player" ? [lost] : [];
      i += hers.length;
      out.push(x, ...spent, ...soak, ...left.slice(0, at), ...rest, ...hers, ...left.slice(at));
    }
    leaving = null;
  }
  return out;
}

/**
 * The boxcars a fight opens with, told as it starts (shape.tsx `RidesEvent`). Regression (a run read by its record,
 * 2026-12-23): with the Long Siding they were missing while every fight opened, and stood there at once when it had.
 */
function withBoxcars(entries: readonly LogEntry[], after: Observation): readonly LogEntry[] {
  const train = after.screen.view === "encounter" ? (after.screen.mech?.[TRAIN] as unknown as TrainView | undefined) : undefined;
  const cars = Object.fromEntries((train?.flatcars ?? []).flatMap((f) => (f.card?.key === BOXCAR ? [[String(f.flatcar), f.card.uid]] : [])));
  if (Object.keys(cars).length === 0) return entries;
  const walked = (xs: readonly LogEntry[]): LogEntry[] => xs.flatMap((x): LogEntry[] => ("block" in x ? [{ ...x, children: walked(x.children) }] : x.e === "encounterStarted" ? [x, { e: "rides", cars } satisfies RidesEvent as unknown as GameEvent] : [x]));
  return walked(entries);
}

/** A step's log with every card that burned up in it, and is back in the hand as the next turn starts, told with the carriage it burned on (shape.tsx `BurntBackEvent`). */
function withBurntBack(entries: readonly LogEntry[]): readonly LogEntry[] {
  const on = new Map<number, number>();
  const walked = (xs: readonly LogEntry[]): LogEntry[] =>
    xs.map((x): LogEntry => {
      if ("block" in x) return { ...x, children: walked(x.children) };
      if (trainEvent(x) && x.ev === "burnUp" && x.about?.card !== undefined) on.set(x.about.card as number, flatcarOf(x)!);
      const burntOn = x.e === "cardMoved" && x.to === "hand" ? on.get(x.card as number) : undefined;
      return burntOn === undefined ? x : ({ ...x, burntOn } as BurntBackEvent);
    });
  return walked(entries);
}

const BOTTLE_IDS: ReadonlySet<string> = new Set(BOTTLE_KEYS.map(bottle));
/**
 * A step's log with every bottle left in the hand told as he who handed it out takes it to drink (shape.tsx `TakenEvent`).
 * The rules have it gone as her turn ends; on the page it lies there through his act, alone, and then goes to him.
 * Regression (a stranger's look, 2026-12-24): it was gone before anybody moved, and 1.2 s later he drank out of the bottle
 * he always holds: nothing showed that what she leaves is what makes him strong.
 */
function withBottlesTaken(entries: readonly LogEntry[], before: Observation): readonly LogEntry[] {
  const bottles = new Set(before.run.deck.filter((c) => BOTTLE_IDS.has(c.card)).map((c) => c.uid));
  if (bottles.size === 0 || !walk(entries, (e) => trainEvent(e) && e.ev === "swigs")) return entries;
  let left: Extract<GameEvent, { readonly e: "cardMoved" }>[] = [];
  const walked = (xs: readonly LogEntry[]): LogEntry[] =>
    xs.flatMap((x): LogEntry[] => {
      if ("block" in x) return [{ ...x, children: walked(x.children) }];
      if (x.e === "cardMoved" && x.from === "hand" && x.to === "exhausted" && bottles.has(x.card)) {
        left.push(x);
        return [];
      }
      if (!trainEvent(x) || x.ev !== "swigs") return [x];
      const goes = left.map((m) => ({ ...m, takenBy: x.about!.foe as number }) satisfies TakenEvent as GameEvent);
      left = [];
      return [...goes, x];
    });
  return walked(entries);
}

/**
 * What a boss says as it falls for good, told just before that fall (shape.tsx `WordsEvent`), wherever in the step it
 * comes: the Devil on his horse is only thrown onto the train (`then`), and says nothing yet; nor does what a boss brought.
 * Regression (a player's look, 2026-12-21): he smiled, tipped his hat and was gone, and the end page stood there within
 * two seconds.
 */
function withLastWords(entries: readonly LogEntry[], before: Observation): LogEntry[] {
  const enc = before.screen.view === "encounter" ? before.screen : null;
  const said = enc === null ? null : lastWordsOf(enc.case.id as string);
  if (enc === null || said === null) return [...entries];
  const kinds = new Map<number, string>(enc.enemies.map((e) => [e.uid as number, String(e.enemy)]));
  const nextOf = (kind: string): string | undefined => foeDataOf(game, kind as never)?.then?.foe;
  const his = new Set<string>();
  for (let kind: string | undefined = String(game.content.cases[enc.case.id]!.enemies[0]!.enemy); kind !== undefined && !his.has(kind); kind = nextOf(kind)) his.add(kind);
  const speaks = (uid: number): boolean => ((kind) => his.has(kind) && nextOf(kind) === undefined)(kinds.get(uid) ?? "");
  const walked = (xs: readonly LogEntry[]): LogEntry[] =>
    xs.flatMap((x): LogEntry[] => {
      if ("block" in x) return [{ ...x, children: walked(x.children) }];
      if (x.e === "arrived") kinds.set(x.enemy as number, String(x.def));
      return x.e === "defeated" && speaks(x.enemy as number) ? [{ e: "words", enemy: x.enemy as number, ...said } as unknown as GameEvent, x] : [x];
    });
  return walked(entries);
}

/**
 * A step's log with the next move of the foe in the moon in it where the pass her turn opens with fells him: the light goes on
 * to it before that pass hits him under it. What is told of a step has no move of one who isn't there to show it as the step
 * is over. Regression (a stranger's look, 2026-12-24): the pass that felled him after a dark turn landed for three seconds in
 * the dark, beside a sign that said ×0.
 */
function withHisLight(entries: readonly LogEntry[], log: readonly LogEntry[], before: Observation): readonly LogEntry[] {
  const foe = before.screen.view === "encounter" ? moonBy(before.screen.enemies)?.foe : undefined;
  if (foe === undefined || !walk(entries, (e) => e.e === "defeated" && (e.enemy as number) === foe)) return entries;
  const next: GameEvent[] = [];
  walk(log, (e) => { if (e.e === "intent" && (e.actor as number | null) === foe) next.push(e); return false; });
  const walked = (xs: readonly LogEntry[]): LogEntry[] => xs.flatMap((x): LogEntry[] => ("block" in x ? [{ ...x, children: walked(x.children) }] : x.e === "turnStarted" ? [...next.slice(-1), x] : [x]));
  return walked(entries);
}

/** Her leaving for the stop of the chart this step takes her to (shape.tsx `LeavesEvent`); none where it takes her nowhere on this act's chart. */
function leaves(before: Observation, after: Observation): readonly LeavesEvent[] {
  const to = after.run.map?.at ?? null;
  return to === null || before.run.act !== after.run.act || before.run.map === undefined || before.run.map.at === to ? [] : [{ e: "leaves", to }];
}

/** A step's log with the lines of the scenes it plays left out. */
const sceneless = (blocks: readonly EventBlock[]): EventBlock[] => blocks.map((b) => ({ ...b, children: b.children.map((x) => ("block" in x ? sceneless([x])[0]! : x.e === "actEnded" || x.e === "actStarted" ? { ...x, panels: [] } : x)) }));

// ---- the presented view --------------------------------------------------------------------------------------------

/** The cars, boarders, laid cards and what rides the train of the fight on `s` (none off a fight); a boarder felled stands nowhere (run.ts `sitsOut`). */
function trainOn(s: GameState): Omit<LtView, "inner"> {
  const g = played(s);
  const ts = s.screen.screen === "encounter" ? trainIn(quiet(g, s)) : null;
  if (ts === null || s.screen.screen !== "encounter") return { cars: {}, boarders: {}, lays: [], riding: NO_RIDING, thrown: null, burst: null, bets: [], beside: null, behind: null, moon: null };
  const standing = new Set(s.screen.enc.enemies.filter((e) => e.hp > 0).map((e) => e.uid as number));
  const boarders = Object.fromEntries(Object.entries(ts.boarders).filter(([, foe]) => standing.has(foe)));
  return { cars: { ...ts.cars }, boarders, lays: laidOn(g, s), riding: withCopies({ alight: ts.alight, cows: ts.cows, cab: ts.cab }, Object.fromEntries(Object.values(ts.cars).flatMap((card) => (isCopied(ts, card) ? [[String(card), 1]] : [])))), thrown: ts.thrown === undefined ? null : { foe: ts.thrown.foe, up: !ts.thrown.down }, burst: burstOn(s.screen.enc.enemies.map((e) => e.uid as number), ts.fight.notes), bets: betsOn(ctxOf(quiet(g, s), ts)).map(({ foe, nth, on, chips }) => ({ foe, nth, on, chips })), beside: ts.fight.notes[BESIDE] ?? null, behind: ts.fight.notes[BEHIND] ?? null, moon: moonBy(s.screen.enc.enemies, (foe) => isOut(ts, foe)) };
}

function burstOn(foes: readonly number[], notes: Readonly<Record<string, number>>): LtView["burst"] {
  const foe = burstIn(foes, notes);
  return foe === null ? null : { foe, cracked: true };
}

const without = (r: Readonly<Record<string, number>>, drop: (k: string, v: number) => boolean): Record<string, number> => Object.fromEntries(Object.entries(r).filter(([k, v]) => !drop(k, v)));

/** `r` with what stands at keys a and b exchanged, either one empty. */
function swapped(r: Readonly<Record<string, number>>, a: string, b: string): Record<string, number> {
  const out: Record<string, number> = { ...r };
  delete out[a];
  delete out[b];
  if (r[b] !== undefined) out[a] = r[b];
  if (r[a] !== undefined) out[b] = r[a];
  return out;
}

/** `r` with each place counted from the other end of a train of `last` places. */
const turnedRound = (r: Readonly<Record<string, number>>, last: number): Record<string, number> => Object.fromEntries(Object.entries(r).map(([k, v]) => [String(last + 1 - Number(k)), v]));

/** `r` with the place `gone`, on which nothing stands, taken out: each behind it a place further up. */
const movedUp = (r: Readonly<Record<string, number>>, gone: number): Record<string, number> => Object.fromEntries(Object.entries(r).map(([k, v]) => [String(Number(k) > gone ? Number(k) - 1 : Number(k)), v]));

function foldTrain(v: LtView, e: GameEvent): Pick<LtView, "cars" | "boarders" | "lays"> {
  const { cars, boarders, lays } = v;
  if (clearsLays(e)) return e.e === "turnStarted" ? { cars, boarders, lays: [] } : { cars: {}, boarders: {}, lays: [] };
  if (e.e === "defeated") return { cars, boarders: without(boarders, (_, foe) => foe === e.enemy), lays };
  if (!trainEvent(e)) return { cars, boarders, lays };
  const n = flatcarOf(e);
  if (n === null) return { cars, boarders, lays };
  const at = String(n);
  switch (e.ev) {
    case "lay":
      return { cars, boarders, lays: byFlatcar([...lays, { card: e.about!.card as number, flatcar: n }]) };
    case "lift":
      return { cars, boarders, lays: lays.filter((l) => l.flatcar !== n) };
    case "couple": {
      const card = e.about?.card as number | undefined;
      if (card === undefined) return { cars, boarders, lays };
      return { cars: { ...cars, [at]: card }, boarders, lays: lays.filter((l) => l.card !== card) };
    }
    case "loose":
    case "saved":
    case "burnUp":
    case "uncouple":
    case "hook":
    case "pull":
    case "tip":
    case "cut":
    case "kick":
      return { cars: without(cars, (k) => k === at), boarders: without(boarders, (k) => k === at), lays };
    case "board": {
      const foe = e.about?.foe as number | undefined;
      if (foe === undefined) return { cars, boarders, lays };
      return { cars, boarders: { ...without(boarders, (_, f) => f === foe), [at]: foe }, lays };
    }
    case "off":
      return { cars, boarders: without(boarders, (k) => k === at), lays };
    // The train is turned end for end: carriage 1 is where the last place was, which the event names.
    case "turned":
      return { cars: turnedRound(cars, n), boarders: turnedRound(boarders, n), lays };
    // A boxcar's place is gone (mechanics/train/places.ts `closeUp`): each one behind it moves up.
    case "closeUp":
      return { cars: movedUp(cars, n), boarders: movedUp(boarders, n), lays: lays.map((l) => (l.flatcar > n ? { ...l, flatcar: l.flatcar - 1 } : l)) };
    // A Coupling Rod's swap (acts.ts `swapCars`): the two cars, and a boarder riding either, change flatcars. Regression
    // (A1 r1 integrator): with no swap told the fold kept each car on its old flatcar, and the replay ended on a mismatch.
    case "swap":
      return { cars: swapped(cars, at, String(e.n)), boarders: swapped(boarders, at, String(e.n)), lays };
    // A carriage moved by hand (mechanics/train/lays.ts): what stood or was laid at its new place is where it came from.
    case "moved":
      return { cars: swapped(cars, at, String(e.n)), boarders: swapped(boarders, at, String(e.n)), lays: byFlatcar(lays.map((l) => (l.flatcar === n ? { ...l, flatcar: e.n } : l))) };
    default:
      return { cars, boarders, lays };
  }
}

/** What rides the train after an event (rail/parts.ts): nothing where a fight starts or ends. */
function foldRiding(v: LtView, e: GameEvent): Riding {
  if (e.e === "encounterStarted" || e.e === "encounterEnded") return NO_RIDING;
  if (e.e === "turnStarted") return ridingNext(v.riding);
  return trainEvent(e) ? ridingAfter(v.riding, e.ev, e.about?.card as number | undefined, e.n) : v.riding;
}

/** The house the Company Town throws: about to go, on its way, down on the line, and as the train runs into it, until what she takes of that is told. */
function foldThrown(v: LtView, e: GameEvent): LtView["thrown"] {
  if (e.e === "encounterStarted" || e.e === "encounterEnded") return null;
  if (trainEvent(e) && e.ev === "crash") return v.thrown === null ? null : { ...v.thrown, met: true };
  if (v.thrown?.met === true && (runInto(v, e) !== null || e.e === "defeated")) return { foe: v.thrown.foe, up: false };
  if (e.e === "arrived" && isHouse(String(e.def))) return { foe: e.enemy as number, up: true };
  if (!trainEvent(e) || (e.ev !== "throw" && e.ev !== "lands")) return v.thrown;
  return e.ev === "throw" ? { foe: null, up: true } : { foe: v.thrown?.foe ?? null, up: false };
}

/** The places beside a foe's own train, once they have changed in this fight. */
function foldBeside(v: LtView, e: GameEvent): number | null {
  if (e.e === "encounterStarted" || e.e === "encounterEnded") return null;
  return trainEvent(e) && (e.ev === "beside" || e.ev === "comesBack") ? e.n : v.beside;
}

/** How many still wait behind the foes on the board, once one of them has leapt in. */
function foldBehind(v: LtView, e: GameEvent): number | null {
  if (e.e === "encounterStarted" || e.e === "encounterEnded") return null;
  return trainEvent(e) && e.ev === "leaps" ? e.n : v.behind;
}

/** The furnace that bursts: it is told, its fill goes to it (beats.tsx), and it cracks with the health that costs it. */
function foldBurst(v: LtView, e: GameEvent): LtView["burst"] {
  if (e.e === "encounterStarted" || e.e === "encounterEnded") return null;
  if (trainEvent(e) && e.ev === "bursts") return v.burst ?? { foe: e.about?.foe as number, cracked: false };
  return v.burst !== null && e.e === "hp" && e.unit.unit === "enemy" && (e.unit.uid as number) === v.burst.foe ? { ...v.burst, cracked: true } : v.burst;
}

/** The bets on her rake: one more each time one is settled or called off (foe-words/bets.ts). The last of one who falls goes with her. */
function foldBets(v: LtView, e: GameEvent): LtView["bets"] {
  if (e.e === "encounterStarted" || e.e === "encounterEnded") return [];
  if (e.e === "arrived") return foeDataOf(game, e.def)?.bets === undefined ? v.bets : [...v.bets, { foe: e.enemy as number, nth: 1, on: "damage", chips: 1 }];
  if (!trainEvent(e) || (e.ev !== "betMet" && e.ev !== "betMissed" && e.ev !== "newGame")) return v.bets;
  return v.bets.map((b) => (b.foe !== e.about?.foe ? b : { foe: b.foe, nth: b.nth + 1, on: e.ev === "newGame" ? "block" : b.on, chips: e.ev === "betMet" ? 2 * b.chips : 1 }));
}

/** The moon behind a foe: it comes with him, goes on to its next light as he shows his next move, and goes out as he puts it out. */
function foldMoon(v: LtView, e: GameEvent): LtView["moon"] {
  if (e.e === "encounterStarted" || e.e === "encounterEnded") return null;
  if (e.e === "arrived") return v.moon ?? moonBy([{ uid: e.enemy, enemy: String(e.def) }]);
  if (v.moon !== null && trainEvent(e) && e.ev === "lampOut") return { ...v.moon, light: 0 };
  return e.e === "intent" && v.moon !== null && (e.actor as number | null) === v.moon.foe ? { ...v.moon, light: moonOf(v.moon.kind, e.action as string) } : v.moon;
}

/** The house, where `e` is what Daisy takes of running into it. */
const runInto = (v: LtView, e: GameEvent): number | null => (v.thrown?.met === true && e.e === "hit" && e.target.unit === "player" ? v.thrown.foe : null);
/**
 * A foe in pieces has no health left on its plate, which goes as any beaten foe's does. Regression (a player's look,
 * 2026-12-24): no event takes the house's, and its plate said 44/44 for a quarter of a second after it had burst.
 */
const inPieces = (view: View, foe: number | null): View =>
  foe === null || view.encounter === null ? view : { ...view, encounter: { ...view.encounter, enemies: view.encounter.enemies.map((x) => ((x.uid as number) === foe ? { ...x, hp: 0 } : x)) } };

// ---- names ---------------------------------------------------------------------------------------------------------

/** A card by its name as the screen shows it, its tier marked. */
function cardName(o: Observation, uid: number): string {
  const c = o.run.deck.find((x) => (x.uid as number) === uid);
  return c === undefined ? "a card" : cardLabel(c);
}

function nameOf(o: LtObs, key: ActionKey): string {
  const k = readKey(key);
  if (k !== null && k.t === "lay") return `Couple ${cardName(o.inner, k.card)} on carriage ${k.flatcar}`;
  if (k !== null) return `Take ${cardName(o.inner, k.card)} back`;
  if (o.start?.at === "door") return `Open ${game.content.cases[fight(STARTS[o.start.id].fight)]!.name}`;
  if (key.startsWith(END) && parsePayload(key.slice(END.length)) !== null) return payloadsOf(game).name(key.slice(END.length), (uid: CardUid) => cardName(o.inner, uid as number));
  const move = o.legal.find((l) => l.key === key), to = move === undefined ? null : moveOf(move.action);
  if (to !== null) return `Move ${cardName(o.inner, to.card)} to carriage ${to.flatcar}`;
  const said = spokenName(o.inner, key), foe = /:aim:(\d+)$/.exec(key)?.[1];
  // The page offers a foe the pack does not list, as the one the sight is on already, and its key stood for its name (2026-12-24).
  if (said !== key || foe === undefined) return said;
  const at = o.inner.screen.view === "encounter" ? o.inner.screen.enemies.find((e) => String(e.uid) === foe) : undefined;
  return `Set the sight on ${at?.cast ?? at?.name ?? "a foe"}`;
}

/** Where the lever stood as a turn ended, as its slab says it: its names spell out as an order what a notch does. */
const NOTCH: Readonly<Record<string, string>> = { "endTurn:": "END TURN", "endTurn::hb": "HIGHBALL", "endTurn::wo": "WIDE OPEN" };

function didOf(_o: LtObs, key: ActionKey): Did | null {
  const to = NOTCH[key];
  return to === undefined ? null : { do: `pull the lever to ${to}`, did: `pulled the lever to ${to}`, done: `pulled the lever to ${to}` };
}

// ---- the engine ----------------------------------------------------------------------------------------------------

/** Undo (SPEC §6.9) in a fight, core's `takesBack` says it of a stop's choices: a play, a hand choice or a move of the sight is undoable when its events revealed nothing (the template's rule). */
const UNDOABLE: ReadonlySet<Action["t"]> = new Set(["play", "chooseCard", "doneChoosing"]);
function reveals(e: GameEvent): boolean {
  switch (e.e) {
    case "cardMoved":
      return e.from === "unseen" || e.to === "revealed";
    case "shuffled":
    case "intent":
    case "arrived":
    case "turnStarted":
    case "encounterEnded":
    case "runEnded":
      return true;
    default:
      return false;
  }
}

/** Whether a step showed her anything new. The house the Company Town throws is none: its bar and the turn ahead say when it comes, with what health, and what it does. */
function revealed(log: Log<LtEvent>): boolean {
  const houses = new Set<number>();
  return walk(blocksOf(log), (e) => {
    if (e.e === "arrived" && isHouse(String(e.def))) houses.add(e.enemy as number);
    const who = e.e === "arrived" ? e.enemy : e.e === "intent" ? e.actor : null;
    return reveals(e) && !houses.has(who as number);
  });
}

/**
 * The player's own steps: a press during their replay ends it and is taken; any other replay a press skips, and nothing is
 * taken for a moment after it (store.ts `INERT_MS`). Every step of a stop is such, not a turn's end nor the way to the next
 * stop. Regression (2026-12-23): a stop pressed about a second after a reward's card was taken went nowhere, without a sign.
 */
const OWN: ReadonlySet<Action["t"]> = new Set([
  "play", "scryPlace", "chooseCard", "doneChoosing", "takeCard", "skipCard", "takeRelic", "leaveRelic", "takeThing", "leavePiece",
  "buyCard", "buyRelic", "removeCard", "tradeCard", "leaveFence", "offDuty", "upgrade", "copyCard", "finishStudy", "letGo", "mech",
]);

/** What of a fight's pay her own things give, by name. */
function paysOf(g: Game, run: RunState): readonly Pays[] {
  const by = new Map<string, Pays>();
  const r = trainRunOf(run);
  for (const { from, money, heal, upTo } of paysOnWin(g, run, r === null ? 0 : countingFirst(g, run, r))) {
    const name = from.card !== undefined ? g.content.cards[run.deck[from.card as CardUid]!.card]!.name : isRider(from.key) ? RIDERS[from.key].name : from.key === BUCKS_CARRIAGE ? BUCKS : g.content.relics[from.key as RelicId]!.name;
    const had = by.get(name) ?? { name, money: 0, heal: 0 };
    by.set(name, { name, money: had.money + money, heal: had.heal + heal, ...(upTo === true ? { upTo } : {}) });
  }
  return [...by.values()];
}

/** The run's train as it stands between fights: the cards most often on it, and who rides. */
function trainOf(g: Game, run: RunState): RunTrain {
  const r = trainRunOf(run);
  const { bills = [] } = roadOf(r);
  const n = r === null ? 0 : fightFlatcars(trainTuning(g), r, boltedOf(g, run));
  const goes = backCarGoesAt(g, run, r);
  const whose = r === null ? undefined : whoseCarriages(trainTuning(g), r, boltedOf(g, run));
  return {
    cars: standsOnTrain(run, r, n).map((uid) => ({ kind: uid === null ? null : String(run.deck[uid as CardUid]!.card), billed: uid !== null && bills.includes(uid) })),
    riders: (r?.riders ?? []).filter(isRider),
    ...(whose === undefined ? {} : { own: Object.fromEntries(Object.entries(whose).flatMap(([n, w]) => (w.bucks === true ? [] : [[w.rider, Number(n)]]))) }),
    ...(hauled(run) ? { hauled: true } : {}),
    ...(goes === null ? {} : { takesAt: goes }),
  };
}

/** Whether the Hangman has her back carriage. */
const hauled = (run: RunState): boolean => trainRunOf(run)?.backCar === "taken";

/** What was owed at the Company Store as the men it sends for that were beaten, which ends it (mechanics/road/fights.ts); 0 for any other step. */
function tornUp(before: RunState, after: RunState): number {
  const [was, now] = [roadOf(trainRunOf(before)), roadOf(trainRunOf(after))];
  const at = before.map?.at;
  return at != null && was.laid?.[at]?.why === "tab" && now.tab === undefined ? (was.tab ?? 0) : 0;
}

/** What a step did on the road that the pages after it show; null for nothing. */
function didOnRoad(g: Game, before: RunState, after: RunState, entries: readonly LogEntry[]): RoadDid | null {
  const collected = after.act === 3 && before.act === 2 && (roadOf(trainRunOf(before)).bills ?? []).length > 0;
  const lost = hauled(after) && !hauled(before);
  const healed = healedAt(entries);
  const torn = tornUp(before, after);
  return collected || lost || healed > 0 || torn > 0 ? { ...(collected ? { collected: trainOf(g, before) } : {}), ...(lost ? { lost } : {}), ...(healed > 0 ? { healed } : {}), ...(torn > 0 ? { torn } : {}) } : null;
}

/** The stops she has taken on an act's chart, in order: each by what the chart draws of it. */
export const takenOn = (map: Observation["run"]["map"]): readonly StopSeen[] =>
  (map?.stops ?? [])
    .filter((x) => x.been === "taken")
    .sort((a, b) => a.row - b.row)
    .map(({ kind, marks }) => ({ kind, ...(marks === undefined ? {} : { marks }) }));

/** The stops of the acts behind her, once a step has brought her to another: the chart keeps its own act's alone. */
function wentOn(g: Game, s: LtState, after: RunState): LtState["went"] {
  const { act } = s.inner.run;
  if (after.act <= act) return s.went;
  // An act a run saved before these were kept has none.
  return Array.from({ length: after.act - 1 }, (_, i) => (i === act - 1 ? takenOn(observe(g, s.inner).run.map) : (s.went?.[i] ?? [])));
}

function stepOf(g: Game, s: LtState, a: LtAction): Stepped<Shape> | { readonly ok: false; readonly reason: string } {
  if (a.t === "open") {
    const r = openFight(g, s.start!.id, s.inner);
    return { ok: true, state: { inner: r.state, seam: [], ...(s.start!.id === PAGED ? { start: { ...s.start!, opened: true } } : {}) }, action: a, log: r.events as unknown as Log<LtEvent> };
  }
  const r = step(g, s.inner, a.t === "inner" ? a.action : actOf(a));
  if (!r.ok) return { ok: false, reason: REFUSED };
  const did = didOnRoad(g, s.inner.run, r.state.run, r.events);
  const went = wentOn(g, s, r.state.run);
  return { ok: true, state: { inner: r.state, seam: seamOf(r.events), ...(did === null ? {} : { did }), ...(went === undefined ? {} : { went }) }, action: a, log: r.events as unknown as Log<LtEvent> };
}

/** The start with a page of its own, as it waits at its fight. */
const starts = { [PAGED]: (n: number): LtState => ({ inner: startRun(game, PAGED, n), seam: [], start: { id: PAGED, opened: false } }) };

/** The tutorial's fight on its first turn, on a seed: the same for everybody where the shell lays it over what stands (index.tsx `guided`). */
export const tutorialBegins = (n = 1): LtState => ({ inner: startState(game, "tutorial", n), seam: [], start: { id: "tutorial", opened: true } });

/**
 * A run another build saved, as this one goes on with it: written as this build keeps one (carried.ts), the pack's state
 * moved onto the content as it is (core `continueRetired`), or null where that content, or this page, can't show it. The game changes several times a day while
 * its player is in the middle of a run (2026-12-22: every new build refused the run of the last).
 */
function goesOn(saved: LtState): LtState | null {
  try {
    const { state, lays } = asKeptNow(saved);
    const inner = continueRetired(game, state.inner);
    if (inner === null) return null;
    const s: LtState = { ...state, inner: laidAgain(inner, lays) };
    engine.observe(s);
    engine.present(s);
    return s;
  } catch {
    return null;
  }
}

export const engine: Engine<Shape> = {
  // The bench's is SCHEMA * 100 + 1: a save of the chassis's own state, or of the bench's, is not this game's.
  // The train's turn keeps which carriages have activated and which were swapped in (2026-12-21): a fight saved before
  // that is not this one's (2026-12-22). A run any build has saved since goes on in this one (`goesOn`): this number stays,
  // for the shell refuses a save under another before it asks the game.
  schema: SCHEMA * 100 + 4,
  migrateSave: (state) => goesOn(state as LtState),
  contentHash: (variant) => (variant === null ? contentHash(gameForRun(game, {}).content) : VARIANTS.some((v) => v.name === variant) ? contentHash(gameForRun(game, { tuning: variant }).content) : null),
  variants: VARIANTS,
  newRun: (setup, profile) => ({ inner: newRun(game, { seed: seed(setup.seed >>> 0), difficulty: setup.difficulty, profile, ...(setup.variant === null ? {} : { tuning: setup.variant }) }), seam: [] }),
  // A boss, or new cards, opened by the page's address (trying.ts): none till that part of the script is here.
  get starts() {
    return { ...starts, ...TRIAL.now().it?.TRIAL_STARTS };
  },
  variantOf: (s) => s.inner.run.tuning ?? null,
  observe: (s) => {
    const g = played(s.inner);
    const inner = observe(g, s.inner);
    const legal = legalOf(g, s, inner);
    const train = (s.inner.run.mech?.[TRAIN] ?? null) as TrainRun | null;
    const berths = berthCards(s.inner.run, train);
    const flatcars = train === null ? 0 : fightFlatcars(trainTuning(g), train, boltedOf(g, s.inner.run));
    const start = startAt(s);
    const { run } = s.inner;
    const known = stopsAhead(g, run);
    const fights = s.inner.screen.screen === "encounter";
    const pays = s.inner.screen.screen === "reward" ? paysOf(g, run) : [];
    const road: RoadObs | null = train === null ? null : { stop: fights ? null : stopNow(g, run), train: trainOf(g, run), ...(known === null ? {} : { known }), ...s.did };
    const { bills = [] } = roadOf(train);
    // The forecast of a turn's end is worked out for whoever reads the fight, and once. Regression (a player, 2026-12-28):
    // a won run of 266 steps was told again for its page with four turns played out at each step, which nobody read, and
    // the page stood at "Reading the run" for a minute and a half.
    let read: { readonly fight: FightObs | null } | null = null;
    const aboard = (train?.riders ?? []).filter(isRider).map((key) => ({ key, name: RIDERS[key].name, text: riderWords(g, key) }));
    const bucks = bucksSaid(g, train);
    return { inner, lays: laidOn(g, s.inner), seam: s.seam, get fight() { return (read ??= { fight: fightOf(g, s, inner, legal) }).fight; }, legal, flatcars, ...(start === null ? {} : { start }), ...(train === null ? {} : { count: trainCount(g, run, train), carriages: train.flatcars }), ...(berths.length === 0 ? {} : { berths }), ...(road === null ? {} : { road }), ...(aboard.length === 0 ? {} : { aboard }), ...(trainTuning(g).ridersCarriages ? { ownCars: true as const } : {}), ...(bucks === null ? {} : { bucks }), ...(bills.length === 0 ? {} : { billed: bills }), ...(pays.length === 0 ? {} : { pays }), ...(s.went === undefined ? {} : { went: s.went }), bosses: g.content.acts.map((a) => String(bossCase(g, { ...run, act: a.act }))) };
  },
  legal: (o) => o.legal,
  step: (s, key) => {
    const g = played(s.inner);
    const a = actionOf(g, s, key);
    const r = a === null ? ({ ok: false, reason: REFUSED } as const) : stepOf(g, s, a);
    return r.ok && s.start?.opened === true && r.state.start === undefined ? { ...r, state: { ...r.state, start: s.start } } : r;
  },
  present: (s) => ({ inner: playerView(s.inner), ...trainOn(s.inner) }),
  fold: (v, e) => {
    if (e.e === "words" || e.e === "soak" || e.e === "through" || e.e === "leaves") return v;
    if (e.e === "rides") {
      const uids = Object.values(e.cars) as CardUid[];
      const there = uids.flatMap((card, index): GameEvent[] => [{ e: "cardGained", card, def: BOXCAR, tier: 0, lifetime: "encounter" }, { e: "cardMoved", card, from: "deck", to: "exhausted", index }]);
      return { ...v, inner: foldEvents(v.inner, [{ block: "play", label: "", children: there }], STATUSES), cars: { ...v.cars, ...e.cars } };
    }
    const g = e as GameEvent;
    return { inner: inPieces(foldEvents(v.inner, [{ block: "play", label: "", children: [g] }], STATUSES), runInto(v, g)), ...foldTrain(v, g), riding: foldRiding(v, g), thrown: foldThrown(v, g), burst: foldBurst(v, g), bets: foldBets(v, g), beside: foldBeside(v, g), behind: foldBehind(v, g), moon: foldMoon(v, g), ...(trainEvent(g) && g.ev === "comesBack" ? { drops: true } : {}) };
  },
  differ: (a, b) => {
    const keys: string[] = (Object.keys(a.inner) as (keyof View)[]).filter((k) => JSON.stringify(a.inner[k]) !== JSON.stringify(b.inner[k]));
    for (const k of ["cars", "boarders", "lays", "riding", "thrown", "burst", "bets", "beside", "behind", "moon"] as const) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) keys.push(k);
    return keys.length === 0 ? null : `the presented ${keys.join(", ")} differ`;
  },
  shown: (log, before, after) => [...leaves(before.inner, after.inner), ...withBurntBack(withBottlesTaken(withBoxcars(withLastWords(linesStanding(soaks(carBlocks(withHisLight(playerEvents(blocksOf(log), before.inner, after.inner), blocksOf(log), before.inner) as readonly EventBlock[]))), before.inner), after.inner), before.inner))] as unknown as Log<LtEvent>,
  name: nameOf,
  did: didOf,
  // The log a player reads says when a turn starts with a rule, not its number (the owner: "I don't want a timer").
  // A scene between acts is said by its own pages as they come (pages.tsx `over`), not all at once with the step.
  narrate: (log, before, after) => narrate(sceneless(blocksOf(log)), before.inner, after.inner, { turns: "rule" }),
  own: (a) => a.t === "lay" || a.t === "lift" || (a.t === "inner" && OWN.has(a.action.t)),
  // A lay is taken back like any step; one over a loaded carriage may draw as the old card leaves.
  undoable: (a, log, before) => a.t === "inner" && before.inner.screen.screen !== "encounter" ? takesBack(played(before.inner), before.inner, a.action, blocksOf(log)) : a.t !== "open" && (a.t !== "inner" || UNDOABLE.has(a.action.t) || aimed(a.action) !== null || moveOf(a) !== null) && !revealed(log),
  ended: (log) => {
    let out: "won" | "lost" | null = null;
    walk(blocksOf(log), (e) => {
      if (e.e === "runEnded") out = e.result;
      return out !== null;
    });
    return out;
  },
  closesChunk: (log) => walk(blocksOf(log), (e) => e.e === "encounterEnded" || e.e === "day" || e.e === "runEnded"),
  marks: (log, before) => coreMarks(game, blocksOf(log), before.inner),
  // A run that opens on a fight: no step opens it, so the first observation says it.
  opening: (first) => coreOpening(first.inner),
  seedIfOver: (s) => (s.inner.screen.screen === "over" ? s.inner.run.seed : null),
  profiles: {
    fresh: NEW_PROFILE,
    parse: (raw) => {
      const r = (typeof raw === "object" && raw !== null ? raw : {}) as Partial<Profile>;
      // Regression (2026-12-23): what a player had met was dropped here, so after the page was opened again a run could be dealt the boss of the one before it.
      return { runsPlayed: typeof r.runsPlayed === "number" ? r.runsPlayed : 0, coldOpensSeen: Array.isArray(r.coldOpensSeen) ? r.coldOpensSeen : [], ...(typeof r.met === "object" && r.met !== null ? { met: r.met } : {}), ...(Array.isArray(r.opened) ? { opened: r.opened } : {}) };
    },
    // A cold open counts as seen once started, so abandoning the run for a new one does not deal it again (rule 150).
    started: (p, s) => (p.coldOpensSeen.includes(s.inner.run.coldOpen) ? p : { ...p, coldOpensSeen: [...p.coldOpensSeen, s.inner.run.coldOpen] }),
    afterRun: (p, s) => profileAfterRun(p, s.inner),
    left: (p, s) => withOpened(p, s.inner),
  },
  // A player of the pack reads `inner`. A turn it plays in a fight ends on a payload: here, each card the payload lays is
  // laid on its flatcar, in flatcar order, but over the card that lets her couple on a loaded one (All Change!) last, for it
  // goes then; and then the whistle. Every other key is the pack's own.
  pack: {
    state: (s) => s.inner,
    route: (s, keys) =>
      keys.flatMap((k): ActionKey[] => {
        const w = k.startsWith(END) ? parsePayload(k.slice(END.length)) : null;
        if (w !== null) return [...w.lays.filter((l) => !letsSwing(s.inner, l.flatcar)), ...w.lays.filter((l) => letsSwing(s.inner, l.flatcar))].map(layKey).concat(endKey(w.lever));
        // A card laid or taken back inside the turn has the page's own short key.
        const own = k.startsWith(MECH) ? k.slice(MECH.length) : "";
        return [(own.startsWith("lay:") || own.startsWith("lift:") ? own : k) as ActionKey];
      }),
    // A state of the pack's as this engine holds it (the generated sweep starts each page here).
    enter: (pack) => ({ inner: pack as GameState, seam: [] }),
  },
};
