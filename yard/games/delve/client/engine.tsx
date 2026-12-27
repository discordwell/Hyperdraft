// Delve's engine as the browser sees it (packages/shell/src/game.ts `Engine`): the chassis with delve's pack, under a
// row the player lays by hand, the way the bench fixture wraps the chassis (packages/shell/test/bench/engine.tsx). In a
// fight's turn a card is laid on a block of the course, a laid card is lifted back, and one Work ends the turn: the
// pack's end of the turn with the row's payload (course/row.ts `payloadOf`). Laying and lifting are the client's staging
// and never the pack's state (synthesis 6.1). Every other action is the pack's own, by the pack's own key. The session
// in the shell is the only holder of the state, and it records the run from the setup and the keys, so `newRun` and
// `step` are deterministic.

import type { Action, CardUid, EventBlock, Game, GameEvent, GameState, LogEntry, Observation, Profile } from "../../../packages/core/src/index.ts";
import { LAST_STOP, NEW_PROFILE, SCHEMA, cardLabel, contentHash, dealTable, endTurnKeyed, fightHeal, foldEvents, gameForRun, healAfterCase, hubAtOf, knownVariant, legalAction, legalActions, makeMap, mapView, newRun, observe, parseDealBook, playerEvents, playerView, profileAfterRun, seed, statusTableOf, step, variantsOf, withHand } from "../../../packages/core/src/index.ts";
import type { RunMark } from "../../../packages/protocol/src/index.ts";
import { actionNames, coreMarks, coreOpening, narrate } from "../../../packages/protocol/src/index.ts";
import type { ActionKey, Did, Engine, Legal, Log, Stepped, Variant } from "../../../packages/shell/src/game.ts";
import { stopLine } from "../../../packages/shell/src/ui/RunMap.tsx";
import { game } from "../content/index.ts";
import { LESSON_STEPS, lessonBoard, lessonStart } from "../content/lesson.ts";
import { BOSS_STARTS } from "./boss-start.ts";
import { TRY_STARTS } from "./try-start.ts";
import { pieceOf } from "../content/kit.ts";
import { shareWords } from "../content/statuses.ts";
import { kingAhead, waitingAt } from "../mechanics/course/hard-rooms.ts";
import { THE_BOSS, bossFoe, downNext, grewView, nextView, waitsView } from "../mechanics/noise/index.ts";
import { digOnHere } from "../mechanics/course/digon.ts";
import { digOf, dugHere } from "../mechanics/course/dug.ts";
import { oreOf, plainPay, plainPayWords } from "../mechanics/course/forge.ts";
import type { Came, FoeName } from "../mechanics/course/names.ts";
import { feedsWall, signIn, startsFire } from "../mechanics/course/forecast.ts";
import { foeNames, namesIn, namesInStep, namesNow, renamed } from "../mechanics/course/names.ts";
import { oreWonBy, oreWonOf } from "../mechanics/course/ops/dig.ts";
import { payloadOf, rowOf } from "../mechanics/course/row.ts";
import { COURSE } from "../mechanics/types.ts";
import type { Built, CourseRun, CourseState, FoeSign } from "../mechanics/types.ts";
import { eventPage } from "./event.ts";
import { goesBack } from "./goes-back.ts";
import type { Next } from "./shape.tsx";
import { KEY, ROW_BLOCK, handIn, isWork, turnIn } from "./shape.tsx";
import type { AtBoss, AtNext, CourseTurn, DelveAction, DelveEvent, DelveObs, DelveState, DelveTook, DelveView, Laid, LeftEvent, MapHeads, OpenFace, OrePay, RowEvent, Shape, WalkEvent, WallHow, WallsHit } from "./shape.tsx";
import { louder } from "./heard.ts";
import type { Put } from "./rearrange.ts";
import { alongSoon, leftIfOf, orderFor, putOf, takes, turnOf, uidsIn, waits, withCard } from "./turn.tsx";
import { leftAll } from "./taken.tsx";
import { walkOf } from "./walk.tsx";

/** Delve's statuses: an arrival and a fight's start fold with every one of them at 0, as the pack's state holds them. */
const STATUSES = statusTableOf(game);

/** The game a state is observed and stepped against: the pack under its run's tuning. */
const gameOf = (s: Pick<DelveState, "inner">): Game => gameForRun(game, s.inner.run);

/** The ore the fight on now has won (shape.tsx `DelveView.ore`), none outside one. */
function oreWonIn(s: GameState): number {
  const course = s.screen.screen === "encounter" ? (s.screen.enc.mech?.[COURSE] as unknown as CourseState | undefined) : undefined;
  return course === undefined ? 0 : oreWonOf(course);
}

const VARIANTS: readonly Variant[] = variantsOf(game).map((v) => ({ name: v.name, title: v.title, isDefault: v.isDefault }));

const REFUSED = "That is no longer possible.";

// ---- the log ---------------------------------------------------------------------------------------------------------

const rowBlock = (e: RowEvent | WalkEvent | LeftEvent): EventBlock => ({ block: ROW_BLOCK, label: "", children: [e as unknown as GameEvent] }) as unknown as EventBlock;
const blocksOf = (log: Log<DelveEvent>): readonly EventBlock[] => log as unknown as readonly EventBlock[];
const isRow = (b: EventBlock): boolean => (b.block as string) === ROW_BLOCK;
/** The pack's blocks of a step's log: every block but the row's. */
const packBlocks = (log: Log<DelveEvent>): EventBlock[] => blocksOf(log).filter((b) => !isRow(b));

function walk(entries: readonly LogEntry[], test: (e: GameEvent) => boolean): boolean {
  for (const x of entries) if ("block" in x ? walk(x.children, test) : test(x)) return true;
  return false;
}

const rowEvents = (log: Log<DelveEvent>): RowEvent[] => blocksOf(log).flatMap((b) => (isRow(b) ? (b.children as unknown as RowEvent[]) : []));

// ---- the legal actions -----------------------------------------------------------------------------------------------

/** The pack's actions as this engine's. While a turn waits on the row, the Work stands for the pack's ends of the turn. */
const innerLegal = (o: Observation, turn: boolean): Legal<Shape>[] =>
  o.legal.flatMap((l) => (turn && l.action.t === "endTurn" ? [] : [{ key: l.key as string as ActionKey, action: { t: "inner", action: l.action } as DelveAction }]));

/** In a fight's turn: each lay the course takes, a lift for each laid card, each move that makes laid cards give way, the Work; then any other action of the pack's. */
function legalOf(o: Observation, row: readonly Laid[], turn: CourseTurn | null): Legal<Shape>[] {
  if (turn === null) return innerLegal(o, false);
  const out: Legal<Shape>[] = [];
  for (const [uid, spots] of Object.entries(turn.spots))
    spots.forEach((spot, at) => {
      if ("key" in spot && spot.back === undefined) out.push({ key: spot.key, action: { t: "lay", card: Number(uid), at } });
    });
  for (const l of row) out.push({ key: KEY.lift(l.uid), action: { t: "lift", card: l.uid } });
  for (const [uid, spots] of [...Object.entries(turn.spots), ...Object.entries(turn.moves)])
    spots.forEach((spot, at) => {
      if (spot !== null && "key" in spot && spot.back !== undefined) out.push({ key: spot.key, action: { t: "move", card: Number(uid), at } });
    });
  out.push({ key: KEY.work, action: { t: "work" } });
  return [...out, ...innerLegal(o, true)];
}

/** A lay's key (`KEY.lay`): the card's uid and its block. */
const LAY = /^lay:([1-9][0-9]*)@(0|[1-9][0-9]*)$/;
/** A lift's key (`KEY.lift`): the card's uid. */
const LIFT = /^lift:([1-9][0-9]*)$/;
/** A move's key (`KEY.move`): the card's uid and the block it is put on. */
const MOVE = /^move:([1-9][0-9]*)@(0|[1-9][0-9]*)$/;

