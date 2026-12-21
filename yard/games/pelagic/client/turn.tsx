// The turn as the page sets it (the T7 engine unit, round 1, 2026-12-20; the contract is shape.tsx, the page that
// explains it the run's run/results/T7/r1/p0/architect.md). Pure functions of the pack's state and the draft:
// - the draft's life: `drafting` (Maren's turn in a fight, its end not yet taken) and `onTurn` (that, with no choice
//   open, so the turn's controls are offered);
// - `turnOf`: the turn the fight page draws (`TurnView`): each follower's orders with their keys or the module's own
//   refusal, the ink and the Bite with theirs, the spend step, END TURN's key and name, and the outcome;
// - `turnKeys`: every key of the client's own the page offers now, and `endOf`, END TURN's. The engine's `legal`
//   and `step` read both, so the page is offered exactly what a step takes and a recorded run replays (shell
//   node/replay.ts takes only what `legal` lists);
// - `outcomeOf`: what ending the turn with a draft does before the hunt acts, read from core's forecast (the copy
//   core's `endTurnPlan` reads), never worked out here (LN2061d, `page.says-true`);
// - `gangOf`: the basic sources and the button between fights (ask T4-settings-client).
// Every refusal is the module's own words: its `problem` for the payload with that one change (mechanics/fall/payload.ts).

import type { EncSim, Game, GameState, MechEvent, Observation } from "../../../packages/core/src/index.ts";
import { createLog, encSim, forecastTurn, gameForRun, payloadsOf, planOf } from "../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { shownStrikes } from "../mechanics/fall/block.ts";
import { answerSentence, buttonAnswer, buttonLine, heldAsAnswered } from "../mechanics/fall/button.ts";
import { theHunter } from "../mechanics/fall/floor.ts";
import { handExtra } from "../mechanics/fall/hand.ts";
import { bitePrice, byJoined, keywordN } from "../mechanics/fall/round.ts";
import { inkGiven } from "../mechanics/ink/bill.ts";
import { fallOf, inkOf } from "../mechanics/state.ts";
import type { Follower, Order, StrikeRef } from "../mechanics/types.ts";
import { COLOURS, FALL, FALL_EV, payloadText } from "../mechanics/types.ts";
import type { FallPayload, GangView, OrderChoice, Outcome, PgState, RingChoice, TurnView } from "./shape.tsx";
import { KEY, draftOf } from "./shape.tsx";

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

/** Whether two states stand in the same turn of the same fight: a draft carries across a step only then. */
export function sameTurn(a: GameState, b: GameState): boolean {
  if (a.screen.screen !== "encounter" || b.screen.screen !== "encounter") return false;
  return a.screen.enc.key === b.screen.enc.key && a.screen.enc.turn === b.screen.enc.turn;
}

export const NO_DRAFT: FallPayload = { orders: [], ink: false, bite: false, spend: [] };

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
  const order: Order = o.kind === "g" && o.guards !== undefined ? { follower, kind: "g", guards: o.guards } : { follower, kind: o.kind };
  return { ...d, orders: byFollower([...d.orders.filter((x) => x.follower !== follower), order]) };
}

/** The module's refusal of a draft on the fight `es` reads, in its words, or null when it takes it. */
export const problemIn = (es: EncSim, d: FallPayload): string | null => payloadsOf(es.game).problem(es, payloadText(d));

/** The fall's proposal for this turn's end (`FallView.proposed`, the module's menu's first), with nothing spent: the spend step names what is. */
export function proposalIn(es: EncSim): FallPayload {
  const p = payloadsOf(es.game);
  const d = draftOf(p.menu(es)[0] ?? p.none(es));
  return d === null ? NO_DRAFT : { ...d, orders: byFollower(d.orders), spend: [] };
}

/** The newest `n` cards of the hand: what the module spends at the limit when none is named (mechanics/fall/hand.ts). */
export const newest = (es: EncSim, n: number): number[] => (n <= 0 ? [] : es.enc.piles.hand.slice(-n).map((h) => h.uid as number));

/** The shown strikes a guard may stand against, each once, foe by foe from the left (mechanics/fall/block.ts). */
function strikeRefs(es: EncSim): StrikeRef[] {
  const out: StrikeRef[] = [];
  for (const x of shownStrikes(es)) if (!out.includes(x.ref)) out.push(x.ref);
  return out;
}

/** What a follower may be ordered: strike, eat, tend (a follower with Tend), guard each shown strike, wait. */
function choicesFor(es: EncSim, d: FallPayload, f: Follower, refs: readonly StrikeRef[]): RingChoice[] {
  const kinds: OrderChoice[] = [{ kind: "s" }, { kind: "e" }, ...(keywordN(es.game, f, "tend") > 0 ? [{ kind: "t" } as const] : []), ...refs.map((guards): OrderChoice => ({ kind: "g", guards })), { kind: "w" }];
  return kinds.map((order) => {
    const why = problemIn(es, withOrder(d, f.id, order));
    return { order, key: why === null ? KEY.order(f.id, order) : null, why };
  });
}

