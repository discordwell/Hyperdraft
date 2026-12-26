// The door to a fight of the core's engine (../fight-door.ts): Last Train, Delve!, Pelagic, Mothlight, Only Skating, Harrow, Santa Claude
// and Everybody Back In. A position is the run's own state (core state.ts `GameState`), and a key is the one its page and its
// logs have (core actions.ts `ActionKey`), so a line played here can be played there.

import type { Action, ActionId, Difficulty, EncounterState, EncSim, EnemyState, EnemyUid, EnemyView, Game, GameState, Json, PatternCursor, Seed, StepDef } from "@yard/core";
// A kit file (../kit.ts): it reaches the build's own sim by ../../src/, which from here is the same.
import { actionDef, actionKey, actionText, blowsToCome, cardUid, caseDef, clearLine, cloneState, createLog, dealBeside, effectiveAction, encSim, endTurn, enemyDef, enemyUid, finishEndedEncounters, hash32, intentHidden, isLastAct, legalAction, legalActions, mechFoeMove, mechFoeTraits, newRun, observe, opensWithOf, passRowScenes, payloadsOf, redrawPiles, rngKeys, rollBelow, seed, settle, shuffled, step, stepKey, uncompared } from "@yard/core";
import { renderObservation, spokenName } from "@yard/protocol";
import { type Bot, defaultsFor, planActions } from "../../src/bots.ts";
import type { Doorway, Opened } from "../doors.ts";
import { EVAL_WEIGHTS, evaluate } from "../../src/eval.ts";
import type { Body, FightDoor, Key, Over, Seen } from "../fight-door.ts";
import { buttonKey } from "../acts.ts";
import { Fingerprint } from "../../src/fingerprint.ts";
import { LOOKAHEAD_DEFAULTS, rolloutBot } from "../../src/lookahead.ts";
import { applyInPlace, publicModel, simIn, simOf } from "../../src/model.ts";
import { restKey } from "../../src/rest-key.ts";
import { pendingChoice, type SearchCounter, searchTurn, T2_DEFAULTS, takeChoice, takesOne, type T2Params } from "../../src/turn-search.ts";
import { withoutButtons } from "../turned.ts";

export const GAMES = ["last-train", "delve", "pelagic", "mothlight", "only-skating", "four-dollars", "beast", "santa"] as const;

const quiet = createLog(false);
const END = "endTurn:";

const fightOf = (game: Game, state: GameState): EncSim => encSim({ game, state, log: quiet });

const PLAY = /^play:(\d+)(?::e(\d+))?(?:>(.+))?$/;
/** The action a key of a fight names: core step.ts `actionKey`, read back. */
function actionOf(key: Key): Action {
  const play = PLAY.exec(key);
  if (play !== null) return { t: "play", card: cardUid(Number(play[1])), target: play[2] === undefined ? null : enemyUid(Number(play[2])), ...(play[3] === undefined ? {} : { how: play[3] }) };
  if (key.startsWith(END)) return { t: "endTurn", payload: key.slice(END.length) };
  if (key === "doneChoosing") return { t: "doneChoosing" };
  const [t, ...rest] = key.split(":");
  const said = rest.join(":");
  if (t === "mech") return { t, id: rest[0]!, payload: said.slice(rest[0]!.length + 1) };
  if (t === "scryPlace") return { t, window: said === "" ? [] : said.split(",").map((u) => cardUid(Number(u))) };
  if (t === "chooseStep") return { t, step: stepKey(said) };
  if (t === "chooseCard") {
    const [card, on] = said.split(">");
    return { t, card: cardUid(Number(card)), ...(on === undefined ? {} : on.startsWith("@e") ? { to: enemyUid(Number(on.slice(2))) } : { on: stepKey(on) }) };
  }
  if (t === "answer") return { t, enemy: enemyUid(Number(rest[0]!.slice(1))), card: rest[1] === "gold" ? null : cardUid(Number(rest[1])), ...(rest[2] === "ahead" ? { ahead: true as const } : {}) };
  throw new Error(`${key} is no key of a fight`);
}