/** The row a move leaves in this state (rearrange.ts), or null where it moves nothing: a card neither in the hand nor laid, or no room. */
function putBy(s: DelveState, card: number, at: number): Put | null {
  if (!waits(s.inner) || s.inner.screen.screen !== "encounter" || !s.inner.screen.enc.piles.hand.some((h) => h.uid === card)) return null;
  const put = putOf(gameOf(s), s.inner, s.row, card, at);
  return put === null || payloadOf(put.row) === payloadOf(s.row) ? null : put;
}

/** The action a key names in this state, or null. A lay and the Work are read against the pack; an inner key as the template reads one. */
function actionOf(s: DelveState, key: ActionKey): DelveAction | null {
  const g = gameOf(s);
  const turn = waits(s.inner);
  const lay = LAY.exec(key);
  if (lay !== null) {
    const card = Number(lay[1]);
    const at = Number(lay[2]);
    const inHand = s.inner.screen.screen === "encounter" && s.inner.screen.enc.piles.hand.some((h) => h.uid === card);
    return turn && inHand && !s.row.some((l) => l.uid === card) && takes(g, s.inner, withCard(s.row, { uid: card, at })) ? { t: "lay", card, at } : null;
  }
  const lift = LIFT.exec(key);
  if (lift !== null) return turn && s.row.some((l) => l.uid === Number(lift[1])) ? { t: "lift", card: Number(lift[1]) } : null;
  const move = MOVE.exec(key);
  if (move !== null) return putBy(s, Number(move[1]), Number(move[2])) === null ? null : { t: "move", card: Number(move[1]), at: Number(move[2]) };
  const hand = handIn(key);
  if (hand !== undefined) return turn && takes(g, s.inner, s.row, hand) ? { t: "work", ...(hand === null ? {} : { hand }) } : null;
  if (turn && key.startsWith("endTurn:")) return null;
  const l = legalAction(g, s.inner, key);
  return l === null ? null : { t: "inner", action: l.action };
}

// ---- the steps -------------------------------------------------------------------------------------------------------

/**
 * The state after a step of the pack's from `s`: the pack's own, the row emptied, the foe that took Wren on a lost run's
 * ending. A lay or a lift is the client's staging and keeps them. No act seam's pictures are kept: the
 * story's interruptions were taken out at the owner's ask (2026-12-13, through Codex).
 */
function packed(s: DelveState, inner: GameState, events: readonly LogEntry[]): DelveState {
  const took = inner.screen.screen === "over" ? tookOf(gameOf(s), s.inner, events) : undefined;
  return { inner, row: [], ...(took === undefined ? {} : { took }) };
}

/**
 * The foe whose hit took Wren's last health, in a step that ended the run: the one whose act (the log's `enemyAct` block,
 * labelled with its name) holds the last loss of her health, or in her own Work the one the course said it of just before
 * (a `sign` or a `snapped` about him). Regression (G2 r2, looker-rules 5): the lost ending named only the fight, and three
 * fights are named for a place (Under the Floor, The Ice Cave, Out of the Lake), so "THE ICE CAVE" said nothing of the Thaw
 * whose hit took her. 2026-12-25: a King's Miner who felled her by his pick, in her own Work, was named nowhere.
 */
function tookOf(g: Game, before: GameState, entries: readonly LogEntry[]): DelveTook | undefined {
  if (before.screen.screen !== "encounter") return undefined;
  let told: number | undefined, by: string | number | undefined;
  const walk = (xs: readonly LogEntry[], actor: string | null): void => {
    for (const x of xs) {
      if ("block" in x) walk(x.children, x.block === "enemyAct" ? x.label : actor);
      else if (x.e === "mech" && x.by === COURSE && (x.ev === "sign" || x.ev === "snapped")) told = x.about?.foe;
      else if (x.e === "hp" && x.unit.unit === "player" && x.delta < 0) by = actor ?? told;
    }
  };
  walk(entries, null);
  const nameOf = (e: { readonly enemy: string; readonly cast: string | null }): string => e.cast ?? g.content.enemies[e.enemy as keyof Game["content"]["enemies"]]?.name ?? e.enemy;
  const foe = before.screen.enc.enemies.find((e) => e.uid === by || nameOf(e) === by);
  return foe === undefined ? undefined : { name: nameOf(foe), enemy: foe.enemy };
}

/** The state with a new row laid. */
const relaid = (s: DelveState, row: readonly Laid[]): DelveState => ({ ...s, row });

function stepOf(s: DelveState, a: DelveAction): Stepped<Shape> | { readonly ok: false; readonly reason: string } {
  const g = gameOf(s);
  const blockOf = (uid: number) => s.row.find((l) => l.uid === uid)?.at ?? 0;
  switch (a.t) {
    case "lay": {
      const row = withCard(s.row, { uid: a.card, at: a.at });
      return { ok: true, state: relaid(s, row), action: a, log: [rowBlock({ e: "row", row, card: a.card, from: "hand", to: `block:${a.at}` })] };
    }
    case "lift": {
      const row = s.row.filter((l) => l.uid !== a.card);
      return { ok: true, state: relaid(s, row), action: a, log: [rowBlock({ e: "row", row, card: a.card, from: `block:${blockOf(a.card)}`, to: "hand" })] };
    }
    case "move": {
      const put = putBy(s, a.card, a.at);
      if (put === null) return { ok: false, reason: REFUSED };
      const from = s.row.find((l) => l.uid === a.card);
      const to = put.row.find((l) => l.uid === a.card)!.at;
      const back = s.row.filter((l) => put.back.includes(l.uid));
      return { ok: true, state: relaid(s, put.row), action: a, log: [rowBlock({ e: "row", row: put.row, card: a.card, from: from === undefined ? "hand" : `block:${from.at}`, to: `block:${to}`, back })] };
    }
    case "work": {
      const r = step(g, s.inner, { t: "endTurn", payload: payloadOf(s.row), ...(a.hand === undefined ? {} : { hand: a.hand as readonly CardUid[] }) });
      if (!r.ok) return { ok: false, reason: (r.rejected.reason === "illegal" && r.rejected.why) || REFUSED };
      return { ok: true, state: packed(s, r.state, r.events), action: a, log: [...r.events, rowBlock({ e: "row", row: [], card: null, from: null, to: null })] };
    }
    case "inner": {
      const r = step(g, s.inner, a.action);
      if (!r.ok) return { ok: false, reason: REFUSED };
      // Every step that is not a lay or a lift empties the row; one that empties a laid row says so, as a Work does.
      const cleared = s.row.length === 0 ? [] : [rowBlock({ e: "row", row: [], card: null, from: null, to: null })];
      return { ok: true, state: packed(s, r.state, r.events), action: a, log: [...r.events, ...cleared] };
    }
  }
}

// ---- the names and lines -------------------------------------------------------------------------------------------

const handName = (o: DelveObs, uid: number): string =>
  (o.inner.screen.view === "encounter" ? o.inner.screen.hand.flatMap((h) => (h.uid === uid ? [cardLabel(h)] : []))[0] : undefined) ?? "a card";

/** An action's name, read from its key, so a key no longer offered is still named (a step's, after it). */
function nameOf(o: DelveObs, key: ActionKey): string {
  const lay = LAY.exec(key);
  if (lay !== null) return `Lay ${handName(o, Number(lay[1]))} on block ${Number(lay[2]) + 1}`;
  const move = MOVE.exec(key);
  if (move !== null) return `${o.row.some((l) => l.uid === Number(move[1])) ? "Move" : "Lay"} ${handName(o, Number(move[1]))} ${o.row.some((l) => l.uid === Number(move[1])) ? "to" : "on"} block ${Number(move[2]) + 1}`;
  const lift = LIFT.exec(key);
  if (lift !== null) return `Lift ${handName(o, Number(lift[1]))} off block ${(o.row.find((l) => l.uid === Number(lift[1]))?.at ?? 0) + 1}`;
  if (isWork(key)) return o.turn?.work.name ?? "Work";
  return innerName(o.inner, key);
}

