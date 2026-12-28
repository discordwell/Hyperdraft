// The turn as the page sets it (the T7 engine unit, round 1, 2026-12-20; the contract is shape.tsx, the page that
// explains it the run's run/results/T7/r1/p0/architect.md). Pure functions of the pack's state and the draft:
// - the draft's life: `drafting` (Maren's turn in a fight, its end not yet taken), `onTurn` (that, with no choice open,
//   so the turn's controls are offered) and `redraft`, the draft carried across a step of the pack's;
// - `turnOf`: the turn the fight page draws (`TurnView`): each follower's orders with their keys or the module's own
//   refusal, the spend step, END TURN's key and name, and the outcome; `ahead`, the same turn with what is in her hand
//   let go, a fish or a card;
// - `turnKeys`: every key of the client's own the page offers now, and `endOf`, END TURN's. The engine's `legal`
//   and `step` read both, so the page is offered exactly what a step takes;
// - `outcomeOf`: what ending the turn with a draft does, read off the engine's own run of it on a copy (`ahead` of
//   mechanics/fall/ahead.ts), never worked out here (LN2061d, `page.says-true`);
// - `gangOf`: the settings between fights (ask T4-settings-client).
// Every refusal is the module's own words: its `problem` for the payload with that one change (mechanics/fall/payload.ts).

import type { Action, EncSim, EnemyUid, Game, GameState, Observation } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, gameForRun, legalAction, mechHidesIntent, payloadsOf } from "../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { ahead as runAhead, hardAhead, showsNow } from "../mechanics/fall/ahead.ts";
import { kinBlocks, refsOn, strikesAhead, strikesOn, wholeStrikes } from "../mechanics/fall/block.ts";
import { foeRead, has, powerOf, theHunter, toughnessOf } from "../mechanics/fall/floor.ts";
import { partsOf } from "../mechanics/fall/parts.ts";
import type { FallView, FollowerView } from "../mechanics/fall/observe.ts";
import { endOf as endRead, fallView } from "../mechanics/fall/observe.ts";
import { AGAIN, SO_FAR, fallCanPlay, placeless } from "../mechanics/fall/play.ts";
import { deedDone, fightDeeds } from "../mechanics/fall/run.ts";
import { ownHeeds } from "../mechanics/fall/own.ts";
import { goingFirst } from "../mechanics/fall/hand.ts";
import { handThen } from "../mechanics/fall/payload.ts";
import { fallOf, fallRunOf } from "../mechanics/state.ts";
import { wonGrowth } from "../mechanics/fall/state.ts";
import type { ShownStrike } from "../mechanics/fall/block.ts";
import type { Follower, KinBlock, Order, Playing, StrikeRef, Told, Who } from "../mechanics/types.ts";
import { FALL_EV, inPlace, payloadText } from "../mechanics/types.ts";
import type { After, Ahead, Answer, Body, FallPayload, FoeAfter, FoeNow, FollowerAfter, GangView, Held, HerNow, HuntStrike, Now, OrderChoice, Outcome, PgObs, PgState, StrikeAhead, StrikerAhead, TurnView, Way } from "./shape.tsx";
import { KEY, readKey } from "./shape.tsx";

/** The pack as this run plays it (its tuning). */
export const played = (inner: GameState): Game => gameForRun(game, inner.run);

/** The fight on `inner`, read with the log off: nothing a reader runs reaches the state's log. */
export const quiet = (inner: GameState): EncSim => encSim({ game: played(inner), state: inner, log: createLog(false) });

/** The draft lives: Maren's turn in a fight whose end is not yet taken. A choice may be open (a look at the deck). */
export function drafting(inner: GameState): boolean {
  if (inner.screen.screen !== "encounter") return false;
  const enc = inner.screen.enc;
  return enc.phase === "player" && enc.outcome === null;
}

/** The turn's controls are offered: the draft lives and no choice is open. */
export const onTurn = (inner: GameState): boolean => drafting(inner) && inner.screen.screen === "encounter" && inner.screen.enc.pending === null;

/** Whether two states stand in the same fight: a draft carries across a step only then. */
export function sameFight(a: GameState, b: GameState): boolean {
  if (a.screen.screen !== "encounter" || b.screen.screen !== "encounter") return false;
  return a.screen.enc.key === b.screen.enc.key;
}

export const NO_DRAFT: FallPayload = { orders: [], spend: [] };

/** The order a draft gives a follower: one not named waits. */
export function orderOf(d: FallPayload, follower: number): OrderChoice {
  const o = d.orders.find((x) => x.follower === follower);
  if (o === undefined) return { kind: "w" };
  return { kind: o.kind, ...(o.at === undefined ? {} : { at: o.at }), ...(o.guards === undefined ? {} : { guards: o.guards }) };
}

export const sameOrder = (a: OrderChoice, b: OrderChoice): boolean => a.kind === b.kind && (a.guards ?? null) === (b.guards ?? null) && (a.at ?? null) === (b.at ?? null);

/**
 * What a step told a follower, by the order it had before: of one that strikes or eats and still guards, the half that is
 * new, and to wait where a half was only taken from it. Regression (the lead, 2026-12-24): Bosun struck, then guarded
 * besides, and UNDO wore the fin, though its press took the guard back.
 */
export function toldNow(was: OrderChoice, now: OrderChoice): OrderChoice {
  const { guards, ...does } = now;
  const guardsNew = guards !== undefined && guards !== was.guards;
  const doesNew = (now.kind === "s" || now.kind === "e") && (now.kind !== was.kind || now.at !== was.at);
  return guardsNew ? (doesNew ? now : { kind: "g", guards }) : doesNew ? does : { kind: "w" };
}

/**
 * The draft with one follower's order set: put before a strike, it stands behind the guards already there. One that strikes
 * or eats as it did, and has only a shield put or taken back, keeps its turn among those that do the same (Glass Eye: the
 * first to strike is still the first).
 */
export function withOrder(d: FallPayload, follower: number, o: OrderChoice): FallPayload {
  const at = d.orders.findIndex((x) => x.follower === follower), was = d.orders[at];
  const same = was !== undefined && o.kind !== "g" && was.kind === o.kind && was.at === o.at;
  const later = same ? d.orders.slice(at + 1).filter((x) => x.kind === o.kind) : [];
  return { ...d, orders: inPlace([...d.orders.filter((x) => x.follower !== follower && !later.includes(x)), { follower, ...o }, ...later]) };
}

/**
 * The draft with no guard left before a strike that its own orders have taken away: with the striker that would have
 * woken a sleeping hunter called back, the one set to guard against it waits, and one that strikes or eats beside does that.
 */