const END_WORDS = { end: "End turn", done: "Done" } as const;

/** END TURN's key and name: the spend step's door while the hand is over its limit and the step is shut, else the pack's end of the draft. */
export function endOf(extra: number, s: Pick<PgState, "spending">, d: FallPayload): TurnView["end"] {
  if (extra > 0 && !s.spending) return { key: KEY.spendOpen, name: END_WORDS.end };
  return { key: KEY.endTurn(d), name: s.spending ? END_WORDS.done : END_WORDS.end };
}

/**
 * The turn as the page sets it, without the outcome (`turnOf` adds it; a step reads this alone, so no forecast runs).
 * Null where no turn is offered: off a fight, in the hunt's turn, with a choice open, or with no draft. In the spend step
 * no follower, ink or Bite takes a change: only the hand's cards, the way back and DONE.
 */
export function turnKeysOf(inner: GameState, s: Pick<PgState, "draft" | "ring" | "spending">): Omit<TurnView, "outcome"> | null {
  const d = s.draft;
  if (d === null || !onTurn(inner)) return null;
  const es = quiet(inner);
  const fs = fallOf(es);
  const ink = inkOf(es);
  const given = ink !== null && inkGiven(es, ink);
  const extra = handExtra(es);
  const choices: Record<number, readonly RingChoice[]> = {};
  if (!s.spending && fs !== null) {
    const refs = strikeRefs(es);
    for (const f of byJoined(fs.followers)) choices[f.id] = choicesFor(es, d, f, refs);
  }
  // A toggle is offered when the module takes the draft with it flipped; else its refusal says why. The first ink of a
  // fight is the game's own (InkView.given): it stands on, and nothing toggles it.
  const inkWhy = s.spending || ink === null || given ? null : problemIn(es, { ...d, ink: !d.ink });
  const biteWhy = s.spending ? null : problemIn(es, { ...d, bite: !d.bite });
  return {
    draft: d,
    ring: s.ring,
    choices,
    ink: { on: d.ink || given, key: s.spending || ink === null || given || inkWhy !== null ? null : KEY.ink(!d.ink), why: inkWhy },
    bite: { on: d.bite, price: fs === null ? 0 : bitePrice(es.game, fs), key: s.spending || biteWhy !== null ? null : KEY.bite(!d.bite), why: biteWhy },
    spend: extra > 0 ? { open: s.spending, extra, marked: d.spend } : null,
    end: endOf(extra, s, d),
  };
}

/**
 * The keys of the client's own the page offers on this turn (`legal` lists them, `step` takes them and no other):
 * - in the spend step, each hand card's mark and the way back;
 * - else each follower's ring that has an order to change to, and the open ring's way off and every order it takes;
 * - for every follower whose ring is shut, an Eat and each guard it may take, which a drag sends (the follower onto the
 *   fall, or onto a shown strike's chip; the architect's gesture table);
 * - the ink's and the Bite's toggles when the module takes them.
 * END TURN's key is apart (`TurnView.end`): it is the pack's end of the turn, or `spend:open`.
 */
export function turnKeys(t: Omit<TurnView, "outcome">, hand: readonly number[]): ActionKey[] {
  if (t.spend?.open === true) return [...hand.map((uid) => KEY.spend(uid)), KEY.spendBack];
  const out: ActionKey[] = [];
  const current = (id: number) => orderOf(t.draft, id);
  for (const [id, cs] of Object.entries(t.choices).map(([k, v]) => [Number(k), v] as const)) {
    const changes = cs.filter((c) => c.key !== null && !sameOrder(c.order, current(id)));
    if (id !== t.ring && changes.length > 0) out.push(KEY.ring(id));
  }
  if (t.ring !== null) {
    out.push(KEY.ringOff);
    for (const c of t.choices[t.ring] ?? []) if (c.key !== null) out.push(c.key);
  }
  for (const [id, cs] of Object.entries(t.choices).map(([k, v]) => [Number(k), v] as const)) {
    if (id === t.ring) continue;
    for (const c of cs) if (c.key !== null && (c.order.kind === "e" || c.order.kind === "g") && !sameOrder(c.order, current(id))) out.push(c.key);
  }
  if (t.ink.key !== null) out.push(t.ink.key);
  if (t.bite.key !== null) out.push(t.bite.key);
  return out;
}

/** The turn the fight page draws: `turnKeysOf` and the draft's outcome. */
export function turnOf(inner: GameState, s: Pick<PgState, "draft" | "ring" | "spending">): TurnView | null {
  const t = turnKeysOf(inner, s);
  return t === null ? null : { ...t, outcome: outcomeOf(inner, t.draft) };
}