/**
 * A pack's action by its name in the game's words: a card by its name and its pluses, never its number (WORDS.md rule 7;
 * the pages unit's open item 2: "Raise Mattock #3 to level 2"); the way
 * on by the grid's own words (T7 integrator, 2026-12-09). Each control's name is its aria-label and the live region's.
 */
function innerName(o: Observation, key: ActionKey): string {
  const named = actionNames(o).find((n) => (n.legal.key as string) === key);
  if (named === undefined) return key;
  const a = named.legal.action;
  const screen = o.screen;
  switch (a.t) {
    case "takeCard": {
      const offer = screen.view === "reward" && screen.choice.choice === "card" ? screen.choice.options.find((c) => c.card === a.card) : undefined;
      return offer === undefined ? "Take the card" : `Take ${cardLabel(offer)}${offer.partner === undefined ? "" : ` and ${cardLabel(offer.partner)}`}`;
    }
    case "skipCard":
      return "Skip the card";
    case "travel": {
      // A stop of the act's map by its kind's word and what it holds and pays, as its tooltip says it (shell RunMap):
      // "Hard fight: 30 gold, a card and 3 bluesilver ore" (A1 r2, 2026-12-12, LN162).
      const stop = o.run.map?.stops.find((x) => x.id === a.stop);
      const word = stop === undefined ? "Go on" : (o.run.map?.kinds[stop.kind] ?? stop.kind);
      const says = stop === undefined || stop.says === "" ? null : stop.says;
      // Its name first and all else after the colon, where UNDO's words end ("before The Thaw").
      return stop?.name !== undefined ? `${stop.name}: ${word.toLowerCase()}${says === null ? "" : `, ${says}`}` : says === null ? word : `${word}: ${says}`;
    }
    case "mech": {
      const offer = screen.view === "board" || screen.view === "reward" ? screen.hub?.find((h) => (h.key as string) === key) : undefined;
      if (offer === undefined) return plain(named.name);
      // Dig on says what it gives, and its price is a sentence (course/digon.ts).
      if (offer.leave !== undefined && offer.gives !== undefined) return `${plain(offer.name)}: ${offer.gives}. ${offer.price}`;
      // A night at the bunk costs the night alone, whatever it goes on.
      return offer.instead === true ? plain(offer.name) : `${plain(offer.name)}, for ${offer.price}`;
    }
    case "offDuty":
      return a.what !== "rest" ? plain(named.name) : screen.view === "board" && screen.restHeals > 0 ? `Sleep, and get back ${screen.restHeals} health` : "Sleep";
    default:
      return plain(named.name);
  }
}

/** What she did by a step on the map: a stop's name there says what the stop holds. */
function didOf(o: DelveObs, key: ActionKey): Did | null {
  const map = o.inner.run.map, stop = key.startsWith("travel:") ? map?.stops.find((x) => `travel:${x.id}` === key) : undefined;
  if (map === undefined || stop === undefined) return null;
  const to = stop.name ?? `the ${(map.kinds[stop.kind] ?? stop.kind).toLowerCase()}`;
  return { do: `go to ${to}`, did: `went to ${to}`, done: `gone to ${to}` };
}

/** A protocol name with its numbers taken out: "Raise Pick+ #2 to level 3" is "Raise Pick+ to level 3". */
const plain = (name: string): string => {
  const s = name.replace(/ \[[^\]]*\]$/, "").replace(/ #\d+/g, "");
  return s.charAt(0).toUpperCase() + s.slice(1);
};

/** A lay's, a lift's or a move's line for the log; the Work's own row event says nothing, the pack's lines say the Work. */
function rowLine(e: RowEvent, o: DelveObs): string | null {
  if (e.card === null) return null;
  const block = (z: string | null) => Number((z ?? "").slice("block:".length)) + 1;
  if (e.back !== undefined) {
    const went = e.back.map((l) => ` ${handName(o, l.uid)} goes back to your hand.`).join("");
    return e.from === "hand" ? `You lay ${handName(o, e.card)} on block ${block(e.to)}.${went}` : `You move ${handName(o, e.card)} from block ${block(e.from)} to block ${block(e.to)}.${went}`;
  }
  return e.from === "hand" ? `You lay ${handName(o, e.card)} on block ${block(e.to)}.` : `You lift ${handName(o, e.card)} off block ${block(e.from)}.`;
}

/**
 * The pack's blocks as a player may see them (judged together: `playerEvents` reads the whole step), then the row's. A
 * step of this engine logs the row after the pack's blocks or alone, so the order is the log's. A stop of the map chosen is
 * walked to first.
 */
const shownOf = (log: Log<DelveEvent>, before: DelveObs, after: DelveObs): Log<DelveEvent> =>
  [...walked(before, after), ...(playerEvents(packBlocks(log), before.inner, after.inner) as readonly EventBlock[]), ...blocksOf(log).filter(isRow)] as unknown as Log<DelveEvent>;

/** Her walk over the map to the stop a step took her to, before anything there begins (walk.tsx), or a reward passed as it is put away (taken.tsx). */
const walked = (before: DelveObs, after: DelveObs): readonly EventBlock[] => {
  const walk = walkOf(before, after);
  return walk !== null ? [rowBlock(walk)] : leftAll(before, after) ? [rowBlock({ e: "left" })] : [];
};

/**
 * The marks of a step for the reader of people's runs (LN25): the pack's own (each fight, its end, the hero's health), and
 * each card of the row a Work fires, as plays, before the fight's end. The pack's turn end plays no card the chassis
 * sees, so its marks name none.
 */
function marksOf(log: Log<DelveEvent>, before: DelveObs): RunMark[] {
  const pack = packBlocks(log);
  const out = coreMarks(game, pack, before.inner);
  if (before.row.length === 0 || !pack.some((b) => b.block === "endTurn")) return out;
  const hand = before.inner.screen.view === "encounter" ? before.inner.screen.hand : [];
  const plays = before.row.flatMap((l): RunMark[] => {
    const h = hand.find((x) => x.uid === l.uid);
    return h === undefined ? [] : [{ t: "play", card: h.card, name: game.content.cards[h.card]?.name ?? h.name }];
  });
  const end = out.findIndex((m) => m.t === "fought");
  out.splice(end < 0 ? out.length : end, 0, ...plays);
  return out;
}

/** The whole of what she has lost, in core's basis points. */
const ALL = 10000;

/**
 * On the reward, the fight its choice opens at once, by name: an act's first, which opens as the act does (T7 r6 fixer,
 * 2026-12-09, looker-first-timer F2). Null anywhere else, and where the map comes next, as it does before every other stop
 * (content/map.ts `waits`).
 */
function nextFight(g: Game, state: GameState, o: Observation): Next | null {
  if (o.screen.view !== "reward") return null;
  const choice = o.legal.find((l) => l.action.t === "skipCard") ?? o.legal.find((l) => l.action.t === "takeCard");
  if (choice === undefined) return null;
  const r = step(g, state, choice.action);
  if (!r.ok || r.state.screen.screen !== "encounter") return null;
  const next = observe(g, r.state).screen;
  if (next.view !== "encounter") return null;
  if (r.state.run.act === state.run.act) return { name: next.case.name, act: null };
  // A card taken changes no health, so what the step gives back is the heal between the acts.
  const { act, difficulty } = r.state.run, share = g.content.acts.find((a) => a.act === act)?.healsIn?.[difficulty] ?? ALL;
  return { name: next.case.name, act, heal: Math.max(0, r.state.run.hp - state.run.hp), ...(share < ALL ? { share: shareWords(share / ALL) } : {}) };
}

/** On the page after a fight won, what its winning Work made of him who waits with the act's boss. */
function grewOf(g: Game, state: GameState): Pick<AtBoss, "grew"> {
  const grew = hubAtOf(state)?.screen === "reward" ? grewView(g, state.run) : null;
  return grew === null ? {} : { grew };
}