/** What core's `step` does with an action of a fight it has found legal, on this very state. */
function make(game: Game, state: GameState, action: Action): void {
  passRowScenes(state);
  const es = fightOf(game, state);
  clearLine(es.enc);
  if (action.t === "endTurn") endTurn(es, action.payload);
  else applyInPlace(es, action);
  if (action.t === "answer") settle(es);
  finishEndedEncounters({ game, state, log: quiet });
  dealBeside(game, state.run);
}

const longer = (game: Game, s: GameState, end: Key): readonly Key[] =>
  s.screen.screen !== "encounter" ? [] : uncompared(() => payloadsOf(game).search.grow!(fightOf(game, s), end.slice(END.length))).map((payload) => END + payload);

// ---------------------------------------------------------------------------
// The deal (`might`). What these pages hide, and what a deal does with it:
//
// - the seed, and with it every roll to come: it is another one. A room that settles something by the seed and tells it
//   later (which of three men has the money) has it settled anew until it is told, and kept from then on;
// - the order of the pile under the cards seen on top of it: shuffled; and in a room played with some of the deck (Harrow's
//   Ten Cards), which cards those are, as far as nobody has seen them;
// - the move of a foe in the smoke or in the dark, and with it how far he is in his order (core plan.ts `orderOf`: "Its
//   place in its order is not to be told"): he stands anywhere in it where the page would look as it does;
// - a move that a random pick chose and nobody saw, one lost to a Hesitate: picked again.
//
// Every one of these games says that a foe's moves go round in their order (packages/wiki behaviour.ts `foeOrder`), so where
// the page shows the move he makes next, those after it are told as well, and stay. A move he picks at random is rolled
// when he comes to it, by the deal's seed.

type Encounter = GameState & { readonly screen: { readonly screen: "encounter"; readonly enc: EncounterState } };
const inFight = (s: GameState): s is Encounter => s.screen.screen === "encounter";

/** One way a foe whose move is not told may stand: what he would do now, and where that puts him in his order. */
type Stand = { readonly action: ActionId; readonly cursor: PatternCursor; readonly weight: number };

/** What the page does not tell of a foe: his place in his order, or only which of his random picks he shows; null where it tells him whole. */
function untold(es: EncSim, e: EnemyState): "place" | "pick" | null {
  if (e.intent === null) return null;
  if (intentHidden(es, e.uid)) return "place";
  const { pattern } = enemyDef(es.game.content, e.enemy);
  if (pattern.then.kind === "cycle" || pattern.ruled === true || e.cursor.taken <= pattern.opener.length) return null;
  const move = actionDef(pattern, e.intent.action, es.run.difficulty);
  // A move that never does anything is shown as none (core engine/forecast.ts `shown`).
  return e.intent.hesitate || (move.effect.length === 0 && move.second === undefined && move.answer === undefined) ? "pick" : null;
}

/**
 * The moves some fight has his kind make before its order (content `EnemySlot.opensWith`): its page says that it can open on
 * them. None for one who has been here longer than they last.
 */
function openingsOf(es: EncSim, e: EnemyState): readonly (readonly ActionId[])[] {
  const { cases, tuning } = es.game.content;
  const been = e.justIn ? 0 : es.enc.turn - (tuning.firstInWait === true ? 1 : 0);
  const slots = Object.values(cases).flatMap((c) => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)]).filter((x) => x.enemy === e.enemy);
  const all = slots.map((x) => opensWithOf(es.run, x).opensWith ?? []).filter((moves) => moves.length > 0 && moves.length >= been);
  return [...new Map(all.map((moves) => [moves.join(), moves])).values()];
}

/** A place in a foe's order, and what he may be about to do there: first the move his own rule makes of the one his order has. */
type Place = { readonly moves: readonly ActionId[]; readonly cursor: PatternCursor };

