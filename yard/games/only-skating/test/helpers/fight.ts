// Fights through the engine: a fresh fight of a case with a deck, parts, health and the debt's run state set as a run's stops would leave them; a
// hand that holds just these cards; a step by an action's key; the modules' states. The page's tests use these too.

import type { ActNo, EncSim, EventBlock, Game, GameEvent, GameState, Json, LogEntry, RunState } from "../../../../packages/core/src/index.ts";
import { SCHEMA, caseId, cardId, cloneState, contentHash, createLog, encSim, finishEncounter, initialRun, legalAction, relicId, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { caseLineOf } from "../../mechanics/line/data.ts";
import { fightOf as daemonCase, godOfFight, roomIsHis } from "../../mechanics/debt/daemons.ts";
import { NO_ROAD } from "../../mechanics/debt/road.ts";
import { blessingDef } from "../../mechanics/debt/blessings.ts";
import type { BlessingId, DebtRun, DebtState, Kind, LineState } from "../../mechanics/types.ts";
import { BLESSINGS, DEBT, LINE } from "../../mechanics/types.ts";

export type FightOpts = {
  readonly seed?: number;
  /** Board parts held, by key. */
  readonly parts?: readonly string[];
  /** Cards at tier 1 (fixed), by index into the deck. */
  readonly fixed?: readonly number[];
  readonly hp?: number;
  readonly gold?: number;
  /** The debt's run state as the run's stops left it (blessings taken, debts owed). */
  readonly debt?: (r: DebtRun, run: RunState) => DebtRun;
  readonly difficulty?: "regular" | "hard";
  /** Played as the run's act this fight is in (a Bailiff's size, the weighing). */
  readonly act?: ActNo;
  /** The Last Park with its crowd still waiting for her call; else it has had one for flips. */
  readonly asks?: true;
};

/** A fresh fight of `game`: its case by key, the deck by card key, as the sim's encounter setup builds one. */
export function fightOf(game: Game, key: string, deck: readonly string[], opts: FightOpts = {}): GameState {
  const fixed = new Set(opts.fixed ?? []);
  const run = initialRun(game, {
    seed: seed(opts.seed ?? 1),
    difficulty: opts.difficulty ?? "regular",
    forced: {},
    deck: deck.map((k, i) => ({ card: cardId(k), upgraded: fixed.has(i), tier: fixed.has(i) ? 1 : 0 })),
    hp: opts.hp ?? game.content.economy.maxHp,
    gold: opts.gold ?? 99,
    relics: (opts.parts ?? []).map((k) => relicId(k)),
    flags: [],
  });
  if (opts.act !== undefined) run.act = opts.act;
  if (opts.debt !== undefined) run.mech = { ...run.mech, [DEBT]: opts.debt(debtRunIn(run), run) as unknown as Json };
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  const sim = { game, state, log: createLog(false) };
  startEncounter(sim, { caseId: caseId(key), soured: false, street: null });
  if (state.screen.screen === "encounter" && state.screen.enc.outcome !== null) finishEncounter(encSim(sim));
  const line = state.screen.screen === "encounter" ? (state.screen.enc.mech?.[LINE] as unknown as LineState | undefined) : undefined;
  if (opts.asks !== true && line !== undefined && caseLineOf(game, caseId(key))?.park === true) line.called = "flip";
  return state;
}

/** The next fight of the same run: the run as the last fight left it, the case by key. */
export function nextFight(game: Game, s: GameState, key: string): GameState {
  const state = cloneState(s);
  state.screen = { screen: "board" };
  startEncounter({ game, state, log: createLog(false) }, { caseId: caseId(key), soured: false, street: null });
  return state;
}

/** The state's fight as a sim, with the log off. */
export const read = (game: Game, s: GameState): EncSim => encSim({ game, state: s, log: createLog(false) });

/** The line's and the debt's states in the state's fight, and the debt's run state. */
export const lineIn = (game: Game, s: GameState): LineState => read(game, s).enc.mech![LINE] as unknown as LineState;
export const debtIn = (game: Game, s: GameState): DebtState => read(game, s).enc.mech![DEBT] as unknown as DebtState;
export const debtRunIn = (run: RunState): DebtRun => (run.mech?.[DEBT] as unknown as DebtRun | undefined) ?? { blessings: [], owed: [], letGo: [], freed: [], nextId: 1, offer: null, offers: [] };

/** Her debts as a run's stops left them: she holds these gifts, the last `owed` of them not paid for. */
export const holding = (ids: readonly BlessingId[], owed = ids.length): NonNullable<FightOpts["debt"]> => (r) => {
  const blessings = ids.map((id, i) => ({ id, god: blessingDef(id).god, act: 1, debt: i + 1 }));
  return { ...r, blessings, owed: blessings.slice(ids.length - owed).map((b) => ({ id: b.debt, god: b.god, blessing: b.id, act: 1, from: "stash" as const, road: NO_ROAD })), nextId: ids.length + 1 };
};
/** The first gift of a god. */
export const giftOf = (god: Kind): BlessingId => BLESSINGS.find((id) => blessingDef(id).god === god)!;

/** The fight of a god's daemon in an act, at his own stop, with the debt he has come for and nothing else owed: for who needs his own cards in it (client/doors.ts opens one on a real map). */
export function hisFight(game: Game, god: Kind, act: ActNo, deck: readonly string[], opts: FightOpts = {}): GameState {
  const s = fightOf(game, daemonCase(god, act), deck, { act, ...opts, debt: (r, run) => { const d = holding([giftOf(god)])(r, run); return { ...d, owed: d.owed.map((x) => ({ ...x, act })) }; } });
  return asHis(game, s);
}
/** The fight as one that is a debt's, for the first she owes: his own, by its case, or one under his mark. */
export function asHis(game: Game, s: GameState): GameState {
  return edit(game, s, (es) => {
    const debt = debtIn(game, es.state), { id, god } = debt.owed[0]!, own = godOfFight(es.enc.caseId as string) !== null;
    debt.here = { is: own ? "him" : "mark", debt: id, god };
    if (!own) return;
    debt.standing = [];
    roomIsHis(es, debt, id);
  });
}

/** A copy of the state with its fight changed (a planted state). */
export function edit(game: Game, s: GameState, change: (es: EncSim) => void): GameState {
  const c = cloneState(s);
  change(read(game, c));
  return c;
}

/** The same with every daemon's first turn behind him, so that his trick counts (`DebtTuning.looks`). */
export const hadTurn = (game: Game, s: GameState): GameState => edit(game, s, (es) => { const d = debtIn(game, es.state); d.standing = d.standing.map((x) => ({ ...x, looks: 0 })); });

/**
 * A copy of the state whose hand holds exactly these cards, in this order (each the first card of its key not already
 * taken, wherever it was), the rest of its hand put back on the draw pile, and `energy` to play them with. A planted
 * state for an example that must know its hand.
 */
export function plantHand(game: Game, s: GameState, keys: readonly string[], energy = 9): GameState {
  const c = cloneState(s);
  const es = read(game, c);
  const piles = es.enc.piles;
  const taken = new Set<number>();
  const uids = keys.map((k) => {
    const uid = Object.values(es.run.deck)
      .filter((x) => x.card === cardId(k) && !taken.has(x.uid))
      .map((x) => x.uid)
      .sort((a, b) => a - b)[0];
    if (uid === undefined) throw new Error(`plantHand: the deck holds no more ${k}`);
    taken.add(uid);
    return uid;
  });
  const out = (u: number) => !taken.has(u);
  const back = piles.hand.map((h) => h.uid).filter(out);
  piles.window = piles.window.filter(out);
  piles.unseen = [...back, ...piles.unseen.filter(out)];
  piles.discard = piles.discard.filter(out);
  piles.exhausted = piles.exhausted.filter(out);
  piles.hand = uids.map((uid) => ({ uid, paired: false }));
  es.enc.player.energy = energy;
  return c;
}

/** Takes one action by its key: the step's state and events. Throws when the key is not legal or is refused. */
export function act(game: Game, s: GameState, k: string): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  const l = legalAction(game, s, k);
  if (l === null) throw new Error(`${k} is not legal`);
  const r = step(game, s, l.action, { events: true });
  if (!r.ok) throw new Error(`${k} was refused: ${r.rejected.reason}`);
  return { state: r.state, events: r.events };
}

