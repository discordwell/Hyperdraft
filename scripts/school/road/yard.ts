// The roguelike as the school's programs hold it: the game, a quick player that goes on from any state, and what a run is made of.
//
// YARD says where a checkout of the branch yard-trunk has its folder yard/ (~/yard/yard without it). Nothing there is
// changed. The game is Moult: a run is three acts of fifteen stops, and its own folder has players of every strength.

import { homedir } from "node:os";
import { join } from "node:path";

export const YARD = process.env.YARD ?? join(homedir(), "yard/yard");
const from = (path: string) => import(join(YARD, path)) as Promise<any>;
export const core = await from("packages/core/src/index.ts");
export const sim = await from("packages/sim/src/index.ts");
export const { game } = await from("games/moult/content/index.ts");
export const { think, KNOWS, QUICK, FIRST } = await from("games/moult/players/think.ts");
const { worthOf } = await from("games/moult/players/worth.ts");
export const { knows, blind, keen, cardIn, PLAIN } = await from("games/moult/players/choose.ts");
const { RELICS } = await from("games/moult/players/measured.ts");
const { actionKey, caseDef, cloneState, endTurnThroughEnemyTurn, legalAction, newRun, observe, playActionsOf, seed, step } = core;
const { applyInPlace, chanceMark, metChance, pendingChoice, publicModel, resolvePending, simIn } = sim;

export type State = any;
export type Key = string;
export type Level = "regular" | "hard";

export const start = (n: number, level: Level): State => newRun(game, { seed: seed(n), difficulty: level });
export const fighting = (s: State): boolean => s.screen.screen === "encounter";
export const over = (s: State): boolean => s.screen.screen === "over";
export const won = (s: State): boolean => over(s) && s.screen.result !== "lost";
export const legal = (s: State): Key[] => core.legalActions(game, s).map((a: any) => a.key);
/** On the road, with the next stop to choose. */
export const onTheMap = (s: State): boolean => s.screen.screen === "board" && legal(s).some((k) => k.startsWith("travel"));

export function act(s: State, key: Key): State {
  const a = legalAction(game, s, key);
  const next = a === null ? null : step(game, s, a.action, { events: false });
  if (next === null || !next.ok) throw new Error(`${key} cannot be done here`);
  return next.state;
}

/** The same page with all that it hides dealt anew: the pile, what foes have not shown, every offer and fight to come. */
export const dealt = (s: State, n: number): State => publicModel(game, s).sample(n);
/** Whether `key` turned something up that could not be known (a card drawn, a blow that may miss). */
export function turnedUp(s: State, key: Key): boolean {
  const es = simIn(game, cloneState(s)), mark = chanceMark(es);
  applyInPlace(es, legalAction(game, s, key).action);
  return es.enc.outcome === null && metChance(mark, es);
}

// ── the quick player ─────────────────────────────────────────────────────────
/** What a jar is worth kept (the game's own number). */
const JAR: Record<string, number> = { normal: 9, elite: 5, boss: 1.5 };
const counted = { steps: 0 };

/**
 * What it does next in a fight: its turn, up to the first thing it cannot know. A search of this turn alone, by the game's
 * own sense of how a fight stands once the foes have moved (worth.ts), on one deal of what is hidden. A whole run by it
 * takes about 2 seconds of a core, and it wins about as often as the game's own players that take 6 to 15.
 */
export function quick(s: State, beam = 4, nodes = 30): Key[] {
  const root = dealt(s, 0), es0 = simIn(game, root);
  if (es0.enc.pending !== null) return [actionKey(pendingChoice(es0))];
  const { tier } = caseDef(game.content, es0.enc.caseId), temper = { death: 90, boss: tier === "boss" };
  const jars = new Set((es0.enc.rack ?? []).map((r: any) => r.card));
  const ended = (at: State): number => { const es = simIn(game, cloneState(at)); endTurnThroughEnemyTurn(es, ""); return worthOf(es, temper); };
  type Node = { at: State; plays: any[]; worth: number; jar: number; /** After so many plays something was turned up. */ stop: number; won?: boolean };
  let best: Node = { at: root, plays: [], worth: ended(root), jar: 0, stop: 0 }, level = [best], opened = 0;
  const seen = new Set<string>();
  while (level.length > 0 && opened < nodes) {
    const next: Node[] = [];
    for (const n of level) {
      if (opened++ >= nodes) break;
      const all = playActionsOf(simIn(game, n.at)), owed = all.filter((a: any) => a.t === "mech" && a.payload !== "moult"), kinds = new Set<string>();
      for (const a of owed.length > 0 ? owed : all) {
        if (a.t === "play") {
          const c = n.at.run.deck[a.card], kind = `${c.card}${c.tier}${a.target}${a.how ?? ""}`;
          if (kinds.has(kind)) continue;
          kinds.add(kind);
        }
        const at = cloneState(n.at), es = simIn(game, at), mark = chanceMark(es);
        applyInPlace(es, a);
        resolvePending(es, counted);
        const jar = n.jar + (a.t === "play" && jars.has(a.card) ? (JAR[tier] ?? 6) : 0), plays = [...n.plays, a], stop = n.stop || (metChance(mark, es) ? plays.length : 0);
        const e = es.enc, done = e.outcome !== null;
        const page = done ? "" : `${at.run.hp}|${e.player.energy}|${e.player.block}|${e.piles.hand.map((h: any) => at.run.deck[h.uid].card).sort()}|${e.enemies.map((x: any) => x.hp)}|${e.player.statuses.grit}`;
        if (!done && seen.has(page)) continue;
        seen.add(page);
        const one = { at, plays, worth: (done ? worthOf(es, temper) : ended(at)) - jar, jar, stop, won: e.outcome === "victory" };
        if (one.worth > best.worth) best = one;
        if (!done) next.push(one);
      }
    }
    level = next.sort((a, b) => b.worth - a.worth).slice(0, beam);
  }
  const keys = best.plays.map(actionKey);
  return best.stop > 0 ? keys.slice(0, best.stop) : best.won === true ? keys : [...keys, "endTurn:"];
}

