// Fights and runs by the sim's own turn search (packages/sim turn-search.ts), which goes by what each game says a position
// is worth, and what every turn of them took off the foes. The player of this package that teaches itself a game loses to it
// by far, and a player that does not see a great turn reports that there are none.

import type { Action, CardId, CaseId, Game, GameState, RelicId } from "@yard/core";
import { caseDef, createCard, createLog, gainPlace, gameForRun, giveRelic, isOffered, legalAction, mechActs, newRun, observe, playActionsOf, seed, step } from "@yard/core";
import type { Bot, PlanStep, T2Params } from "@yard/sim";
import { T2_DEFAULTS, decisionCounter, encounterState, followPlan, makeBot, parseFlags, pendingChoice, planActions, planRest, publicModel, searchTurn, simIn, splitFlags, takeChoice, takesOne } from "@yard/sim";

/** How hard it thinks of a turn. THIN looks for tricks by the thousand, PLAIN counts fights, FULL is the sim's own measure. */
export const LOOKS = {
  thin: { ...T2_DEFAULTS, beam: 3, maxNodes: 14, chanceSamples: 0, habitSamples: 1, maxSteps: 220, distinct: true },
  plain: { ...T2_DEFAULTS, beam: 6, maxNodes: 48, chanceSamples: 2, chanceBeam: 2, chanceNodes: 6, habitSamples: 1, maxSteps: 1200, distinct: true, probes: true },
  full: { ...T2_DEFAULTS, maxSteps: 5000, distinct: true, probes: true },
} as const satisfies Record<string, T2Params>;
/** `strong`: the sim's own player with what was measured to win most in this game (packages/sim/players/strongest.json), by far the dearest: for a word that has to be sure. */
export type Look = keyof typeof LOOKS | "strong";
const strongest = new WeakMap<Game["content"], string>();
/** Says by which flags of the sim a game's strongest player fights. */
export const fightsBy = (game: Game, flags: string): void => void strongest.set(game.content, flags);
/** Whoever fights: told that a fight begins, and asked for the next act. */
export type Fights = { meets(): void; act(state: GameState): Action };
/** Whoever chooses between fights; a player a game wrote for itself wants to be shown the state too. */
export type Road = Bot & { sees?(state: GameState): void };
export function pilotOf(game: Game, look: Look): Fights {
  if (look !== "strong") return new Pilot(game, look);
  const bot = makeBot(game, parseFlags(splitFlags(strongest.get(game.content) ?? "--bot t2 --max-steps 5000 --ahead 4,4,600")).spec);
  bot.reset();
  return {
    meets: () => {},
    act(state) {
      const { key } = bot.decide(observe(game, state), publicModel(game, state));
      return legalAction(game, state, key)!.action;
    },
  };
}

/**
 * Whoever thinks a turn through, plays it while the fight goes as it thought, and thinks again when something else is shown.
 * Before it ends a turn it looks once more at what is still in hand: a search of so many positions sees seven or eight cards
 * deep, and a turn of fifteen would be ended after eight (found 2026-12-27: no turn of Last Train's had more than seven).
 */
export class Pilot {
  private rest: PlanStep[] = [];
  private readonly game: Game;
  private readonly params: T2Params;
  constructor(game: Game, look: keyof typeof LOOKS) {
    this.game = game;
    this.params = LOOKS[look];
  }
  meets(): void {
    this.rest = [];
  }
  act(state: GameState): Action {
    const { game, params } = this;
    const sample = publicModel(game, state).sample(0);
    const es = simIn(game, sample);
    if (es.enc.pending !== null) {
      this.rest = [];
      return takesOne(es) ? takeChoice(es, params, decisionCounter(params)).action : pendingChoice(es);
    }
    const next = followPlan(this.rest, game, sample);
    if (next !== null && (next.t !== "endTurn" || (playActionsOf(es).length === 0 && mechActs(es, "rest").length === 0))) return next;
    const counter = decisionCounter(params);
    const actions = planActions(searchTurn(game, sample, params, counter).plans[0]!);
    this.rest = planRest(game, sample, actions, counter);
    return actions[0]!;
  }
}

/** A turn: what it took off the foes, their part of it with it, how many cards were played in it, and what was done. */
export type Turn = { readonly did: number; readonly plays: number; readonly acts: readonly string[] };
/** `foes`: the health they came with, those who came later with it. */
export type Fight = {
  readonly act: number;
  readonly tier: string;
  readonly fight: string;
  readonly foes: number;
  readonly turns: readonly Turn[];
  readonly over: "won" | "lost" | "left";
  readonly cost: number;
  readonly deck: readonly string[];
  readonly things: readonly string[];
  readonly money: number;
};