function settled(es: EncSim, d: FallPayload): FallPayload {
  const s = fallOf(es);
  if (s === null || !ownHeeds(es, s) || d.orders.every((o) => o.guards === undefined)) return d;
  const come = new Set(refsOn(es, s, d.orders));
  return { ...d, orders: d.orders.flatMap((o): readonly Order[] => (o.guards === undefined || come.has(o.guards) ? [o] : o.kind === "g" ? [] : [{ follower: o.follower, kind: o.kind, ...(o.at === undefined ? {} : { at: o.at }) }])) };
}
/** The draft as it stands once this follower has been given this order. */
export const ordered = (inner: GameState, d: FallPayload, follower: number, o: OrderChoice): FallPayload => settled(quiet(inner), withOrder(d, follower, o));

/**
 * The order a follower takes put at a place: the attack zone, the seabed, a strike's lane, and the rest. One that can
 * strike or eat and still guard (Bosun, practised) keeps the one it had when it is given the other. Of the two, home
 * behind Maren takes back the first: its shield stays where it stands, and it is there itself.
 */
export function putAt(t: Pick<TurnView, "draft" | "choices">, follower: number, place: OrderChoice): OrderChoice {
  const now = orderOf(t.draft, follower);
  const acts = (o: OrderChoice): boolean => o.kind === "s" || o.kind === "e";
  const both: OrderChoice | null = place.kind === "g" && acts(now) ? { ...now, guards: place.guards! } : place.kind === "w" && acts(now) && now.guards !== undefined ? { kind: "g", guards: now.guards } : acts(place) && place.guards === undefined && now.guards !== undefined ? { ...place, guards: now.guards } : null;
  return both !== null && (t.choices[follower] ?? []).some((w) => w.key !== null && sameOrder(w.order, both)) ? both : place;
}

/** The module's refusal of a draft on the fight `es` reads, in its words, or null when it takes it. */
export const problemIn = (es: EncSim, d: FallPayload): string | null => payloadsOf(es.game).problem(es, payloadText(d));

/** Her hand's cards by their numbers, the oldest first. */
export const handUids = (es: EncSim): number[] => es.enc.piles.hand.map((h) => h.uid as number);

/** The cards of her hand that go as the turn with this draft ends, in the engine's order, null for one nobody has seen: read off the turn played out, so the cards it draws count. */
function goesOf(es: EncSim, d: FallPayload): { readonly goes: readonly (number | null)[]; readonly comes: readonly (number | null)[] } {
  const s = fallOf(es);
  if (s === null) return { goes: [], comes: [] };
  const { extra, comes } = handThen(es, s, d.orders);
  return { goes: goingFirst<number | null>([...handUids(es), ...comes], d.spend).slice(0, extra), comes };
}
/** Those of them the page can name. */
export const goesByName = (es: EncSim, d: FallPayload): readonly number[] => goesOf(es, d).goes.filter((c) => c !== null);

/**
 * The spend step of the turn with this draft, or null where nothing goes. The owner, 2026-12-23: "It's like the game is
 * choosing for me instead of doing things to me." So no card is marked but those she named, and what the engine would
 * take of her cards by itself is only counted: she has to name that many more.
 */
export function spendOf(es: EncSim, d: FallPayload, open: boolean): TurnView["spend"] {
  const { goes, comes } = goesOf(es, d);
  if (goes.length === 0) return null;
  return { open, extra: goes.length, marked: open ? d.spend : [], short: goes.filter((c) => c !== null && !d.spend.includes(c)).length, comes };
}

/** The cards named once one is pressed in the spend step: one named is let back, any other is named, and past as many as must go it takes the place of the first. */
export const pressed = (now: NonNullable<TurnView["spend"]>, card: number): number[] => (now.marked.includes(card) ? now.marked.filter((c) => c !== card) : [...now.marked, card].slice(-now.extra));

/**
 * What a follower may be ordered: strike, or strike this part of the hunter where it is several bodies, eat, guard each
 * shown strike, wait; and beside a strike or a meal, each strike it could still guard, for the one that can.
 */
function choicesFor(es: EncSim, d: FallPayload, f: Follower, refs: readonly StrikeRef[]): Way[] {
  const way = (order: OrderChoice): Way => {
    const why = problemIn(es, withOrder(d, f.id, order));
    return { order, key: why === null ? KEY.order(f.id, order) : null, why };
  };
  const parts = partsOf(es, fallOf(es)!).map((e): OrderChoice => ({ kind: "s", at: e.uid as number }));
  const both = [{ kind: "s" }, ...parts, { kind: "e" }].flatMap((o) => refs.map((guards) => way({ ...(o as OrderChoice), guards }))).filter((w) => w.key !== null);
  return [way({ kind: "s" }), ...parts.map(way), way({ kind: "e" }), ...refs.map((guards) => way({ kind: "g", guards })), way({ kind: "w" }), ...both];
}

/**
 * Where the Dazzles on the hunter lie with this draft, and the strikes one may be moved to. The first is the one that leaves
 * when she only says where one is to go: one she has not put anywhere, of the weakest strike.
 */
function lightsOf(shown: readonly ShownStrike[], put: readonly StrikeRef[]): TurnView["lights"] {
  const his = shown.filter((x) => typeof x.ref === "string" && x.hidden !== true);
  const lit = his.filter((x) => x.lit).sort((a, b) => put.indexOf(a.ref) - put.indexOf(b.ref) || a.amount - b.amount);
  return { lit: lit.map((x) => x.ref), may: lit.length === 0 ? [] : his.flatMap((x) => (x.lit ? [] : [x.ref])) };
}
/** The key that moves a Dazzle to a strike, from another it lies on, or null where there is none to move. All of them stay where they are seen from then on. */
export function lightKey({ lights }: Pick<TurnView, "lights">, to: StrikeRef, from: StrikeRef | undefined = lights.lit[0]): ActionKey | null {
  return from === undefined || !lights.lit.includes(from) || !lights.may.includes(to) ? null : KEY.light([...lights.lit.filter((x) => x !== from), to]);
}

/** The draft as END TURN says it: with where each Dazzle on the hunter lies, by her or not. One that says nothing of a Dazzle there is an earlier build's (earlier.ts). */
export const endDraft = ({ draft, lights }: Pick<TurnView, "draft" | "lights">): FallPayload => (lights.lit.length === 0 ? draft : { ...draft, light: lights.lit });

const END_WORDS = { end: "End turn", done: "Done" } as const;

/**
 * END TURN's key and name: the spend step's door while the hand is over its limit and the step is shut, else the pack's
 * end of the draft, which the step takes once she has named as many as must go. On a turn that wins (`won`) no card is asked for: the fight is over before one is missed (Pelagic's
 * screen, 2026-12-22: with YOU WIN on the page, END TURN answered SPEND 2 CARDS).
 */
export function endOf(spend: TurnView["spend"], s: Pick<PgState, "spending">, d: FallPayload, why: string | null, won = false): TurnView["end"] {
  if (spend !== null && !s.spending && !won) return { key: KEY.spendOpen, name: END_WORDS.end, why };
  const asks = s.spending && spend !== null && spend.short > 0 ? `Pick ${spend.short} ${spend.marked.length > 0 ? "more " : ""}${spend.short === 1 ? "card" : "cards"} to spend.` : null;
  return { key: KEY.endTurn(d), name: s.spending ? END_WORDS.done : END_WORDS.end, why: why ?? asks };
}

