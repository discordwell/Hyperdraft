// How hard the game is for a wild deck: decks as strong runs have them, each fought through a list of fights by the
// player such a deck asks for (`FreeBot`), in one table. It changes nothing and says no number of its own: run it before and after a change.
//
//   node games/only-skating/players/proof.ts --decks FILE [--fights act3,act4,bosses | a3-boss,a3-oath] [--only NAME,NAME]
//        [--shuffles 1] [--player free|strongest|careful] [--workers 8] [--out ROWS] [--label TEXT]
//   node games/only-skating/players/proof.ts --read ROWS [MORE ...]          the same tables from rows kept; two files or more: side by side
//   node games/only-skating/players/proof.ts --loop --decks FILE [--fights a3-boss]     how far one line goes if she never lands it
//   node games/only-skating/players/proof.ts --runs 30 [--from 2000] --out RUNS [--doors DECKS] [--player strongest] [--workers 4]
//
// FILE has one deck a line: `{name, run}`, a run as it stood at a door (`--runs ... --doors` writes them, and so does
// `spots.ts --boards`), or one told by hand: `{name, act, cards: ["kickflip+", ...], parts: [...], gifts: [["edge", 1, "paid"], ...],
// ate: ["kickflip", ...] | worm: {spin: 2, ...}, hp, maxHp, coin}`, where `ate` is what the Can of Worms has had, and `worm` its symbols.
// `--fights`: `act1` to `act4` are an act's ordinary, hard and boss fights, `bosses` each act's last, else fights by their keys;
// `--shuffles 2` fights each on two shuffles.
//
// The columns: fights won; the health a fight took, by how much; her turns; fights won in one, and
// those of more whose last turn was won without a card; the moves foes made of those they showed; plays a
// turn, and the most in one; laps: the cards played into the longest line for each card of the deck; biggest: the most a landing dealt
// for the health the fight had left then (1 would have ended it); golden hands; feats: the share of landings that held the act's own feat
// (the last acts': the Emperor's Own Groove). A won fight in one turn with nothing lost asked nothing of her.
//
// `--loop` plays whatever keeps a turn going, over three turns ridden on, and never lands: a turn of all the cards the game lets
// her play would go on for ever, and the last column says what each ten of them still add to the line.
//
// `--runs` plays whole runs on Hard as `rows.ts` does (its `--read` reads the file) and keeps her run at the door of
// each act's first fight and of the last one.

import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Action, ActionKey, CardId, EncSim, EnemyUid, Game, GameState, LegalAction, LogEntry, Observation } from "../../../packages/core/src/index.ts";
import { actionKey, compareRiskWrites, createLog, encSim, enemyDef, enemyMaxHp, forecastTurn, legalAction, newRun, observe, seed, step, waveSlots } from "../../../packages/core/src/index.ts";
import type { Bot, Decision, PublicModel } from "../../../packages/sim/src/index.ts";
import { mix, publicModel, seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS, PART_KEYS, part } from "../content/keys.ts";
import type { PartKey } from "../content/keys.ts";
import { blessingsOf } from "../mechanics/debt/blessings.ts";
import { NO_ROAD } from "../mechanics/debt/road.ts";
import type { Feat } from "../mechanics/feats.ts";
import { featsOf, featsOn } from "../mechanics/feats.ts";
import { cardLineOf, symbolsAt } from "../mechanics/line/data.ts";
import { landingOf } from "../mechanics/line/landing.ts";
import { getsUpWith, secondPart } from "../mechanics/line/habits.ts";
import { receiverOf, velvetOf } from "../mechanics/line/park.ts";
import { daemonsStanding, lineOf as lineIn } from "../mechanics/state.ts";
import type { Bar, BlessingId, CardLanding } from "../mechanics/types.ts";
import * as saved from "../mechanics/saved.ts";
import { DEBT, KINDS, LINE, LINE_EV, barSize, emptyBar, unpackBar } from "../mechanics/types.ts";
import { playerFlags } from "./forks.ts";
import { playerBy } from "./last-park.ts";
import { lineView, sizeOfAct } from "./record.ts";
import type { Run } from "./rows.ts";
import { pageOf, playRow } from "./rows.ts";
import { startOn } from "./spots.ts";

