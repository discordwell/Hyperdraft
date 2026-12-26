// What a player cannot see, and a sample of the state with all of it drawn
// again. Kept next to the state types so a new hidden field is hidden here or
// nowhere: a bot that plans on samples (packages/sim) then cannot read it.
//
// Hidden: the run seed and forced rolls (rule 129), and with them the next
// turn's misses and dead symbols (rules 166-168), rolled from the seed only as
// that turn's cards are drawn, so a sample rolls its own; the order of the unseen
// draw pile (rules 85-90), and every pick the screen does not show: each
// enemy's intent under hideIntents (V34f), the pick under a Hesitate a card
// made (rule 56), and a pick of an action that never does anything (a Scene's
// Quiet), which the screen shows as no intent. An action that would do
// nothing now is shown, with its numbers 0 (rule 155), so its pick is known.
// Everything else in GameState is on the screen; so is what would stop a hidden move (engine/answer.ts), and a sample's
// pick is one that the same thing stops.

import type { Game } from "../rules.ts";
import type { EncSim, EventLog } from "../rules.ts";
import type { CardInstance, GameState, PatternCursor, ShownIntent } from "../state.ts";
import type { PatternDef } from "../content.ts";
import type { ActionId, Brand, CardUid, EnemyUid, Seed } from "../ids.ts";
import { seed } from "../ids.ts";
import type { EventBlock, GameEvent, LogEntry } from "../events.ts";
import type { Observation } from "../observe.ts";
import type { View } from "../view.ts";
import { projectView } from "../view.ts";
import type { MechanicId } from "../mechanic.ts";
import type { IntentActor } from "../rng-keys.ts";
import { rngKeys } from "../rng-keys.ts";
import { hash32, shuffled } from "../rng.ts";
import { answerOf } from "./answer.ts";
import { cloneState } from "./clone.ts";
import { blowsToCome } from "./enemy-turn.ts";
import { createLog } from "./log.ts";
import { caseDef, encSim, enemyDef } from "./lookup.ts";
import { HESITATE, aboutToAttack, aboutToSwing, intentHidden, moveFor } from "./intents.ts";
import { forecastTurn } from "./forecast.ts";

/**
 * The seed of the copies the screen plays forward (the forecast, a hand card's
 * numbers): a public one, so a draw or a shuffle there reads nothing hidden.
 */
export const SCREEN_SEED: Seed = seed(0);

/** The `ev` of the module event that says a rule came to something the player finds out only by doing it. */
const FOUND_OUT = "foundOut";

/** For a rule on a copy played `ahead`: what happens here depends on something the player does not know yet, so the screen says so. `tried`: how many symbols are tried there. */
export function foundOutLater(es: { readonly log: EventLog }, by: MechanicId, tried = 0): void {
  es.log.emit({ e: "mech", by, ev: FOUND_OUT, n: tried });
}

export const isFoundOut = (e: GameEvent): e is Extract<GameEvent, { readonly e: "mech" }> & { readonly ev: typeof FOUND_OUT } => e.e === "mech" && e.ev === FOUND_OUT;

/** How many draws a sample makes for an intent the screen shows as nothing, looking for one that shows nothing too. */
const NOTHING_TRIES = 16;

/**
 * A copy of `state` with every hidden part drawn again from `sampleSeed`: the
 * seed becomes it, forced rolls go, the unseen pile is a seeded shuffle of its
 * uids in ascending order (so the true order cannot leak through), and every
 * pick the screen does not show is rolled again from its pattern, "never
 * twice in a row" reading the pick before it (PatternCursor.prevPick). A pick
 * under a Hesitate stays a Hesitate; a pick the screen shows as no intent is
 * drawn again until it shows none too, as the screen says.
 */
export function publicSample(game: Game, state: GameState, sampleSeed: Seed): GameState {
  const s = cloneState(state, game);
  redrawPiles(s, sampleSeed);
  if (s.screen.screen !== "encounter") return s;
  const enc = s.screen.enc;
  const es = encSim({ game, state: s, log: createLog(false) });
  // What the screen shows, read before any pick changes; the forecast reads nothing hidden.
  const shown = forecastTurn(es);
  // A case with every step filled that is still open waits for somebody's blow, whoever's it is: so it does in the sample.
  const waits = blowsToCome(es);
  for (const e of enc.enemies) {
    if (e.intent === null) continue;
    const plain = !intentHidden(es, e.uid) && !e.intent.hesitate;
    if (plain && shown.enemies.get(e.uid)?.shown === true) continue;
    // A plain intent that is not shown never does anything: its redraw must show nothing too, and be no blow that a room holds
    // back for now (Lindauer's after a scry), for a card may ask whether he is about to attack.
    const asks = JSON.stringify(answerOf(es, e));
    const nothing = (): boolean => !aboutToAttack(es, e) && forecastTurn(es).enemies.get(e.uid)?.shown !== true;
    redraw(es, { actor: "enemy", uid: e.uid }, enemyDef(game.content, e.enemy).pattern, e.cursor, () => (!plain || nothing()) && JSON.stringify(answerOf(es, e)) === asks);
  }
  if (waits && !blowsToCome(es)) supposeHidden(game, s, 0);
  // The Scene's intent is never hidden and never Hesitates (rule 49), so only an action that never does anything hides it.
  const pattern = caseDef(game.content, enc.caseId).scene.pattern;
  if (enc.scene.intent !== null && pattern !== null && !shown.scene.shown) redraw(es, { actor: "scene" }, pattern, enc.scene.cursor, () => !forecastTurn(es).scene.shown);
  return s;
}