/** Whether a turn is won for certain: the hunter dies as it ends, or in the hunt's turn with nothing dark to change it. */
export function winsOf(o: Pick<Outcome, "after"> | null, hunter: number | null): boolean {
  const a = o?.after ?? null;
  const dies = a === null || hunter === null ? null : (a.foes[hunter]?.dies ?? null);
  return a !== null && a.hp > 0 && (dies === "end" || (dies === "hunt" && !a.hidden));
}

/** The turn's controls: the turn view without what is read ahead of END TURN (the kin's blocks, the outcome). */
export type TurnKeys = Omit<TurnView, "outcome" | "blocks">;

/**
 * The turn as the page sets it, without the outcome (`turnOf` adds it; a step reads this alone, so a forecast runs only
 * where a Dazzle may be moved).
 * Null where no turn is offered: off a fight, in the hunt's turn, with a choice open, or with no draft. In the spend step
 * no follower takes a change: only the hand's cards, the way back and DONE.
 */
export function turnKeysOf(inner: GameState, s: Pick<PgState, "draft" | "spending">): TurnKeys | null {
  const d = s.draft;
  if (d === null || !onTurn(inner)) return null;
  const es = quiet(inner);
  const fs = fallOf(es);
  const spend = spendOf(es, d, s.spending);
  const choices: Record<number, readonly Way[]> = {};
  // The strikes a guard may stand against as the draft has them come, foe by foe from the left.
  const shown = fs === null ? [] : strikesOn(es, fs, d.orders, d.light);
  let lights = lightsOf(shown, d.light ?? []);
  if (s.spending) lights = { ...lights, may: [] };
  if (!s.spending && fs !== null) {
    const refs = shown.map((x) => x.ref);
    // None is moved to a strike that misses, nor to one that will not come and has no number to press (the hunter dies or is held as the turn ends).
    if (lights.may.length > 0) {
      const come = new Set(outcomeOf(inner, d)?.strikes.flatMap((x) => (x.comes && x.amount > 0 ? [x.ref] : [])));
      lights = { ...lights, may: lights.may.filter((ref) => come.has(ref)) };
    }
    for (const f of [...fs.followers].sort((a, b) => a.joined - b.joined)) choices[f.id] = choicesFor(es, d, f, refs);
  }
  return { draft: d, choices, lights, spend, end: endOf(spend, s, endDraft({ draft: d, lights }), problemIn(es, d)) };
}

/**
 * The keys of the client's own the page offers on this turn (`legal` lists them, `step` takes them and no other):
 * - in the spend step, each hand card's mark and the way back;
 * - else a Dazzle on the hunter moved from a strike it lies on to any other, and every order each follower may take that is not the one it has (the owner, 2026-12-21: a fish is put where it is to
 *   act, so every place it may go is open at once, with no menu before it).
 * END TURN's key is apart (`TurnView.end`): it is the pack's end of the turn, or `spend:open`.
 */
export function turnKeys(t: TurnKeys, hand: readonly number[]): ActionKey[] {
  if (t.spend?.open === true) return [...[...hand, ...t.spend.comes].flatMap((uid) => (uid === null ? [] : [KEY.spend(uid)])), KEY.spendBack];
  const out: ActionKey[] = [...new Set(t.lights.may.flatMap((to) => t.lights.lit.flatMap((from) => lightKey(t, to, from) ?? [])))];
  for (const [id, ways] of Object.entries(t.choices).map(([k, v]) => [Number(k), v] as const)) {
    const now = orderOf(t.draft, id);
    for (const w of ways) if (w.key !== null && !sameOrder(w.order, now)) out.push(w.key);
  }
  return out;
}

/** The kin's answer to a draft: who blocks whom, and why (mechanics/fall/block.ts `kinBlocks`, a pure reading of its orders). */
export function blocksOf(inner: GameState, draft: FallPayload): readonly KinBlock[] {
  const es = quiet(inner);
  const s = fallOf(es);
  return s === null ? [] : kinBlocks(es, s, draft.orders);
}

/** The turn the fight page draws: `turnKeysOf`, the kin's answer to the draft, and the draft's outcome. */
export function turnOf(inner: GameState, s: Pick<PgState, "draft" | "spending">): TurnView | null {
  const t = turnKeysOf(inner, s);
  if (t === null) return null;
  const outcome = outcomeOf(inner, t.draft);
  const view: TurnView = { ...t, blocks: blocksOf(inner, t.draft), outcome, end: endOf(t.spend, s, endDraft(t), t.end.why, winsOf(outcome, theHunter(quiet(inner)))) };
  behind.set(view, inner);
  return view;
}

/**
 * The turn as it stands planned, whether or not her controls are offered: the draft, the kin's answer and what END TURN
 * would do. With a look at the deck waiting (`turnOf` null) the fish stay where she put them.
 */
export function planned(inner: GameState, draft: FallPayload | null, t: TurnView | null): PgObs["plan"] {
  if (t !== null) return { draft: t.draft, blocks: t.blocks, outcome: t.outcome, hard: hardOf(inner) };
  if (draft === null || !drafting(inner)) return null;
  return { draft, blocks: blocksOf(inner, draft), outcome: outcomeOf(inner, draft), hard: hardOf(inner) };
}

/** Of each state once: an order changes nothing of it. */
const hards = new WeakMap<GameState, readonly number[]>();
function hardOf(inner: GameState): readonly number[] {
  const was = hards.get(inner) ?? hardAhead(played(inner), inner);
  hards.set(inner, was);
  return was;
}

/** The pack's state each turn view was read from: what `ahead` asks, and nothing the page can read. */
const behind = new WeakMap<TurnView, GameState>();

const asked = new WeakMap<TurnView, Map<string, Ahead | null>>();

/**
 * The turn if what is held were let go (the owner, 2026-12-21: "defenders draw lines to show their interception
 * intent!"): asked of the engine while it is still in the hand, so every line and number under it is the engine's own.
 * A fish: the turn with that order; a Dazzle over a strike: the turn with it there. A key (a card, an Act, an ink): what it does at once, and the turn planned from
 * there, her fish staying where they are. Null where the engine refuses it, or for a view with no state behind it (one
 * read back from a file).
 */