const quiet = createLog(false);
const bareOf = (x: string): string => x.replace(/\++$/, "");
const encOf = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc : null);
/** The health of each foe that stands, by who it is. */
const bars = (s: GameState): Map<number, number> => new Map((encOf(s)?.enemies ?? []).map((e) => [e.uid as number, e.hp]));
const cardOf = (s: GameState, uid: number | string): string => {
  const c = s.run.deck[uid as keyof typeof s.run.deck];
  return c === undefined ? "?" : `${c.card}${c.tier > 0 ? "+" : ""}`;
};
/** What was done, in a word; where a turn is laid out and then ended as one, every card of it by its name. */
const nameOf = (s: GameState, a: Action): string => (a.t === "play" ? cardOf(s, a.card) : a.t === "mech" ? `[${a.id} ${a.payload}]` : a.t === "endTurn" ? `end${a.payload === "" ? "" : ` ${a.payload.replace(/\d+(?=@)/g, (n) => cardOf(s, n))}`}` : a.t);

/** Counts a fight as it goes by. */
class Tally {
  foes = 0;
  readonly turns: { did: number; plays: number; acts: string[] }[] = [{ did: 0, plays: 0, acts: [] }];
  private was: Map<number, number>;
  private turn: number;
  /** How many times their health the foes were given: one that is sent away takes only its own with it. */
  private readonly thick: number;
  constructor(s: GameState, thick = 1) {
    this.thick = thick;
    this.was = bars(s);
    for (const [, hp] of this.was) this.foes += hp;
    this.turn = encOf(s)?.turn ?? 1;
  }
  saw(before: GameState, a: Action, after: GameState): void {
    const t = this.turns.at(-1)!;
    // Whoever has lost stands before nobody any more, and has felled none of them.
    if (after.screen.screen === "over" && after.screen.result === "lost") return void t.acts.push(nameOf(before, a));
    const now = bars(after);
    for (const [k, hp] of this.was) t.did += now.has(k) ? Math.max(0, hp - now.get(k)!) : hp / this.thick;
    for (const [k, hp] of now) if (!this.was.has(k)) this.foes += hp;
    this.was = now;
    if (a.t === "play") t.plays++;
    t.acts.push(nameOf(before, a));
    const enc = encOf(after);
    if (enc !== null && enc.turn !== this.turn) {
      this.turn = enc.turn;
      this.turns.push({ did: 0, plays: 0, acts: [] });
    }
  }
}

/** The game with its stop on the cards of a turn taken away (rule 160); one that has none is itself. */
const loosened = new WeakMap<Game, Game>();
export function loose(game: Game): Game {
  let to = loosened.get(game);
  if (to === undefined) {
    const { content } = game;
    to = { ...game, content: { ...content, economy: { ...content.economy, playsPerTurn: { limit: 5000, shownFrom: 5000 } } } };
    loosened.set(game, to);
  }
  return to;
}

/** A turn is ended for the player after so many acts, stop or no stop: it is without end for all we ask. */
export const ENDLESS = 150;

// ---------------------------------------------------------------------------
// A deck before foes that hardly fall: what its best turn can do.

/** Cards by id, with a + for each time made better; a thing with a star. */
export type Bag = readonly string[];
export type Post = { readonly fight: string; readonly act: number; readonly seed: number };
export type Tried = { readonly turns: readonly number[]; readonly plays: readonly number[]; readonly best: number; readonly acts: readonly string[]; readonly ms: number; /** The health the fight took, and whether it was won. */ readonly cost: number; readonly won: boolean };

/** A card of a deck by its name, each + a time made better over what the game deals. */
function cardNamed(game: Game, name: string): { readonly card: CardId; readonly upgraded: boolean; readonly tier?: number } {
  const card = name.replace(/\++$/, "") as CardId;
  const up = name.length - card.length;
  return up === 0 ? { card, upgraded: false } : { card, upgraded: true, tier: (game.content.tuning.starterTier ?? 0) + up };
}
const cardsOf = (bag: Bag): string[] => bag.filter((x) => !x.startsWith("*"));
const thingsOf = (bag: Bag): string[] => bag.flatMap((x) => (x.startsWith("*") ? [x.slice(1)] : []));

/**
 * So many turns before foes with `thick` times their health, by a player who cannot die: what each turn took off them. The
 * first `front` cards of the deck are the first she draws: what they do together is asked here, and how often they meet in
 * whole runs.
 */