type RunNow = GameState["run"];
type Told = { readonly name: string; readonly act?: number; readonly cards: readonly string[]; readonly parts?: readonly string[]; readonly gifts?: readonly (readonly [id: string, act: number, paid?: string])[]; readonly ate?: readonly string[]; readonly worm?: Partial<Bar>; readonly hp?: number; readonly maxHp?: number; readonly coin?: number };
type Deck = { readonly name: string; readonly run: RunNow };

/** One fight: what it took, and how. */
type Row = {
  readonly deck: string;
  readonly fight: string;
  readonly shuffle: number;
  readonly label: string;
  readonly cards: number;
  readonly hp: number;
  /** Health lost; `dead`: the fight was lost, or was not over after `TURNS`. */
  readonly took: number;
  readonly dead: boolean;
  readonly turns: number;
  /** The room's own moves: those made, of those shown as her turns began. */
  readonly made: number;
  readonly shown: number;
  readonly plays: readonly number[];
  readonly laps: number;
  readonly biggest: number;
  readonly landings: number;
  readonly hands: number;
  readonly feats: number;
  readonly secs: number;
};

const TURNS = 40;
/** The most cards this player plays in a turn. The game has no such limit, and a deck that goes round (No Brakes) stops here. */
const LIMIT = 30;
/** How often `--loop` asks what its line would deal, in cards. */
const STEP = 10;
/** What is fought where no fight is named: the last acts' hard fights and bosses, three ordinary ones of Act 3 and Act 2's boss. */
const USUAL = "a3-oath,a3-private,a3-boss,a4-park,a3-first-brooms,a3-review,a3-ledges,a2-boss";

// ---- the decks ---------------------------------------------------------------------------------------------------------

/** What a told deck names, or an error that says what is no card, part or gift of the game. */
const known = <T extends string>(name: string, all: readonly T[], what: string): T => all.find((x) => x === name) ?? fail(`no ${what} ${name}`);

/** A told deck as a run stands: nothing but what was told, and what a new run on Hard has. */
function toldRun(t: Told): RunNow {
  const run = structuredClone(newRun(game, { seed: seed(1), difficulty: "hard" }).run) as RunNow & { mech: Record<string, unknown> };
  const tierOf = (c: string): readonly [CardId, number] => [known(c.replace("+", ""), Object.keys(game.content.cards), "card") as CardId, c.endsWith("+") ? 1 : 0];
  run.act = (t.act ?? 3) as RunNow["act"];
  run.maxHp = t.maxHp ?? run.maxHp;
  run.hp = t.hp ?? run.maxHp;
  run.gold = t.coin ?? 0;
  run.deck = Object.fromEntries(t.cards.map((c, i) => [i + 1, { uid: i + 1, card: tierOf(c)[0], tier: tierOf(c)[1], lifetime: "run", origin: String(i + 1) }])) as unknown as RunNow["deck"];
  run.nextCardUid = t.cards.length + 1;
  run.relics = (t.parts ?? []).map((p) => part(known(p, PART_KEYS, "part")));
  const eaten: Bar = { ...emptyBar(), ...t.worm };
  for (const c of t.ate ?? []) {
    const d = cardLineOf(game, game.content.cards[tierOf(c)[0]]!);
    if (d !== null) for (const k of KINDS) eaten[k] += symbolsAt(d, tierOf(c)[1] as 0 | 1)[k];
  }
  const gods = blessingsOf();
  const gifts = (t.gifts ?? []).map(([id, act], i) => ({ id: id as BlessingId, god: (gods.find((b) => b.id === id) ?? fail(`no gift ${id}`)).god, act, debt: i + 1 }));
  const owed = gifts.filter((_, i) => t.gifts![i]![2] !== "paid").map((b) => ({ id: b.debt, god: b.god, blessing: b.id, act: b.act, from: "stash", road: NO_ROAD }));
  run.mech[LINE] = { ...(run.mech[LINE] as object | null), company: { eaten, stamped: [], waits: null } };
  run.mech[DEBT] = { ...(run.mech[DEBT] as object | null), blessings: gifts, owed, letGo: gifts.map((b) => b.debt).filter((d) => !owed.some((o) => o.id === d)), nextId: gifts.length + 1 };
  return run;
}