/**
 * Every way he may stand by his box alone, each as one or more that differ in nothing the page would tell, of which the first
 * that it allows is taken. His order is walked from its top, for his own rule may ask what he did before (delve's Lamp-thief)
 * or change what comes (its Hall Miner "only Closes Ranks" while he carries something). Once something has been played this
 * turn, he may still show what he took up before a rule changed, or have turned to his second move (core `SecondMove`):
 * the page does not say which, so each is a way of its own. What he did the turn before is not on the page either: no
 * pick is ruled out by it, and a move he was made to do again (core `showsNext`) is not carried over.
 */
function standsOf(es: EncSim, e: EnemyState, what: "place" | "pick"): readonly (readonly Stand[])[] {
  const { pattern } = enemyDef(es.game.content, e.enemy);
  const { opener, then } = pattern;
  const actor = { actor: "enemy", uid: e.uid } as const;
  const { first: _queue, ...told } = e.cursor;
  const cursor = (taken: number, lastPick: ActionId | null, first: readonly ActionId[] = []): PatternCursor => ({ ...told, taken, lastPick, prevPick: null, ...(first.length === 0 ? {} : { first }) });
  if (pattern.ruled === true) return pattern.actions.map(({ id }) => [{ action: id, cursor: cursor(1, null), weight: 1 }]);
  const { played, acts = 0 } = es.enc.turnState;
  const begun = played + acts > 0;
  const place = (id: ActionId, at: PatternCursor, before: ActionId | null): Place => {
    const was: EnemyState = { ...e, cursor: at, intent: before === null ? null : { action: before, hesitate: false } };
    const plain = effectiveAction(es, actor, id);
    const own = [mechFoeMove(fightOf(es.game, withFoe(es.state as Encounter, e, was)), e.uid, plain), plain];
    const second = begun && !e.justIn ? own.flatMap((x) => actionDef(pattern, x, es.run.difficulty).second?.to ?? []) : [];
    return { moves: [...new Set([...own, ...second])], cursor: at };
  };
  const ways = (alike: readonly Place[], weight = 1): readonly (readonly Stand[])[] => {
    const nth = alike[0]!.moves.map((_, i) => alike.flatMap(({ moves, cursor }) => (moves[i] === undefined ? [] : [{ action: moves[i], cursor, weight }])));
    return begun ? nth : [nth.flat()];
  };
  const picks = (): readonly (readonly Stand[])[] => (then.kind === "cycle" ? [] : then.options.flatMap((o) => ways([place(o.action, cursor(opener.length + 1, o.action), null)], o.weight)));
  if (what === "pick") return picks();
  const places: Place[] = [];
  const walk = (id: ActionId): void => void places.push(place(id, cursor(places.length + 1, null), places.at(-1)?.moves[0] ?? null));
  opener.forEach(walk);
  const opens = [...openingsOf(es, e).flatMap((moves) => moves.map((id, i) => place(id, cursor(told.from ?? 0, null, moves.slice(i + 1)), moves[i - 1] ?? null))), ...places].flatMap((x) => ways([x]));
  if (then.kind !== "cycle") return [...opens, ...picks()];
  const from = places.length, round = then.order.length;
  for (let i = 0; i < 2 * round; i++) walk(then.order[i % round]!);
  return [...opens, ...then.order.flatMap((_, i) => ways([places[from + i]!, places[from + round + i]!]))];
}

/** The fight with `e` standing as `is`. */
const withFoe = (s: Encounter, e: EnemyState, is: EnemyState): Encounter => ({ ...s, screen: { ...s.screen, enc: { ...s.screen.enc, enemies: s.screen.enc.enemies.map((x) => (x === e ? is : x)) } } });
const stands = (e: EnemyState, { action, cursor }: Stand): EnemyState => ({ ...e, cursor: { ...cursor }, intent: { ...e.intent!, action } });