export function ahead(t: TurnView, held: Held): Ahead | null {
  const inner = behind.get(t);
  if (inner === undefined) return null;
  let memo = asked.get(t);
  if (memo === undefined) asked.set(t, (memo = new Map()));
  const key = held.t === "fish" ? KEY.order(held.follower, held.order) : held.key;
  const light = readKey(key);
  const soFar = held.t === "key" && held.soFar === true;
  const guards = held.t === "key" ? (held.guards ?? null) : null;
  const id = soFar ? `so far ${key}` : guards === null ? key : `${key} before ${guards}`;
  const was = memo.get(id);
  if (was !== undefined) return was;
  const made = held.t === "fish" ? orderAhead(inner, ordered(inner, t.draft, held.follower, held.order)) : light?.t === "light" ? orderAhead(inner, { ...t.draft, light: light.on }) : keyAhead(soFar ? tellingInk(inner, 1) : inner, t.draft, held.key, guards);
  memo.set(id, made);
  return made;
}

/** What a card in the hand would make of each it may go to, and the hunt's strikes that would come for less. */
export type Offer = { readonly bodies: ReadonlyMap<number, Body>; readonly less: ReadonlySet<StrikeRef> };
const offers = new WeakMap<TurnView, Map<string, Offer>>();
/** Each of these plays made on a copy, `keys` by the follower it goes to: what it alone would have then. */
export function offerOf(t: TurnView, keys: ReadonlyMap<number, ActionKey>): Offer | null {
  const inner = behind.get(t);
  if (inner === undefined) return null;
  const g = played(inner);
  const id = [...keys.values()].join(" ");
  const had = offers.get(t) ?? new Map<string, Offer>();
  offers.set(t, had);
  const was = had.get(id);
  if (was !== undefined) return was;
  const amounts = (es: EncSim): ReadonlyMap<StrikeRef, number> => new Map(strikesOn(es, fallOf(es)!, [], []).map((x) => [x.ref, x.amount]));
  const now = amounts(quiet(inner));
  const bodies = new Map<number, Body>();
  const less = new Set<StrikeRef>();
  for (const [who, key] of keys) {
    const action = legalAction(g, inner, key)?.action;
    const after = action === undefined ? null : quiet(runAhead(g, inner, action)?.after ?? inner);
    const f = after === null ? undefined : fallOf(after)?.followers.find((x) => x.id === who);
    if (after === null || f === undefined) continue;
    bodies.set(who, { power: powerOf(after, fallOf(after)!, f), toughness: toughnessOf(after, fallOf(after)!, f) - f.damage });
    for (const [ref, n] of amounts(after)) if (n < (now.get(ref) ?? 0)) less.add(ref);
  }
  const made = { bodies, less };
  had.set(id, made);
  return made;
}

const repeats = new WeakMap<TurnView, Map<string, boolean>>();
/**
 * Whether a trick does anything more where it happens again: this play of it made on two copies of the fight, once and
 * twice. No Vacancy closes a place once; the second time finds it shut.
 */
export function doesAgain(t: TurnView, key: ActionKey): boolean {
  const inner = behind.get(t);
  if (inner === undefined) return true;
  const had = repeats.get(t) ?? new Map<string, boolean>();
  repeats.set(t, had);
  const was = had.get(key);
  if (was !== undefined) return was;
  const g = played(inner);
  const comes = (more: number): string | null => {
    const at = cloneState(inner);
    fallOf(quiet(at))!.flags[AGAIN] = more;
    const action = legalAction(g, at, key)?.action;
    return action === undefined ? null : JSON.stringify(runAhead(g, at, action)?.after ?? null);
  };
  const made = comes(1) !== comes(0);
  had.set(key, made);
  return made;
}

/** A copy of the fight on which an ink may be asked for before it has all it takes (mechanics/fall/play.ts `SO_FAR`). */
function tellingInk(inner: GameState, as: 1 | 2): GameState {
  const at = cloneState(inner);
  fallOf(quiet(at))!.flags[SO_FAR] = as;
  return at;
}

/**
 * Whether the last card of an ink would do nothing now: the same ink made on two copies, with what that card does and
 * without. The one thing told of the hunter itself is what its strikes come to: a light on one that does not strike is on
 * it, and nothing comes of it. Never said while a foe's move is dark, for that would say what it is.
 */
export function idleInk(t: TurnView, soFar: ActionKey): boolean {
  const inner = behind.get(t);
  if (inner === undefined || unreadBy(inner).length > 0) return false;
  const id = `idle ${soFar}`;
  const had = repeats.get(t) ?? new Map<string, boolean>();
  repeats.set(t, had);
  const was = had.get(id);
  if (was !== undefined) return was;
  const g = played(inner);
  const comes = (as: 1 | 2): string | null => {
    const at = tellingInk(inner, as);
    const action = legalAction(g, at, soFar)?.action;
    const after = action === undefined ? undefined : runAhead(g, at, action)?.after;
    if (after === undefined) return null;
    const es = quiet(after);
    const s = fallOf(es)!;
    const his = theHunter(es);
    const strikes = strikesOn(es, s, [], []).map((x) => [x.ref, x.amount]);
    return JSON.stringify([standing(after, his), strikes, s.followers.length, endsAs(inner, t.draft, after)]);
  };
  const [does, not] = [comes(1), comes(2)];
  const made = does !== null && does === not;
  had.set(id, made);
  return made;
}

/** Whom the card just played brought to her floor. */
const joinedBy = (was: GameState, is: GameState, action: Action): number | undefined =>
  action.t !== "play" ? undefined : fallOf(quiet(is))?.followers.find((f) => f.card === (action.card as number) && fallOf(quiet(was))?.followers.some((x) => x.id === f.id) !== true)?.id;

const guarded = new WeakMap<TurnView, Map<ActionKey, readonly StrikeRef[]>>();
/** The strikes that whoever this play brings may guard at once: the module's own rule, asked of the state the play leaves. */
export function guardsOf(t: TurnView, key: ActionKey): readonly StrikeRef[] {
  const inner = behind.get(t);
  if (inner === undefined) return [];
  const memo = guarded.get(t) ?? new Map<ActionKey, readonly StrikeRef[]>();
  guarded.set(t, memo);
  const was = memo.get(key);
  if (was !== undefined) return was;
  const g = played(inner), action = legalAction(g, inner, key)?.action, after = action === undefined ? undefined : runAhead(g, inner, action)?.after;
  const es = after === undefined ? null : quiet(after), fs = es === null ? null : fallOf(es), id = after === undefined ? undefined : joinedBy(inner, after, action!);
  const refs = es === null || fs === null || id === undefined ? [] : strikesOn(es, fs, [], []).flatMap(({ ref }) => (problemIn(es, { ...NO_DRAFT, orders: [{ follower: id, kind: "g", guards: ref }] }) === null ? [ref] : []));
  memo.set(key, refs);
  return refs;
}

function orderAhead(inner: GameState, draft: FallPayload): Ahead | null {
  const outcome = outcomeOf(inner, draft);
  return outcome === null ? null : { draft, blocks: blocksOf(inner, draft), outcome, now: null, doubt: false, verdict: verdictOf(outcome, theHunter(quiet(inner))) };
}