const fail = (why: string): never => {
  throw new Error(why);
};
const linesOf = <T>(f: string): T[] => (existsSync(f) ? readFileSync(f, "utf8").split("\n").filter((l) => l.trim() !== "").map((l) => JSON.parse(l) as T) : fail(`no file ${f}`));
export const decksOf = (file: string): Deck[] => linesOf<Partial<Deck> & Told & { readonly by?: string; readonly seed?: number; readonly from?: string }>(file).map((d) => ({ name: d.name ?? `${d.by}-${d.seed}-${d.from}`, run: asKept(d.run ?? toldRun(d)) }));

/** A run kept by an earlier build as this one keeps it, where the build has a way to (`wholeSave`, once the worms count meals). */
const asKept = (run: RunNow): RunNow => {
  const { wholeSave } = saved as { readonly wholeSave?: (g: Game, s: GameState) => GameState };
  return wholeSave === undefined ? run : wholeSave(game, { run, screen: { screen: "board" } } as unknown as GameState).run;
};

/** The fights a list names, in the page's order. */
export function fightsOf(list: string): string[] {
  const asked = list.split(",");
  const is = (k: string, a: string): boolean => a === k || (a === "bosses" ? FIGHTS[k]!.tier === "boss" : a === `act${FIGHTS[k]!.act}` && FIGHTS[k]!.under !== true);
  for (const a of asked) if (!Object.keys(FIGHTS).some((k) => is(k, a))) throw new Error(`no fight ${a}`);
  return Object.keys(FIGHTS).filter((k) => asked.some((a) => is(k, a)));
}

// ---- one fight ---------------------------------------------------------------------------------------------------------

/** All the health the fight still has: those who stand, whoever is to come, and what each gets back up with. */
function leftOf(state: GameState): number {
  const es = encSim({ game, state, log: createLog(false) });
  const s = lineIn(es);
  const up = es.enc.enemies.filter((e) => e.hp > 0);
  const to = es.enc.waves.flatMap((w, i) => (w.came > 0 ? [] : waveSlots(es, i).map((x) => ({ enemy: x.enemy, hp: enemyMaxHp(game, es.run, enemyDef(game.content, x.enemy)) }))));
  const hidden = velvetOf(es) === null ? null : receiverOf(game);
  const receiver = hidden === null || up.some((e) => e.enemy === hidden) ? 0 : enemyMaxHp(game, es.run, enemyDef(game.content, hidden));
  return Math.max(1, up.reduce((n, e) => n + e.hp + e.block + (s === null ? 0 : getsUpWith(es, s, e)), 0) + to.reduce((n, x) => n + x.hp + secondPart(game, es.run.act, x.enemy, x.hp), 0) + receiver);
}

/** The room's own, not a debt's daemons, with a move to make this turn. */
function due(state: GameState): readonly EnemyUid[] {
  if (state.screen.screen !== "encounter") return [];
  const gods = new Set(daemonsStanding(encSim({ game, state, log: createLog(false) })).map((b) => b.uid));
  return state.screen.enc.enemies.filter((e) => e.hp > 0 && !e.justIn && e.intent !== null && !e.intent.hesitate && !gods.has(e.uid as number)).map((e) => e.uid);
}

type Mech = Extract<LogEntry, { readonly e: "mech" }>;
const mechs = (xs: readonly LogEntry[]): Mech[] => xs.flatMap((x) => ("block" in x ? mechs(x.children) : x.e === "mech" && x.by === LINE ? [x] : []));

/** The run as it comes to a fight of another act, on another shuffle. */
function brought(run: RunNow, key: string, shuffle: number): RunNow {
  return { ...structuredClone(run), act: FIGHTS[key]!.act as RunNow["act"], seed: seed(mix(run.seed as number, 91 + shuffle) >>> 0) };
}