/** What has to be known of a position before it can be dealt, whatever the seed. */
type Deals = {
  /** The foes that are not told whole, each with the ways he may stand for all the page says. */
  readonly foes: readonly { readonly uid: EnemyUid; readonly ways: readonly Stand[] }[];
  /** A case with every step filled that is still open waits for somebody's blow, and the page says that it does. */
  readonly waits: boolean;
  /** What the page says of each foe in words. */
  readonly told: string;
};

const toldOf = (es: EncSim): string => JSON.stringify(es.enc.enemies.map((e) => mechFoeTraits(es, e.uid)));

function dealsOf(game: Game, s: Encounter): Deals {
  const es = fightOf(game, s), { enc } = s.screen;
  const hid = enc.enemies.flatMap((e) => ((what) => (what === null ? [] : [{ e, what }]))(untold(es, e)));
  const told = toldOf(es);
  if (hid.length === 0) return { foes: [], waits: false, told };
  const waits = blowsToCome(es), page = JSON.stringify(observe(game, s));
  const all = hid.map(({ e, what }) => ({ e, ways: standsOf(es, e, what) }));
  // A case that waits for a blow stays open for any one of them, so what one may be about to do does not hang on what the others truly are.
  const beside = (e: EnemyState): readonly Encounter[] => [s, ...(waits ? all.flatMap((o) => (o.e === e ? [] : o.ways.flat().map((way) => withFoe(s, o.e, stands(o.e, way))))) : [])];
  const foes = all.map(({ e, ways }) => {
    const at = beside(e);
    const fits = (way: Stand): boolean => at.some((x) => JSON.stringify(observe(game, withFoe(x, e, stands(e, way)))) === page);
    return { uid: e.uid, ways: ways.flatMap((way) => way.find(fits) ?? []) };
  });
  return { foes, waits, told };
}

/** The further tries of a deal that would not look like its page. The rarest it has to hit is one in three. */
const TRIES = 64;

/** The `n`th deal's seed, never 0: that one is the screen's own (core SCREEN_SEED), on which a rule leaves open what it hides. */
const seedOf = (n: number, k: number): Seed => seed(hash32(seed(n >>> 0), rngKeys.sampleIntent(), k) || 1);

function weighted(ways: readonly Stand[], from: Seed, n: number): Stand {
  let left = rollBelow(from, rngKeys.sampleIntent(), n, ways.reduce((sum, w) => sum + w.weight, 0));
  return ways.find((w) => (left -= w.weight) < 0)!;
}

function deal(game: Game, s: Encounter, { foes, waits, told }: Deals, n: number): GameState {
  let by = seedOf(n, 0);
  for (let k = 1; k < TRIES && toldOf(fightOf(game, { ...s, run: { ...s.run, seed: by } })) !== told; k++) by = seedOf(n, k);
  const dealt = cloneState(s, game) as Encounter;
  redrawPiles(dealt, by);
  const { enc } = dealt.screen;
  if (enc.undealt !== undefined) {
    const { unseen } = enc.piles, any = shuffled(by, rngKeys.sampleUnseen(), [...unseen, ...enc.undealt].sort((a, b) => a - b));
    enc.piles.unseen = any.slice(0, unseen.length);
    enc.undealt = any.slice(unseen.length);
  }
  for (let k = 0; k < TRIES; k++) {
    for (const { uid, ways } of foes) if (ways.length > 0) enc.enemies = enc.enemies.map((e) => (e.uid === uid ? stands(e, weighted(ways, by, TRIES * uid + k)) : e));
    if (!waits || blowsToCome(fightOf(game, dealt))) break;
  }
  return dealt;
}

// ---------------------------------------------------------------------------
// What a search asks of a position.

const steps = new WeakMap<StepDef, Fingerprint>();
/** What a step asks for. A room writes one anew rather than change it, so each is read once. */
function asks(def: StepDef): Fingerprint {
  let f = steps.get(def);
  if (f === undefined) steps.set(def, (f = new Fingerprint().json(def as unknown as Json)));
  return f;
}