/** A fight can go on for ever: Loy climbs into every shell she leaves, and she grows by each. One that has taken so many turns, or so many acts since it was played on, is given up, and counts as lost. */
const LONG = 40, ACTS = 200;
export const endless = (s: State): boolean => fighting(s) && s.screen.enc.turn > LONG;

type Thinks = (s: State) => Key[];
/** Plays the fight on to its end, first by `line`. A fight given up comes back as it stands. */
export function fought(s: State, line: readonly Key[] = [], think: Thinks = quick): State {
  let left = [...line];
  for (let acts = 0; fighting(s) && !endless(s) && acts < ACTS; acts++) {
    let key = left.shift();
    if (key === undefined || legalAction(game, s, key) === null) { left = think(s); key = left.shift()!; }
    s = act(s, key);
  }
  return s;
}

/** What the game's own strongest player does between fights. */
export const wise = (s: State): Key => knows(game, s, observe(game, s), PLAIN);
export type Road = (s: State) => Key;

/** Plays on, fights by the quick player and the road by `road`, until `stop` or the end of the run, or in a fight that is given up. */
export function goOn(s: State, stop: (s: State) => boolean = over, road: Road = wise, think: Thinks = quick): State {
  while (!over(s) && !stop(s)) {
    if (!fighting(s)) s = act(s, road(s));
    else if (fighting((s = fought(s, [], think)))) break;
  }
  return s;
}

// ── what a run is made of ────────────────────────────────────────────────────
/** A run between two fights, as the judge sees it (judge.ts). */
export type Has = { act: number; day: number; hp: number; most: number; gold: number; jars: number; cards: string[]; relics: string[]; boss: string; ahead: number[] };

const KINDS = ["rest", "shop", "chest", "event", "hard", "fight"];

/** Of each kind of stop, whether one can be next, within two and within four; and the fewest fights to the boss, the most rests, and how many ways on there are. */
function roadAhead(run: any): number[] {
  const map = run.map;
  if (map === undefined) return [];
  const by = new Map<string, any>(map.stops.map((x: any) => [x.id, x]));
  let here: any[] = map.at === null || map.act !== run.act ? map.stops.filter((x: any) => x.row === 0) : by.get(map.at).to.map((id: string) => by.get(id));
  const ways = here.length, soonest = KINDS.map(() => 9), fewest = new Map<string, number>(), most = new Map<string, number>();
  const walk = (of: Map<string, number>, best: (...xs: number[]) => number, counts: (kind: string) => number) => {
    const go = (x: any): number => {
      if (!of.has(x.id)) of.set(x.id, counts(x.kind) + (x.to.length === 0 ? 0 : best(...x.to.map((id: string) => go(by.get(id))))));
      return of.get(x.id)!;
    };
    return here.length === 0 ? 0 : best(...here.map(go));
  };
  const least = walk(fewest, Math.min, (k) => (k === "fight" ? 1 : k === "hard" ? 2 : 0)), rests = walk(most, Math.max, (k) => (k === "rest" ? 1 : 0));
  for (let far = 1; far <= 4 && here.length > 0; far++) {
    for (const x of here) { const k = KINDS.indexOf(x.kind); if (k >= 0) soonest[k] = Math.min(soonest[k]!, far); }
    here = [...new Set(here.flatMap((x) => x.to))].map((id) => by.get(id));
  }
  return [...soonest.flatMap((far) => [far <= 1 ? 1 : 0, far <= 2 ? 1 : 0, far <= 4 ? 1 : 0]), least, rests, ways];
}

export function has({ run }: State): Has {
  return {
    act: run.act, day: run.day, hp: run.hp, most: run.maxHp, gold: run.gold, jars: (run.favors ?? []).length,
    cards: Object.values(run.deck).map((c: any) => c.card + (c.tier > 0 ? "+" : "")), relics: [...run.relics], boss: run.deal?.places?.[run.act]?.boss ?? "", ahead: roadAhead(run),
  };
}

/** What the game's own players have measured a card to be worth in this deck, and a relic, in health a fight. */
export function cardWorth(cards: readonly string[], at: number): number {
  const held = cards.filter((_, i) => i !== at).map((c) => ({ card: c.replace("+", ""), upgraded: c.endsWith("+") })), c = cards[at]!;
  return cardIn(game, held, c.replace("+", ""), c.endsWith("+"), PLAIN);
}
export const relicWorth = (id: string): number => RELICS[id] ?? 1.5;