const hiddenMovers = (es: EncSim) => es.enc.enemies.filter((e) => e.intent !== null && intentHidden(es, e.uid));

/** How many ways `supposeHidden` can lay the moves the player does not see: none where he sees them all. */
export function waysHidden(game: Game, s: GameState): number {
  if (s.screen.screen !== "encounter") return 0;
  const es = encSim({ game, state: s, log: createLog(false) });
  const n = hiddenMovers(es).length;
  return n === 0 ? 0 : blowsToCome(es) ? n + 1 : 2;
}

/**
 * The moves the player does not see, as unlike the other ways as they can be: in the first everybody who has one takes up a
 * blow, in the second a move that is none, as far as his pattern has one that the same thing stops (with blows alone, or none,
 * another than the first). A case that waits for a blow (`blowsToCome`) has somebody swing in every way: after the first, each
 * of them alone in turn. What comes the same in every way does not hang on a hidden move, so it may be told.
 */
export function supposeHidden(game: Game, s: GameState, way: number): void {
  if (s.screen.screen !== "encounter") return;
  const es = encSim({ game, state: s, log: createLog(false) });
  const waits = blowsToCome(es);
  hiddenMovers(es).forEach((e, i) => {
    const was = e.intent!, asks = JSON.stringify(answerOf(es, e));
    const swings = way === 0 || (waits && i === way - 1);
    const can = enemyDef(game.content, e.enemy).pattern.actions.map((a): ShownIntent => ({ action: a.id, hesitate: was.hesitate })).filter((x) => {
      e.intent = x;
      return JSON.stringify(answerOf(es, e)) === asks;
    });
    const blow = (x: ShownIntent): boolean => {
      e.intent = x;
      return aboutToSwing(es, e);
    };
    const [first] = [...can.filter(blow), ...can];
    e.intent = (swings ? first : (can.find((x) => !blow(x)) ?? can.findLast((x) => x !== first))) ?? was;
  });
  if (waits && way > 0 && !blowsToCome(es)) supposeHidden(game, s, 0);
}

/**
 * Rolls the actor's shown intent again: its cursor steps back over the pick
 * and the pattern picks anew, trying other draws until the sample's screen shows
 * what the player's does (`same`): nothing (rule 155), or the same answer to a hidden move. A pattern
 * with no such draw is not where the intent came from: a room rule gave it, and
 * it stays.
 */
function redraw(es: EncSim, actor: IntentActor, pattern: PatternDef, cursor: PatternCursor, same: () => boolean): void {
  if (cursor.taken === 0) return;
  const set = (intent: ShownIntent) => {
    if (actor.actor === "scene") es.enc.scene.intent = intent;
    else {
      const e = es.enc.enemies.find((x) => x.uid === actor.uid);
      if (e !== undefined) e.intent = intent;
    }
  };
  const hesitate = actor.actor === "enemy" && es.enc.enemies.find((x) => x.uid === actor.uid)?.intent?.hesitate === true;
  const was = { ...cursor }, given = actor.actor === "scene" ? es.enc.scene.intent : es.enc.enemies.find((x) => x.uid === actor.uid)?.intent;
  const before = { taken: cursor.taken - 1, lastPick: cursor.prevPick, prevPick: cursor.prevPick };
  // A move that comes by its place in the order comes again at every try: one try says what sixteen would.
  const rolled = cursor.first !== undefined || (pattern.opener[before.taken] === undefined && pattern.then.kind !== "cycle");
  for (let k = 0; k < (rolled ? NOTHING_TRIES : 1); k++) {
    Object.assign(cursor, before);
    const at: EncSim = k === 0 ? es : { ...es, run: { ...es.run, seed: seed(hash32(es.run.seed, rngKeys.sampleIntent(), k)) } };
    set({ action: moveFor(at, actor, pattern, cursor, es.enc.turn), hesitate });
    if (same()) return;
  }
  Object.assign(cursor, was);
  if (given !== undefined && given !== null) set(given);
}

