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
// - `gangOf`: the settings between fights and her sources in words (ask T4-settings-client).
// Every refusal is the module's own words: its `problem` for the payload with that one change (mechanics/fall/payload.ts).

import type { EncSim, Game, GameState, Observation } from "../../../packages/core/src/index.ts";
import { createLog, encSim, gameForRun, legalAction, payloadsOf } from "../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { ahead as runAhead } from "../mechanics/fall/ahead.ts";
import { kinBlocks, shownStrikes, strikesAhead } from "../mechanics/fall/block.ts";
import { sourcesLine } from "../mechanics/fall/button.ts";
import { has, powerOf, theHunter, toughnessOf } from "../mechanics/fall/floor.ts";
import { fallView } from "../mechanics/fall/observe.ts";
import { mustSpend } from "../mechanics/fall/payload.ts";
import { fallOf } from "../mechanics/state.ts";
import type { Follower, KinBlock, Order, StrikeRef, Told, Who } from "../mechanics/types.ts";
import { FALL_EV, payloadText } from "../mechanics/types.ts";
import type { After, Ahead, Body, FallPayload, FoeAfter, FollowerAfter, GangView, Held, HuntStrike, Now, OrderChoice, Outcome, PgObs, PgState, StrikeAhead, StrikerAhead, TurnView, Way } from "./shape.tsx";
import { KEY } from "./shape.tsx";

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

const byFollower = (orders: readonly Order[]): Order[] => [...orders].sort((a, b) => a.follower - b.follower);

/** The order a draft gives a follower: one not named waits. */
export function orderOf(d: FallPayload, follower: number): OrderChoice {
  const o = d.orders.find((x) => x.follower === follower);
  if (o === undefined) return { kind: "w" };
  return o.guards === undefined ? { kind: o.kind } : { kind: o.kind, guards: o.guards };
}

export const sameOrder = (a: OrderChoice, b: OrderChoice): boolean => a.kind === b.kind && (a.guards ?? null) === (b.guards ?? null);

/** The draft with one follower's order set (orders by follower, as the payload writes them). */
export function withOrder(d: FallPayload, follower: number, o: OrderChoice): FallPayload {
  return { ...d, orders: byFollower([...d.orders.filter((x) => x.follower !== follower), { follower, ...o }]) };
}

/** The module's refusal of a draft on the fight `es` reads, in its words, or null when it takes it. */
export const problemIn = (es: EncSim, d: FallPayload): string | null => payloadsOf(es.game).problem(es, payloadText(d));

/** How many cards must go to the spent pile if the turn ended on this draft: those that rise come to the hand too. */
export function extraIn(es: EncSim, d: FallPayload): number {
  const s = fallOf(es);
  return s === null ? 0 : mustSpend(es, s, d.orders);
}

/** The `n` cards of the hand the module would give up with none named: the newest first (mechanics/fall/hand.ts `spendExtra`; what rises goes last, so it is never one of them). */
export const newest = (es: EncSim, n: number): number[] => (n <= 0 ? [] : es.enc.piles.hand.slice(-n).map((h) => h.uid as number).reverse());

/**
 * What a follower may be ordered: strike, eat, guard each shown strike, rise (one with Rise), wait; and beside a strike or
 * a meal, each strike it could still guard, for the one that can.
 */
function choicesFor(es: EncSim, d: FallPayload, f: Follower, refs: readonly StrikeRef[], rises: boolean): Way[] {
  const way = (order: OrderChoice): Way => {
    const why = problemIn(es, withOrder(d, f.id, order));
    return { order, key: why === null ? KEY.order(f.id, order) : null, why };
  };
  const both = (["s", "e"] as const).flatMap((kind) => refs.map((guards) => way({ kind, guards }))).filter((w) => w.key !== null);
  return [way({ kind: "s" }), way({ kind: "e" }), ...refs.map((guards) => way({ kind: "g", guards })), ...(rises ? [way({ kind: "r" })] : []), way({ kind: "w" }), ...both];
}