/**
 * A position by all that a rule reads of it. Two are one only where they are equal in everything but the picture; the
 * search's own key of a turn (model.ts `nodeKey`) leaves out what no play of that turn changes, and here a line runs on
 * through the foes' turn.
 */
function alike(game: Game, s: Encounter): string {
  const es = fightOf(game, s), { run } = s;
  const { stage: _drawn, progress, mech: _rest, held: _too, ...enc } = s.screen.enc;
  const f = new Fingerprint();
  f.whole(run.seed).whole(run.hp).whole(run.maxHp).json(run.flags).json(run.relics as unknown as Json).json(enc as unknown as Json);
  for (const beat of progress.beats) {
    f.whole(beat.nextTurn === true ? 1 : 0);
    for (const { def, ...step } of beat.steps) f.other(asks(def)).json(step as unknown as Json);
  }
  f.json([progress.optional === null ? null : [progress.optional.placed, progress.optional.filled], progress.meter, progress.held, progress.first ?? null, progress.given ?? null] as unknown as Json);
  return `${f}${restKey(es)}`;
}

// ---------------------------------------------------------------------------
// The page in words.

const countOf = (names: readonly string[]): Record<string, number> => names.reduce<Record<string, number>>((by, name) => ({ ...by, [name]: (by[name] ?? 0) + 1 }), {});

function foeSeen(game: Game, difficulty: Difficulty, { uid, name, cast, enemy, hp, maxHp, block, intent, intentHidden: hides }: EnemyView): Seen["foes"][number] {
  const { pattern } = enemyDef(game.content, enemy);
  const round = pattern.then.kind === "cycle" ? pattern.then.order : pattern.then.options.map((o) => o.action);
  const words = (id: ActionId): string => actionText({ game, combat: null }, actionDef(pattern, id, difficulty), "enemy");
  return {
    ...bodyOf(`e${uid}`, cast ?? name, hp, maxHp, block),
    does: hides === true ? "its next move is hidden" : (intent?.text ?? "nothing"),
    hits: (intent?.parts ?? []).reduce((n, p) => n + (p.part === "hit" ? p.hits * p.perHit : 0), 0),
    moves: [...new Set((pattern.ruled === true ? pattern.actions.map((a) => a.id) : [...pattern.opener, ...round]).map(words))],
  };
}

const bodyOf = (id: string, name: string, health: number, most: number, guard: number): Body => ({ id, name, health, most, guard });

function seen(game: Game, s: GameState): Seen {
  const o = observe(game, s);
  if (o.screen.view !== "encounter" || !inFight(s)) throw new Error("the fight is over: its page is gone");
  const { turn, block, enemies, energy, energyPerTurn, hand, discard } = o.screen;
  const { piles: { window, unseen }, undealt = [] } = s.screen.enc;
  // Which cards a room left out is not on the page, so what may lie there is counted.
  const lies = new Set<number>([...window, ...unseen, ...undealt]);
  // The whole page as the text game writes it, down to the list of what may be done, which `legal` and `says` give.
  const page = renderObservation(o).split("\n");
  return {
    turn,
    you: bodyOf("you", "You", o.run.hp, o.run.maxHp, block),
    foes: enemies.map((e) => foeSeen(game, s.run.difficulty, e)),
    acts: { left: energy, of: energyPerTurn },
    hand: hand.map((c) => c.name),
    // Told in the deck's order, which says nothing of the pile's.
    pile: countOf(o.run.deck.filter((c) => lies.has(c.uid)).map((c) => c.name)),
    spent: countOf(discard.map((c) => c.name)),
    more: page.slice(0, page.indexOf("Actions:")),
  };
}

// ---------------------------------------------------------------------------
// The quick player.

/** The turn's search (../turn-search.ts) at its smallest: a line is played on by it some hundred times for one choice. */
const QUICK: T2Params = { ...T2_DEFAULTS, beam: 3, maxNodes: 8, chanceSamples: 0, chanceBeam: 1, chanceNodes: 1, habitSamples: 0 };

