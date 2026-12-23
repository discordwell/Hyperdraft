// Fights through the engine: a fresh fight of a case with a deck, keepsakes, health and the kit as a run's stops would
// leave them; a step by an action's key; the fall's state. `packWith` makes cards and keepsakes from the text of their
// rules, beside every card there is; `test/helpers/water.ts` then sets them on a floor of the test's own in one call
// (`new Water({ floor, hand, deck, food, kin, hunt }, packWith({ ... }))`), and `test/helpers/hunt.ts` makes up a hunt.

import type { EncSim, EventBlock, Game, GameEvent, GameState, Json, LogEntry, RunState } from "../../../../packages/core/src/index.ts";
import { SCHEMA, caseId, cardId, cloneState, contentHash, createLog, encSim, finishEncounter, indexById, initialRun, legalAction, relicId, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { NAMED_CARDS } from "../../content/cards.ts";
import { game } from "../../content/index.ts";
import { NAMED_KEEPSAKES } from "../../content/keepsakes.ts";
import { cardDefOf, idOf } from "../../mechanics/fall/data.ts";
import { fallOf, fallRunOf, NEW_RUN } from "../../mechanics/state.ts";
import type { Ask, Colour, Face, FallPayload, FallRun, FallState, Keyword, ManaCost } from "../../mechanics/types.ts";
import { FALL, payloadText } from "../../mechanics/types.ts";

export type FightOpts = {
  readonly seed?: number;
  /** Keepsakes held, by key. */
  readonly keepsakes?: readonly string[];
  /** Cards practised (tier 1), by index into the deck. */
  readonly practised?: readonly number[];
  readonly hp?: number;
  readonly gold?: number;
  /** The kit as the run's ways left it, in the order brought. */
  readonly kit?: readonly string[];
  /** Played as the run's act this fight is in (the hand's late limit from Act 3). */
  readonly act?: 1 | 2 | 3;
};

/** A card of a test's own: a follower where it has a body, else a trick. Free where no cost is given. */
export type MadeCard = {
  readonly body?: readonly [power: number, toughness: number];
  readonly cost?: ManaCost;
  readonly keywords?: readonly Keyword[];
  readonly rule?: readonly string[];
  readonly ask?: Ask;
  readonly actAsk?: Ask;
};
/** For a row that needs a follower sunk: a trick of the tests' own, so that no card of the pool is changed under it. The hunter takes the follower's power. */
const LET_GO: MadeCard = { cost: { generic: 1, pips: { heat: 1 } }, rule: ["cast: w=pw(aim); sink(aim); hit(hunter,w)"], ask: { of: "mine", least: 1, most: 1 } };
/** The game with every card and keepsake there is, those of later steps too, `let-go`, and a test's own: cards by key, keepsakes by their rule. */
export function packWith(made: Readonly<Record<string, MadeCard>> = {}, keepsakes: Readonly<Record<string, string>> = {}): Game {
  const defs = [
    ...Object.entries(NAMED_CARDS).map(([key, c]) => cardDefOf(key, c)),
    ...Object.entries({ "let-go": LET_GO, ...made }).map(([key, { body, cost, ...c }]) => {
      const face: Face = { text: "", rule: [], keywords: [], cost: cost ?? { generic: 0, pips: {} }, ...(body === undefined ? {} : { body: { power: body[0], toughness: body[1] } }), ...c };
      return cardDefOf(key, { name: key, rarity: "common", data: { kind: body === undefined ? "trick" : "follower", colours: Object.keys(face.cost.pips) as Colour[], faces: [face, face], builds: [] } });
    }),
  ];
  const relics = [
    ...Object.entries(NAMED_KEEPSAKES).map(([key, k]) => ({ key, name: k.name, mech: k.data })),
    ...Object.entries(keepsakes).map(([key, rule]) => ({ key, name: key, mech: { [FALL]: { text: "", rule: [rule] } } })),
  ].map(({ key, name, mech }) => ({ id: relicId(idOf(key)), name, rarity: "common" as const, passives: { triggers: [], statics: [] }, mech: mech as unknown as Json }));
  return { ...game, content: { ...game.content, cards: { ...indexById(defs), ...game.content.cards }, relics: { ...indexById(relics), ...game.content.relics } } };
}

/** A fresh fight of `game`: its case by key, the deck by card key, as the sim's encounter setup builds one. */
export function fightOf(game: Game, key: string, deck: readonly string[], opts: FightOpts = {}): GameState {
  const practised = new Set(opts.practised ?? []);
  const run = initialRun(game, {
    seed: seed(opts.seed ?? 1),
    difficulty: "regular",
    forced: {},
    deck: deck.map((k, i) => ({ card: cardId(k), upgraded: practised.has(i), tier: practised.has(i) ? 1 : 0 })),
    hp: opts.hp ?? game.content.economy.maxHp,
    gold: opts.gold ?? 99,
    relics: (opts.keepsakes ?? []).map((k) => relicId(k)),
    flags: [],
  });
  if (opts.act !== undefined) run.act = opts.act;
  if (opts.kit !== undefined) run.mech = { ...run.mech, [FALL]: { ...NEW_RUN, kit: [...opts.kit] } satisfies FallRun as unknown as Json };
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  const sim = { game, state, log: createLog(false) };
  startEncounter(sim, { caseId: caseId(key), soured: false, street: null });
  if (state.screen.screen === "encounter" && state.screen.enc.outcome !== null) finishEncounter(encSim(sim));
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

/** The fall's state in the state's fight (throws outside one), and its run state. */
export function fallIn(game: Game, s: GameState): FallState {
  const f = fallOf(read(game, s));
  if (f === null) throw new Error("no fall in this fight");
  return f;
}
export const fallRunIn = (run: RunState): FallRun => fallRunOf(run);

/** A copy of the state with its fight changed (a planted state). */
export function edit(game: Game, s: GameState, change: (es: EncSim) => void): GameState {
  const c = cloneState(s);
  change(read(game, c));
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

/** Ends the turn on a payload, given as the string or as its parts (`payloadText` writes it). */
export const endTurn = (game: Game, s: GameState, payload: string | FallPayload = "") => act(game, s, `endTurn:${typeof payload === "string" ? payload : payloadText(payload)}`);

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