const END_WORDS = { end: "End turn", done: "Done" } as const;

/**
 * END TURN's key and name: the spend step's door while the hand is over its limit and the step is shut, else the pack's
 * end of the draft. On a turn that wins (`won`) no card is asked for: the fight is over before one is missed (Pelagic's
 * screen, 2026-12-22: with YOU WIN on the page, END TURN answered SPEND 2 CARDS).
 */
export function endOf(extra: number, s: Pick<PgState, "spending">, d: FallPayload, why: string | null, won = false): TurnView["end"] {
  if (extra > 0 && !s.spending && !won) return { key: KEY.spendOpen, name: END_WORDS.end, why };
  return { key: KEY.endTurn(d), name: s.spending ? END_WORDS.done : END_WORDS.end, why };
}

/** Whether a turn is won for certain: the hunter dies as it ends, or in the hunt's turn with nothing dark to change it. */
export function winsOf(o: Outcome | null, hunter: number | null): boolean {
  const a = o?.after ?? null;
  const dies = a === null || hunter === null ? null : (a.foes[hunter]?.dies ?? null);
  return a !== null && a.hp > 0 && (dies === "end" || (dies === "hunt" && !a.hidden));
}

/** The turn's controls: the turn view without what is read ahead of END TURN (the kin's blocks, the outcome). */
export type TurnKeys = Omit<TurnView, "outcome" | "blocks">;

/**
 * The turn as the page sets it, without the outcome (`turnOf` adds it; a step reads this alone, so no forecast runs).
 * Null where no turn is offered: off a fight, in the hunt's turn, with a choice open, or with no draft. In the spend step
 * no follower takes a change: only the hand's cards, the way back and DONE.
 */
export function turnKeysOf(inner: GameState, s: Pick<PgState, "draft" | "spending">): TurnKeys | null {
  const d = s.draft;
  if (d === null || !onTurn(inner)) return null;
  const es = quiet(inner);
  const fs = fallOf(es);
  const extra = extraIn(es, d);
  const choices: Record<number, readonly Way[]> = {};
  if (!s.spending && fs !== null) {
    // The shown strikes a guard may stand against, foe by foe from the left.
    const refs = shownStrikes(es).map((x) => x.ref);
    for (const f of [...fs.followers].sort((a, b) => a.joined - b.joined)) choices[f.id] = choicesFor(es, d, f, refs, f.card !== null && has(es, fs, f, "rise"));
  }
  return { draft: d, choices, spend: extra > 0 ? { open: s.spending, extra, marked: d.spend } : null, end: endOf(extra, s, d, problemIn(es, d)) };
}

/**
 * The keys of the client's own the page offers on this turn (`legal` lists them, `step` takes them and no other):
 * - in the spend step, each hand card's mark and the way back;
 * - else every order each follower may take that is not the one it has (the owner, 2026-12-21: a fish is put where it is to
 *   act, so every place it may go is open at once, with no menu before it).
 * END TURN's key is apart (`TurnView.end`): it is the pack's end of the turn, or `spend:open`.
 */
export function turnKeys(t: TurnKeys, hand: readonly number[]): ActionKey[] {
  if (t.spend?.open === true) return [...hand.map((uid) => KEY.spend(uid)), KEY.spendBack];
  const out: ActionKey[] = [];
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
  const es = quiet(inner);
  const view: TurnView = { ...t, blocks: blocksOf(inner, t.draft), outcome, end: endOf(extraIn(es, t.draft), s, t.draft, t.end.why, winsOf(outcome, theHunter(es))) };
  behind.set(view, inner);
  return view;
}

/**
 * The turn as it stands planned, whether or not her controls are offered: the draft, the kin's answer and what END TURN
 * would do. With a look at the deck waiting (`turnOf` null) the fish stay where she put them.
 */