/**
 * A plan as keys, up to the first that shows something new: a card off the pile, a choice, or luck that falls otherwise on
 * another sample. Never held against the truth: how far it went would tell a move that the page hides.
 */
function keysOf(game: Game, sample: GameState, other: GameState, actions: Iterable<Action>): readonly Key[] {
  const keys: Key[] = [], both = [cloneState(sample, game), cloneState(other, game)];
  for (const action of actions) {
    keys.push(actionKey(action));
    if (action.t === "endTurn") break;
    const pile = (s: GameState): string => (inFight(s) ? s.screen.enc.piles.unseen.join() : "");
    const [was] = both.map(pile);
    for (const s of both) make(game, s, action);
    const [s, o] = both as [GameState, GameState];
    if (!inFight(s) || !inFight(o) || s.screen.enc.pending !== null || pile(s) !== was || handOf(s) !== handOf(o)) break;
  }
  return keys;
}
const handOf = (s: Encounter): string => `${s.screen.enc.piles.hand.map((c) => c.uid).join()}|${s.screen.enc.enemies.map((e) => `${e.uid}:${e.hp}`).join()}`;

/** What it takes the hidden things for: a deal like any other, and never the one that `s` itself may be by the same `n`. */
const guessOf = (game: Game, s: Encounter, deals: Deals, n: number): GameState => deal(game, s, deals, ~n);

/** Its turn from here. */
function quickTurn(base: Game, by: (s: GameState) => Game, s: Encounter, deals: Deals, n: number): readonly Key[] {
  const sample = guessOf(base, s, deals, n), game = by(sample), es = simIn(game, sample), counter: SearchCounter = { steps: 0 };
  if (es.enc.pending !== null) return [actionKey(takesOne(es) ? takeChoice(es, QUICK, counter).action : pendingChoice(es))];
  return keysOf(game, sample, guessOf(base, s, deals, n + 1), planActions(searchTurn(game, sample, QUICK, counter).plans[0]!));
}

/**
 * The same from the pilot of the trials (lookahead.ts `rolloutBot`), a key at a time. Pelagic is played on with it: there it keeps
 * as much health as the search or a little more (0.92 and 0.90 of it over twelve fights of act 1) in less time (2.9 and 3.6 s a fight; SEARCH.md 4, 2026-12-25).
 */
const PILOTED: ReadonlySet<string> = new Set(["pelagic"]);
function pilotTurn(base: Game, by: (s: GameState) => Game, pilotOf: (game: Game) => Bot, s: Encounter, deals: Deals, n: number): readonly Key[] {
  const sample = guessOf(base, s, deals, n), game = by(sample);
  return keysOf(game, sample, guessOf(base, s, deals, n + 1), piloted(game, pilotOf(game), sample));
}
/** Asked for one by one: what it would do after something new has shown is not wanted. */
function* piloted(game: Game, pilot: Bot, from: GameState): Generator<Action> {
  const at = cloneState(from, game);
  pilot.reset();
  for (let i = 0; i < MOST_KEYS && inFight(at); i++) {
    const action = actionOf(pilot.decide(observe(game, at), publicModel(game, at)).key);
    yield action;
    make(game, at, action);
  }
}
const MOST_KEYS = 60;

/**
 * A button that spends what a whole run has few of, by the front of its key: nobody presses it in a fight that goes well without. By the health of one
 * fight alone it always pays, and `look` opened all four of Santa Claude's presents on the first foe of the first night (2026-12-26).
 */
const SAVED: Readonly<Record<string, string>> = { santa: "act:limit open" };
const isLast = (game: Game, es: EncSim): boolean => isLastAct(game, es.run) && caseDef(game.content, es.enc.caseId).tier === "boss";