/** Plays a card from the hand by its uid, at a foe when given. */
export const play = (game: Game, s: GameState, uid: number, at: number | null = null) => act(game, s, at === null ? `play:${uid}` : `play:${uid}:e${at}`);

/** Ends the turn on a payload: `land:<foe uid>`, `skate:<foe uid>`, or `ride` (an empty line stays on as `ride`, the line's `none`). */
export const endTurn = (game: Game, s: GameState, payload = "ride") => act(game, s, `endTurn:${payload}`);

/** The first landing her line may make, left to right: on a foe, or on what stands in the row (the pots) where a place has the last of them out of reach. */
export function firstLanding(game: Game, s: GameState): string {
  const on = read(game, s).enc.enemies.map((e) => `land:${e.uid as number}`).find((p) => legalAction(game, s, `endTurn:${p}`) !== null);
  return on ?? "thing";
}

/** The uids of the hand's cards of a key, in hand order. */
export function inHand(game: Game, s: GameState, key: string): number[] {
  const es = read(game, s);
  return es.enc.piles.hand.filter((h) => es.run.deck[h.uid]?.card === cardId(key)).map((h) => h.uid as number);
}

/** Every event of a step, the blocks opened. */
export function flat(entries: readonly LogEntry[]): GameEvent[] {
  return entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
}

/** The modules' events of a step, in order, as `{ by, ev, n }`. */
export function mechEvents(events: readonly EventBlock[]): { readonly by: string; readonly ev: string; readonly n: number }[] {
  return flat(events as unknown as LogEntry[]).flatMap((e) => (e.e === "mech" ? [{ by: e.by, ev: e.ev, n: e.n }] : []));
}