export function post(game: Game, deck: Bag, at: Post, { turns = 4, thick = 12, look = "thin" as Look, told = false, front = 0, lent = 400 } = {}): Tried {
  const start = encounterState(game, {
    caseId: at.fight as CaseId, difficulty: "hard", soured: false, act: at.act as never, hp: game.content.economy.maxHp, flags: [],
    deck: cardsOf(deck).map((c) => cardNamed(game, c)), relics: [...new Set(thingsOf(deck))] as never[],
  }, at.seed);
  const t0 = performance.now();
  const none: Tried = { turns: [], plays: [], best: 0, acts: [], ms: 0, cost: 0, won: false };
  let s = start;
  const enc = encOf(s);
  if (enc === null || enc.outcome !== null) return none;
  if (thick !== 1) for (const e of enc.enemies) {
    e.hp = Math.round(e.hp * thick);
    e.maxHp = Math.round(e.maxHp * thick);
  }
  if (front > 0) {
    const { piles } = enc;
    const held = piles.hand.length;
    const all = [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen];
    const first = Object.values(s.run.deck).map((c) => c.uid).slice(0, front).filter((u) => all.includes(u));
    const order = [...first, ...all.filter((u) => !first.includes(u))];
    Object.assign(piles, { hand: order.slice(0, held).map((uid) => ({ uid, paired: false })), window: [], unseen: order.slice(held) });
  }
  s.run.maxHp += lent;
  s.run.hp += lent;
  let had = s.run.hp;
  const pilot = pilotOf(game, look);
  const tally = new Tally(s, thick);
  for (let n = 0; n < turns * (ENDLESS + 20); n++) {
    const e = encOf(s);
    if (e === null || e.outcome !== null || tally.turns.length > turns) break;
    let a = pilot.act(s);
    // Whoever plays on for ever is stopped by us and not by the game.
    if (tally.turns.at(-1)!.acts.length >= ENDLESS && e.pending === null && a.t !== "endTurn") a = { t: "endTurn", payload: "" } as Action;
    let r = step(game, s, a, { events: false });
    if (!r.ok) {
      pilot.meets();
      const plain = { t: "endTurn", payload: "" } as Action;
      r = step(game, s, a.t === "endTurn" ? a : plain, { events: false });
      if (!r.ok) break;
      a = a.t === "endTurn" ? a : plain;
    }
    tally.saw(s, a, r.state);
    s = r.state;
    // Health is lent anew before it runs out, on a state that is ours alone; a little of it is lent once, for what is paid for with health is dear.
    if (lent >= 100 && encOf(s) !== null && s.run.hp < lent / 2) {
      s = structuredClone(s) as GameState;
      s.run.hp += lent;
      had += lent;
    }
  }
  const over = s.screen.screen === "over";
  const done = tally.turns.slice(0, turns);
  const did = done.map((t) => t.did);
  const best = Math.max(0, ...did);
  return { turns: did, plays: done.map((t) => t.plays), best, acts: told ? done[did.indexOf(best)]!.acts : [], ms: performance.now() - t0, cost: Math.max(0, had - (over ? 0 : s.run.hp)), won: !over && (encOf(s) === null || encOf(s)!.outcome === "victory") };
}

// ---------------------------------------------------------------------------
// Whole runs.

/** What was laid out between fights, for nothing or for sale, and which of it was taken. */
export type Offer = { readonly act: number; readonly of: readonly string[]; readonly took: string | null; readonly sold: boolean };
export type Trail = { readonly run: number; readonly won: boolean; readonly act: number; readonly fights: readonly Fight[]; readonly offers: readonly Offer[]; readonly fell: string | null; readonly ms: number };
/** Health lent for a fight, so that a run goes on past every loss. */
const LENT = 150;
/** The deck of a run by name, a + for each time a card was made better over what the game deals. */
const namesOf = (s: GameState, dealt: number): string[] => Object.values(s.run.deck).flatMap((c) => (c.lifetime === "run" ? [`${c.card}${"+".repeat(Math.max(0, c.tier - dealt))}`] : []));