/** Who waits with the act's boss (mechanics/noise/waits.ts), for the act's map, which opens over a fight too; in his own fight and at the run's end nobody. */
function atBossOf(g: Game, state: GameState): { readonly atBoss?: AtBoss } {
  const { map } = state.run, his = map?.stops.some((s) => s.id === map.at && s.kind === LAST_STOP) !== false;
  if (state.screen.screen === "over" || (state.screen.screen === "encounter" && his)) return {};
  const who = waitsView(g, state.run);
  return who === null ? {} : { atBoss: { boss: THE_BOSS, foe: bossFoe(g, state.run), who, ...grewOf(g, state) } };
}

/** Whose head each hard room and the boss's stop shows on the act's map, and how The King comes at the run's end. */
function headsOf(g: Game, state: GameState): Pick<DelveObs, "heads" | "king"> {
  const { map } = state.run;
  if (map === undefined) return {};
  const king = kingAhead(g, state.run), beaten = state.screen.screen === "over" && state.screen.result === "won";
  return { ...(king === null ? {} : { king: beaten ? { ...king, says: stopLine({ been: "taken" }) } : king }), heads: Object.fromEntries(map.stops.flatMap((s) => {
    const who = waitingAt(g, state.run, s);
    return who === null ? [] : [[s.id, who] as const];
  })) };
}

/** What a run's first page shows of the act's map: none is made before the act's first day, so it is made here as that day will make it, once a run. */
const ahead = new WeakMap<GameState["run"], NonNullable<DelveObs["ahead"]>>();
function aheadOf(g: Game, state: GameState): Pick<DelveObs, "ahead"> {
  const { run, screen } = state;
  if (run.map !== undefined || screen.screen === "encounter" || screen.screen === "over") return {};
  const had = ahead.get(run);
  if (had !== undefined) return { ahead: had };
  const then: GameState = { ...state, run: { ...run, map: makeMap(g, run) } }, map = mapView(g, then.run);
  if (map === null) return {};
  const made = { map, ...headsOf(g, then) };
  ahead.set(run, made);
  return { ahead: made };
}

/** Between fights, who waits in the next one, and which stops that may be: the first fight on each way open to the run. */
function atNextOf(g: Game, state: GameState): { readonly atNext?: AtNext } {
  if (state.screen.screen === "encounter" || state.screen.screen === "over") return {};
  const who = nextView(g, state.run);
  const map = state.run.map;
  if (who.length === 0 || map === undefined) return {};
  const kinds = g.content.map?.kinds;
  const at = new Map(map.stops.map((s) => [s.id, s] as const));
  const stops = new Set<string>();
  let boss = false;
  let row = map.stops.filter((s) => (map.at === null ? s.row === 0 : at.get(map.at)?.to.includes(s.id) === true));
  while (row.length > 0) {
    const on = new Set<string>();
    boss ||= row.some((s) => s.kind === LAST_STOP);
    for (const s of row) if (kinds?.[s.kind]?.does.does === "fight") stops.add(s.id); else s.to.forEach((x) => on.add(x));
    row = map.stops.filter((s) => on.has(s.id));
  }
  // Where a way leads to the boss past no other fight, whom she dropped down a hole stands there with him.
  const down = boss ? downNext(g, state.run) : [];
  return { atNext: { who, stops: [...stops], ...(down.length === 0 ? {} : { boss: down }) } };
}

/** On the page after a fight won, the face she may dig on in (mechanics/course/digon.ts). */
function faceOf(g: Game, state: GameState): { readonly face?: OpenFace } {
  const d = digOnHere(g, state.run, state.run.mech?.[COURSE] ?? null, hubAtOf(state) ?? undefined);
  const s = state.screen;
  const last = s.screen === "reward" && s.queue.length + s.later.length <= 1;
  return d === null ? {} : { face: { ...(last ? { last: true as const } : {}), ore: d.ore, metal: d.metal, wait: d.wait, more: d.more, made: d.made, left: d.left, own: d.own, boss: THE_BOSS, ...(d.made === 0 ? grewOf(g, state) : {}) } };
}

/** The ore a plain fight chosen on the map pays beyond what is dug in it (course/forge.ts `plainPay`), as the pages draw and say it; null for any other fight. */
function orePay(g: Game, c: string): OrePay | null {
  const more = plainPay(g, c);
  return more === null ? null : { n: more.n, says: plainPayWords(more), metal: more.metal };
}

/**
 * On the reward of a plain fight chosen on the map: the ore it paid beyond what was dug. Null on every other page, and after a fight that paid none.
 */
function paidOf(g: Game, state: GameState): OrePay | null {
  const last = state.screen.screen === "reward" ? state.run.lastEncounter : null;
  return last === null || last.result !== "victory" ? null : orePay(g, last.case);
}

/**
 * On a lost run's ending, the fight Wren fell in: the pack's record of the run's last fight (core
 * `RunState.lastEncounter`), by its name, and the kind of the map's stop she stood on (an act's boss is its map's last
 * stop). Regression (G2 r1 p1, looker-first-timer F1): the ending named the fight by its stop on the map, and an act's
 * last stop has no name, so every run lost to a boss ended with no fight named.
 */
function fellIn(g: Game, state: GameState, o: Observation, by: DelveTook | undefined): NonNullable<DelveObs["fell"]> | undefined {
  const last = state.run.lastEncounter;
  if (state.screen.screen !== "over" || last === null || last.result !== "loss") return undefined;
  const name = g.content.cases[last.case]?.name;
  if (name === undefined) return undefined;
  const map = o.run.map;
  const at = map?.stops.find((s) => s.id === map.at);
  return { name, kind: at?.kind ?? "", ...(by === undefined ? {} : { by }) };
}

/**
 * On the reward of a fight that gave one of the King's keepers' things (content/kit.ts; its case's `onClose`), that
 * thing's flag, so the page shows it as it is gained (A4 r3, 2026-12-19; LN470, LN481).
 */
const kitOf = (g: Game, state: GameState): Pick<DelveObs, "kit"> => {
  const last = state.screen.screen === "reward" ? state.run.lastEncounter : null;
  if (last === null || last.result !== "victory") return {};
  const close = g.content.cases[last.case]?.onClose ?? [];
  const kit = close.flatMap((op) => (op.op === "setFlag" && pieceOf(op.flag) !== null && state.run.flags.includes(op.flag) ? [op.flag as string] : []))[0];
  return kit === undefined ? {} : { kit };
};

/** On the reward of a fight won, which fight it was and the last foe it names: its room stays, and one lies in it (slabs.tsx). */
const wonOf = (g: Game, state: GameState): Pick<DelveObs, "won"> => {
  const last = state.screen.screen === "reward" ? state.run.lastEncounter : null;
  if (last === null || last.result !== "victory") return {};
  return { won: { fight: last.case, last: g.content.cases[last.case]?.enemies.at(-1)?.enemy ?? null } };
};

/** The event the run stands at (event.ts), on the board while it does. */
const eventOf = (g: Game, s: DelveState): Pick<DelveObs, "event"> => {
  const event = eventPage(g, s.inner);
  return event === null ? {} : { event };
};

const fellOf = (g: Game, s: DelveState, o: Observation): Pick<DelveObs, "fell"> => {
  const fell = fellIn(g, s.inner, o, s.took);
  return fell === undefined ? {} : { fell };
};

/** On the run's last page, her way through it; on every other, her way through the act, which its map shows. */
const digSeen = (g: Game, state: GameState): Pick<DelveObs, "dig" | "dug"> =>
  state.screen.screen === "over" ? { dig: digOf(g, state.run) } : { dug: dugHere(g, state.run, state.screen.screen === "encounter" ? state.screen.enc : null) };

/** The foes that stand on a page, from the left. */
const standingOn = (o: Observation): readonly number[] => (o.screen.view === "encounter" ? o.screen.enemies.map((e) => e.uid as unknown as number) : []);

/** In a fight, each foe that has come into it by its name on this page (names.ts). */
const foesOf = (g: Game, state: GameState, o: Observation): Pick<DelveObs, "foes"> => (state.screen.screen === "encounter" ? { foes: namesNow(namesIn(g, state.screen.enc), standingOn(o)) } : {});