/** Whether the run ends on these keys, on the deal they were thought out on. */
function dies(game: Game, sample: GameState, keys: readonly Key[]): boolean {
  let at = sample;
  for (const key of keys) {
    if (!inFight(at)) break;
    at = cloneState(at, game);
    make(game, at, actionOf(key));
  }
  return at.screen.screen === "over" && at.screen.result === "lost";
}

/** The turn's search as a player has it, but for the plays that show something new: those a look ahead tries on deals of its own. Whoever asks wants to be told of a win. */
const WHOLE: T2Params = { ...T2_DEFAULTS, chanceSamples: 0, habitSamples: 0, finish: 0.6 };

function wholeTurns(base: Game, by: (s: GameState) => Game, s: Encounter, deals: Deals, n: number, few: number): readonly (readonly Key[])[] {
  const sample = guessOf(base, s, deals, n), other = guessOf(base, s, deals, n + 1), game = by(sample);
  if (simIn(game, sample).enc.pending !== null) return [];
  const best = new Map<string, readonly Key[]>();
  for (const plan of searchTurn(game, sample, WHOLE, { steps: 0 }).plans) {
    if (best.size >= few) break;
    if (!best.has(plan.kind)) best.set(plan.kind, keysOf(game, sample, other, planActions(plan)));
  }
  return [...best.values()];
}

// ---------------------------------------------------------------------------

/** `guesses`: the game as several people may take it who do not know all of it (shown.ts); each deal is played by one of them, and its seed says which. */
export function coreDoor(game: Game, id: string, guesses: readonly Game[] = [game]): FightDoor<GameState> {
  const by = (s: GameState): Game => guesses[s.run.seed % guesses.length]!;
  // A search deals one position many times over.
  const known = new WeakMap<GameState, Deals>();
  const dealsFor = (s: Encounter): Deals => {
    let deals = known.get(s);
    if (deals === undefined) known.set(s, (deals = dealsOf(game, s)));
    return deals;
  };
  const saved = SAVED[id], sparing = new Map<Game, Game>();
  const keysAt = (s: GameState): readonly Key[] => (inFight(s) ? uncompared(() => legalActions(by(s), s)).map((l) => l.key) : []);
  const saves = (s: GameState): readonly Key[] => (!inFight(s) || isLast(game, fightOf(game, s)) ? [] : uncompared(() => legalActions(by(s), s)).flatMap(({ action, key }) => (action.t === "mech" && buttonKey(action).startsWith(saved!) ? [key] : [])));
  /** `its` with the button that is saved up closed, but for the run's last fight. */
  const spare = (its: Game): Game => {
    let without = sparing.get(its);
    if (without === undefined) sparing.set(its, (without = withoutButtons(its, (es, button) => button.startsWith(saved!) && !isLast(its, es))));
    return without;
  };
  /** What somebody would do who saves it up, and what he would do with it where he dies otherwise. */
  const saving = <T>(s: Encounter, n: number, think: (by: (s: GameState) => Game) => T, first: (t: T) => readonly Key[]): T => {
    if (saved === undefined) return think(by);
    const without = think((at) => spare(by(at)));
    return dies(game, guessOf(game, s, dealsFor(s), n), first(without)) ? think(by) : without;
  };
  const pilots = new Map<Game, Bot>();
  const pilotOf = (its: Game): Bot => {
    let pilot = pilots.get(its);
    if (pilot === undefined) pilots.set(its, (pilot = rolloutBot(its, defaultsFor(its), LOOKAHEAD_DEFAULTS)));
    return pilot;
  };
  const over = (s: GameState): Over => {
    if (s.screen.screen === "encounter") return null;
    if (s.screen.screen === "over") return s.screen.result;
    return s.run.lastEncounter?.result === "loss" ? "lost" : "won";
  };
  return {
    game: id,
    might: (s, n) => (inFight(s) ? deal(game, s, uncompared(() => dealsFor(s)), n) : s),
    legal: keysAt,
    ...(payloadsOf(game).search.grow === undefined ? {} : { longer: (s: GameState, end: Key) => longer(game, s, end) }),
    play: (s, key) => {
      const next = cloneState(s, game);
      uncompared(() => make(by(s), next, actionOf(key)));
      return next;
    },
    ...(saved === undefined ? {} : { likely: (s: GameState) => { const kept = saves(s); return keysAt(s).filter((key) => !kept.includes(key)); }, saves }),
    quick: (s, n) => (inFight(s) ? uncompared(() => saving(s, n, (by) => (PILOTED.has(id) ? pilotTurn(game, by, pilotOf, s, dealsFor(s), n) : quickTurn(game, by, s, dealsFor(s), n)), (keys) => keys)) : []),
    turns: (s, n, few) => (inFight(s) ? uncompared(() => saving(s, n, (by) => wholeTurns(game, by, s, dealsFor(s), n, few), (plans) => plans[0] ?? [])) : []),
    worth: (s) => {
      const o = over(s);
      return (o === "lost" ? EVAL_WEIGHTS.loss : o === "won" ? EVAL_WEIGHTS.win + EVAL_WEIGHTS.hp * s.run.hp : uncompared(() => evaluate(simOf(by(s), s)))) / EVAL_WEIGHTS.hp;
    },
    ends: (key) => key.startsWith(END),
    over,
    health: (s) => {
      const its = inFight(s) ? s.screen.enc.enemies : [];
      return { you: s.run.hp, youMax: s.run.maxHp, foes: its.reduce((n, e) => n + Math.max(0, e.hp), 0), foesMax: its.reduce((n, e) => n + e.maxHp, 0) };
    },
    // By the names a typed play takes, which always have the number.
    foes: (s) => (inFight(s) ? s.screen.enc.enemies.flatMap((e) => (e.hp > 0 ? [((kind) => ({ id: `e${e.uid}`, name: `${kind} ${e.uid}`, kind, health: e.hp }))(e.cast ?? enemyDef(game.content, e.enemy).name)] : [])) : []),
    last: (s) => inFight(s) && isLast(game, fightOf(game, s)),
    leaves: (s) => observe(game, s).run.carried?.join("; ") ?? "",
    alike: (s) => (inFight(s) ? alike(game, s) : `${over(s)}|${s.run.hp}`),
    says: (s, key) => spokenName(observe(game, s), key),
    seen: (s) => seen(game, s),
  };
}