function keyAhead(inner: GameState, draft: FallPayload, key: ActionKey, guards: StrikeRef | null = null): Ahead | null {
  const g = played(inner);
  const action = legalAction(g, inner, key)?.action;
  const a = action === undefined || action.t === "endTurn" ? null : runAhead(g, inner, action);
  if (a === null || a.after.screen.screen !== "encounter") return null;
  const { after, waits } = seated(a.after);
  const now = nowOf(inner, { ...a, after, waits }, action?.t === "play" ? (action.card as number) : null);
  const joins = guards === null ? undefined : joinedBy(inner, after, action!);
  const kept = redraft(draft, after), next = kept === null || joins === undefined ? kept : ordered(after, kept, joins, { kind: "g", guards: guards! });
  // A light she only holds has shown her nothing yet. Regression (the player of 2026-12-22): Lanternfish held over the
  // floor gave her exact life after a dark hunter's turn, and back in the hand it cost nothing to have looked.
  const outcome = next === null ? null : outcomeOf(after, next, unreadBy(inner));
  // What hangs on a card nobody has seen is found by playing it on with others on top of the deck, her look answered:
  // there is doubt only where the turn then ends otherwise. Regression (the player of 2026-12-22): Down They Go, which
  // draws and then burns food, put a "−?" on her life with nothing hidden.
  const doubt = a.others().some((o) => standing(o.after) !== standing(a.after) && endsAs(inner, draft, o.after) !== endsAs(inner, draft, a.after));
  const verdict = now.won ? "wins" : verdictOf(outcome, theHunter(quiet(after)));
  return next === null ? { draft, blocks: [], outcome: null, now, doubt, verdict } : { draft: next, blocks: blocksOf(after, next), outcome, now, doubt, verdict };
}
/** The fight as an ink so far leaves it, without those who have no place yet, and what they are. */
function seated(is: GameState): { readonly after: GameState; readonly waits: readonly string[] } {
  if (fallOf(quiet(is))?.flags[SO_FAR] === undefined) return { after: is, waits: [] };
  const after = cloneState(is), es = quiet(after);
  return { after, waits: placeless(es, fallOf(es)!) };
}

/** The fight's numbers as a key leaves them, to compare two of them; `but`: a foe whose marks are left out. */
function standing(inner: GameState, but: number | null = null): string {
  const es = quiet(inner);
  const s = fallOf(es)!;
  return JSON.stringify([es.enc.outcome, es.run.hp, s.fall, s.mana, es.enc.enemies.map((e) => [e.uid, e.hp, (e.uid as number) === but ? null : s.foes[String(e.uid)]]), s.followers.map((f) => [f.id, powerOf(es, s, f), toughnessOf(es, s, f) - f.damage, f.stung, f.tapped])]);
}
/** What END TURN then makes of Maren, the foes and the food, to compare, `draft` set on the fight a key has left. */
function endsAs(was: GameState, draft: FallPayload, inner: GameState): string {
  const next = redraft(draft, inner);
  const a = next === null ? null : outcomeOf(inner, next, unreadBy(was))?.after;
  return JSON.stringify([quiet(inner).enc.outcome, a?.hp, a?.foes, a?.fall]);
}

/** The foes whose move is dark to her on this state. */
export const unreadBy = (inner: GameState): readonly EnemyUid[] => {
  const es = quiet(inner);
  return es.enc.enemies.filter((e) => mechHidesIntent(es, e.uid)).map((e) => e.uid);
};

/** Her health on a state of the fight; where that is won, with what her floor gives her back as it closes, after the last blow (an arm of hers). */
function healthOf(after: GameState): number {
  if (quiet(after).enc.outcome !== "victory") return Math.max(0, after.run.hp);
  const closed = quiet(cloneState(after));
  wonGrowth(closed, fallOf(closed)!, fallRunOf(closed.run).grown);
  return closed.run.hp;
}

/** What the turn comes to, where it ends the fight. */
export function verdictOf(o: Outcome | null, hunter: number | null): "wins" | "dies" | null {
  if (o === null) return null;
  if (o.after.hp === 0) return "dies";
  return hunter !== null && o.after.foes[hunter]?.dies != null ? "wins" : null;
}

/** What a key has done at once, figure by figure, read from what the run told and the two states (shape.tsx `Now`). */
function nowOf(inner: GameState, a: { readonly told: readonly Told[]; readonly after: GameState; readonly waits: Now["waits"]; readonly unknown: Now["unknown"] }, card: number | null): Now {
  const was = quiet(inner);
  const es = quiet(a.after);
  const [s0, s1] = [fallOf(was)!, fallOf(es)!];
  const { told } = a;
  const about = (who: (x: Who) => number | null, id: number, ev: Told["ev"]): readonly Told[] => told.filter((t) => t.ev === ev && t.who !== undefined && who(t.who) === id);
  const mine = (w: Who): number | null => ("f" in w ? w.f : null);
  const theirs = (w: Who): number | null => ("e" in w ? w.e : null);

  const before = new Map(s0.followers.map((f) => [f.id, f]));
  const comes = told.flatMap((t) => (t.ev === FALL_EV.join && t.who !== undefined && "f" in t.who && !before.has(t.who.f) ? [t.who.f] : []));
  const hers: Record<number, HerNow> = {};
  for (const id of new Set([...before.keys(), ...comes])) {
    const at = s1.followers.find((f) => f.id === id);
    const f0 = before.get(id);
    const [sunk] = about(mine, id, FALL_EV.sink);
    const [left] = about(mine, id, FALL_EV.leave);
    // Aboard another it is no body of its own: its host says it. While some wait for a place, one that would sink for the last of them is not told.
    if (at === undefined && f0 === undefined && (a.waits.length > 0 || (sunk === undefined && left === undefined))) continue;
    const last = sunk?.was ?? left?.was ?? about(mine, id, FALL_EV.join)[0]?.was;
    const body: Body = at !== undefined ? { power: powerOf(es, s1, at), toughness: toughnessOf(es, s1, at) - at.damage } : last !== undefined ? { power: last.power, toughness: last.toughness } : f0 !== undefined ? { power: powerOf(was, s0, f0), toughness: toughnessOf(was, s0, f0) - f0.damage } : { power: 0, toughness: 0 };
    hers[id] = {
      id,
      fate: at !== undefined ? (f0 === undefined ? "joins" : "stays") : sunk !== undefined ? "sinks" : "leaves",
      fresh: f0 === undefined,
      room: about(mine, id, FALL_EV.room).length > 0,
      kind: at?.key ?? f0?.key ?? last?.key ?? "",
      body,
      grows: about(mine, id, FALL_EV.grow).reduce((n, t) => n + t.n, 0),
    };
  }

  const foes: Record<number, FoeNow> = {};
  for (const e of was.enc.enemies) {
    const uid = e.uid as number;
    const then = es.enc.enemies.find((x) => x.uid === e.uid);
    const [m0, m1] = [s0.foes[String(uid)], s1.foes[String(uid)]];
    foes[uid] = {
      hp: then?.hp ?? 0,
      max: then?.maxHp ?? e.maxHp,
      loses: about(theirs, uid, FALL_EV.second).length > 0 ? e.hp : Math.max(0, e.hp - (then?.hp ?? 0)),
      sinks: about(theirs, uid, FALL_EV.sink).length > 0,
      gone: then === undefined,
      marks: { stung: Math.max(0, (m1?.stung ?? 0) - (m0?.stung ?? 0)), dazzled: (m1?.dazzled ?? 0) > (m0?.dazzled ?? 0) },
    };
  }

  const [h0, h1] = [was.enc.piles.hand.map((h) => h.uid as number), es.enc.piles.hand.map((h) => h.uid as number)];
  const known = seenBefore(was.enc.piles, a.unknown.draws);
  const view = fallView(es, s1);
  const fall: FallView = { ...view, hand: view.hand.filter((h) => known(h.card)) };
  return {
    told,
    fall,
    hp: healthOf(a.after),
    hers,
    foes,
    hand: { in: h1.filter((c) => !h0.includes(c) && known(c)), out: h0.filter((c) => !h1.includes(c) && c !== card) },
    plays: es.enc.piles.hand.flatMap((h) => (known(h.uid as number) && fallCanPlay(es, s1, h.uid) === null ? [h.uid as number] : [])),
    waits: a.waits,
    unknown: a.unknown,
    won: es.enc.outcome === "victory",
  };
}

