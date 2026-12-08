// Fixture for the part 4 verification (yard/VERIFY-4a.md). Real noir cards and
// relics, played through the real `step`, in small test cases whose only job
// is to give each card a board: a target that never acts, a row of small
// enemies, a rival, an optional step, an enemy that applies a status to you.
// Every expectation in the tests is written from the card's rendered text
// (the wiki's text) and the numbered rules, never from the card's data.

import type { Action, CardUid, EventBlock, Game, GameState } from "@yard/core";
import { actionId, cardUid, enemyId, enemyUid, legalActions, observe, progressSteps, scryShown, step, stepKey } from "@yard/core";
import type { EnemyDef } from "@yard/core";
import { ADVANCER, BITER, caseOf, DUMMY, enc, flatEvents, gameWith, POST, start, sym, symbolsGoal } from "../verify/helpers.ts";

export { enc, flatEvents, POST, DUMMY, BITER };

const ALL = ["boot", "lens", "lips", "key", "book"] as const;
/** A symbol step too big to ever fill: 40 of anything. */
const big = { key: "big", goals: [symbolsGoal(40, ...ALL)] as never };
const one = (key: string, s: (typeof ALL)[number], n = 1) => ({ key, goals: [symbolsGoal(n, s)] as never });

export const GRABBER = enemyId("v4_grabber");
export const RAPPER = enemyId("v4_rapper");
export const FRAIL = enemyId("v4_frail");

function enemy(id: string, hp: number, name: string, effect: never[]): EnemyDef {
  const a = { id: actionId("act"), name, effect };
  return { id: enemyId(id), name, acts: [1], role: "test", hp, pattern: { actions: [a], opener: [], then: { kind: "cycle", order: [a.id] }, swaps: [] }, triggers: [] } as never;
}

export const v4enemies: EnemyDef[] = [
  // Applies 1 Exposed to you each enemy turn (an enemy applying a status to you).
  enemy("v4_grabber", 200, "Grab", [{ op: "applyStatus", status: "exposed", stacks: 1, target: { sel: "player" } }] as never),
  // Attacks for 1 and applies 1 Shaken: two statuses... only one status op, plus a hit.
  enemy("v4_rapper", 200, "Rap", [{ op: "applyStatus", status: "shaken", stacks: 1, target: { sel: "player" } }, { op: "applyStatus", status: "exposed", stacks: 1, target: { sel: "player" } }] as never),
  enemy("v4_frail", 3, "Wait", [] as never),
  // Applies 1 Exposed to you, then attacks for 4.
  enemy("v4_grabhit", 200, "Grab and hit", [{ op: "applyStatus", status: "exposed", stacks: 1, target: { sel: "player" } }, { op: "attack", amount: 4, times: 1 }] as never),
];
export const GRABHIT = enemyId("v4_grabhit");