export function foughtBy(bot: Bot, deck: Deck, key: string, shuffle: number, label: string): Row {
  const t0 = Date.now();
  const act = FIGHTS[key]!.act;
  const own: Feat = featsOf(sizeOfAct(act)).at(-1)!;
  let state = startOn(game, key, brought(deck.run, key, shuffle));
  bot.reset();
  const hp = state.run.hp;
  const cards = Object.values(state.run.deck).filter((c) => c.lifetime === "run").length;
  const plays: number[] = [0];
  let [turn, made, shown, inLine, longest, biggest, landings, hands, feats, opened] = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < 4000 && state.screen.screen === "encounter" && state.screen.enc.turn <= TURNS; i++) {
    turn = state.screen.enc.turn;
    if (turn !== opened) {
      opened = turn;
      shown += due(state).length;
      if (turn > 1) plays.push(0);
    }
    const obs = observe(game, state);
    const legal = legalAction(game, state, bot.decide(obs, publicModel(game, state)).key) ?? fail("the player chose what is not legal");
    const a = legal.action;
    let deals = 0;
    if (a.t === "endTurn") {
      const line = lineView(obs);
      const foe = /^land:(\d+)$/.exec(a.payload)?.[1];
      deals = (foe !== undefined ? line?.lands.find((l) => l.foe === Number(foe))?.landing.deals : a.payload === "thing" ? line?.thing?.landing.deals : 0) ?? 0;
      const told = forecastTurn(encSim({ game, state, log: createLog(false) }), { payload: a.payload });
      made += due(state).filter((uid) => told.enemies.get(uid)?.came === true && told.enemies.get(uid)?.intent?.hesitate !== true).length;
    } else if (a.t === "play") {
      plays[plays.length - 1]! += 1;
      longest = Math.max(longest, ++inLine);
    }
    const left = leftOf(state);
    const r = step(game, state, a, { events: true });
    if (!r.ok) throw new Error("a legal action was rejected");
    for (const e of mechs(r.events)) {
      if (e.ev === LINE_EV.hand) hands += 1;
      if (e.ev !== LINE_EV.landed) continue;
      landings += 1;
      inLine = 0;
      const mine = (e.about as { readonly own?: CardLanding } | undefined)?.own;
      biggest = Math.max(biggest, (mine?.landing.deals ?? deals) / left);
      if (featsOn(unpackBar(e.n), sizeOfAct(act)).some((f) => f.feat === own)) feats += 1;
    }
    state = r.state;
  }
  const dead = state.screen.screen === "over" ? state.screen.result !== "won" : state.screen.screen === "encounter";
  return { deck: deck.name, fight: key, shuffle, label, cards, hp, took: hp - (dead ? 0 : state.run.hp), dead, turns: turn, made, shown, plays, laps: longest / Math.max(1, cards), biggest, landings, hands, feats, secs: (Date.now() - t0) / 1000 };
}

// ---- one line for ever -------------------------------------------------------------------------------------------------

type Lap = { readonly deck: string; readonly fight: string; readonly cards: number; /** The cards she played each turn. */ readonly played: readonly number[]; /** What the line would deal after each `STEP` of them. */ readonly deals: readonly number[] };

/** What her line would deal now, landed on the foe it does most to. */
function dealsNow(state: GameState): number {
  const es = encSim({ game, state, log: createLog(false) });
  const s = lineIn(es);
  return s === null ? 0 : Math.max(0, ...es.enc.enemies.filter((e) => e.hp > 0).map((e) => landingOf(es, s, e.uid as number).deals));
}

type Next = { readonly action: Action; readonly state: GameState };
/** The play that leaves the most to go on with (cards in hand and energy, an energy worth two cards), and of those the one that adds most to the line; `may` says which plays are open to her. */
function goesNext(state: GameState, legal: readonly LegalAction[], may: (after: GameState, deals: number) => boolean): Next | null {
  let best: (Next & { readonly worth: number }) | null = null;
  const seen = new Set<string>();
  for (const { action } of legal) {
    if (action.t === "endTurn") continue;
    if (action.t === "play") {
      // Two copies of one card in hand are one choice.
      const { card, tier } = state.run.deck[action.card]!;
      const one = `${card}|${tier}|${action.target}|${action.how}`;
      if (seen.has(one)) continue;
      seen.add(one);
    }
    const r = step(game, state, action, { events: false });
    if (!r.ok || r.state.screen.screen !== "encounter") continue;
    const deals = dealsNow(r.state);
    if (!may(r.state, deals)) continue;
    const { piles, player } = r.state.screen.enc;
    const worth = 1000 * (piles.hand.length + 2 * player.energy) + Math.min(900, deals / 10);
    if (best === null || worth > best.worth) best = { action, state: r.state, worth };
  }
  return best;
}