/** Whether a card in her hand after `draws` cards came off the deck is one she can know: not one that lay unseen, nor one of the spent pile where the draw had to shuffle it in. */
function seenBefore(piles: EncSim["enc"]["piles"], draws: number): (card: number) => boolean {
  const hidden = new Set([...piles.unseen, ...(draws > piles.unseen.length ? piles.discard : [])].map(Number));
  return (card) => !hidden.has(card);
}

// ---- the draft across a step of the pack's --------------------------------------------------------------------------

/**
 * The draft after a step of the pack's, on `inner`: null where no draft lives (off a fight, the hunt's turn). With no
 * draft before (a fight opens), every follower waits. Else each order of `prev` on a follower that still stands and that
 * the module still takes stays, and a follower left with none waits; one that strikes or eats and can guard no more, or whose
 * strike to guard is gone, does the one alone. A Dazzle she has put on a strike stays there while the module takes it and that strike hits at all. Nothing
 * is given up: the spend step names that.
 *
 * A Dazzle comes down where it saves her the most as her guards stand, and there it stays till she moves it: her orders do not. Regression (a
 * stranger, 2026-12-24): the half jumped from the strike of 11 to that of 9 as Mirrorbelly was put before it, and she would have died.
 */
export function redraft(prev: FallPayload | null, inner: GameState): FallPayload | null {
  if (!drafting(inner)) return null;
  const es = quiet(inner);
  if (prev === null) return withLights(es, NO_DRAFT);
  const takes = (orders: readonly Order[]): boolean => problemIn(es, { ...NO_DRAFT, orders }) === null;
  const left = (o: Order): readonly Order[] => (takes([o]) ? [o] : o.at !== undefined ? left({ follower: o.follower, kind: o.kind, ...(o.guards === undefined ? {} : { guards: o.guards }) }) : o.guards !== undefined && o.kind !== "g" ? left({ follower: o.follower, kind: o.kind }) : []);
  const fs = fallOf(es), misses = new Set(fs === null ? [] : wholeStrikes(es, fs).flatMap((x) => (x.hidden !== true && x.amount === 0 ? [x.ref] : [])));
  const light = (prev.light ?? []).filter((ref) => !misses.has(ref)).reduce<readonly StrikeRef[]>((on, ref) => (problemIn(es, { ...NO_DRAFT, light: [...on, ref] }) === null ? [...on, ref] : on), []);
  return withLights(es, settled(es, { ...NO_DRAFT, orders: inPlace(prev.orders.flatMap(left)), ...(light.length === 0 ? {} : { light }) }));
}

/** The draft with each Dazzle on the hunter said to lie where it lies now. */
function withLights(es: EncSim, d: FallPayload): FallPayload {
  const fs = fallOf(es), hunter = theHunter(es);
  if (fs === null || hunter === null || foeRead(fs, hunter).dazzled === 0) return d;
  const { lit } = lightsOf(strikesOn(es, fs, d.orders, d.light), d.light ?? []);
  return lit.length === 0 ? d : { ...d, light: lit };
}

/**
 * The draft her next turn begins with, on that turn's fight: her orders outlast the turn (a Dazzle lies on a strike of the one that ended), but each that its
 * follower would now die of is let go: it comes home and waits,
 * and dies there only where she sends it again. Regression (Pelagic's screen, 2026-12-22): a Rockfish that had struck the
 * hunter opened the next turn held by a kin and dying, and END TURN alone would have killed it. One let go frees the kin
 * that held it, so the rest are read again. A turn that wins as it stands is left as it stands.
 */
export function goesOn(prev: FallPayload | null, inner: GameState): FallPayload | null {
  let now = redraft(prev === null ? null : { ...NO_DRAFT, orders: prev.orders }, inner);
  for (;;) {
    if (now === null || now.orders.length === 0) return now;
    const end = runOut(inner, now);
    if (winsOf(end, theHunter(quiet(inner)))) return now;
    const dies = Object.entries(end?.after.followers ?? {}).flatMap(([id, f]) => (f.dies === null ? [] : [Number(id)]));
    const left: Order[] = now.orders.filter((o) => o.kind === "w" || !dies.includes(o.follower));
    if (left.length === now.orders.length) return now;
    now = { ...now, orders: left };
  }
}

// ---- what END TURN does ----------------------------------------------------------------------------------------------

/**
 * What ending the turn with this draft does, up to the end of the hunt's turn: the engine's own run of it on a copy, and
 * each figure's numbers read off that. A look at the deck may be waiting: her orders stand all the same. Null off her
 * turn, or where the module refuses the draft. `unread`: foes dark to her still, on a state she only looks ahead to.
 */