export const cases = [
  caseOf("v4_post", { enemies: [POST], steps: [big] }),
  caseOf("v4_two", { enemies: [POST, POST], steps: [big] }),
  caseOf("v4_dummies", { enemies: [DUMMY, DUMMY, DUMMY, POST], steps: [big] }),
  caseOf("v4_frail", { enemies: [FRAIL, FRAIL, POST], steps: [big] }),
  caseOf("v4_frail_steps", { enemies: [FRAIL, POST], steps: [one("a", "book", 2), one("b", "book", 2), big] }),
  // Two small steps then the big one, to see Fill land and steps fill.
  caseOf("v4_steps", { enemies: [POST], steps: [one("a", "lips"), one("b", "key"), big] }),
  caseOf("v4_three_small", { enemies: [POST], steps: [one("a", "lips"), one("b", "key"), one("c", "book")] }),
  // The same as a boss case (rule 101's heal and choices).
  { ...caseOf("v4_boss_three_small", { enemies: [POST], steps: [one("a", "lips"), one("b", "key"), one("c", "book")] }), tier: "boss" as const },
  caseOf("v4_boot3", { enemies: [POST], steps: [one("a", "boot", 3), big] }),
  // For the Floor: no step takes a lens or lips, so they are lost, not held for a later step (rule 28), and the Floor comes.
  caseOf("v4_boot3_floor", { enemies: [POST], steps: [one("a", "boot", 3), { key: "big", goals: [symbolsGoal(40, "boot", "key", "book")] as never }] }),
  caseOf("v4_lens", { enemies: [POST], steps: [one("a", "lens", 4), big] }),
  caseOf("v4_opt", {
    enemies: [POST],
    steps: [big],
    optional: { key: stepKey("o"), name: "Opt", goal: symbolsGoal(3, "book") as never, reward: [{ op: "block", amount: 1 }] as never },
  }),
  caseOf("v4_rival", { enemies: [ADVANCER], steps: [big], rival: { name: "R", meter: 6, advancedBy: [ADVANCER], result: [] } }),
  caseOf("v4_grab", { enemies: [GRABBER], steps: [big] }),
  caseOf("v4_grabhit", { enemies: [GRABHIT], steps: [big] }),
  caseOf("v4_opt_rival", {
    enemies: [ADVANCER],
    steps: [one("a", "lips"), big],
    optional: { key: stepKey("o"), name: "Opt", goal: symbolsGoal(1, "book") as never, reward: [] as never },
    rival: { name: "R", meter: 6, advancedBy: [ADVANCER], result: [] },
  }),
  caseOf("v4_rap", { enemies: [RAPPER], steps: [big] }),
  caseOf("v4_biter", { enemies: [BITER], steps: [big] }),
  // The post waits as a later wave, so the row of rats dying clears the room without passing the case (rules 180, 181).
  caseOf("v4_rats", { enemies: [enemyId("sewer_rat"), enemyId("sewer_rat"), enemyId("sewer_rat")], waves: [{ enemies: [{ enemy: POST, cast: null, ownStep: null }], turn: null }], steps: [big] }),
  caseOf("v4_biters", { enemies: [BITER, BITER, BITER], steps: [big] }),
  caseOf("v4_scene", {
    enemies: [BITER, BITER],
    steps: [big],
    scene: { name: "Smoke", pattern: { actions: [{ id: actionId("smoke"), name: "Smoke", effect: [{ op: "damage", amount: 1, times: 1, target: { sel: "player" } }] }], opener: [], then: { kind: "cycle", order: [actionId("smoke")] }, swaps: [] } as never },
  }),
  // A case whose one step closes the encounter.
  caseOf("v4_short", { enemies: [POST], steps: [one("a", "book", 1)] }),
];

/** Filler cards: book-only, lips-only and so on, plus a no-symbol 0-cost card. */
export const fillers = [
  sym("f_boot", "boot"), sym("f_lens", "lens"), sym("f_lips", "lips"), sym("f_key", "key"), sym("f_book", "book"),
  sym("f_none"),
];

export const G: Game = gameWith({ cases, enemies: v4enemies, cards: fillers });

export type Deck = (string | { card: string; upgraded: boolean })[];
const PAD: Deck = ["f_none", "f_none", "f_none", "f_none", "f_none", "f_none", "f_none", "f_none"];

/** Starts `c` with `first` as the first hand (in order) and padding after. Card uid i+1 is deck[i]. */
export function begin(c: string, first: Deck, opts: { relics?: string[]; pad?: Deck; hp?: number; flags?: string[] } = {}): GameState {
  const deck = [...first, ...(opts.pad ?? PAD)];
  return start(G, { case: c, deck, relics: opts.relics ?? [], ...(opts.hp === undefined ? {} : { hp: opts.hp }), ...(opts.flags ? { flags: opts.flags } : {}) });
}
export const up = (card: string) => ({ card, upgraded: true });

export type R = { state: GameState; events: readonly EventBlock[] };
export function act(s: GameState, a: Action, game: Game = G): R {
  const r = step(game, s, a);
  if (!r.ok) throw new Error(`rejected ${JSON.stringify(a)}: ${JSON.stringify(r.rejected)}`);
  return { state: r.state, events: r.events };
}
export const ok = (s: GameState, a: Action, game: Game = G) => step(game, s, a).ok;
export const play = (s: GameState, card: number, target: number | null = null, game: Game = G) =>
  act(s, { t: "play", card: cardUid(card), target: target === null ? null : enemyUid(target) }, game).state;
export const playR = (s: GameState, card: number, target: number | null = null, game: Game = G) =>
  act(s, { t: "play", card: cardUid(card), target: target === null ? null : enemyUid(target) }, game);
