// Delve's engine as the browser sees it (packages/shell/src/game.ts `Engine`): the chassis with delve's pack, under a
// row the player lays by hand, the way the bench fixture wraps the chassis (packages/shell/test/bench/engine.tsx). In a
// fight's turn a card is laid on a block of the course, a laid card is lifted back, and one Work ends the turn: the
// pack's end of the turn with the row's payload (course/row.ts `payloadOf`). Laying and lifting are the client's staging
// and never the pack's state (synthesis 6.1). Every other action is the pack's own, by the pack's own key. The session
// in the shell is the only holder of the state, and it records the run from the setup and the keys, so `newRun` and
// `step` are deterministic.

import type { Action, EventBlock, Game, GameEvent, GameState, LogEntry, Observation, Profile } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, SCHEMA, contentHash, dealNamed, dealTable, foldEvents, gameForRun, healAfterCase, hubAtOf, knownVariant, legalAction, newRun, observe, parseDealBook, playerEvents, playerView, profileAfterRun, seed, statusTableOf, step, variantsOf } from "../../../packages/core/src/index.ts";
import type { RunMark } from "../../../packages/protocol/src/index.ts";
import { actionNames, coreMarks, coreOpening, narrate } from "../../../packages/protocol/src/index.ts";
import type { ActionKey, Engine, Legal, Log, Stepped, Variant } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { pieceOf } from "../content/kit.ts";
import { bossFoe, bossName, grewView, waitsView } from "../mechanics/noise/index.ts";
import { digOnHere } from "../mechanics/course/digon.ts";
import { harderPay, harderPayWords, oreOf } from "../mechanics/course/forge.ts";
import type { Came } from "../mechanics/course/names.ts";
import { signIn, startsFire } from "../mechanics/course/forecast.ts";
import { foeNames, namesIn } from "../mechanics/course/names.ts";
import { oreWonBy, oreWonOf } from "../mechanics/course/ops/dig.ts";
import { payloadOf, rowOf } from "../mechanics/course/row.ts";
import { COURSE } from "../mechanics/types.ts";
import type { Built, CourseRun, CourseState, FoeSign } from "../mechanics/types.ts";
import { eventPage } from "./event.ts";
import type { Next } from "./shape.tsx";
import { KEY, ROW_BLOCK, turnIn } from "./shape.tsx";
import type { AtBoss, AtNext, CourseTurn, DelveAction, DelveEvent, DelveObs, DelveState, DelveTook, DelveView, Laid, OpenFace, OrePay, RowEvent, Shape } from "./shape.tsx";
import type { Put } from "./rearrange.ts";
import { putOf, takes, turnOf, waits, withCard } from "./turn.tsx";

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

const rowBlock = (e: RowEvent): EventBlock => ({ block: ROW_BLOCK, label: "", children: [e as unknown as GameEvent] }) as unknown as EventBlock;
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
  if (key === KEY.work) return turn && takes(g, s.inner, s.row) ? { t: "work" } : null;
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
 * The foe whose hit took Wren's last health, in a step that ended the run: the foe whose act (the log's `enemyAct` block,
 * labelled with its name) holds the last loss of her health, by that name and its content id. Regression (G2 r2,
 * looker-rules 5): the lost ending named only the fight, and three fights are named for a place (Under the Floor, The
 * Ice Cave, Out of the Lake), so "THE ICE CAVE" said nothing of the Thaw whose hit took her.
 */