export function planned(inner: GameState, draft: FallPayload | null, t: TurnView | null): PgObs["plan"] {
  if (t !== null) return { draft: t.draft, blocks: t.blocks, outcome: t.outcome };
  if (draft === null || !drafting(inner)) return null;
  return { draft, blocks: blocksOf(inner, draft), outcome: outcomeOf(inner, draft) };
}

/** The pack's state each turn view was read from: what `ahead` asks, and nothing the page can read. */
const behind = new WeakMap<TurnView, GameState>();

const asked = new WeakMap<TurnView, Map<string, Ahead | null>>();

/**
 * The turn if what is held were let go (the owner, 2026-12-21: "defenders draw lines to show their interception
 * intent!"): asked of the engine while it is still in the hand, so every line and number under it is the engine's own.
 * A fish: the turn with that order. A key (a card, an Act, an ink): what it does at once, and the turn planned from
 * there, her fish staying where they are. Null where the engine refuses it, or for a view with no state behind it (one
 * read back from a file).
 */
export function ahead(t: TurnView, held: Held): Ahead | null {
  const inner = behind.get(t);
  if (inner === undefined) return null;
  let memo = asked.get(t);
  if (memo === undefined) asked.set(t, (memo = new Map()));
  const key = held.t === "fish" ? KEY.order(held.follower, held.order) : held.key;
  const was = memo.get(key);
  if (was !== undefined) return was;
  const made = held.t === "fish" ? orderAhead(inner, withOrder(t.draft, held.follower, held.order)) : keyAhead(inner, t.draft, held.key);
  memo.set(key, made);
  return made;
}

function orderAhead(inner: GameState, draft: FallPayload): Ahead | null {
  const outcome = outcomeOf(inner, draft);
  return outcome === null ? null : { draft, blocks: blocksOf(inner, draft), outcome, now: null };
}

function keyAhead(inner: GameState, draft: FallPayload, key: ActionKey): Ahead | null {
  const g = played(inner);
  const action = legalAction(g, inner, key)?.action;
  const a = action === undefined || action.t === "endTurn" ? null : runAhead(g, inner, action);
  if (a === null || a.after.screen.screen !== "encounter") return null;
  const es = quiet(a.after);
  const foes: Now["foes"] = Object.fromEntries(es.enc.enemies.map((e) => [e.uid as number, { hp: e.hp, max: e.maxHp }]));
  const now: Now = { told: a.told, fall: fallView(es, fallOf(es)!), hp: a.after.run.hp, foes, unknown: a.unknown, won: es.enc.outcome === "victory" };
  const next = redraft(draft, a.after);
  return next === null ? { draft, blocks: [], outcome: null, now } : { draft: next, blocks: blocksOf(a.after, next), outcome: outcomeOf(a.after, next), now };
}

// ---- the draft across a step of the pack's --------------------------------------------------------------------------

/**
 * The draft after a step of the pack's, on `inner`: null where no draft lives (off a fight, the hunt's turn). With no
 * draft before (a fight opens), every follower waits. Else each order of `prev` on a follower that still stands and that
 * the module still takes stays, and a follower left with none waits. Nothing is given up: the spend step names that.
 */
export function redraft(prev: FallPayload | null, inner: GameState): FallPayload | null {
  if (!drafting(inner)) return null;
  if (prev === null) return NO_DRAFT;
  const es = quiet(inner);
  const takes = (orders: readonly Order[]): boolean => problemIn(es, { ...NO_DRAFT, orders }) === null;
  return { ...NO_DRAFT, orders: byFollower(prev.orders.filter((o) => takes([o]))) };
}

// ---- what END TURN does ----------------------------------------------------------------------------------------------

/**
 * What ending the turn with this draft does, up to the end of the hunt's turn: the engine's own run of it on a copy, and
 * each figure's numbers read off that. A look at the deck may be waiting: her orders stand all the same. Null off her
 * turn, or where the module refuses the draft.
 */