export const end = (s: GameState, spend: number[] = [], optionalFirst = false, game: Game = G) =>
  act(s, { t: "endTurn", spend: spend.map(cardUid).sort((a, b) => a - b), optionalFirst }, game).state;
export const endR = (s: GameState, spend: number[] = [], optionalFirst = false, game: Game = G) =>
  act(s, { t: "endTurn", spend: spend.map(cardUid).sort((a, b) => a - b), optionalFirst }, game);
export const choose = (s: GameState, card: number) => act(s, { t: "chooseCard", card: cardUid(card) }).state;
export const done = (s: GameState) => act(s, { t: "doneChoosing" }).state;
/** Answers the pending scry (rules 86-87): the window becomes `keep` (uids, front first); the other cards it shows are discarded. */
export const scry = (s: GameState, keep: readonly number[]) => act(s, { t: "scryPlace", window: keep.map(cardUid) }).state;
/** Answers every pending scry keeping each card where it lies: the window, then the cards revealed. */
export function scryAllBack(s: GameState): GameState {
  let x = s;
  while (enc(x).pending?.choice.choice === "scryPlace") x = scry(x, scryShown(enc(x)));
  return x;
}
/** Answers the pending scry discarding the first `n` cards it revealed and keeping the rest where they lie. */
export function scryDrop(s: GameState, n: number): GameState {
  const p = enc(s).pending?.choice;
  if (p?.choice !== "scryPlace") throw new Error("no scry is pending");
  const out = new Set(p.revealed.slice(0, n));
  return scry(s, scryShown(enc(s)).filter((u) => !out.has(u)));
}
export function edit(s: GameState, fn: (e: ReturnType<typeof enc>, s: GameState) => void): GameState {
  const c = JSON.parse(JSON.stringify(s)) as GameState;
  fn(enc(c), c);
  return c;
}

export const hp = (s: GameState, uid: number) => enc(s).enemies.find((e) => e.uid === uid)?.hp;
export const st = (s: GameState, uid: number, status: string) => (enc(s).enemies.find((e) => e.uid === uid)?.statuses as Record<string, number> | undefined)?.[status] ?? 0;
export const my = (s: GameState, status: string) => (enc(s).player.statuses as Record<string, number>)[status] ?? 0;
export const hand = (s: GameState) => enc(s).piles.hand.map((h) => h.uid as number);
export const paired = (s: GameState) => enc(s).piles.hand.filter((h) => h.paired).map((h) => h.uid as number);
export const windowOf = (s: GameState) => enc(s).piles.window.map((u) => u as number);
export const energy = (s: GameState) => enc(s).player.energy;
export const block = (s: GameState) => enc(s).player.block;
export const drunk = (s: GameState) => enc(s).player.drunk;
export const placed = (s: GameState) => progressSteps(enc(s).progress).map((x) => (x.filled ? "done" : x.placed));
export const legalKeys = (s: GameState) => legalActions(G, s).map((l) => l.key as string);
/**
 * The spend limit the screen shows, checked against what the engine accepts:
 * the largest endTurn spend among the legal actions must equal it whenever
 * the spendable cards outnumber it.
 */
export function spendLimit(s: GameState, game: Game = G): number {
  const shown = (observe(game, s).screen as unknown as { spendLimit: number }).spendLimit;
  const legal = legalActions(game, s).filter((l) => l.action.t === "endTurn").map((l) => (l.action as unknown as { spend: CardUid[] }).spend.length);
  const most = Math.max(0, ...legal);
  const spendable = enc(s).piles.hand.length;
  if (most !== Math.min(shown, spendable) && most < shown) throw new Error(`screen shows spend limit ${shown} but the engine accepts at most ${most} of ${spendable} cards`);
  return shown;
}
export const obs = (s: GameState) => observe(G, s);
/** The encounter screen as the player sees it. */
export const view = (s: GameState) => observe(G, s).screen as unknown as { enemies: { intent: unknown; statuses: Record<string, number> }[]; scene: { intent: unknown }; incoming: { total: number; afterBlock: number }; nextPlayHasBoth: boolean; nextTurn: string[]; energyCarry: number | null; spendLimit: number; hand: { uid: number; text: string }[] };
export const uids = (...n: number[]) => n.map(cardUid);
