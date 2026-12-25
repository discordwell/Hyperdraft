// The door to a fight of the core's engine (../fight-door.ts): Last Train, Delve!, Pelagic, Mothlight, Only Skating, Harrow
// and Everybody Back In. A position is the run's own state (core state.ts `GameState`), and a key is the one its page and its
// logs have (core actions.ts `ActionKey`), so a line played here can be played there.

import type { Action, ActionId, Difficulty, EncounterState, EncSim, EnemyState, EnemyUid, EnemyView, Game, GameState, Json, PatternCursor, Seed, StepDef } from "@yard/core";
import { actionDef, actionText, blowsToCome, cardUid, clearLine, cloneState, createLog, dealBeside, effectiveAction, encSim, endTurn, enemyDef, enemyUid, finishEndedEncounters, hash32, intentHidden, legalAction, legalActions, mechFoeTraits, newRun, observe, passRowScenes, payloadsOf, redrawPiles, rngKeys, rollBelow, seed, settle, step, stepKey, uncompared } from "@yard/core";
import { renderObservation, spokenName } from "@yard/protocol";
import type { Bot } from "../bots.ts";
import type { Doorway, Opened } from "../doors.ts";
import type { Body, FightDoor, Key, Over, Seen } from "../fight-door.ts";
import { Fingerprint } from "../fingerprint.ts";
import { applyInPlace, publicModel } from "../model.ts";
import { restKey } from "../rest-key.ts";

export const GAMES = ["last-train", "delve", "pelagic", "mothlight", "only-skating", "four-dollars", "beast"] as const;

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
// - the order of the pile under the cards seen on top of it: shuffled;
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
 * Every way he may stand by his box alone, each as one or more that differ in nothing but how often he has been round. What
 * he did the turn before is not on the page either, so no pick is ruled out by it.
 */
function standsOf(es: EncSim, e: EnemyState, what: "place" | "pick"): readonly (readonly Stand[])[] {
  const { pattern } = enemyDef(es.game.content, e.enemy);
  const { opener, then } = pattern;
  const stand = (id: ActionId, taken: number, lastPick: ActionId | null, weight: number): Stand => ({ action: effectiveAction(es, { actor: "enemy", uid: e.uid }, id), cursor: { ...e.cursor, taken, lastPick, prevPick: null }, weight });
  if (pattern.ruled === true) return pattern.actions.map(({ id }) => [{ ...stand(id, 1, null, 1), action: id }]);
  const opens = what === "pick" ? [] : opener.map((id, i) => [stand(id, i + 1, null, 1)]);
  if (then.kind !== "cycle") return [...opens, ...then.options.map((o) => [stand(o.action, opener.length + 1, o.action, o.weight)])];
  const at = opener.length + 1, round = then.order.length;
  return [...opens, ...then.order.map((id, i) => [stand(id, at + i, null, 1), stand(id, at + round + i, null, 1)])];
}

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
  const page = JSON.stringify(observe(game, s));
  const fits = (e: EnemyState, way: Stand): boolean =>
    JSON.stringify(observe(game, { ...s, screen: { ...s.screen, enc: { ...enc, enemies: enc.enemies.map((x) => (x === e ? stands(x, way) : x)) } } })) === page;
  return { foes: hid.map(({ e, what }) => ({ uid: e.uid, ways: standsOf(es, e, what).flatMap((way) => way.find((x) => fits(e, x)) ?? []) })), waits: blowsToCome(es), told };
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
  const { window, unseen } = s.screen.enc.piles;
  const lies = new Set<number>([...window, ...unseen]);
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

export function coreDoor(game: Game, id: string): FightDoor<GameState> {
  // A search deals one position many times over.
  const known = new WeakMap<GameState, Deals>();
  const over = (s: GameState): Over => {
    if (s.screen.screen === "encounter") return null;
    if (s.screen.screen === "over") return s.screen.result;
    return s.run.lastEncounter?.result === "loss" ? "lost" : "won";
  };
  return {
    game: id,
    might: (s, n) => {
      if (!inFight(s)) return s;
      let deals = known.get(s);
      if (deals === undefined) known.set(s, (deals = uncompared(() => dealsOf(game, s))));
      return deal(game, s, deals, n);
    },
    legal: (s) => (inFight(s) ? uncompared(() => legalActions(game, s)).map((l) => l.key) : []),
    ...(payloadsOf(game).search.grow === undefined ? {} : { longer: (s: GameState, end: Key) => longer(game, s, end) }),
    play: (s, key) => {
      const next = cloneState(s, game);
      uncompared(() => make(game, next, actionOf(key)));
      return next;
    },
    ends: (key) => key.startsWith(END),
    over,
    health: (s) => ({ you: s.run.hp, foes: inFight(s) ? s.screen.enc.enemies.reduce((n, e) => n + Math.max(0, e.hp), 0) : 0 }),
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
  const [{ gameRefOf, manifestOf }, { loadGame, makeBot }] = await Promise.all([import("../cli.ts"), import("../task.ts")]);
  const game = await loadGame(gameRefOf(manifestOf(id)));
  return { door: coreDoor(game, id), fights: (runSeed) => fightsOf(game, makeBot(game, { bot: "greedy" }), runSeed) };
}
