// A fight to be counted: the few things a player, or a count, needs of one. `coreBout` gives them for any game on core, by
// the very functions `step` calls, on a state it owns and changes in place: no copy for each action, no list of all that
// is legal, no log, no words. So there is one source of the rules (test/same.test.ts plays both side by side).
// A game with rules of its own gives the same few functions over its own fight.

import type { Action, CardUid, EncSim, Game, GameState, StatusStacks } from "@yard/core";
import { aboutToAttack, actionKey, blowsOf, cloneState, createLog, defOf, encSim, endTurnThroughEnemyTurn, enemyByUid, handChoiceOptions, payloadsOf, playActionsOf, mechActs, publicSample, seed, startPlayerTurn } from "@yard/core";
import { applyInPlace, canMake, mix, nodeKey, pendingChoice } from "@yard/sim";
import type { Place, Stands } from "./stands.ts";
import { FOES, HEALTH, top } from "./stands.ts";

export type Over = "won" | "lost" | null;

export interface Bout<F, A> {
  copy(f: F): F;
  /** The same fight with all the player cannot see dealt again. */
  guess(f: F, seed: number): F;
  /** What can be done now, the end of the turn apart; where a question is open, its answers alone. Two copies of one card are one act. */
  acts(f: F): readonly A[];
  act(f: F, a: A): void;
  /** Whether an act thought out on a guess can be done in the fight itself. */
  can(f: F, a: A): boolean;
  /** Whether a question is open: the turn cannot end before it is answered. */
  asked(f: F): boolean;
  /** The ways the turn can end, the likeliest first; where an end is put together of parts, the ones to begin from. */
  ends(f: F): readonly string[];
  /** An end with one part more, every way. Absent: no end of this game is put together. */
  more?(f: F, end: string): readonly string[];
  /** The end of the turn and the foes' part of it. False where it is still the player's turn. */
  foes(f: F, end: string): boolean;
  /** The next turn, its draw with it. */
  turn(f: F): void;
  over(f: F): Over;
  health(f: F): number;
  /** Everything a rule reads, so that two equal keys play on alike. */
  key(f: F): string;
  /** Health, the foes' health, and every number the game keeps, by name (stands.ts). A player learns what each is worth. */
  stands(f: F, into: Stands): void;
  /** How much of what was hidden has been shown so far: a plan made before it changed is made again. */
  shown(f: F): string;
  name(f: F, a: A): string;
}

const quiet = createLog(false);

/** The state of a fight, opened for changing in place. The state given is never touched. */
export const open = (game: Game, state: GameState): EncSim => encSim({ game, state: cloneState(state, game), log: quiet });

/**
 * What a module keeps, in numbers, whatever it is: each number under its name; a list or a table as how many it holds and
 * what they add up to; and where what it holds are cards of the deck or things with an id, which ones.
 */
function numbers(at: Place, v: unknown, es: EncSim, into: Stands, depth: number): void {
  if (typeof v === "number") return into.add(at, v);
  if (v === true) return into.add(at, 1);
  if (typeof v !== "object" || v === null || depth < 0) return;
  if (Array.isArray(v)) {
    if (v.length === 0) return;
    into.add(at.many, v.length);
    for (let i = 0; i < v.length; i++) held(at, v[i], null, es, into, depth);
    return;
  }
  let first = true;
  let table = false;
  for (const k in v) {
    const x = (v as Record<string, unknown>)[k];
    if (first) {
      first = false;
      const c = k.charCodeAt(0);
      table = c >= 48 && c <= 57;
    }
    if (table) {
      into.add(at.many, 1);
      held(at, x, k, es, into, depth);
    } else if (typeof x === "number") {
      if (x !== 0) into.add(at.in(k), x);
    } else if (x !== null && x !== false && typeof x !== "string") numbers(at.in(k), x, es, into, depth - 1);
  }
}

/** One thing that a list, or a table under the key `k`, holds. */
function held(at: Place, x: unknown, k: string | null, es: EncSim, into: Stands, depth: number): void {
  const card = es.run.deck[(k ?? x) as CardUid];
  if (card !== undefined) into.add(at.one(card.card), 1);
  if (typeof x === "number") {
    if (k !== null || card === undefined) into.add(at.sum, x);
  } else if (typeof x === "string") into.add(at.one(x), 1);
  else if (typeof x === "object" && x !== null) {
    const { id, card: named } = x as { readonly id?: unknown; readonly card?: unknown };
    if (typeof id === "string") into.add(at.one(id), 1);
    else if (typeof named === "string") into.add(at.one(named), 1);
    numbers(at.in("*"), x, es, into, depth - 1);
  }
}