/** The ways her turn could end now, best first by what each takes off the fight against what it costs her: all that is left of the fight is worth `WHOLE` health, and one that wins it is worth more than any other. `all`: on every foe, not only the one it takes most from. */
type End = { readonly key: ActionKey; readonly worth: number; readonly lost: number; readonly wins: boolean };
const WHOLE = 60;
function bestEnd(state: GameState, all: boolean): End | null {
  const line = lineView(observe(game, state));
  if (line === null) return null;
  const left = leftOf(state);
  const es = (): EncSim => encSim({ game, state, log: createLog(false) });
  let best: End | null = null;
  const tries = (payload: string, takes: number, wins: boolean): void => {
    const lost = forecastTurn(es(), { payload }).lost;
    const worth = wins ? 1000 : WHOLE * Math.min(1, takes / left) - lost - (lost >= state.run.hp ? 1000 : 0);
    if (best === null || worth > best.worth) best = { key: actionKey({ t: "endTurn", payload }), worth, lost, wins };
  };
  for (const l of line.lands) if (l.landing.endsFight) return { key: actionKey({ t: "endTurn", payload: `land:${l.foe}` }), worth: 1000, lost: 0, wins: true };
  // A line ridden on is there to be landed next turn, and may be broken by then.
  tries("ride", Math.max(0, ...line.lands.map((l) => l.landing.takes)) / 2, false);
  const most = [...line.lands].sort((a, b) => b.landing.takes - a.landing.takes);
  for (const l of all ? most : most.slice(0, 1)) tries(`land:${l.foe}`, l.landing.takes, false);
  // A thing in the row: what it does to each of them who is in reach.
  const { screen } = state;
  const each = line.thing?.each ?? 0;
  if (each > 0 && screen.screen === "encounter") tries("thing", screen.enc.enemies.reduce((sum, e) => sum + Math.min(Math.max(0, e.hp), each), 0), false);
  return best;
}

/** How often in a turn the `free` player looks ahead again, where a draw was not what it had reckoned with. */
const LOOKS = 3;
/**
 * A person with a deck of free cards: every trick that costs no energy and no health, and takes nothing off what the line
 * would deal, is done first, drawing as it goes; but the turn is ended where it stands best, which a place that asks for six
 * tricks and no more puts long before the last card. It sees that by playing the turn out ahead with other draws than hers.
 * What costs energy, and a turn whose end costs health, is the careful player's. A search over orders alone gives up in a
 * turn of twenty free cards: it lands after four.
 */
class FreeBot implements Bot {
  readonly name = "free";
  private readonly inner: Bot;
  private turn = 0;
  private looks = 0;
  /** The best worth an end of this turn was seen to have, and the hand she was seen to hold after the play just made. */
  private aim = 0;
  private hand = "";
  constructor(inner: Bot) {
    this.inner = inner;
  }
  reset(): void {
    this.inner.reset();
    this.turn = 0;
  }
  private free(state: GameState): Next | null {
    if (state.screen.screen !== "encounter" || state.screen.enc.pending !== null) return null;
    const { energy } = state.screen.enc.player;
    const had = dealsNow(state);
    return goesNext(state, observe(game, state).legal, (after, deals) => after.screen.screen === "encounter" && after.screen.enc.player.energy >= energy && after.run.hp >= state.run.hp && deals >= had);
  }
  decide(obs: Observation, model: PublicModel): Decision {
    const state = model.sample(0);
    if (state.screen.screen !== "encounter" || state.screen.enc.pending !== null) return this.inner.decide(obs, model);
    const now = bestEnd(state, true);
    if (now === null) return this.inner.decide(obs, model);
    if (now.wins) return { key: now.key, steps: 0, search: null };
    if (state.screen.enc.turn !== this.turn) (this.turn = state.screen.enc.turn), (this.looks = 0), (this.hand = "");
    const next = this.free(state);
    if (next === null) return this.inner.decide(obs, model);
    if (handOf(state) !== this.hand && this.looks < LOOKS) {
      this.looks += 1;
      this.aim = now.worth;
      for (let on: Next | null = next; on !== null; on = this.free(on.state)) this.aim = Math.max(this.aim, bestEnd(on.state, false)?.worth ?? this.aim);
    }
    // The careful player looks for a card that saves the health; it does not see what a landing on a thing in the row is for.
    if (now.worth >= this.aim - 0.5) return now.lost > 0 && !now.key.endsWith(":thing") ? this.inner.decide(obs, model) : { key: now.key, steps: 0, search: null };
    this.hand = handOf(next.state);
    this.inner.reset();
    return { key: actionKey(next.action), steps: 0, search: null };
  }
}
const handOf = (state: GameState): string => (state.screen.screen === "encounter" ? state.screen.enc.piles.hand.map((h) => h.uid).join() : "");