/**
 * Each foe that a step's lines may name, by the engine's one name for it (names.ts `foeNames`): its fight's newest page's.
 * A step that ended the fight ends on a page with none, so its names are the fight's page before it and each foe that came
 * in during the step, which neither page shows (a wave that comes in as the room clears, felled by the rest of the Work).
 */
function namedIn(log: Log<DelveEvent>, before: DelveObs, after: DelveObs): readonly FoeName[] {
  let foes: readonly FoeName[] = (after.foes ?? before.foes ?? []).map((f) => ({ ...f, name: f.line }));
  if (after.foes === undefined && before.foes !== undefined && before.inner.screen.view === "encounter") {
    const came: Came[] = [...before.foes];
    walk(blocksOf(log), (e) => {
      if (e.e === "arrived" && !came.some((c) => c.uid === (e.enemy as number))) came.push({ uid: e.enemy, enemy: e.def, cast: e.cast });
      return false;
    });
    foes = foeNames(gameForRun(game, before.inner.run.tuning === null ? {} : { tuning: before.inner.run.tuning.name }), before.inner.screen.case.id, came);
  }
  return foes;
}

/** A step's lines in the game's words, each foe by its name on the page before it (names.ts `namesInStep`). */
function linesOf(log: Log<DelveEvent>, before: DelveObs, after: DelveObs): string[] {
  const foes = namedIn(log, before, after);
  const names = namesInStep(before.foes ?? [], standingOn(before.inner), foes);
  return narrate(packBlocks(log), before.inner, after.inner, { turns: "rule", foeName: (uid) => foes.find((f) => f.uid === uid)?.name ?? null }).map((l) => renamed(l, names));
}

// ---- the engine ------------------------------------------------------------------------------------------------------

/** The player's own steps: a press during their replay ends it; any other replay a press skips. */
const OWN: ReadonlySet<Action["t"]> = new Set(["play", "scryPlace", "chooseCard", "doneChoosing"]);

/**
 * The content hashes of the builds whose map's `bench` stop was Keld's bench, a prize stop: the trunk's before the join
 * (791f…, 31d4…), the shelf's pin (5669…, 2507…) and the hosted 36ecdf9d0 (df76…, efd8…). From a87f8dc1b on the stop is
 * an event (A4 r3), and a save's own `met` says what its run did at each; only these have `benchBehind` carried.
 */
const KELDS_BENCH: ReadonlySet<string> = new Set(["791f722418d71e91", "31d4ef022bec6d89", "5669ff00d7cf546b", "25074b7df50055ca", "df7664bd9e0cf6c9", "efd8d8674528b367"]);

/** The head's content hash under a variant (null: the pack's own), or null for a variant the game does not have. */
const headHash = (variant: string | null): string | null =>
  variant === null ? contentHash(gameForRun(game, {}).content) : knownVariant(game, variant) === null ? null : contentHash(gameForRun(game, { tuning: variant }).content);

/**
 * Whether the pack holds every card, keepsake, foe and fight a saved run names. A save that names a thing since taken
 * out of the pack cannot be played on, so it opens as another build's.
 */
function namesHeld(g: Game, inner: GameState): boolean {
  const c = g.content;
  const run = inner.run;
  if (typeof run.deck !== "object" || run.deck === null || !Array.isArray(run.relics)) return false;
  if (!Object.values(run.deck).every((x) => Object.hasOwn(c.cards, x.card))) return false;
  if (!run.relics.every((r) => Object.hasOwn(c.relics, r))) return false;
  const screen = inner.screen as GameState["screen"] | undefined;
  if (screen?.screen !== "encounter") return true;
  return Object.hasOwn(c.cases, screen.enc.caseId) && screen.enc.enemies.every((e) => Object.hasOwn(c.enemies, e.enemy));
}

/** Whether this build can show a run another one saved and take every step its player has there: it may lack what a newer rule reads. */
function playsOn(g: Game, inner: GameState): boolean {
  try {
    observe(g, inner);
    return legalActions(g, inner).every((l) => step(g, inner, l.action).ok);
  } catch {
    return false;
  }
}

/**
 * A4 r3 (2026-12-19; LN469, LN480): a released save standing on the map's `bench` stop came to Keld's bench before the
 * stop was an event, and its card choice was (or is still) the bench's own. Its event is behind it, so the run does not
 * meet one there too; every `bench` stop it has not reached is an event.
 * A4 carry (2026-12-19; ADDENDUM 10 item 1): so is every `bench` stop of the act's map the run has taken: each was Keld's
 * bench, the event "bench" of the head's pool, and an event is met once a run (course/events.ts `drawable`), so the run
 * does not meet Keld's Bench again at a later stop. A bench of an act before this one is not on the save's map and
 * cannot be read.
 * ADDENDUM-15 follow-up (2026-12-20): only a save of a build whose bench was Keld's (`KELDS_BENCH`). It ran for every
 * listed hash, so a save of a87f8dc1b, b5251c643 or a later head, whose bench is an event already, standing on a bench
 * with its event still to choose opened with that event gone and Keld's Bench met for the rest of the run.
 */
function benchBehind(inner: GameState): void {
  const map = inner.run.map;
  if (map === undefined) return;
  const benches = map.stops.filter((s) => s.kind === "bench" && (s.id === map.at || map.taken.includes(s.id)));
  const r = (inner.run.mech?.[COURSE] ?? { ore: {} }) as CourseRun;
  const met = r.met ?? [];
  const behind = benches.filter((b) => !met.some((m) => m.act === inner.run.act && m.stop === b.id));
  if (behind.length === 0) return;
  inner.run.mech = { ...(inner.run.mech ?? {}), [COURSE]: { ...r, met: [...met, ...behind.map((b) => ({ act: inner.run.act, stop: b.id, event: "bench", on: true as const }))] } };
}

/**
 * A4 carry (2026-12-19; ADDENDUM 10 item 1): what a released save may hold standing on the course that the head's pack
 * no longer stands, by its card, and what it stands as here. Nothing a hosted save (36ecdf9d0) names has left the pack
 * (every card, keepsake, foe and fight it can name is the head's); one card stands no more:
 *
 *   held in the save                                   | carried as
 *   ---------------------------------------------------|-----------------------------------------------------------------
 *   Lamp Niche standing on its block: a light, and the | stands on for the rest of that fight and keeps its light, held as
 *   next card a tier higher (kind "stands", up to      | a lit wall holds one (`Built.lamp`); the head's Lamp Niche is a
 *   36ecdf9d0)                                         | move that lights the walls beside it and keeps no block (LN468)
 *
 * The nearest thing the head has: a thing on its block that is one of the lights lit while it stands, and lifts the
 * next card as its card still says. Its card in the deck is the same Lamp Niche, a move from the next fight.
 */
const STOOD: Readonly<Record<string, (b: Built) => Built>> = {
  delve_niche: (b) => (b.lamp === true ? b : { ...b, lamp: true }),
};

/** A released save's fight with each thing standing on the course carried as `STOOD` says. */
export function stoodCarried(inner: GameState): void {
  const screen = inner.screen;
  if (screen.screen !== "encounter") return;
  const course = screen.enc.mech?.[COURSE] as unknown as CourseState | undefined;
  if (course === undefined || !Array.isArray(course.built)) return;
  course.built = course.built.map((b) => (b.at >= 0 ? (STOOD[b.card]?.(b) ?? b) : b));
}

/** The state each observation was made from, and the what-ifs read off it: a hand comes back to a place it was over. `hand`: as the player has laid it, on a page worked out so (`handLaid`). */
const seen = new WeakMap<DelveObs, { readonly state: DelveState; readonly ifs: Map<ActionKey, DelveObs | null>; readonly hand?: readonly number[] }>();

/** The fight with the hand laid so, one for each order asked for, so that what is worked out on it is worked out once. */
const laidSo = new WeakMap<GameState, Map<string, GameState>>();
function innerBy(inner: GameState, hand: readonly number[]): GameState {
  const mine = laidSo.get(inner) ?? new Map<string, GameState>(), key = hand.join(","), made = mine.get(key) ?? withHand(inner, hand as readonly CardUid[]);
  laidSo.set(inner, mine.set(key, made));
  return made;
}