// ---------------------------------------------------------------------------
// What a client may show (DESIGN 2.6): step's events and the View carry the
// engine's whole record, the unseen order and hidden picks included, for the
// Tier 0 fold, the examples and the fire census. A client and a narration
// show only these.

/** A step's events as a player may see them: the output of `playerEvents`, the only events a client may show or animate. */
export type PlayerEvents = Brand<readonly EventBlock[], "PlayerEvents">;

/**
 * The events of one step as the player may see them, given the observations
 * before and after it. A shuffle names its cards in uid order, not the order
 * it dealt (rules 19, 95). An intent event is kept only as the last word on
 * that actor's intent and only when the later screen shows that very intent:
 * none under hideIntents (V34f), none for a pick the screen shows as no
 * intent (an action that never does anything), none for an encounter that has ended. A Hesitate names Hesitate,
 * not the pick under it, and appears only when the screen's intent changed.
 * Everything else is on the screen and passes unchanged.
 */
export function playerEvents(events: readonly EventBlock[], before: Observation, after: Observation): PlayerEvents {
  const flat: GameEvent[] = [];
  const walk = (entries: readonly LogEntry[]) => {
    for (const x of entries) if ("block" in x) walk(x.children);
    else flat.push(x);
  };
  walk(events);
  const lastEnd = flat.findLastIndex((e) => e.e === "encounterEnded");
  const started = flat.some((e) => e.e === "encounterStarted");
  const lastIntent = new Map<string, number>();
  flat.forEach((e, i) => {
    if (e.e === "intent") lastIntent.set(actorKey(e.actor), i);
  });
  const shownAfter = shownIntents(after);
  const shownBefore = started ? new Map<string, string>() : shownIntents(before);
  const keep = new Map<GameEvent, GameEvent>();
  flat.forEach((e, i) => {
    if (e.e !== "intent" || i < lastEnd || lastIntent.get(actorKey(e.actor)) !== i) return;
    const seen: GameEvent = e.hesitate ? { ...e, action: HESITATE.id } : e;
    const key = actorKey(e.actor);
    const now = shownAfter.get(key);
    if (now === undefined || now !== intentKey(seen)) return;
    if (e.hesitate && shownBefore.get(key) === now) return;
    keep.set(e, seen);
  });
  const redact = (entries: readonly LogEntry[]): LogEntry[] =>
    entries.flatMap((x): LogEntry[] => {
      if ("block" in x) return [{ ...x, children: redact(x.children) }];
      if (x.e === "shuffled") return [{ ...x, order: [...x.order].sort((a, b) => a - b) }];
      if (x.e === "intent") {
        const seen = keep.get(x);
        return seen === undefined ? [] : [seen];
      }
      return [x];
    });
  return redact(events) as readonly EventBlock[] as PlayerEvents;
}

const actorKey = (actor: EnemyUid | null): string => (actor === null ? "scene" : `e${actor}`);
const intentKey = (i: { readonly action: ActionId; readonly hesitate: boolean }): string => `${i.action}${i.hesitate ? "/hesitate" : ""}`;

/** Each actor's intent as the screen shows it, by actor; an actor with no shown intent is absent. */
function shownIntents(obs: Observation): Map<string, string> {
  const out = new Map<string, string>();
  const s = obs.screen;
  if (s.view !== "encounter") return out;
  for (const e of s.enemies) if (e.intent !== null) out.set(actorKey(e.uid), intentKey(e.intent));
  if (s.scene.intent !== null) out.set("scene", intentKey(s.scene.intent));
  return out;
}

/**
 * The View as a player may hold it: the unseen pile as its cards in uid
 * order, since its order is hidden. A client folds `playerEvents` into it:
 * foldEvents(playerView(old), playerEvents(...)) equals playerView(new).
 */
export function playerView(state: GameState): View {
  const v = projectView(state);
  return v.encounter === null ? v : { ...v, encounter: { ...v.encounter, unseen: [...v.encounter.unseen].sort((a, b) => a - b) } };
}

/**
 * The hidden parts of a state's piles and rolls, drawn again in place from
 * `sampleSeed`: the seed itself, the forced rolls, and the unseen pile's order
 * (a seeded shuffle of its uids in ascending order, so the true order cannot
 * leak through). The screen's forecast plays on such a copy too, drawn from SCREEN_SEED; that one is marked `ahead`, so a
 * rule that keeps something from the player leaves it unanswered there instead of guessing.
 */
export function redrawPiles(s: GameState, sampleSeed: Seed): void {
  s.run = { ...s.run, seed: sampleSeed, forced: {}, ...(sampleSeed === SCREEN_SEED ? { ahead: true } : {}) };
  if (s.screen.screen !== "encounter") return;
  const piles = s.screen.enc.piles;
  piles.unseen = shuffled(sampleSeed, rngKeys.sampleUnseen(), [...piles.unseen].sort((a, b) => a - b));
}