export function outcomeOf(inner: GameState, draft: FallPayload): Outcome | null {
  if (!drafting(inner) || inner.screen.screen !== "encounter") return null;
  const g = played(inner);
  const at: GameState = { ...inner, screen: { ...inner.screen, enc: { ...inner.screen.enc, pending: null } } };
  const es = quiet(at);
  const s = fallOf(es);
  const a = runAhead(g, at, { t: "endTurn", payload: payloadText(draft) });
  if (a === null || s === null) return null;
  const strikers: Record<number, StrikerAhead> = Object.fromEntries(strikesAhead(es, s, draft.orders).map((x) => [x.striker, x]));
  const read = afterOf(es, a, strikers);
  // A dark strike is all the hunt can hide, and a fight won before its turn has none.
  const hidden = a.blind.length > 0 && a.hunt !== null;
  const late = a.hunt === null ? [] : a.told.slice(a.hunt);
  return {
    told: a.told,
    hunt: a.hunt,
    huntEats: late.reduce((n, t) => n + (t.ev === FALL_EV.huntEats ? t.n : 0), 0),
    pulled: [...new Set(late.flatMap((t) => (t.ev === FALL_EV.guard && fishOf(t.who) !== null && orderOf(draft, fishOf(t.who)!).guards !== t.strike?.ref ? [fishOf(t.who)!] : [])))],
    strikes: shownStrikes(es).map((x): StrikeAhead => {
      const h = read.hunt.find((q) => q.ref === x.ref);
      return { ref: x.ref, foe: x.foe as number, amount: x.amount, flags: x.flags, comes: h !== undefined && h.lands > 0, lands: h?.lands ?? 0, reaches: h?.reaches ?? 0, guards: h?.guards ?? [] };
    }),
    strikers,
    stings: a.stings,
    after: withDoubt(read, hidden, draft, new Set(shownStrikes(es).filter((x) => a.blind.includes(x.foe)).map((x) => x.ref))),
  };
}

/** The figures' numbers with the dark strike's doubt on each it may change: a follower left standing that waits is free, so a Beckon may pull it; one that guards a dark strike takes nobody knows what. */
function withDoubt(a: Omit<After, "hidden">, hidden: boolean, draft: FallPayload, dark: ReadonlySet<StrikeRef>): After {
  if (!hidden) return { ...a, hidden };
  const free = (id: number): boolean => {
    const o = orderOf(draft, id);
    return o.kind === "w" || (o.guards !== undefined && dark.has(o.guards));
  };
  return { ...a, hidden, followers: Object.fromEntries(Object.entries(a.followers).map(([id, x]) => [id, { ...x, doubt: x.dies === null && free(Number(id)) }])) };
}

const fishOf = (who: Who | undefined): number | null => (who !== undefined && "f" in who ? who.f : null);
const foeOf = (who: Who | undefined): number | null => (who !== undefined && "e" in who ? who.e : null);

/** A run of the end of the turn and the hunt's turn: what it tells, where in that the hunt's turn begins, and the state as it ends. */
export type EndRun = { readonly told: readonly Told[]; readonly hunt: number | null; readonly after: GameState };

/**
 * What a run of the turn's end and the hunt's turn does to each figure standing on `now` (shape.tsx `After`), read from
 * what the run tells and the state it leaves: the page's own copy (`outcomeOf`), or the engine's turn on the real state
 * in the proof (test/after.test.tsx).
 */