/** The turns `--loop` plays, riding on between them: what a deck has to set up first is up by the last of them. */
const RIDES = 3;

/**
 * A player who only wants to go on: always the play that leaves the most to go on with (`goesNext`), whatever it costs, and
 * a ride when none is left. How many cards each turn was, and what the one line they are all on would deal as it grows, with
 * health enough to live through any.
 */
export function goesOn(deck: Deck, key: string): Lap {
  let state = startOn(game, key, { ...brought(deck.run, key, 0), hp: 9999, maxHp: 9999 });
  const cards = Object.values(state.run.deck).filter((c) => c.lifetime === "run").length;
  const played: number[] = [];
  const deals: number[] = [];
  let all = 0;
  for (let turn = 1; turn <= RIDES && state.screen.screen === "encounter"; turn++) {
    played.push(0);
    for (let next = goesNext(state, observe(game, state).legal, () => true); next !== null; next = goesNext(state, observe(game, state).legal, () => true)) {
      state = next.state;
      if (next.action.t !== "play") continue;
      played[turn - 1]! += 1;
      if (++all % STEP === 0) deals.push(dealsNow(state));
    }
    const on = step(game, state, { t: "endTurn", payload: "ride" }, { events: false });
    if (!on.ok) break;
    state = on.state;
  }
  return { deck: deck.name, fight: key, cards, played, deals };
}

// ---- the tables --------------------------------------------------------------------------------------------------------

const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);
const middle = (xs: readonly number[]): number => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0;
const HEAD = ["", "won", "health: none", "1-4", "5-10", "11-20", "over 20", "dead", "mean", "turns", "in 1", "last with no card", "moves made", "plays a turn", "most", "laps", "biggest", "hands", "feats"];
function lineOfTable(name: string, rs: readonly Row[]): string[] {
  const lived = rs.filter((r) => !r.dead);
  const n = (f: (took: number) => boolean): string => String(lived.filter((r) => f(r.took)).length || "");
  const sum = (f: (r: Row) => number): number => rs.reduce((k, r) => k + f(r), 0);
  return [
    name, `${lived.length}/${rs.length}`, n((x) => x <= 0), n((x) => x > 0 && x < 5), n((x) => x >= 5 && x <= 10), n((x) => x > 10 && x <= 20), n((x) => x > 20), String(rs.length - lived.length || ""),
    mean(rs.map((r) => r.took)).toFixed(1), mean(rs.map((r) => r.turns)).toFixed(1), String(rs.filter((r) => r.turns === 1).length || ""), String(lived.filter((r) => r.turns > 1 && r.plays.at(-1) === 0).length || ""), `${sum((r) => r.made)} of ${sum((r) => r.shown)}`,
    mean(rs.flatMap((r) => r.plays)).toFixed(1), String(Math.max(...rs.flatMap((r) => r.plays))), mean(rs.map((r) => r.laps)).toFixed(1), `x${middle(rs.map((r) => r.biggest)).toFixed(1)}`, (sum((r) => r.hands) / rs.length).toFixed(1), `${Math.round((100 * sum((r) => r.feats)) / Math.max(1, sum((r) => r.landings)))}%`,
  ];
}
const table = (head: readonly string[], rows: readonly (readonly string[])[]): string => [head, head.map(() => "---"), ...rows].map((r) => `| ${r.join(" | ")} |`).join("\n");