/** What makes two cards nobody has seen alike, for `redrawOtherwise`: by default the card and its tier. */
export type UnseenKind = (card: CardInstance) => string;
const byCard: UnseenKind = (c) => `${c.card} ${c.tier}`;

/** The kinds of card among these, in an order that says nothing of how they lie. */
function kindsOf(s: GameState, uids: readonly CardUid[], kind: UnseenKind): readonly (readonly CardUid[])[] {
  const of = new Map<string, CardUid[]>();
  for (const uid of [...uids].sort((a, b) => a - b)) {
    const k = kind(s.run.deck[uid]!);
    of.set(k, [...(of.get(k) ?? []), uid]);
  }
  return [...of].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, those]) => those);
}

/** With no more than this left of the unseen cards, what is drawn in a turn may reach the spent ones, shuffled in again. */
const NEAR_THE_END = 5;
/** The kinds among the cards nobody has seen, and among the spent ones where they may be dealt again this turn. */
function kindsUnseen(s: GameState, kind: UnseenKind): { readonly unseen: readonly (readonly CardUid[])[]; readonly spent: readonly (readonly CardUid[])[] } {
  if (s.screen.screen !== "encounter") return { unseen: [], spent: [] };
  const { unseen, discard } = s.screen.enc.piles;
  return { unseen: kindsOf(s, unseen, kind), spent: unseen.length > NEAR_THE_END ? [] : kindsOf(s, discard, kind) };
}

/** How many ways `redrawOtherwise` can deal the unseen cards: once mixed and once with all of each kind on top, and never fewer than three. */
export function waysUnseen(s: GameState, kind: UnseenKind = byCard): number {
  const { unseen, spent } = kindsUnseen(s, kind);
  return Math.max(3, unseen.length + 1, spent.length + 1);
}

/**
 * These cards in way 0 mixed, one of each kind in turn; in every other way all of one kind first, and the rest so after them.
 * The mixed one begins with the last kind, so as many ways as there are kinds have each of them on top once. With one kind
 * alone the cards themselves take turns on top.
 */
function laid(kinds: readonly (readonly CardUid[])[], way: number): CardUid[] {
  if (kinds.length < 2) {
    const [only = []] = kinds, top = way % Math.max(1, only.length);
    return [...only.slice(top), ...only.slice(0, top)];
  }
  const all = way % (kinds.length + 1);
  const inTurn = kinds.map((_, i) => kinds[(all + kinds.length - 1 + i) % kinds.length]!);
  const first = all === 0 ? [] : inTurn.shift()!;
  return [...first, ...Array.from({ length: Math.max(...inTurn.map((k) => k.length)) }, (_, i) => inTurn.flatMap((k) => k.slice(i, i + 1))).flat()];
}

/**
 * `redrawPiles`, with the unseen cards as unlike the other ways as they can lie (`laid`): mixed, and with all of each kind on
 * top; and the spent ones so too, where they may be dealt again before the turn is over. What comes
 * the same in every way does not hang on a card nobody has seen, so it may be told; what a seeded shuffle or two have in
 * common may only be likely. Regression (2026-12-24): with two cards spent and none to draw, three seeds dealt the same one
 * first, and the page said what The Other Mr. Sloane would do with it; and the Croupier's bill hangs on the card after it.
 * Regression (2026-12-25): mixed in every way, a draw of two from two kinds left was one of each each time, and told as sure.
 */
export function redrawOtherwise(s: GameState, way: number, kind: UnseenKind = byCard): void {
  const { unseen, spent } = kindsUnseen(s, kind);
  redrawPiles(s, seed(way + 1));
  if (s.screen.screen !== "encounter") return;
  const { enc } = s.screen;
  enc.piles.unseen = laid(unseen, way);
  if (spent.length > 0) s.run = { ...s.run, forced: { [rngKeys.shuffle(enc.key, enc.shuffles + 1)]: { forced: "first", uids: laid(spent, way) } } };
}

/** What several ways it could go have in common, in order: what is sure of them all. */
export function inCommon(ways: readonly (readonly string[])[]): readonly string[] {
  return ways.reduce((a, b) => {
    const n = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) n[i]![j] = a[i] === b[j] ? n[i + 1]![j + 1]! + 1 : Math.max(n[i + 1]![j]!, n[i]![j + 1]!);
    const out: string[] = [];
    for (let i = 0, j = 0; i < a.length && j < b.length; ) {
      if (a[i] === b[j]) {
        out.push(a[i++]!);
        j++;
      } else if (n[i + 1]![j]! >= n[i]![j + 1]!) i++;
      else j++;
    }
    return out;
  });
}