export function outcomeOf(inner: GameState, draft: FallPayload, unread: readonly EnemyUid[] = []): Outcome | null {
  const run = runOut(inner, draft, unread);
  if (run === null) return null;
  const { a, es, s, s1, strikers, after } = run;
  // Where the turn is the end of her, the strikes that would come after the one that fells her are said too.
  const whole = a.whole === null ? run.read : afterOf(es, a.whole, strikers);
  const end = endRead(es, a);
  const late = a.hunt === null ? [] : a.told.slice(a.hunt);
  const then = quiet(a.after);
  const had = new Set(s.followers.flatMap((f) => [f.id, ...f.guests.map((g) => g.id)]));
  const comes = new Set(s1.followers.filter((f) => !had.has(f.id)).map((f) => f.id));
  // One of a pack that goes for the hunter, or for nobody, does not come at her, whoever guards against it.
  const others = new Set((end?.pack ?? []).filter((x) => !x.her).map((x) => x.foe));
  return {
    told: a.told,
    hunt: a.hunt,
    huntEats: a.told.reduce((n, t) => n + (t.ev === FALL_EV.huntEats ? t.n : 0), 0),
    pulled: [...new Set(late.flatMap((t) => (t.ev === FALL_EV.guard && fishOf(t.who) !== null && orderOf(draft, fishOf(t.who)!).guards !== t.strike?.ref ? [fishOf(t.who)!] : [])))],
    joins: [...(comes.size === 0 ? [] : fallView(then, s1).followers.filter((f) => comes.has(f.id))), ...backOf(a)],
    strikes: strikesOn(es, s, draft.orders, draft.light).flatMap((x) => (!unread.includes(x.foe) ? [x] : x.ref === "h" ? [{ ref: x.ref, foe: x.foe, amount: 0, flags: [] }] : [])).map((x): StrikeAhead => {
      const h = whole.hunt.find((q) => q.ref === x.ref);
      return { ref: x.ref, foe: x.foe as number, amount: x.amount, flags: x.flags, comes: h !== undefined && h.lands > 0 && !others.has(x.foe as number), lands: others.has(x.foe as number) ? 0 : (h?.lands ?? 0), reaches: h?.reaches ?? 0, bites: h?.bites ?? null, guards: h?.guards ?? [], answers: h?.answers ?? [], brings: h?.brings ?? 0, lit: x.lit === true };
    }),
    strikers,
    stings: a.stings,
    ring: a.ring,
    own: end?.own ?? null,
    swallows: end?.swallows ?? [],
    crosses: a.told.flatMap((t) => {
      const [from, to] = t.ev === FALL_EV.arrives ? [fishOf(t.foe), foeOf(t.who)] : [null, null];
      const k = from === null ? undefined : fallView(then, s1).kin.find((x) => x.uid === to);
      return k === undefined ? [] : [{ follower: from!, body: k.now }];
    }),
    enters: end?.enters ?? [],
    meals: end?.meals ?? [],
    steals: end?.steals ?? null,
    pack: end?.pack ?? [],
    arrivals: end?.arrivals ?? [],
    eats: end?.eats ?? [],
    reaches: end?.reaches ?? 0,
    bait: end?.bait ?? NO_BAIT,
    mana: a.mana,
    next: nextOf(a, draft),
    after: atDawn(after, theHunter(es) as number | null, a.dawn),
  };
}

/** The end of the turn with this draft, run on a copy, and what it leaves of her, hers and the hunt. */
function runOut(inner: GameState, draft: FallPayload, unread: readonly EnemyUid[] = []) {
  if (!drafting(inner) || inner.screen.screen !== "encounter") return null;
  const at: GameState = { ...inner, screen: { ...inner.screen, enc: { ...inner.screen.enc, pending: null } } };
  const es = quiet(at);
  const s = fallOf(es);
  const a = runAhead(played(inner), at, { t: "endTurn", payload: payloadText(draft) }, unread);
  if (a === null || s === null) return null;
  const strikers: Record<number, StrikerAhead> = Object.fromEntries(strikesAhead(es, s, draft.orders).map((x) => [x.striker, x]));
  const read = afterOf(es, a, strikers);
  // A dark strike is all the hunt can hide, and a fight won before its turn has none.
  const hidden = a.blind.length > 0 && a.hunt !== null;
  const s1 = fallOf(quiet(a.after))!;
  return { a, es, s, s1, strikers, read, after: withDoubt(read, hidden, new Set(s1.followers.filter((f) => !f.tapped).map((f) => f.id))) };
}

/**
 * The hunt's strikes as her next turn begins: what hers were told goes on into it (`goesOn`), and a hunter that heeds that
 * strikes by it. Regression (a player, 2026-12-28): Carmine's stood there as 15, 14 and 8 and came as 11, 10 and 4, for
 * four of hers went on eating.
 */
function nextOf(a: Pick<Playing<GameState>, "starts" | "next"> & { readonly blind: readonly number[] }, draft: FallPayload): Outcome["next"] {
  if (a.starts === null || a.next.length === 0) return a.next;
  const es = quiet(a.starts), s = fallOf(es)!;
  return ownHeeds(es, s) ? showsNow(es, s, a.blind, goesOn(draft, a.starts)?.orders) : a.next;
}

/**
 * The same with what the hunter loses as her next turn starts, before she can do anything. Regression (a player, 2026-12-28): "137 to 83" was
 * foretold and he stood at 25, for Bit of Amber let Moray join again as the turn began, and her joining had the shark strike.
 */
function atDawn(after: After, hunter: number | null, n: number): After {
  const h = hunter === null ? undefined : after.foes[hunter];
  return h === undefined || h.dies !== null || n === 0 ? after : { ...after, foes: { ...after.foes, [hunter!]: { ...h, loses: h.loses + n, hp: Math.max(0, h.hp - n) } } };
}

const NO_BAIT: Outcome["bait"] = { each: 0, comes: 0 };

/** Who joins her as her next turn starts, as each then stands. */
function backOf({ starts, back }: Pick<Playing<GameState>, "starts" | "back">): readonly FollowerView[] {
  if (starts === null || back.length === 0) return [];
  const es = quiet(starts);
  return fallView(es, fallOf(es)!).followers.filter((f) => back.includes(f.id));
}

/** The figures' numbers with the dark strike's doubt on each it may change: a Beckon pulls an untapped follower whatever it was put to do, so each one left standing untapped (`awake`) wears it, a guard too; and so does one that sinks in the hunt's turn, which guarded: pulled before another strike it may live. */
function withDoubt(a: Omit<After, "hidden">, hidden: boolean, awake: ReadonlySet<number>): After {
  if (!hidden) return { ...a, hidden };
  return { ...a, hidden, followers: Object.fromEntries(Object.entries(a.followers).map(([id, x]) => [id, { ...x, doubt: x.dies === "hunt" || awake.has(Number(id)) }])) };
}

const fishOf = (who: Who | undefined): number | null => (who !== undefined && "f" in who ? who.f : null);
const foeOf = (who: Who | undefined): number | null => (who !== undefined && "e" in who ? who.e : null);

/** What one of hers does by a line of its own or another's of hers, where that is a strike or a wound of itself. */
function answerIn(t: Told): Answer | null {
  const follower = fishOf(t.who);
  if (follower === null || t.cause?.by !== "follower") return null;
  if (t.ev === FALL_EV.strike || t.ev === FALL_EV.blow) return { follower, does: "strikes", n: t.n };
  if (t.ev === FALL_EV.unfound) return { follower, does: "strikes", n: 0 };
  return t.ev === FALL_EV.hurt && t.cause.id === follower ? { follower, does: "hit", n: t.n } : null;
}

/** A run of the end of the turn and the hunt's turn: what it tells, where in that the hunt's turn begins, and the state as it ends. */
export type EndRun = { readonly told: readonly Told[]; readonly drawn?: readonly number[]; readonly hunt: number | null; readonly after: GameState };