/** The last acts' hard fights and bosses come first: it is they who have to ask something of a wild deck. */
const order = (act: number, tier: string): number => (act < 3 ? 100 - 10 * act : 0) + (tier === "normal" ? 5 : act);

export function tablesOf(rows: readonly Row[]): string {
  const by = (f: (r: Row) => string): string[] => [...new Set(rows.map(f))];
  const at = (k: string): number => order(FIGHTS[k]!.act, FIGHTS[k]!.tier);
  const fights = Object.keys(FIGHTS).filter((k) => rows.some((r) => r.fight === k)).sort((a, b) => at(a) - at(b));
  const labels = by((r) => r.label);
  const of = (name: string, rs: readonly Row[]): string[][] => labels.flatMap((l) => (rs.some((r) => r.label === l) ? [lineOfTable(labels.length > 1 ? `${name}, ${l}` : name, rs.filter((r) => r.label === l))] : []));
  const tiers = [["ordinary", "normal"], ["hard", "elite"], ["boss", "boss"]] as const;
  const kinds = [1, 2, 3, 4].flatMap((act) => tiers.map(([word, tier]) => [`act ${act} ${word}`, rows.filter((r) => FIGHTS[r.fight]!.act === act && FIGHTS[r.fight]!.tier === tier), order(act, tier)] as const)).filter(([, rs]) => rs.length > 0).sort((a, b) => a[2] - b[2]);
  return [
    table(HEAD, [...of("**all**", rows), ...kinds.flatMap(([name, rs]) => of(name, rs))]),
    table(HEAD, fights.flatMap((k) => of(`${k} (${game.content.cases[k.replace(/-/g, "_") as keyof typeof game.content.cases]?.name ?? ""})`, rows.filter((r) => r.fight === k)))),
    table(HEAD, by((r) => r.deck).flatMap((d) => of(`${d} (${rows.find((r) => r.deck === d)!.cards} cards)`, rows.filter((r) => r.deck === d)))),
  ].join("\n\n");
}

export const lapsOf = (laps: readonly Lap[]): string =>
  table(["deck", "cards", "fight", "cards played, turn by turn", `the line would deal, after each ${STEP}`], laps.map((l) => [l.deck, String(l.cards), l.fight, l.played.map((n) => (n >= LIMIT ? `${n}, all she may` : String(n))).join("; "), l.deals.join(", ")]));

// ---- the jobs ----------------------------------------------------------------------------------------------------------

/** A fight lost is worse than any that goes on (rows.ts `LIVES`), told to each player of last-park.ts. */
const LIVES = "--eval loss=-100000";
/** The careful player with a narrow search, for what `free` leaves her. */
const QUICKER = [...playerFlags("reference"), "--beam 3 --distinct 1 --samples 0 --max-nodes 16 --max-steps 120", LIVES].join(" ");
export const playerNamed = (name: string): Bot => (name === "free" ? new FreeBot(playerBy(QUICKER)) : playerBy(name === "strongest" ? [...playerFlags("lookahead"), LIVES].join(" ") : name));

type Job = { readonly fight?: { readonly deck: Deck; readonly key: string; readonly shuffle: number; readonly label: string }; readonly loop?: { readonly deck: Deck; readonly key: string }; readonly run?: { readonly seed: number; readonly doors: boolean } };
type Done = { readonly row?: Row; readonly lap?: Lap; readonly run?: Run; readonly doors?: readonly (Deck & { readonly by: string; readonly seed: number; readonly act: number; readonly from: string })[] };

function did(job: Job, player: string, bot: Bot): Done {
  if (job.fight !== undefined) return { row: foughtBy(bot, job.fight.deck, job.fight.key, job.fight.shuffle, job.fight.label) };
  if (job.loop !== undefined) return { lap: goesOn(job.loop.deck, job.loop.key) };
  const at = job.run!.seed;
  const doors: { name: string; by: string; seed: number; act: number; from: string; run: RunNow }[] = [];
  let act = 1;
  const run = playRow("careful", at, bot, undefined, (before, _, after) => {
    if (before.screen.screen === "encounter" || after.screen.screen !== "encounter" || after.run.act === act) return;
    act = after.run.act;
    doors.push({ name: `${player}-${at}-act${act}`, by: player, seed: at, act, from: String(after.screen.enc.caseId).replace(/_/g, "-"), run: before.run });
  });
  return { run: { ...run, row: player }, doors: job.run!.doors ? doors : [] };
}