const [YOU, FOE, LASTS, STANDS, BEARS] = [top("you"), top("foe"), top("lasts"), top("stands"), top("bears")];
const [BLOCK, ENERGY, TURN, AWAY, CARDS, WAVES, STANDING, COMING, BARE] = ["block", "energy", "turn", "away", "cards", "waves", "standing", "coming", "bare"].map(top) as [Place, Place, Place, Place, Place, Place, Place, Place, Place];

const alike = (es: EncSim, a: Action): string => {
    if (a.t !== "play") return actionKey(a);
    const c = es.run.deck[a.card]!;
    const h = es.enc.piles.hand.find((x) => x.uid === a.card);
    return `${c.card}+${c.tier}${h?.free === true ? "f" : ""}${h?.paired === true ? "p" : ""}:${a.target ?? ""}>${a.how ?? ""}`;
};

/** Any game on core. */
export const coreBout: Bout<EncSim, Action> = {
  copy: (es) => open(es.game, es.state),
  guess: (es, k) => encSim({ game: es.game, state: publicSample(es.game, es.state, seed(mix(k, k / 2 ** 32))), log: quiet }),
  acts(es) {
    const { pending, outcome } = es.enc;
    if (outcome !== null) return [];
    if (pending !== null) return pending.choice.choice === "scryPlace" ? [pendingChoice(es)] : handChoiceOptions(es.enc);
    const seen = new Set<string>();
    return [...playActionsOf(es), ...mechActs(es, "rest")].filter((a) => {
      const k = alike(es, a);
      return seen.has(k) ? false : (seen.add(k), true);
    });
  },
  act: applyInPlace,
  can: (es, a) => es.enc.pending !== null || canMake(es, a),
  asked: (es) => es.enc.pending !== null,
  ends: (es) => payloadsOf(es.game).search.seeds(es, false),
  more: (es, end) => payloadsOf(es.game).search.grow?.(es, end) ?? [],
  foes: (es, end) => endTurnThroughEnemyTurn(es, end),
  turn: startPlayerTurn,
  over: ({ enc }) => (enc.outcome === null ? null : enc.outcome === "victory" ? "won" : "lost"),
  health: (es) => es.run.hp,
  key: nodeKey,
  shown: ({ enc }) => `${enc.shuffles}/${enc.piles.unseen.length}/${enc.arrived.length}`,
  name: (es, a) => (a.t === "play" ? `${defOf(es.game, es.run, a.card).name}${a.target === null ? "" : ` at ${enemyByUid(es, a.target)?.enemy ?? "?"}`}` : actionKey(a)),
  stands(es, into) {
    const { enc, run } = es;
    const { player, piles } = enc;
    into.add(HEALTH, run.hp);
    into.add(BLOCK, player.block);
    into.add(ENERGY, player.energy);
    into.add(TURN, enc.turn);
    into.add(AWAY, piles.exhausted.length);
    into.add(CARDS, piles.unseen.length + piles.discard.length + piles.window.length);
    for (const uid of piles.habits) into.add(LASTS.one(run.deck[uid]!.card), 1);
    const mine = player.statuses as unknown as StatusStacks;
    for (const k in mine) if (mine[k] !== 0) into.add(YOU.in(k), mine[k]!);
    into.add(FOES, 0);
    let coming = 0;
    for (const e of enc.enemies) {
      into.add(FOES, e.hp + e.block);
      into.add(STANDING, 1);
      // Who stands, and how much of him: one foe is better beaten first, and another left for last.
      into.add(STANDS.one(e.enemy), 1);
      into.add(BEARS.one(e.enemy), e.hp);
      const its = e.statuses as unknown as StatusStacks;
      for (const k in its) if (its[k] !== 0) into.add(FOE.in(k), its[k]!);
      if (aboutToAttack(es, e)) for (const b of blowsOf(es, e)) coming += b;
    }
    into.add(COMING, coming);
    // What of it nothing stops, as things stand.
    into.add(BARE, Math.max(0, coming - player.block));
    for (const w of enc.waves) if ((w as { readonly in?: boolean }).in !== true) into.add(WAVES, 1);
    if (enc.mech !== undefined) for (const id in enc.mech) numbers(top(id), enc.mech[id], es, into, 3);
  },
};