export function afterOf(now: EncSim, run: EndRun, strikers: Readonly<Record<number, StrikerAhead>>): Omit<After, "hidden"> {
  const then = quiet(run.after);
  const s = fallOf(then)!;
  const hunter = theHunter(now) as number | null;
  const when = (i: number): "end" | "hunt" => (run.hunt !== null && i >= run.hunt ? "hunt" : "end");
  const sum = (who: (t: Told) => boolean, ...evs: readonly Told["ev"][]): number => run.told.reduce((n, t) => n + (evs.includes(t.ev) && who(t) ? t.n : 0), 0);
  const sinks = (who: (t: Told) => boolean): { readonly at: "end" | "hunt"; readonly body: Body | null } | null => {
    const i = run.told.findIndex((t) => t.ev === FALL_EV.sink && who(t));
    return i < 0 ? null : { at: when(i), body: run.told[i]!.was ?? null };
  };
  const won = then.enc.outcome === "victory";

  const followers: Record<number, FollowerAfter> = {};
  for (const { id } of fallOf(now)?.followers ?? []) {
    const its = (t: Told): boolean => fishOf(t.who) === id;
    const sunk = sinks(its);
    const at = s.followers.find((x) => x.id === id);
    const met = run.told.find((t) => its(t) && t.ev === FALL_EV.block && t.foe !== undefined);
    const lands = run.told.find((t) => its(t) && t.ev === FALL_EV.strike);
    const throws = strikers[id]?.parts.reduce((n, p) => n + p.n, 0) ?? 0;
    // On a kin it is all it throws at it; on the hunter, what it takes, but for the blow that fells it, which is thrown whole.
    const strike: FollowerAfter["strike"] = met !== undefined ? { n: throws, at: foeOf(met.foe)! } : lands === undefined ? null : { n: won ? throws : lands.n, at: "h" };
    followers[id] = {
      body: at !== undefined ? { power: powerOf(then, s, at), toughness: toughnessOf(then, s, at) } : sunk?.at === "hunt" && sunk.body !== null ? { power: sunk.body.power, toughness: sunk.body.toughness } : null,
      past: met === undefined ? 0 : sum(its, FALL_EV.strike),
      strike,
      eats: sum(its, FALL_EV.eat, FALL_EV.gulp),
      takes: sum(its, FALL_EV.guard, FALL_EV.hurt),
      dies: sunk?.at ?? null,
      doubt: false,
    };
  }

  const foes: Record<number, FoeAfter> = {};
  for (const x of now.enc.enemies) {
    const uid = x.uid as number;
    const hp = then.enc.enemies.find((y) => y.uid === x.uid)?.hp ?? 0;
    const its = (t: Told): boolean => foeOf(t.who) === uid;
    const rises = run.told.some((t) => t.ev === FALL_EV.second && its(t));
    const dies = uid === hunter ? (won ? (run.hunt === null ? "end" : "hunt") : null) : (sinks(its)?.at ?? null);
    foes[uid] = { loses: rises ? x.hp : Math.max(0, x.hp - hp), hp, dies, eats: sum(its, FALL_EV.huntEats) };
  }

  const hunt = new Map<StrikeRef, HuntStrike>();
  for (const t of run.hunt === null ? [] : run.told.slice(run.hunt)) {
    if (t.strike === undefined) continue;
    const { ref, n } = t.strike;
    const was = hunt.get(ref) ?? { ref, foe: (foeOf(t.foe) ?? foeOf(t.who))!, lands: n, reaches: 0, guards: [] };
    hunt.set(ref, t.ev === FALL_EV.guard ? { ...was, guards: [...was.guards, { follower: fishOf(t.who)!, takes: t.n }] } : t.ev === FALL_EV.reaches ? { ...was, reaches: was.reaches + t.n } : was);
  }
  return { followers, foes, hp: Math.max(0, run.after.run.hp), fall: s.fall, hunt: [...hunt.values()] };
}

/** The page between fights (the board, a reward, the shop): every setting the observation lists with its `now`, and her sources in words. Null in a fight. */
export function gangOf(o: Observation, g: Game = game): GangView | null {
  const s = o.screen;
  if (s.view !== "board" && s.view !== "reward" && s.view !== "fence") return null;
  return { settings: s.settings ?? [], sources: sourcesLine(g, o.run.deck) };
}