async function all(jobs: Job[], threads: number, player: string, each: (d: Done) => void): Promise<void> {
  await Promise.all(
    Array.from({ length: Math.min(threads, jobs.length) }, () => new Promise<void>((done, stop) => {
      const w = new Worker(new URL(import.meta.url), { workerData: { proof: player } });
      const next = (): void => {
        const j = jobs.shift();
        if (j === undefined) void w.terminate().then(() => done());
        else w.postMessage(j);
      };
      w.on("message", (d: Done) => (each(d), next()));
      w.on("error", stop);
      next();
    })),
  );
}

async function main(argv: readonly string[]): Promise<void> {
  const arg = (name: string): string | undefined => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);
  if (argv.includes("--read")) return console.log(tablesOf(argv.slice(argv.indexOf("--read") + 1).filter((a) => !a.startsWith("--")).flatMap((f, i, fs) => linesOf<Row>(f).map((r) => (fs.length > 1 && r.label === "" ? { ...r, label: String(i + 1) } : r)))));
  const player = arg("--player") ?? (argv.includes("--runs") ? "strongest" : "free");
  const threads = Number(arg("--workers") ?? availableParallelism());
  const out = arg("--out");
  if (argv.includes("--runs")) {
    const file = out ?? fail("--out RUNS");
    const had = new Set((existsSync(file) ? linesOf<Run>(file) : []).map((r) => r.seed));
    const doors = arg("--doors");
    await all(seedsOf("dev", Number(arg("--runs")), Number(arg("--from") ?? 2000)).filter((s) => !had.has(s)).map((s) => ({ run: { seed: s, doors: doors !== undefined } })), threads, player, (d) => {
      appendFileSync(file, `${JSON.stringify(d.run)}\n`);
      if (doors !== undefined) for (const b of d.doors!) appendFileSync(doors, `${JSON.stringify(b)}\n`);
    });
    return console.log(pageOf(linesOf<Run>(file)));
  }
  const only = arg("--only")?.split(",");
  const decks = decksOf(arg("--decks") ?? fail("--decks FILE")).filter((d) => only === undefined || only.includes(d.name));
  if (argv.includes("--loop")) {
    const laps: Lap[] = [];
    await all(decks.flatMap((deck) => fightsOf(arg("--fights") ?? "a3-boss").map((key) => ({ loop: { deck, key } }))), threads, player, (d) => laps.push(d.lap!));
    return console.log(lapsOf(laps));
  }
  const rows: Row[] = [];
  if (out !== undefined) writeFileSync(out, "");
  // The longest fights first, so that none is left alone at the end.
  const keys = fightsOf(arg("--fights") ?? USUAL).reverse();
  const t0 = Date.now();
  await all(keys.flatMap((key) => decks.flatMap((deck) => Array.from({ length: Number(arg("--shuffles") ?? 1) }, (_, shuffle) => ({ fight: { deck, key, shuffle, label: arg("--label") ?? "" } })))), threads, player, (d) => {
    rows.push(d.row!);
    if (out !== undefined) appendFileSync(out, `${JSON.stringify(d.row!)}\n`);
  });
  console.log(tablesOf(rows));
  console.log(`\n${rows.length} fights by ${player} in ${Math.round((Date.now() - t0) / 1000)} s`);
}

if (!isMainThread && typeof (workerData as { readonly proof?: string } | null)?.proof === "string") {
  compareRiskWrites(false);
  const { proof } = workerData as { readonly proof: string };
  let bot: Bot | null = null;
  parentPort!.on("message", (job: Job) => parentPort!.postMessage(did(job, proof, (bot ??= playerNamed(proof)))));
} else if (isMainThread && process.argv[1]?.endsWith("players/proof.ts") === true) await main(process.argv.slice(2));