/** The pages with the hand as the player has laid it, and which of them each page was last. */
const byHand = new WeakMap<DelveObs, Map<string, DelveObs>>(), lastBy = new WeakMap<DelveObs, DelveObs>();

/**
 * The page with the turn worked out by the hand as the player has laid it, `hand` from the left (BRIEF 5.182, 2026-12-26):
 * which cards stay, what activates from the hand and all that hangs on it. The order is the page's and no rule's, so it is
 * no step of the run; the Work alone tells the rules of it, by its key. The page itself where no card or keepsake of this
 * turn goes along the hand, or the rules have it so.
 */
export function handLaid(o: DelveObs, hand: readonly number[]): DelveObs {
  const at = seen.get(o);
  if (at === undefined || at.hand !== undefined || o.turn === null) return o;
  const { state } = at, g = gameOf(state), ruled = uidsIn(state.inner), order = [...hand.filter((uid) => ruled.includes(uid)), ...ruled.filter((uid) => !hand.includes(uid))];
  const mine = byHand.get(o) ?? new Map<string, DelveObs>(), key = order.join(",");
  let made = mine.get(key);
  if (made === undefined) {
    made = order.every((uid, i) => uid === ruled[i]) || !alongSoon(g, state.inner) ? o : withTurnBy(o, state, order);
    byHand.set(o, mine.set(key, made));
  }
  lastBy.set(o, made);
  return made;
}

function withTurnBy(o: DelveObs, state: DelveState, order: readonly number[]): DelveObs {
  const g = gameOf(state), was = o.turn!, by = orderFor(g, state.inner, state.row, order);
  const then = by === null ? was : turnOf(g, innerBy(state.inner, by), state.row, "forecast", o.inner)!;
  // Where a card may be put goes by no order.
  const { spots, moves, holders } = was;
  const made: DelveObs = { ...o, turn: { ...then, spots, moves, holders, leftIf: leftIfOf(g, innerBy(state.inner, order), state.row, spots), work: { ...was.work, key: by === null ? KEY.work : KEY.workBy(by) } } };
  seen.set(made, { state, ifs: new Map(), hand: order });
  return made;
}

/** The page as it was last worked out by the player's own hand: what a replay plays over, and what is made ahead of it. */
export const asLaid = (o: DelveObs): DelveObs => lastBy.get(o) ?? o;
/** What works the row as laid: the key says the hand's order where the Work goes along it. */
export const workOf = (o: DelveObs | null): ActionKey => (o === null ? null : asLaid(o).turn?.work.key) ?? KEY.work;

/**
 * What the fight would show with a lay, a lift or a move made, which is not made: the page reads it while a hand holds
 * the card there (the owner, 2026-12-22: "the numbers show what would happen while you still hold it"). The forecast is
 * the one an observation makes (turn.tsx `turnOf`), on the row that step would leave; nothing is stepped, saved or
 * recorded. Null for any other key, and for one this state does not take.
 */
export function whatIf(o: DelveObs, key: ActionKey): DelveObs | null {
  const at = seen.get(o);
  if (at === undefined) return null;
  const known = at.ifs.get(key);
  if (known !== undefined) return known;
  const a = actionOf(at.state, key);
  const r = a === null || (a.t !== "lay" && a.t !== "lift" && a.t !== "move") ? null : stepOf(at.state, a);
  const { hand } = at, made = r === null || !r.ok ? null : { ...o, row: r.state.row, turn: forecastIf(r.state, hand) };
  // What would show then may be asked the same: with one card in the air, where the next would lie (hand-lifts.tsx).
  if (made !== null && r?.ok === true) seen.set(made, { state: r.state, ifs: new Map(), ...(hand === undefined ? {} : { hand }) });
  at.ifs.set(key, made);
  return made;
}

/** The forecasts of a turn by the row they are of, and the hand's order where they go by it: two cards laid in either order make one row, and the row a held card would make is the one it makes. */
const forecasts = new WeakMap<GameState, Map<string, DelveObs["turn"]>>();
function forecastIf(s: DelveState, hand: readonly number[] = []): DelveObs["turn"] {
  const g = gameOf(s), by = hand.length === 0 ? null : orderFor(g, s.inner, s.row, hand);
  const known = forecasts.get(s.inner) ?? new Map<string, DelveObs["turn"]>(), key = `${payloadOf(s.row)}~${by?.join(",") ?? ""}`;
  forecasts.set(s.inner, known);
  if (!known.has(key)) known.set(key, turnOf(g, by === null ? s.inner : innerBy(s.inner, by), s.row, "forecast"));
  return known.get(key) ?? null;
}

/** Whether `whatIf` has the answer already, so that asking it takes no time. */
export const isReckoned = (o: DelveObs, key: ActionKey): boolean => ((at) => at === undefined || at.ifs.has(key))(seen.get(o));

/** Every place on the course a card of this turn can be put, by the key that puts it there: what a hand may ask `whatIf` as it picks a card up. */
export const placesNext = (o: DelveObs): readonly ActionKey[] =>
  o.turn === null ? [] : [...Object.values(o.turn.spots), ...Object.values(o.turn.moves)].flatMap((all) => all.flatMap((s) => (s !== null && "key" in s ? [s.key] : [])));

/**
 * What the ways on from the page she stands at come to, as they were looked behind: the press that takes one has its step
 * and its page made, which took it 20 to 100 ms (2026-12-23). Of one page alone, the last looked from.
 */
let looked: { readonly from: DelveState; readonly steps: Map<ActionKey, ReturnType<typeof stepOf>> } | null = null;
const lookedAt = new WeakMap<DelveState, DelveObs>();

/** A way on from a page, looked behind before she takes it, in two pieces: its step, and the page that leads to, null where there is none. Nothing is saved or recorded. */
export type WayOn = { readonly step: () => void; readonly page: () => DelveObs | null };
function wayOn(from: DelveState, { key, action }: Legal<Shape>): WayOn {
  const step = () => {
    if (looked?.from !== from) looked = { from, steps: new Map() };
    const r = looked.steps.get(key) ?? stepOf(from, action);
    looked.steps.set(key, r);
    return r;
  };
  const page = () => {
    const r = step();
    if (!r.ok) return null;
    const o = lookedAt.get(r.state) ?? observed(r.state, "all");
    lookedAt.set(r.state, o);
    return o;
  };
  return { step, page };
}

/**
 * The ways on from here to a page that is no map: what it shows first is drawn before the player goes (offered.tsx). They
 * are the map's open stops, and a reward's choice may go straight on to a stall or to the next fight.
 */
export function pagesNext(o: DelveObs): readonly WayOn[] {
  const s = seen.get(o)?.state;
  if (s === undefined) return [];
  const leads = ({ action: a }: Legal<Shape>): boolean => a.t === "inner" && (a.action.t === "travel" || a.action.t === "skipCard");
  return o.legal.filter(leads).map((l) => wayOn(s, l));
}

export type TurnOn = WayOn & { readonly card: number | null };
/** The ways on from a fight's turn at rest, looked behind while she thinks: each card of the hand laid on the first block that takes it, which is `card`, and the Work of the row as it lies. */
export function turnsNext(o: DelveObs): readonly TurnOn[] {
  const { state: s, hand } = seen.get(o) ?? {}, lays = new Set<number>(), { turn } = o;
  if (s === undefined || turn === null) return [];
  return o.legal.flatMap((l): readonly TurnOn[] => {
    if (l.action.t === "work") return [{ ...wayOn(s, { key: turn.work.key, action: actionOf(s, turn.work.key) ?? l.action }), card: null }];
    if (l.action.t !== "lay" || lays.has(l.action.card)) return [];
    lays.add(l.action.card);
    const { step, page } = wayOn(s, l);
    return [{ step, page: () => ((then) => (then === null || hand === undefined ? then : handLaid(then, hand)))(page()), card: l.action.card }];
  });
}

/** Is this the act's map, open for her next stop? */
export const onMap = (o: DelveObs): boolean => o.inner.screen.view === "board" && o.event === undefined && o.legal.some((l) => l.action.t === "inner" && l.action.action.t === "travel");