// ---------------------------------------------------------------------------
// The fights of a run, for measures and tests (../doors.ts).

const MOST = 20_000;

/** A run on Hard, played by the sim's quickest player and healed as each fight opens, so that it sees every act. */
export function* fightsOf(game: Game, bot: Bot, runSeed: number): Iterable<Opened<GameState>> {
  let s = newRun(game, { seed: seed(runSeed), difficulty: "hard" });
  bot.reset();
  let fight: string | null = null;
  for (let i = 0; i < MOST && s.screen.screen !== "over"; i++) {
    if (s.screen.screen === "encounter" && s.screen.enc.key !== fight) {
      fight = s.screen.enc.key;
      yield { act: s.run.act, s: { ...s, run: { ...s.run, hp: s.run.maxHp } } };
      // Nobody has to win it to see the next: whoever plays it on here cannot fall.
      s = { ...s, run: { ...s.run, hp: 100 * s.run.maxHp } };
    }
    const legal = legalAction(game, s, bot.decide(observe(game, s), publicModel(game, s)).key)!;
    const r = step(game, s, legal.action, { events: false });
    if (!r.ok) throw new Error(`${legal.key} was refused`);
    s = r.state;
  }
}

export async function openDoor(id: string): Promise<Doorway<GameState>> {
  const [{ gameRefOf, manifestOf }, { loadGame, makeBot }] = await Promise.all([import("../../src/cli.ts"), import("../../src/task.ts")]);
  const game = await loadGame(gameRefOf(manifestOf(id)));
  return { door: coreDoor(game, id), fights: (runSeed) => fightsOf(game, makeBot(game, { bot: "greedy" }), runSeed) };
}