function tookOf(g: Game, before: GameState, entries: readonly LogEntry[]): DelveTook | undefined {
  // The actor of the last loss of her health in the log, depth first.
  const walk = (xs: readonly LogEntry[], actor: string | null, last: string | null): string | null =>
    xs.reduce<string | null>((at, x) => ("block" in x ? walk(x.children, x.block === "enemyAct" ? x.label : actor, at) : x.e === "hp" && x.unit.unit === "player" && x.delta < 0 ? actor : at), last);
  const by = walk(entries, null, null);
  const nameOf = (e: { readonly enemy: string; readonly cast: string | null }): string => e.cast ?? g.content.enemies[e.enemy as keyof Game["content"]["enemies"]]?.name ?? e.enemy;
  const foe = by === null || before.screen.screen !== "encounter" ? undefined : before.screen.enc.enemies.find((e) => nameOf(e) === by);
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
      const r = step(g, s.inner, { t: "endTurn", payload: payloadOf(s.row) });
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
  (o.inner.screen.view === "encounter" ? o.inner.screen.hand.find((h) => h.uid === uid)?.name : undefined) ?? "a card";

/** An action's name, read from its key, so a key no longer offered is still named (a step's, after it). */
function nameOf(o: DelveObs, key: ActionKey): string {
  const lay = LAY.exec(key);
  if (lay !== null) return `Lay ${handName(o, Number(lay[1]))} on block ${Number(lay[2]) + 1}`;
  const move = MOVE.exec(key);
  if (move !== null) return `${o.row.some((l) => l.uid === Number(move[1])) ? "Move" : "Lay"} ${handName(o, Number(move[1]))} ${o.row.some((l) => l.uid === Number(move[1])) ? "to" : "on"} block ${Number(move[2]) + 1}`;
  const lift = LIFT.exec(key);
  if (lift !== null) return `Lift ${handName(o, Number(lift[1]))} off block ${(o.row.find((l) => l.uid === Number(lift[1]))?.at ?? 0) + 1}`;
  if (key === KEY.work) return o.turn?.work.name ?? "Work";
  return innerName(o.inner, key);
}

/**
 * A pack's action by its name in the game's words: a card by its name, never its number or a "+" for any tier above
 * the first (WORDS.md rule 7; the pages unit's open item 2: "take Sledge+", "Forge Mattock #3 to bluesilver"); the way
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
      return offer === undefined ? "Take the card" : `Take ${offer.name}${offer.partner === undefined ? "" : ` and ${offer.partner.name}`}`;
    }
    case "skipCard":
      return "Skip the card";
    case "travel": {
      // A stop of the act's map by its kind's word and what it holds and pays, as its tooltip says it (shell RunMap):
      // "Hard fight: 30 gold, a card and 3 bluesilver ore" (A1 r2, 2026-12-12, LN162).
      const stop = o.run.map?.stops.find((x) => x.id === a.stop);
      const word = stop === undefined ? "Go on" : (o.run.map?.kinds[stop.kind] ?? stop.kind);
      return stop === undefined || stop.says === "" ? word : `${word}: ${stop.says}`;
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

/** A protocol name with its numbers and tier marks taken out: "Forge Pick #2 to bluesilver" is "Forge Pick to bluesilver". */
const plain = (name: string): string => {
  const s = name.replace(/ \[[^\]]*\]$/, "").replace(/\+? #\d+/g, "").replace(/(\w)\+(?=[\s,)]|$)/g, "$1");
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
 * step of this engine logs the row after the pack's blocks or alone, so the order is the log's.
 */
const shownOf = (log: Log<DelveEvent>, before: DelveObs, after: DelveObs): Log<DelveEvent> =>
  [...(playerEvents(packBlocks(log), before.inner, after.inner) as readonly EventBlock[]), ...blocksOf(log).filter(isRow)] as unknown as Log<DelveEvent>;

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

/**
 * On the reward, the fight its choice opens at once, by name: the pack's step for the skip (or a take) lands on a fight
 * with no run page between (T7 r6 fixer, 2026-12-09, looker-first-timer F2: before the Great Tor a card taken began the
 * boss at once, and the forge's raise was lost). Null anywhere else, and when the run page comes next.
 */
function nextFight(g: Game, state: GameState, o: Observation): Next | null {
  if (o.screen.view !== "reward") return null;
  const choice = o.legal.find((l) => l.action.t === "skipCard") ?? o.legal.find((l) => l.action.t === "takeCard");
  if (choice === undefined) return null;
  // The step as the pack takes it. A run on the map goes straight on from a row with one way on and nothing else to do,
  // by the map's own rule (core run/days.ts `startDay`; WORDS.md rule 8), but for the act's boss, which waits on the run
  // page (ADDENDUM 10 item 7; content/map.ts `waits`), and the bunk, whose night is his to spend (2026-12-22), so the
  // client takes no step of its own past such a page (A1 r2, 2026-12-12, LN162: the lead board's forced day, which it
  // stepped past, is gone with the board). No reward's choice opens the act's boss now.
  const r = step(g, state, choice.action);
  if (!r.ok || r.state.screen.screen !== "encounter") return null;
  const next = observe(g, r.state).screen;
  if (next.view !== "encounter") return null;
  // Whether it is its act's boss, and the act it begins (T7 r7 fixer, 2026-12-10, looker-first-timer F7, F8).
  const boss = next.enemies.some((e) => game.content.enemies[e.enemy]?.role === "boss");
  if (r.state.run.act === state.run.act) {
    // A rest the run comes to on the way (the bunk's row before a boss) mends health, and the line says by how much (A1 r2,
    // 2026-12-12, LN162): a card taken changes no health, so what the step gives back is the rest's.
    const heal = Math.max(0, r.state.run.hp - state.run.hp);
    // A harder fight the run goes straight on to says what it pays here, where its way would have (LN117 (1)).
    return { name: next.case.name, boss, act: null, ...(heal > 0 ? { heal } : {}), ...(g.content.cases[next.case.id]?.tier === "elite" ? { harder: orePay(g, next.case.id) } : {}) };
  }
  // A card taken changes no health, so what the step gives back is the heal between the acts.
  return { name: next.case.name, boss, act: r.state.run.act, heal: Math.max(0, r.state.run.hp - state.run.hp) };
}

/** On the page after a fight won, what its winning Work made of him who waits with the act's boss. */
function grewOf(g: Game, state: GameState): Pick<AtBoss, "grew"> {
  const grew = hubAtOf(state)?.screen === "reward" ? grewView(g, state.run) : null;
  return grew === null ? {} : { grew };
}

/** Between fights, who waits with the act's boss (mechanics/noise/waits.ts); in a fight and at the run's end nobody. */
function atBossOf(g: Game, state: GameState): { readonly atBoss?: AtBoss } {
  if (state.screen.screen === "encounter" || state.screen.screen === "over") return {};
  const who = waitsView(g, state.run);
  return who === null ? {} : { atBoss: { boss: bossName(g, state.run), foe: bossFoe(g, state.run), who, ...grewOf(g, state) } };
}

/** Between fights, who waits in the next one, and which stops that may be: the first fight on each way open to the run. */
function atNextOf(g: Game, state: GameState): { readonly atNext?: AtNext } {
  if (state.screen.screen === "encounter" || state.screen.screen === "over") return {};
  const who = waitsView(g, state.run, "next");
  const map = state.run.map;
  if (who === null || map === undefined) return {};
  const kinds = g.content.map?.kinds;
  const at = new Map(map.stops.map((s) => [s.id, s] as const));
  const stops = new Set<string>();
  let row = map.stops.filter((s) => (map.at === null ? s.row === 0 : at.get(map.at)?.to.includes(s.id) === true));
  while (row.length > 0) {
    const on = new Set<string>();
    for (const s of row) if (kinds?.[s.kind]?.does.does === "fight") stops.add(s.id); else s.to.forEach((x) => on.add(x));
    row = map.stops.filter((s) => on.has(s.id));
  }
  return { atNext: { who, stops: [...stops] } };
}

/** On the page after a fight won, the face she may dig on in (mechanics/course/digon.ts). */
function faceOf(g: Game, state: GameState): { readonly face?: OpenFace } {
  const d = digOnHere(g, state.run, state.run.mech?.[COURSE] ?? null, hubAtOf(state) ?? undefined);
  return d === null ? {} : { face: { ore: d.ore, metal: d.metal, wait: d.wait, more: d.more, made: d.made, left: d.left, boss: bossName(g, state.run), foe: bossFoe(g, state.run), ...(d.made === 0 ? grewOf(g, state) : {}) } };
}

/** The ore a harder fight pays beyond what is dug in it (course/forge.ts `harderPay`), as the pages draw and say it; null for any other fight. */
function orePay(g: Game, c: string): OrePay | null {
  const more = harderPay(g, c);
  return more === null ? null : { n: more.n, says: harderPayWords(more), metal: more.metal };
}

/**
 * On the reward of a harder fight: the ore it paid beyond what was dug (LN117 (1), 2026-12-11, the maintainer: "named
 * on the reward"). Null on every other page, and after a fight that paid none.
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

/** The event the run stands at (event.ts), on the board while it does. */
const eventOf = (g: Game, s: DelveState): Pick<DelveObs, "event"> => {
  const event = eventPage(g, s.inner);
  return event === null ? {} : { event };
};

const fellOf = (g: Game, s: DelveState, o: Observation): Pick<DelveObs, "fell"> => {
  const fell = fellIn(g, s.inner, o, s.took);
  return fell === undefined ? {} : { fell };
};

/** In a fight, each foe that has come into it by the one name it keeps there (names.ts). */
const foesOf = (g: Game, state: GameState): Pick<DelveObs, "foes"> => (state.screen.screen === "encounter" ? { foes: namesIn(g, state.screen.enc) } : {});

/**
 * Each foe's one name in a step's lines (names.ts): its fight's newest page's. A step that ended the fight ends on a page
 * with none, so its names are the fight's page before it and each foe that came in during the step, which neither page
 * shows (a wave that comes in as the room clears, felled by the rest of the Work).
 */
function namedIn(log: Log<DelveEvent>, before: DelveObs, after: DelveObs): (uid: number) => string | null {
  let foes = after.foes ?? before.foes ?? [];
  if (after.foes === undefined && before.foes !== undefined && before.inner.screen.view === "encounter") {
    const came: Came[] = [...before.foes];
    walk(blocksOf(log), (e) => {
      if (e.e === "arrived" && !came.some((c) => c.uid === (e.enemy as number))) came.push({ uid: e.enemy, enemy: e.def, cast: e.cast });
      return false;
    });
    foes = foeNames(gameForRun(game, before.inner.run.tuning === null ? {} : { tuning: before.inner.run.tuning.name }), before.inner.screen.case.id, came);
  }
  return (uid) => foes.find((f) => f.uid === uid)?.name ?? null;
}

// ---- the engine ------------------------------------------------------------------------------------------------------

/** The player's own steps: a press during their replay ends it; any other replay a press skips. */
const OWN: ReadonlySet<Action["t"]> = new Set(["play", "scryPlace", "chooseCard", "doneChoosing"]);

/**
 * The content hashes of the saves players hold, by variant (null: the pack's own), which `migrateSave` opens on the
 * head's content whatever the head's hash is. The trunk's builds before the join (791f…, 31d4…) kept the map's scenes;
 * the shelf's pinned build (5669…, 2507…) is the join's. What the pool adds to a fight's state is absent in an older
 * fight and read as none (mechanics/types.ts `CourseState`). What would lose a save is a thing it names leaving the
 * pack, and `namesHeld` reads that off the save itself, so the table needs no edit when the content changes.
 * A3 r3 (2026-12-18; LN426): the table was keyed by the head's own hash, so each change of content closed every
 * released save until the table was edited by hand.
 * A4 carry (2026-12-19; ADDENDUM 10 item 1): the hosted build, 36ecdf9d0 (df76…, and efd8… its ring-and-a-half), whose
 * runs opened as another build's content. What it holds that the head holds otherwise is carried below (`benchBehind`,
 * `STOOD`); its saves are test/fixtures/hosted-36ecdf9d0, made with that commit's own code.
 * ADDENDUM-12 part 5 (2026-12-19): the lane's pushed head a87f8dc1b (94bd…, and 9b1e… its ring-and-a-half), whose Trader
 * sold three cards and two keepsakes; a visit saved there keeps the stock it had, and the next visit is the head's. Its
 * saves are test/fixtures/lane-a87f8dc1b, made with that commit's own code.
 * ADDENDUM-15 item 0 (2026-12-20): the hosted pin b5251c643 (9247…, and bad5… its ring-and-a-half). Its content was the
 * head's when it was hosted; the stage's changes to the content move the head's hash, and its saves open through here.
 * Its saves are test/fixtures/hosted-b5251c643, made with that commit's own code.
 * ADDENDUM-15 (2026-12-20): every PLAYABLE head is hosted as soon as it is written, so a head lists its own hashes
 * here before the stage moves its content. The hosted f3793bc54's (0528…, and 023e… its ring-and-a-half; the content
 * of 78954b176, whose Trader stays open until the player leaves): its saves are test/fixtures/hosted-f3793bc54, made at
 * that commit's tree by test/make-saves.test.tsx, which a later head runs to list itself the same way. A save of the
 * head's own hash opens as stored (the shell asks no migration for it), so a head's listing changes nothing until its
 * content moves.
 * ADDENDUM-16 and -17 (2026-12-20): the hosted 0418b3dd1's content was f3793bc54's (0528…, 023e…), already listed.
 * ADDENDUM-18 (2026-12-20): the head eb09ef6e1, whose words name the mountain (239f…, and f9db… its ring-and-a-half);
 * its saves are test/fixtures/hosted-eb09ef6e1.
 * 2026-12-22: the hosted 2e6225981, the first tuning round (d1ac…, and 615f… its ring-and-a-half). One corrected
 * sentence of the Fold's rule moves the hash after it. Its saves are test/fixtures/hosted-2e6225981. The build with
 * the sentence corrected (ebb4…, 048c…) is listed too: its saves are test/fixtures/hosted-41bbb23b6. Hard's foes grow
 * in the pack after these; test/fixtures/hosted-dcf312bf7 holds more saves of the first round's pack (d1ac…, 615f…).
 * The first pack whose foes grow on Hard (e965…, b0a6…), before the King's Great Blow is cut in two: its saves are
 * test/fixtures/hosted-3f5abb6cb.
 * The hosted pack whose King's Great Blow is cut in two on Hard alone (0a5c…, e2f4…): its saves are
 * test/fixtures/hosted-9f7b3f97c.
 * The last pack whose Trader sells her first shelf for gold (bfa2…, e926…; 972c891cb). A visit saved at her stall keeps
 * the cards it had, and she trades for them (core observe.ts).
 */
const RELEASED: readonly (readonly [variant: string | null, hashes: readonly string[]])[] = [
  [null, ["791f722418d71e91", "5669ff00d7cf546b", "df7664bd9e0cf6c9", "94bdbd1cd9a915ad", "92474a15d956e4ff", "05281fa09dac25fc", "239f3722286ff68d", "d1ac30d71588760b", "ebb4e98957cae3d8", "e965080e8569b903", "0a5cbc942eb3e307", "4458fca0446bfda1", "07d4740bbbdc9336", "eb5bd7e38d38419b", "dc4498bacb64a82b", "f4ea6938dd6d56ec", "f8ea50c97e6d107f", "425dcbb21a47dec2", "bfa2a5954ba42957", "f9fda399bc2ab25d", "67901e5635fc02a2", "a12c680d5d2b048d", "4b626f3c1648bc11", "f906a9d1f7a2b3a0", "dff3a726910db4e3", "7fde9445a16f37ae", "525eb8bd5195d6a3", "35bb069a3b10e703", "e3c3d444da0ba2b1", "812bd824e4ad85db", "0f5a1893e8d9c481", "e6a5b300562889fd"]],
  ["ring-and-a-half", ["31d4ef022bec6d89", "25074b7df50055ca", "efd8d8674528b367", "9b1e5a439272e16d", "bad5f37673e16063", "023e4e5f12ddb602", "f9db8be4bc895a3d", "615fbc0f65c93752", "048ca9d63c717e8e", "b0a699f70aa945f5", "e2f454dfb34e7104", "298271c14047a969", "671dc20f485d26de", "23b8b8302a0fca40", "5aad9d1d8abbfa46", "cb98fa3de2d4731c", "69b69f70cd1d2ee2", "a969eeed3ae3aef8", "e926ccd40bddccc4", "ca1c148ce68a10b2", "62dcfdaacdec29e9", "f4ea3bb18ddd41c0", "b494262f636693d4", "7091325eb95e052a", "fa5bd071054f6c74", "f4b5899a99a3883c", "10f8e0210cb06722", "8b99baa67e7b26ac", "e8c86c0d6b7d688b", "0baf86a86ef00f6a", "2f4934367c2138dc", "5d3417bb8922a46d"]],
];

/**
 * The listed hashes of the builds whose map's `bench` stop was Keld's bench, a prize stop: the trunk's before the join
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
export function benchBehind(inner: GameState): void {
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

/** The state each observation was made from, and the what-ifs read off it: a hand comes back to a place it was over. */
const seen = new WeakMap<DelveObs, { readonly state: DelveState; readonly ifs: Map<ActionKey, DelveObs | null> }>();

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
  const made = r === null || !r.ok ? null : { ...o, row: r.state.row, turn: turnOf(gameOf(at.state), r.state.inner, r.state.row, "forecast") };
  at.ifs.set(key, made);
  return made;
}

/**
 * The pages behind the ways on from here that offer cards as they open, each stepped only when it is called: their
 * pictures are drawn before the player goes (offered.tsx). Of the map's stops only Tansy's does, and a reward's choice
 * may go straight on to hers. Nothing is saved or recorded.
 */
export function pagesNext(o: DelveObs): readonly (() => DelveObs | null)[] {
  const s = seen.get(o)?.state;
  if (s === undefined) return [];
  const kinds = gameOf(s).content.map?.kinds, stops = s.inner.run.map?.stops ?? [];
  const offers = ({ action: a }: Legal<Shape>): boolean => {
    if (a.t !== "inner") return false;
    if (a.action.t === "skipCard") return (o.next ?? null) === null;
    const { action } = a, stop = action.t === "travel" ? stops.find((x) => x.id === action.stop) : undefined;
    return stop !== undefined && kinds?.[stop.kind]?.does.does === "fence";
  };
  return o.legal.filter(offers).map((l) => () => {
    const r = stepOf(s, l.action);
    return r.ok ? engine.observe(r.state) : null;
  });
}

/** What an event takes out of the seam: her cards' digs and a Digger's, less what a card finds in it or the Mason's Break shakes loose. */
function seamTakenBy(e: GameEvent, sign: FoeSign | null): number {
  if (sign !== null) return sign.kind === "digs" ? (sign.n ?? 1) : sign.kind === "loosens" ? -(sign.n ?? 0) : 0;
  if (e.e !== "mech" || e.by !== COURSE) return 0;
  return e.ev === "dug" || e.ev === "quiet" ? e.n : e.ev === "seamed" ? -e.n : 0;
}

/** The wall of hers a foe's blow lands on, and whether it cracks or falls (2026-12-22, as asked: "What he does to a wall must be seen on the wall (it cracks or falls there), not only read"). */
function wallStruckBy(e: GameEvent): { readonly uid: number; readonly how: "cracks" | "falls" } | null {
  if (e.e !== "mech" || e.by !== COURSE || (e.ev !== "walled" && e.ev !== "broke" && e.ev !== "flat")) return null;
  const uid = e.about?.card as unknown as number | undefined;
  return uid === undefined ? null : { uid, how: e.ev === "walled" ? "cracks" : "falls" };
}

/** What an event does to the health of a wall of hers: so much more or less, or, for one that lay flat and `stood`, so much in all. */
function wallMendedBy(e: GameEvent): { readonly uid: number; readonly n: number; readonly stood: boolean } | null {
  const uid = e.e === "mech" && e.by === COURSE ? (e.about?.card as unknown as number | undefined) : undefined;
  if (e.e !== "mech" || uid === undefined) return null;
  if (e.ev === "mended" || e.ev === "stood") return { uid, n: e.n, stood: e.ev === "stood" };
  return e.ev === "robbed" || e.ev === "walled" ? { uid, n: -e.n, stood: false } : null;
}

export const engine: Engine<Shape> = {
  // The bench's is SCHEMA * 100 + 1: a save of the chassis's own state, or of the bench's, is not delve's.
  schema: SCHEMA * 100 + 2,
  contentHash: headHash,
  variants: VARIANTS,
  deals: dealTable(game),
  migrateSave(raw, previous, current) {
    const state = raw as DelveState | null;
    // A run with a deal goes on under the head's content, whatever build it was taken on: no build before deals wrote
    // one, so nothing it names is carried but by `namesHeld`.
    const deal = dealNamed(game, state?.inner?.run?.tuning)?.tuning;
    const variant = deal !== undefined && headHash(deal) === current ? deal : RELEASED.find(([v, hashes]) => hashes.includes(previous) && headHash(v) === current)?.[0];
    if (variant === undefined) return null;
    if (state?.inner?.contentHash !== previous || !state.inner.run || !Array.isArray(state.row)) return null;
    if (!namesHeld(gameForRun(game, variant === null ? {} : { tuning: variant }), state.inner)) return null;
    const inner = structuredClone(state.inner);
    if (inner.run.map) delete inner.run.map.scenes;
    if (KELDS_BENCH.has(previous)) benchBehind(inner);
    stoodCarried(inner);
    return { inner: { ...inner, contentHash: current }, row: state.row };
  },
  newRun: (setup, profile) => ({ inner: newRun(game, { seed: seed(setup.seed >>> 0), difficulty: setup.difficulty, profile, ...(setup.variant === null ? {} : { tuning: setup.variant }) }), row: [] }),
  variantOf: (s) => s.inner.run.tuning ?? null,
  observe: (s) => {
    const g = gameOf(s);
    const inner = observe(g, s.inner);
    const turn = turnOf(g, s.inner, s.row);
    const o: DelveObs = { inner, row: s.row, ore: oreOf(s.inner.run.mech?.[COURSE] ?? null), turn, legal: legalOf(inner, s.row, turn), next: nextFight(g, s.inner, inner), paid: paidOf(g, s.inner), ...(hubAtOf(s.inner)?.screen === "reward" ? { heals: healAfterCase(g, s.inner.run) } : {}), ...fellOf(g, s, inner), ...eventOf(g, s), ...kitOf(g, s.inner), ...foesOf(g, s.inner), ...atBossOf(g, s.inner), ...atNextOf(g, s.inner), ...faceOf(g, s.inner) };
    seen.set(o, { state: s, ifs: new Map() });
    return o;
  },
  legal: (o) => o.legal,
  step: (s, key) => {
    const a = actionOf(s, key);
    return a === null ? { ok: false, reason: REFUSED } : stepOf(s, a);
  },
  present: (s) => ({ inner: playerView(s.inner), row: s.row, fired: 0, ore: oreWonIn(s.inner) }),
  // A Work's fires count up as its replay folds them, and its last event, the row cleared, ends the count: the shell keeps
  // the folded view when a replay settles, so a count left standing hid the forecast on every later turn (T7 r1 p1
  // fixer, 2026-12-09: the lookers' worst finding).
  fold: (v, e) => {
    if (e.e === "row") return { ...v, row: e.row, fired: e.card === null ? 0 : v.fired };
    if (e.e === "encounterStarted") {
      const { signs: _signs, worked: _worked, falls: _falls, seam: _seam, walls: _walls, wallHits: _wallHits, health: _health, moves: _moves, ...rest } = v;
      v = rest;
    }
    // A move lost is none: nobody makes it.
    if (e.e === "intent" && e.actor !== null) v = { ...v, moves: { ...v.moves, [e.actor]: e.hesitate ? "" : e.action } };
    if (e.e === "defeated" && e.how === "killed") v = { ...v, falls: { ...v.falls, [e.enemy]: (v.falls?.[e.enemy as unknown as number] ?? 0) + 1 } };
    const wall = wallStruckBy(e as GameEvent);
    if (wall !== null) v = { ...v, walls: { turn: turnIn(v), hit: { ...(v.walls?.turn === turnIn(v) ? v.walls.hit : {}), [wall.uid]: wall.how } } };
    if (e.e === "mech" && e.by === COURSE && e.ev === "wallHits" && e.about?.card !== undefined) {
      const n = v.wallHits?.turn === turnIn(v) ? v.wallHits.n : {}, uid = e.about.card as unknown as number;
      return { ...v, wallHits: { turn: turnIn(v), n: { ...n, [uid]: (n[uid] ?? 0) + 1 }, at: e.about.block ?? null } };
    }
    const mends = wallMendedBy(e as GameEvent);
    if (mends !== null) {
      const by = v.health?.turn === turnIn(v) ? v.health.by : {}, was = by[mends.uid];
      v = { ...v, health: { turn: turnIn(v), by: { ...by, [mends.uid]: mends.stood ? { n: mends.n, stood: true } : { n: (was?.n ?? 0) + mends.n, stood: was?.stood ?? false } } } };
    }
    const sign = signIn(e as GameEvent);
    const out = seamTakenBy(e as GameEvent, sign);
    if (out !== 0) v = { ...v, seam: { turn: turnIn(v), n: (v.seam?.turn === turnIn(v) ? v.seam.n : 0) + out } };
    if (sign !== null) return { ...v, signs: [...(v.signs ?? []).filter((x) => x.turn >= turnIn(v) - 1), { turn: turnIn(v), sign }] };
    if (e.e === "mech" && e.by === COURSE && startsFire(e.ev)) {
      const { worked: _worked, ...on } = v;
      return { ...on, fired: v.fired + 1, ...(v.wallHits === undefined ? {} : { wallHits: { ...v.wallHits, at: null } }) };
    }
    // The Work is over as the hand is let go: the row's own event is the step's last, after the foes have acted and the
    // next turn has started.
    if (e.e === "cardMoved" && e.from === "hand" && e.to === "discard" && v.worked !== turnIn(v)) v = { ...v, worked: turnIn(v) };
    if (e.e === "mech" && e.by === COURSE && oreWonBy(e.ev, e.n) > 0) return { ...v, ore: (v.ore ?? 0) + oreWonBy(e.ev, e.n) };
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
  // The log a player reads says when a turn starts with a rule, not its number (the owner: "I don't want a timer").
  narrate: (log, before, after) => [
    ...narrate(packBlocks(log), before.inner, after.inner, { turns: "rule", foeName: namedIn(log, before, after) }),
    ...rowEvents(log).flatMap((e) => rowLine(e, before) ?? []),
  ],
  own: (a) => a.t === "lay" || a.t === "lift" || a.t === "move" || (a.t === "inner" && OWN.has(a.action.t)),
  // A lay, a lift and a move show nothing hidden; the Work deals the next hand, so it is never taken back.
  undoable: (a) => a.t === "lay" || a.t === "lift" || a.t === "move",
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
    // harness/checks/page/sweep.tsx, draws every card kind from the pack's own fights and rewards).
    enter: (pack) => ({ inner: pack as GameState, row: [] }),
    route: (s, keys) =>
      keys.flatMap((k): ActionKey[] => {
        const row = waits(s.inner) && k.startsWith("endTurn:") ? rowOf(k.slice("endTurn:".length)) : null;
        if (row === null) return [k as ActionKey];
        return [...s.row.map((l) => KEY.lift(l.uid)), ...row.map((l) => KEY.lay(l.uid, l.at)), KEY.work];
      }),
  },
};