/**
 * The ways on from here to the act's map; the page is null where one leads elsewhere, to another page of the same reward. Its rock is painted before the page comes (offered.tsx). None from the map itself, whose
 * ways lead off it, or from a fight.
 */
export function mapsNext(o: DelveObs): readonly WayOn[] {
  const s = seen.get(o)?.state, view = o.inner.screen.view;
  if (s === undefined || view === "encounter" || view === "over" || onMap(o)) return [];
  // What leaves a page before what is taken there, and that before what is done there.
  const last = ({ action: a }: Legal<Shape>): number => (a.t !== "inner" ? 2 : /^(skip|leave)/.test(a.action.t) ? 0 : a.action.t.startsWith("take") ? 1 : 2);
  return [...o.legal].sort((a, b) => last(a) - last(b)).map((l) => {
    const { step, page } = wayOn(s, l), map = () => { const next = page(); return next !== null && onMap(next) ? next : null; };
    return { step, page: map };
  });
}

/** What an event takes out of the seam: her cards' digs and a Digger's, what a hit knocks out of the Geode, less what a card finds in it or puts back, or the Mason's Break shakes loose. */
function seamTakenBy(e: GameEvent, sign: FoeSign | null): number {
  if (sign !== null) return sign.kind === "digs" || sign.kind === "knocks" ? (sign.n ?? 1) : sign.kind === "loosens" ? -(sign.n ?? 0) : 0;
  if (e.e !== "mech" || e.by !== COURSE) return 0;
  return e.ev === "dug" || e.ev === "quiet" ? e.n : e.ev === "seamed" || e.ev === "putBack" ? -e.n : 0;
}

/** The wall of hers a foe's blow lands on, and whether it cracks or falls (2026-12-22, as asked: "What he does to a wall must be seen on the wall (it cracks or falls there), not only read"). */
function wallStruckBy(e: GameEvent, hit: WallsHit): { readonly uid: number; readonly how: WallHow } | null {
  if (e.e !== "mech" || e.by !== COURSE || (e.ev !== "walled" && e.ev !== "broke" && e.ev !== "flat" && !feedsWall(e))) return null;
  const uid = e.about?.card as unknown as number | undefined;
  return uid === undefined ? null : { uid, how: e.ev === "mended" ? (hit[uid] === "jams" ? "jams again" : "jams") : e.ev === "walled" ? "cracks" : "falls" };
}

/** What an event does to the health of a wall of hers: so much more or less, or, for one that lay flat and `stood`, so much in all. */
function wallMendedBy(e: GameEvent): { readonly uid: number; readonly n: number; readonly stood: boolean } | null {
  const uid = e.e === "mech" && e.by === COURSE ? (e.about?.card as unknown as number | undefined) : undefined;
  if (e.e !== "mech" || uid === undefined) return null;
  if (e.ev === "mended" || e.ev === "stood") return { uid, n: e.n, stood: e.ev === "stood" };
  return e.ev === "robbed" || e.ev === "walled" ? { uid, n: -e.n, stood: false } : null;
}

/** The page's observation of a state; `reads` as `turnOf` takes it. */
function observed(s: DelveState, reads: "all" | "forecast"): DelveObs {
  const g = gameOf(s);
  const inner = observe(g, s.inner);
  const turn = turnOf(g, s.inner, s.row, reads, inner);
  const o: DelveObs = { inner, row: s.row, ore: oreOf(s.inner.run.mech?.[COURSE] ?? null), turn, legal: legalOf(inner, s.row, turn), next: nextFight(g, s.inner, inner), paid: paidOf(g, s.inner), ...(hubAtOf(s.inner)?.screen === "reward" ? { heals: { n: healAfterCase(g, s.inner.run), byAct: new Set(g.content.acts.map((a) => fightHeal(g.content, a.act)[s.inner.run.difficulty])).size > 1 } } : {}), ...fellOf(g, s, inner), ...digSeen(g, s.inner), ...eventOf(g, s), ...kitOf(g, s.inner), ...wonOf(g, s.inner), ...foesOf(g, s.inner, inner), ...atBossOf(g, s.inner), ...atNextOf(g, s.inner), ...headsOf(g, s.inner), ...aheadOf(g, s.inner), ...faceOf(g, s.inner) };
  seen.set(o, { state: s, ifs: new Map() });
  return o;
}