/**
 * What a run of the turn's end and the hunt's turn does to each figure standing on `now` (shape.tsx `After`), read from
 * what the run tells and the state it leaves: the page's own copy (`outcomeOf`), or the engine's turn on the real state
 * in the proof (test/foretold.test.tsx).
 */
export function afterOf(now: EncSim, run: EndRun, strikers: Readonly<Record<number, StrikerAhead>>): Omit<After, "hidden"> {
  const then = quiet(run.after);
  const s = fallOf(then)!;
  const hunter = theHunter(now) as number | null;
  const when = (i: number): "end" | "hunt" => (run.hunt !== null && i >= run.hunt ? "hunt" : "end");
  const sum = (who: (t: Told) => boolean, ...evs: readonly Told["ev"][]): number => run.told.reduce((n, t) => n + (evs.includes(t.ev) && who(t) ? t.n : 0), 0);
  // What the hunter swallows, or holds in its mouth, has not sunk, and stands there no more either.
  const sinks = (who: (t: Told) => boolean): { readonly at: "end" | "hunt"; readonly body: Body | null } | null => {
    const i = run.told.findIndex((t) => (t.ev === FALL_EV.sink || t.ev === FALL_EV.swallowed || t.ev === FALL_EV.mouth) && who(t));
    return i < 0 ? null : { at: when(i), body: run.told[i]!.was ?? null };
  };
  const won = then.enc.outcome === "victory";

  const followers: Record<number, FollowerAfter> = {};
  for (const { id } of fallOf(now)?.followers ?? []) {
    const its = (t: Told): boolean => fishOf(t.who) === id;
    const sunk = sinks(its);
    const at = s.followers.find((x) => x.id === id);
    const met = run.told.find((t) => its(t) && t.ev === FALL_EV.block && t.foe !== undefined);
    const throws = strikers[id]?.parts.reduce((n, p) => n + p.n, 0) ?? null;
    // Each blow on a kin, and each strike on the hunter that is not the rest of one, is a strike of its own. A guard's blow back in the hunt's turn is none.
    const lands = run.told.slice(0, run.hunt ?? run.told.length).reduce<{ n: number; at: number | "h"; past: number }[]>((all, t) => {
      if (!its(t) || (t.ev !== FALL_EV.blow && t.ev !== FALL_EV.strike)) return all;
      const last = all.at(-1);
      if (t.past === true && last !== undefined) last.past += t.n;
      else all.push({ n: t.n, at: t.ev === FALL_EV.blow ? foeOf(t.foe)! : "h", past: 0 });
      return all;
    }, []);
    const first = lands[0];
    // On a kin it is all it throws at it; on the hunter, what it takes, but for the blow that fells it, which is thrown whole.
    const strike: FollowerAfter["strike"] = met !== undefined ? { n: throws ?? first?.n ?? 0, at: foeOf(met.foe)! } : first === undefined ? null : { n: won ? (throws ?? first.n) : first.n, at: first.at };
    followers[id] = {
      body: at !== undefined ? { power: powerOf(then, s, at), toughness: toughnessOf(then, s, at) } : sunk?.at === "hunt" && sunk.body !== null ? { power: sunk.body.power, toughness: sunk.body.toughness } : null,
      past: lands.reduce((n, x) => n + x.past, 0),
      strike,
      lands,
      eats: sum(its, FALL_EV.eat, FALL_EV.gulp),
      takes: sum(its, FALL_EV.guard, FALL_EV.hurt, FALL_EV.bitten),
      dies: sunk?.at ?? null,
      doubt: false,
    };
  }

  const foes: Record<number, FoeAfter> = {};
  for (const x of now.enc.enemies) {
    const uid = x.uid as number;
    const its = (t: Told): boolean => foeOf(t.who) === uid;
    // One that swims away by its own rule goes with the health it has left, and stands on that state no more.
    const away = run.told.some((t) => (t.ev === FALL_EV.away || t.ev === FALL_EV.air) && its(t));
    const hp = away ? Math.max(1, x.hp - sum((t) => foeOf(t.foe) === uid || its(t), FALL_EV.strike, FALL_EV.stung)) : (then.enc.enemies.find((y) => y.uid === x.uid)?.hp ?? 0);
    const rises = run.told.some((t) => t.ev === FALL_EV.second && its(t));
    // The last body of a hunter of several falls as the hunt is won, and nothing is told of it.
    const dies = uid !== hunter && !(won && hp === 0) ? (sinks(its)?.at ?? null) : !won ? null : (sinks(its)?.at ?? (run.hunt === null ? "end" : "hunt"));
    foes[uid] = { loses: rises ? x.hp : Math.max(0, x.hp - hp), hp, dies, eats: sum(its, FALL_EV.huntEats) };
  }

  const hunt = new Map<StrikeRef, HuntStrike>();
  // The strike that reached Maren last: what hers do of themselves before the next one comes, they do because of it.
  let felt: StrikeRef | null = null;
  for (const [i, t] of run.hunt === null ? [] : run.told.slice(run.hunt).entries()) {
    if (t.strike === undefined) {
      const answer = felt === null ? null : answerIn(t);
      const by = felt === null ? undefined : hunt.get(felt);
      if (answer !== null && by !== undefined) hunt.set(by.ref, { ...by, answers: [...by.answers, answer] });
      continue;
    }
    felt = t.ev === FALL_EV.reaches ? t.strike.ref : null;
    const upTo = run.told.findIndex((x, j) => j > run.hunt! + i && x.strike !== undefined);
    const brings = felt === null ? 0 : (run.drawn ?? []).filter((j) => j > run.hunt! + i && (upTo < 0 || j <= upTo)).length;
    const { ref, n } = t.strike;
    const was = hunt.get(ref) ?? { ref, foe: (foeOf(t.foe) ?? foeOf(t.who))!, lands: n, reaches: 0, bites: null, guards: [], answers: [], brings: 0 };
    hunt.set(ref, t.ev === FALL_EV.bitten ? { ...was, bites: fishOf(t.who) } : t.ev === FALL_EV.guard ? { ...was, guards: [...was.guards, { follower: fishOf(t.who)!, takes: t.n }] } : t.ev === FALL_EV.reaches ? { ...was, reaches: was.reaches + t.n, brings: was.brings + brings } : was);
  }
  return { followers, foes, hp: healthOf(run.after), fall: s.fall, deeds: fightDeeds(then).map((d) => deedDone(then, s, d)), hunt: [...hunt.values()] };
}

/** The page between fights (the board, a reward, the shop): every setting the observation lists with its `now`. Null in a fight. */
export function gangOf(o: Observation): GangView | null {
  const s = o.screen;
  if (s.view !== "board" && s.view !== "reward" && s.view !== "fence") return null;
  return { settings: s.settings ?? [] };
}
