// X4b check: helpers for playing the cut's fights and reading what happened.
import type { CardUid, EncSim, EventBlock, Game, GameEvent, GameState, LogEntry, Mechanic } from "../../../packages/core/src/index.ts";
import { caseId, createLog, encSim, legalAction, observe, step } from "../../../packages/core/src/index.ts";
import type { EncounterSetup } from "../../../packages/sim/src/index.ts";
import { encounterState, makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { CASES, PREFIX, STARTER, game } from "../content/index.ts";
import { courseCard } from "../mechanics/cards.ts";
import type { CourseState } from "../mechanics/course.ts";
import type { NoiseState } from "../mechanics/noise.ts";

export const KEYS = CASES.map((c) => c.id.slice(PREFIX.length));

/** The game with one module member taken out (a control). */
export function without(g: Game, role: "defining" | "risk", member: keyof Mechanic): Game {
  const m = { ...g.rules.mechanics[role]! } as Record<string, unknown>;
  delete m[member];
  return { ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, [role]: m as unknown as Mechanic } } };
}

export function fight(g: Game, key: string, runSeed = 1, deck: readonly string[] = STARTER, hp = 60, tier = 1): GameState {
  const setup: EncounterSetup = { caseId: caseId(`${PREFIX}${key}`), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: `${PREFIX}${k}` as never, upgraded: false, tier })), relics: [], flags: [], hp };
  return encounterState(g, setup, runSeed);
}
export const read = (g: Game, s: GameState): EncSim => encSim({ game: g, state: s, log: createLog(false) });
export const courseOf = (g: Game, s: GameState): CourseState => read(g, s).enc.mech!["course"] as unknown as CourseState;
export const noiseOf = (g: Game, s: GameState): NoiseState => read(g, s).enc.mech!["noise"] as unknown as NoiseState;
export const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
export const mech = (events: readonly EventBlock[]): string[] => flat(events).flatMap((e) => (e.e === "mech" ? [`${e.by}.${e.ev}:${e.n}`] : []));
export const keyAt = (g: Game, s: GameState, u: CardUid): string => courseCard(g.content.cards[s.run.deck[u]!.card]!)!.key;

export function act(g: Game, s: GameState, key: string): { state: GameState; events: readonly EventBlock[] } {
  const l = legalAction(g, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(g, s, l.action, { events: true });
  if (!r.ok) throw new Error(`${key} rejected`);
  return { state: r.state, events: r.events };
}

/**
 * Whether the row could dig this turn: the seam holds ore, and a digging card in hand of a tier that reaches the seam
 * fits on the face (the last block, and the one before it for a Mattock) in free blocks.
 */
export function canDig(g: Game, s: GameState): boolean {
  const es = read(g, s);
  const c = courseOf(g, s);
  if (c.seam.ore <= 0) return false;
  const obs = observe(g, s);
  if (obs.screen.view !== "encounter") return false;
  const free = (obs.screen.mech!["course"] as unknown as { free: boolean[] }).free;
  for (const h of es.enc.piles.hand) {
    const cc = courseCard(g.content.cards[es.run.deck[h.uid]!.card]!);
    if (cc === null || !cc.digs || es.run.deck[h.uid]!.tier < c.seam.metal - 1) continue;
    const w = cc.key === "mattock" ? 2 : 1;
    if (free.slice(c.len - w).every(Boolean)) return true;
  }
  return false;
}

export type FightTally = { fights: number; wins: number; turns: number; digTurns: number; couldDig: number; ore: number; seam: number; told: number; arrived: number; shied: number; rimed: number; built: number; part: number; whole: number; none: number; hpLost: number };
export const tally0 = (): FightTally => ({ fights: 0, wins: 0, turns: 0, digTurns: 0, couldDig: 0, ore: 0, seam: 0, told: 0, arrived: 0, shied: 0, rimed: 0, built: 0, part: 0, whole: 0, none: 0, hpLost: 0 });

/** One fight by a bot, every turn's key; returns the fight's tally added to `t`. */
export function botFight(g: Game, bot: "t2" | "greedy", key: string, runSeed: number, t: FightTally, s0: GameState = fight(g, key, runSeed)): string[] {
  const player = makeBot(g, { bot });
  player.reset();
  let s = s0;
  const keys: string[] = [];
  const seam = courseOf(g, s).seam.ore;
  const hp0 = s.run.hp;
  let ore = 0;
  for (let n = 0; s.screen.screen === "encounter"; n++) {
    if (n > 80) throw new Error(`${bot} ${key}/${runSeed}: no end`);
    const could = canDig(g, s);
    const d = player.decide(observe(g, s), publicModel(g, s));
    keys.push(d.key);
    const r = act(g, s, d.key);
    const ms = mech(r.events);
    const dug = ms.filter((m) => m.startsWith("course.dug")).reduce((a, m) => a + Number(m.split(":")[1]), 0);
    if (could) t.couldDig++;
    if (dug > 0) t.digTurns++;
    ore += dug;
    t.told += ms.filter((m) => m.startsWith("noise.told")).length;
    t.arrived += ms.filter((m) => m.startsWith("noise.arrived")).length;
    t.shied += ms.filter((m) => m.startsWith("course.shied")).length;
    t.rimed += ms.filter((m) => m.startsWith("course.rimed")).length;
    t.built += ms.filter((m) => m.startsWith("course.built")).length;
    t.turns++;
    s = r.state;
  }
  t.fights++;
  if (s.run.lastEncounter?.result === "victory") t.wins++;
  t.ore += ore;
  t.seam += seam;
  if (ore === 0) t.none++;
  else if (ore >= seam) t.whole++;
  else t.part++;
  t.hpLost += hp0 - s.run.hp;
  return keys;
}

export { STARTER, game };