export const engine: Engine<Shape> = {
  // The bench's is SCHEMA * 100 + 1: a save of the chassis's own state, or of the bench's, is not delve's.
  schema: SCHEMA * 100 + 2,
  contentHash: headHash,
  variants: VARIANTS,
  deals: dealTable(game),
  // The lesson's boards (client/lesson.ts), each opened by its step's name, a boss with three packs (client/boss-start.ts), and a pack to try cards with (client/try-start.ts).
  starts: { ...Object.fromEntries(LESSON_STEPS.map((step) => [lessonStart(step), (of: number): DelveState => ({ inner: lessonBoard(step, of), row: [] })])), ...BOSS_STARTS, ...TRY_STARTS },
  // A run any earlier build saved goes on, under the variant or the deal it was taken with, where this build still has
  // all it names and can play it on. Until 2026-12-22 a table here listed the hashes of the builds that had been hosted,
  // and a run of any other was refused.
  migrateSave(raw, previous, current) {
    const state = raw as DelveState | null;
    if (state?.inner?.contentHash !== previous || !state.inner.run || !Array.isArray(state.row)) return null;
    if (headHash(state.inner.run.tuning ?? null) !== current) return null;
    const g = gameForRun(game, state.inner.run);
    if (!namesHeld(g, state.inner)) return null;
    const inner = structuredClone(state.inner);
    if (inner.run.map) delete inner.run.map.scenes;
    if (KELDS_BENCH.has(previous)) benchBehind(inner);
    stoodCarried(inner);
    const moved = { ...inner, contentHash: current };
    // Who felled her goes with a lost run's ending. Regression (2026-12-24): left behind, the ending after an update named her
    // fight in the foe's place, and "Why did I lose?" was gone from it, for the fight kept no longer led to that state.
    return playsOn(g, moved) ? { inner: moved, row: state.row, ...(state.took === undefined ? {} : { took: state.took }) } : null;
  },
  newRun: (setup, profile) => ({ inner: newRun(game, { seed: seed(setup.seed >>> 0), difficulty: setup.difficulty, profile, ...(setup.variant === null ? {} : { tuning: setup.variant }) }), row: [] }),
  variantOf: (s) => s.inner.run.tuning ?? null,
  observe: (s) => lookedAt.get(s) ?? observed(s, "all"),
  counted: (s) => observed(s, "forecast"),
  legal: (o) => o.legal,
  step: (s, key) => {
    const known = looked?.from === s ? looked.steps.get(key) : undefined;
    if (known !== undefined) return known;
    const a = actionOf(s, key);
    return a === null ? { ok: false, reason: REFUSED } : stepOf(s, a);
  },
  present: (s) => ({ inner: playerView(s.inner), row: s.row, fired: 0, ore: oreWonIn(s.inner) }),
  // A Work's fires count up as its replay folds them, and its last event, the row cleared, ends the count: the shell keeps
  // the folded view when a replay settles, so a count left standing hid the forecast on every later turn (T7 r1 p1
  // fixer, 2026-12-09: the lookers' worst finding).
  fold: (v, e) => {
    if (v.carries !== undefined) {
      const { carries: _carries, ...rest } = v;
      v = rest;
    }
    if (e.e === "row") return { ...v, row: e.row, fired: e.card === null ? 0 : v.fired };
    if (e.e === "walk" || e.e === "left") return v;
    if (e.e === "encounterStarted") {
      const { signs: _signs, worked: _worked, falls: _falls, seam: _seam, walls: _walls, wallHits: _wallHits, health: _health, downed: _downed, rolled: _rolled, closed: _closed, moves: _moves, loud: _loud, ...rest } = v;
      v = rest;
    }
    // A move lost is none: nobody makes it.
    if (e.e === "intent" && e.actor !== null) v = { ...v, moves: { ...v.moves, [e.actor]: e.hesitate ? "" : e.action } };
    if (e.e === "defeated" && e.how === "killed") v = { ...v, falls: { ...v.falls, [e.enemy]: (v.falls?.[e.enemy as unknown as number] ?? 0) + 1 } };
    const loud = louder(v, e as GameEvent);
    if (loud !== null) v = { ...v, loud };
    const struck = v.walls?.turn === turnIn(v) ? v.walls.hit : {}, wall = wallStruckBy(e as GameEvent, struck);
    if (wall !== null) v = { ...v, walls: { turn: turnIn(v), hit: { ...struck, [wall.uid]: wall.how } } };
    if (e.e === "mech" && e.by === COURSE && e.ev === "wallHits" && e.about?.card !== undefined) {
      const n = v.wallHits?.turn === turnIn(v) ? v.wallHits.n : {}, uid = e.about.card as unknown as number;
      return { ...v, wallHits: { turn: turnIn(v), n: { ...n, [uid]: (n[uid] ?? 0) + 1 }, at: e.about.block ?? null } };
    }
    if (e.e === "mech" && e.by === COURSE && (e.ev === "downed" || e.ev === "beside") && e.about?.card !== undefined) {
      return { ...v, downed: { turn: turnIn(v), uids: [...(v.downed?.turn === turnIn(v) ? v.downed.uids : []), e.about.card as unknown as number] } };
    }
    if (e.e === "mech" && e.by === COURSE && (e.ev === "rolled" || e.ev === "rolledOff") && e.about?.card !== undefined) {
      return { ...v, rolled: { turn: turnIn(v), to: { ...(v.rolled?.turn === turnIn(v) ? v.rolled.to : {}), [e.about.card]: e.ev === "rolled" ? (e.about.block ?? null) : null } } };
    }
    // Told as the first thing of her next turn, on the page of the last.
    if (e.e === "mech" && e.by === COURSE && e.ev === "gone") return { ...v, closed: turnIn(v) - 1 };
    const mends = wallMendedBy(e as GameEvent);
    if (mends !== null) {
      const by = v.health?.turn === turnIn(v) ? v.health.by : {}, was = by[mends.uid];
      v = { ...v, health: { turn: turnIn(v), by: { ...by, [mends.uid]: mends.stood ? { n: mends.n, stood: true } : { n: (was?.n ?? 0) + mends.n, stood: was?.stood ?? false } } } };
    }
    const sign = signIn(e as GameEvent);
    const out = seamTakenBy(e as GameEvent, sign);
    if (out !== 0) v = { ...v, seam: { turn: turnIn(v), n: (v.seam?.turn === turnIn(v) ? v.seam.n : 0) + out } };
    if (sign !== null) return { ...v, signs: [...(v.signs ?? []).filter((x) => x.turn >= turnIn(v) - 1), { turn: turnIn(v), sign }], ...(sign.kind === "lowers" || ((sign.kind === "takes" || sign.kind === "eats") && "light" in sign.on) ? { carries: sign.foe } : {}) };
    if (e.e === "mech" && e.by === COURSE && startsFire(e.ev)) {
      const { worked: _worked, ...on } = v;
      return { ...on, fired: v.fired + 1, ...(v.wallHits === undefined ? {} : { wallHits: { ...v.wallHits, at: null } }) };
    }
    // The Work is over as the hand is let go: the row's own event is the step's last, after the foes have acted and the
    // next turn has started.
    if (e.e === "cardMoved" && e.from === "hand" && e.to === "discard" && v.worked !== turnIn(v)) v = { ...v, worked: turnIn(v) };
    if (e.e === "mech" && e.by === COURSE && oreWonBy(e.ev, e.n) !== 0) return { ...v, ore: (v.ore ?? 0) + oreWonBy(e.ev, e.n) };
    const inner = foldEvents(v.inner, [{ block: "play", label: "", children: [e] }], STATUSES);
    return e.e === "encounterEnded" ? { ...v, inner, ore: 0 } : { ...v, inner };
  },
  // Every field of the view: the replay keeps the folded view when this finds nothing.
  differ: (a, b) => {
    const keys: string[] = (Object.keys(a.inner) as (keyof typeof a.inner)[]).filter((k) => JSON.stringify(a.inner[k]) !== JSON.stringify(b.inner[k]));
    if (JSON.stringify(a.row) !== JSON.stringify(b.row)) keys.push("row");
    if (a.fired !== b.fired) keys.push("fired");
    if (a.ore !== b.ore) keys.push("ore");
    return keys.length === 0 ? null : `the presented ${keys.join(", ")} differ`;
  },
  shown: shownOf,
  name: nameOf,
  did: didOf,
  // The log a player reads says when a turn starts with a rule, not its number (the owner: "I don't want a timer").
  narrate: (log, before, after) => [
    ...linesOf(log, before, after),
    ...rowEvents(log).flatMap((e) => rowLine(e, before) ?? []),
  ],
  own: (a) => a.t === "lay" || a.t === "lift" || a.t === "move" || (a.t === "inner" && OWN.has(a.action.t)),
  // A lay, a lift and a move show nothing hidden; the Work deals the next hand, so it is never taken back. Between fights,
  // goes-back.ts.
  undoable: (a, _, before) => (a.t !== "inner" ? a.t !== "work" : goesBack(gameOf(before), before.inner, a.action, (x) => observed({ inner: x, row: [] }, "all"))),
  ended: (log) => {
    let out: "won" | "lost" | null = null;
    walk(blocksOf(log), (e) => {
      if (e.e === "runEnded") out = e.result;
      return out !== null;
    });
    return out;
  },
  closesChunk: (log) => walk(blocksOf(log), (e) => e.e === "encounterEnded" || e.e === "day" || e.e === "runEnded"),
  marks: (log, before) => marksOf(log, before),
  // A run of delve opens on the first morning's choice (LN122), and the step that leaves it starts the first fight, whose
  // marks say it; a run that opened on a fight would be said by its first observation.
  opening: (first) => coreOpening(first.inner),
  seedIfOver: (s) => (s.inner.screen.screen === "over" ? s.inner.run.seed : null),
  profiles: {
    fresh: NEW_PROFILE,
    parse: (raw) => {
      const r = (typeof raw === "object" && raw !== null ? raw : {}) as Partial<Profile>;
      return { runsPlayed: typeof r.runsPlayed === "number" ? r.runsPlayed : 0, coldOpensSeen: Array.isArray(r.coldOpensSeen) ? r.coldOpensSeen : [], ...(r.deals === undefined ? {} : { deals: parseDealBook(r.deals) }) };
    },
    // A cold open counts as seen once started, so abandoning the run for a new one does not deal it again (rule 150).
    started: (p, s) => (p.coldOpensSeen.includes(s.inner.run.coldOpen) ? p : { ...p, coldOpensSeen: [...p.coldOpensSeen, s.inner.run.coldOpen] }),
    afterRun: (p, s) => profileAfterRun(p, s.inner, game),
  },
  // A player of the pack reads `inner`. A turn it plays in a fight is its end of the turn with a row: here, the cards
  // laid now lifted, each card of its row laid left to right, then the Work. Every other key is the pack's own.
  pack: {
    state: (s) => s.inner,
    // A state of the pack's as this engine holds it: no row laid yet (LN114; the generated sweep,
    // packages/shell/node/sweep.tsx, draws every card kind from the pack's own fights and rewards).
    enter: (pack) => ({ inner: pack as GameState, row: [] }),
    route: (s, keys) =>
      keys.flatMap((k): ActionKey[] => {
        const ends = waits(s.inner) ? endTurnKeyed(gameOf(s), k) : null, row = ends === null ? null : rowOf(ends.payload);
        if (row === null) return [k as ActionKey];
        return [...s.row.map((l) => KEY.lift(l.uid)), ...row.map((l) => KEY.lay(l.uid, l.at)), ends?.hand === undefined ? KEY.work : KEY.workBy(ends.hand)];
      }),
  },
};