/** One run: the pilot fights, `road` chooses everything between fights. `on`: it goes on whatever a fight costs, whole again before each. */
export function trail(game0: Game, k: number, road: Road, { on = false, look = "plain" as Look, difficulty = "hard" as "hard" | "regular", longest = 30, gift = 0, extra = [] as Bag, extraAt = 1, fights: fighter = null as Fights | null } = {}): Trail {
  const t0 = performance.now();
  let s = newRun(game0, { seed: seed(k), difficulty });
  /** What a run is given, at its start or as an act begins: what a strong thing is worth early, and what late. */
  const given = (x: GameState): GameState => {
    const to = structuredClone(x) as GameState;
    for (const c of cardsOf(extra)) createCard(to.run, bareOf(c) as CardId, (game0.content.tuning.starterTier ?? 0) + c.length - bareOf(c).length, "run", gainPlace(to));
    for (const t of thingsOf(extra)) giveRelic({ game: game0, state: to, log: quiet }, t as RelicId);
    return to;
  };
  let owed = extra.length > 0;
  if (owed && extraAt <= 1) [s, owed] = [given(s), false];
  if (gift > 0) s = { ...s, run: { ...s.run, maxHp: s.run.maxHp + gift, hp: s.run.hp + gift } };
  const game = gameForRun(game0, s.run);
  road.reset();
  const pilot = fighter ?? pilotOf(game, look);
  const fights: Fight[] = [];
  const offers: Offer[] = [];
  // What counts the fight it is in; written in the functions below, so it is read as what it may be.
  let tally = null as Tally | null;
  let from = 0;
  let met: GameState | null = null;
  let last: string | null = null;
  const keyOf = (x: GameState): string | null => encOf(x)?.key ?? null;
  const lend = (x: GameState, n: number): GameState => (on ? { ...x, run: { ...x.run, maxHp: x.run.maxHp + n, hp: x.run.maxHp + n } } : x);
  const enter = (x: GameState): GameState => {
    if (encOf(x) === null) return x;
    pilot.meets();
    const to = lend(x, LENT);
    [tally, from, met, last] = [new Tally(to), to.run.hp, to, encOf(to)!.caseId];
    return to;
  };
  const close = (now: GameState, over: Fight["over"]): void => {
    if (tally === null || met === null) return;
    const enc = encOf(met)!;
    const left = over === "lost" ? 0 : Math.min(now.run.hp, s.run.hp);
    fights.push({ act: met.run.act, tier: caseDef(game.content, enc.caseId).tier, fight: enc.caseId, foes: tally.foes, turns: tally.turns, over, cost: Math.max(0, from - left), deck: namesOf(met, game.content.tuning.starterTier ?? 0), things: [...met.run.relics], money: met.run.gold });
    tally = null;
  };
  s = enter(s);
  for (let n = 0; n < 6000 && s.screen.screen !== "over"; n++) {
    if (owed && s.run.act >= extraAt && encOf(s) === null) [s, owed] = [given(s), false];
    const enc = encOf(s);
    let a: Action;
    if (enc !== null) {
      if (enc.turn > longest) {
        close(s, "left");
        break;
      }
      a = pilot.act(s);
      if (tally!.turns.at(-1)!.acts.length >= ENDLESS && enc.pending === null) a = { t: "endTurn", payload: "" } as Action;
    } else {
      const obs = observe(game, s);
      road.sees?.(s);
      const d = road.decide(obs, publicModel(game, s));
      const legal = legalAction(game, s, d.key);
      if (legal === null) throw new Error(`the road chose ${d.key}`);
      a = legal.action;
      const named = (x: Action): string | null => (x.t === "takeCard" || x.t === "buyCard" ? String(x.card) : x.t === "takeRelic" || x.t === "buyRelic" ? `*${String(x.relic)}` : null);
      const of = obs.legal.flatMap((l) => named(l.action) ?? []);
      // A shop is one offer however often it is looked at: what is bought there is told with what still stood there.
      if (of.length > 0) offers.push({ act: s.run.act, of: [...new Set(of)], took: named(a), sold: a.t === "buyCard" || a.t === "buyRelic" || obs.legal.some((l) => l.action.t === "buyCard" || l.action.t === "buyRelic") });
    }
    const was = keyOf(s);
    const r = step(game, s, a, { events: false });
    if (!r.ok) {
      if (enc !== null) {
        pilot.meets();
        const e = step(game, s, { t: "endTurn", payload: "" } as Action, { events: false });
        if (e.ok) {
          tally!.saw(s, { t: "endTurn", payload: "" } as Action, e.state);
          s = e.state;
          continue;
        }
      }
      throw new Error(`refused ${JSON.stringify(a)} ${JSON.stringify(r.rejected)}`);
    }
    let next = r.state;
    const now = keyOf(next);
    if (was !== null && tally !== null) tally.saw(s, a, next);
    if (now !== was) {
      if (was !== null) {
        close(next, next.screen.screen === "over" && next.screen.result === "lost" ? "lost" : "won");
        next = lend(next, -LENT);
      }
      if (now !== null) next = enter(next);
    }
    s = next;
  }
  const won = s.screen.screen === "over" && s.screen.result === "won";
  return { run: k, won, act: s.run.act, fights, offers, fell: won ? null : last, ms: performance.now() - t0 };
}

// ---------------------------------------------------------------------------
// What there is to be found.

/** Every card and thing a run can be offered; a starting card is none, for it need not be found. */
export function pieces(game: Game): { readonly cards: readonly string[]; readonly things: readonly string[] } {
  const starts = new Set<string>(game.content.starterDeck);
  return {
    cards: Object.values(game.content.cards).filter((c) => c.type !== "junk" && c.rarity !== "special" && c.rarity !== "starter" && !starts.has(c.id) && isOffered(game, c.id)).map((c) => c.id),
    things: Object.values(game.content.relics).filter((r) => r.rarity !== ("starter" as never) && r.place?.at !== "none" && isOffered(game, r.id)).map((r) => r.id),
  };
}