/**
 * What ending the turn with this draft does before the hunt acts, and what the hunt's turn then lands on Maren: one run
 * of core's forecast on a copy (`forecastTurn`, which `endTurnPlan` reads the same way: the modules' public events of
 * the turn's end in order, the hits before and past the guards, and what cannot be known). What the hunter loses is
 * core's own health events on it in that part, so a Vent, a Squirt or a line of ink counts as a strike does. Null where
 * no turn is offered or the module refuses the draft.
 */
export function outcomeOf(inner: GameState, draft: FallPayload): Outcome | null {
  if (!onTurn(inner)) return null;
  const es = quiet(inner);
  if (problemIn(es, draft) !== null) return null;
  const hunter = theHunter(es);
  const events: MechEvent[] = [];
  // The fall's events of the hunt's turn on the copy: what dies there, Bold, and what the hunt eats (the preview names
  // each before END TURN, synthesis 3.2 step 5; the slice's p1 fixer, 2026-12-20). Not claims: `events` is the turn's end.
  const later: MechEvent[] = [];
  let lost = 0;
  const fc = forecastTurn(es, {
    payload: payloadText(draft),
    listen(e, enemyTurn) {
      if (e.e === "mech") {
        const ev: MechEvent = e.about === undefined ? { by: e.by, ev: e.ev, n: e.n } : { by: e.by, ev: e.ev, n: e.n, about: e.about };
        (enemyTurn ? later : events).push(ev);
      } else if (!enemyTurn && e.e === "hp" && e.unit.unit === "enemy" && e.unit.uid === hunter && e.delta < 0) lost -= e.delta;
    },
  });
  const fall = events.filter((e) => e.by === FALL);
  const of = (ev: string) => fall.filter((e) => e.ev === ev);
  const both = (ev: string) => [...events, ...later].filter((e) => e.by === FALL && e.ev === ev);
  return {
    events,
    eats: fall.filter((e) => (e.ev === FALL_EV.eat || e.ev === FALL_EV.gulp) && e.about?.block !== undefined).map((e) => ({ follower: e.about!.block!, bites: e.n })),
    blocks: of(FALL_EV.block).flatMap((e) => (e.about?.foe === undefined ? [] : [{ kin: e.about.foe as number, striker: e.n }])),
    hunter: lost,
    dies: {
      followers: both(FALL_EV.sink).flatMap((e) => (e.about?.block === undefined ? [] : [e.about.block])),
      foes: both(FALL_EV.sink).flatMap((e) => (e.about?.foe === undefined ? [] : [e.about.foe as number])),
    },
    bold: both(FALL_EV.bold).reduce((n, e) => n + e.n, 0),
    huntEats: both(FALL_EV.huntEats).reduce((n, e) => n + e.n, 0),
    pulled: [...new Set(later.filter((e) => e.by === FALL && e.ev === FALL_EV.guard && e.about?.block !== undefined && !draft.orders.some((o) => o.follower === e.about!.block && o.kind === "g")).map((e) => e.about!.block!))],
    maren: { total: fc.hits, afterBlock: fc.pastBlock, unknown: planOf(es, fc).unknown.length > 0 },
  };
}

/** The button's key: the fall's act between fights (mechanics/fall/gang.ts), offered while the deck's basics differ from its answer. */
export const BUTTON_KEY = `mech:${FALL}:button`;

/**
 * The basic sources and the button on a page between fights (the board, a reward, the shop): every setting the
 * observation lists with its `now`, and the button's act with its one line. Null where neither is.
 */
export function gangOf(o: Observation, g: Game = game): GangView | null {
  const s = o.screen;
  if (s.view !== "board" && s.view !== "reward" && s.view !== "fence") return null;
  const settings = s.settings ?? [];
  const button = s.hub?.find((h) => (h.key as string) === BUTTON_KEY) ?? null;
  if (settings.length === 0 && button === null) return null;
  // The module's answer for the deck: its whole line once the deck holds it (with the colour it leaves short), else
  // its sentence, which the button would set.
  const deck = o.run.deck.map((c) => ({ card: c.card, tier: c.tier }));
  const a = buttonAnswer(g, deck);
  // Its colours in the sentence's order: most first, then the colours' own order.
  const answerSources = COLOURS.filter((c) => a.sources[c] > 0)
    .sort((x, y) => a.sources[y] - a.sources[x] || COLOURS.indexOf(x) - COLOURS.indexOf(y))
    .map((colour) => ({ colour, n: a.sources[colour] }));
  return { settings, button, answer: heldAsAnswered(g, deck, a) ? buttonLine(g, deck) : `${answerSentence(a)}.`, answerSources };
}
