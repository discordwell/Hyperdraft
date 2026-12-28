// Whole runs on Hard by the players of this folder, and what is written down of each.

import { actionKey, caseDef, createLog, giveRelic, legalAction, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import type { Action, Game, GameState, Observation } from "../../../packages/core/src/index.ts";
import { publicModel } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { MOULT } from "../mechanics/kinds.ts";
import type { MoultView } from "../mechanics/moult.ts";
import { viewOf } from "../mechanics/moult.ts";
import { fumble } from "./blind.ts";
import type { Taste } from "./choose.ts";
import { PLAIN, blind, keen, knows } from "./choose.ts";
import { GIVEN } from "./dial.ts";
import { WAYS } from "./measured.ts";
import type { Way } from "./measured.ts";
import type { Mind } from "./think.ts";
import { FIRST, KNOWS, QUICK, think } from "./think.ts";

export type Moulted = { readonly shed: number; readonly might: number; /** What was coming at her as she climbed out, and after. */ readonly coming: number; readonly after: number; readonly turn: number };
export type Fought = { readonly id: string; readonly tier: string; readonly act: number; readonly row: number; readonly from: number; readonly to: number; readonly turns: number; readonly moults: readonly Moulted[]; readonly deck: number; /** End states: turns ended Soft; with a full shell. */ readonly soft: number; readonly full: number; /** Turns ended with more than 20 Shell. */ readonly high?: number };
export type Offer = { readonly of: readonly string[]; readonly took: string | null; readonly act: number; readonly relic: boolean };
export type Ran = {
  readonly pilot: string; readonly seed: number; readonly won: boolean; readonly act: number; readonly row: number; readonly by: string | null; readonly hp: number;
  readonly fights: readonly Fought[]; readonly offers: readonly Offer[]; readonly deck: readonly string[]; readonly relics: readonly string[]; readonly stuck: string | null; readonly ms: number; readonly kinds: string;
  /** What she had as each act ended. */ readonly ends: readonly { readonly deck: readonly string[]; readonly relics: readonly string[]; readonly hp: number }[];
};

export type Pilot = { readonly fight: (g: Game, s: GameState, o: Observation, roll: (n: number) => number) => Action | string; readonly road: (g: Game, s: GameState, o: Observation, roll: (n: number) => number) => string };
/** Plays a line it has thought out to its end before it thinks again. */
function thinker(m: Mind): Pilot["fight"] {
  let line: Action[] = [];
  return (g, s, o) => {
    const pending = s.screen.screen === "encounter" && s.screen.enc.pending !== null;
    const next = pending ? undefined : line.shift();
    if (next !== undefined && o.legal.some((l) => l.key === actionKey(next))) return next;
    const all = [...think(g, publicModel(g, s), m)];
    if (pending) return all[0]!;
    line = all;
    return line.shift()!;
  };
}
const knowing = (m: Mind, t: Taste): (() => Pilot) => () => ({ fight: thinker(m), road: (g, s, o) => knows(g, s, o, t) });
/** One lazy answer to "do I climb out now?", given as each turn begins and after each card; the rest of the turn and the road as well played as by the one that knows. */
const lazy = (answer: (v: MoultView, coming: number) => boolean, fill = false) => (): Pilot => {
  const mind: Mind = { ...KNOWS, moults: false };
  let rest = thinker(mind);
  return {
    fight: (g, s, o, roll) => {
      const v = o.screen.view === "encounter" ? viewOf(o.screen as never) : null;
      const out = o.legal.find((l) => l.key.startsWith("mech:moult:moult"));
      const plate = fill && v !== null && v.shell < v.holds ? o.legal.find((l) => l.action.t === "play" && ["plate", "brace"].includes(s.run.deck[(l.action as unknown as { card: never }).card]!.card)) : undefined;
      const now = out !== undefined && v !== null && v.shell >= 5 && answer(v, o.screen.view === "encounter" ? o.screen.incoming.total : 0) ? out : plate;
      if (now === undefined) return rest(g, s, o, roll);
      rest = thinker(mind);
      return now.key;
    },
    road: (g, s, o) => knows(g, s, o, PLAIN),
  };
};
export const PILOTS: Readonly<Record<string, () => Pilot>> = {
  knows: knowing(KNOWS, PLAIN),
  hasty: knowing(QUICK, PLAIN),
  keen: () => {
    const [sees, plans] = [thinker(QUICK), thinker(KNOWS)];
    const met = new Set<string>();
    let at = "", fresh = false;
    return {
      // It does not know a beast's rule the first time it stands before it: it plans that fight one turn at a time.
      fight: (g, s, o, roll) => {
        const enc = s.screen.screen === "encounter" ? s.screen.enc : null;
        if (enc !== null && at !== `${s.run.act}/${s.run.day}`) {
          at = `${s.run.act}/${s.run.day}`;
          fresh = enc.enemies.some((e) => !met.has(e.enemy));
          for (const e of enc.enemies) met.add(e.enemy);
        }
        return (fresh ? sees : plans)(g, s, o, roll);
      },
      road: keen,
    };
  },
  later: knowing({ ...KNOWS, later: true }, PLAIN),
  first: knowing({ ...KNOWS, at: 1 }, PLAIN),
  second: knowing({ ...KNOWS, at: 2 }, PLAIN),
  third: knowing({ ...KNOWS, at: 3 }, PLAIN),
  bold: knowing(KNOWS, { ...PLAIN, bold: 1.9 }),
  meek: knowing(KNOWS, { ...PLAIN, bold: -1 }),
  // Those that break the rule of the game: no moult at all, every turn, only when nothing is coming, and sitting at a full shell. And the shiniest card with the best hands.
  never: knowing({ ...KNOWS, moults: false, stays: true }, PLAIN),
  always: lazy(() => true),
  still: lazy((_v, coming) => coming === 0),
  full: lazy(() => false, true),
  shiny: () => ({ fight: thinker(KNOWS), road: blind }),
  blind: () => ({ fight: thinker(FIRST), road: blind }),
  // Worse than anybody: one card at a time.
  dull: () => ({ fight: fumble, road: blind }),
  ...Object.fromEntries((Object.keys(WAYS) as Way[]).map((way) => [way, knowing(KNOWS, { ...PLAIN, way })])),
};

const gritOf = (s: GameState): number => (s.screen.screen === "encounter" ? (s.screen.enc.player.statuses as unknown as { grit: number }).grit : 0);

const rand = (n: number): ((below: number) => number) => {
  let a = n >>> 0;
  return (below) => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) % below;
  };
};

export function run(name: string, n: number, g: Game = game, make: () => Pilot = PILOTS[name]!, to = 3, enters: (state: GameState) => void = () => {}, difficulty: "hard" | "regular" = "hard"): Ran {
  const pilot = make();
  const roll = rand(n * 7919);
  const began = performance.now();
  let state = newRun(g, { seed: seed(n), difficulty });
  const fights: Fought[] = [], offers: Offer[] = [];
  let at: { id: string; from: number; moults: Moulted[]; turn: number; soft: number; full: number; high: number; row: number; act: number } | null = null;
  let stuck: string | null = null, kinds = "";
  const ends: Ran["ends"][number][] = [];
  const bag = (): Ran["ends"][number] => ({ deck: Object.values(state.run.deck).map((c) => c.card + (c.tier > 0 ? "+" : "")), relics: [...state.run.relics] as readonly string[], hp: state.run.hp });
  const close = (to: number): void => {
    if (at === null) return;
    fights.push({ id: at.id, tier: caseDef(g.content, at.id as never).tier, act: at.act, row: at.row, from: at.from, to, turns: at.turn, moults: at.moults, deck: Object.keys(state.run.deck).length, soft: at.soft, full: at.full, high: at.high });
    at = null;
  };
  const gifts = (): void => { for (const id of GIVEN.get(state.run.act) ?? []) if (!(state.run.relics as readonly string[]).includes(id)) giveRelic({ game: g, state, log: createLog(false) }, id as never); };
  gifts();
  for (let guard = 0; state.screen.screen !== "over"; guard++) {
    if (guard > 6000) { stuck = "6000 steps"; break; }
    const obs = observe(g, state);
    if (obs.legal.length === 0) break;
    const enc = obs.screen.view === "encounter" ? obs.screen : null;
    let key: string;
    if (enc !== null) {
      at ??= { id: enc.case.id, from: state.run.hp, moults: [], turn: 1, soft: 0, full: 0, high: 0, row: state.run.day, act: state.run.act };
      at.turn = enc.turn;
      if (enc.turn > 80) { stuck = `${at.id}: 80 turns`; break; }
      const move = pilot.fight(g, state, obs, roll);
      key = typeof move === "string" ? move : actionKey(move);
      const v = viewOf(enc as never);
      if (key.startsWith("endTurn") && v !== null) { if (v.soft) at.soft++; else if (v.shell >= v.holds) at.full++; if (v.shell > 20) at.high++; }
    } else {
      close(state.run.hp);
      key = pilot.road(g, state, obs, roll);
      if (key.startsWith("travel")) kinds += (state.run.map?.stops.find((s) => `travel:${s.id}` === key)?.kind ?? "?")[0];
    }
    const chosen = legalAction(g, state, key as never);
    if (chosen === null || chosen === undefined) throw new Error(`${name} ${n}: ${key} is not legal`);
    const a = chosen.action;
    const c = obs.screen.view === "reward" ? (obs.screen.choice as unknown as { options?: readonly { card?: string; relic?: string }[]; relics?: readonly { relic: string }[] }) : null;
    if (c !== null && (a.t === "takeCard" || a.t === "skipCard")) offers.push({ of: (c.options ?? []).map((o) => o.card ?? ""), took: a.t === "takeCard" ? a.card : null, act: state.run.act, relic: false });
    if (c !== null && a.t === "takeRelic") offers.push({ of: obs.legal.flatMap((l) => (l.action.t === "takeRelic" ? [l.action.relic as string] : [])), took: a.relic, act: state.run.act, relic: true });
    const had = gritOf(state);
    const before = enc === null ? null : viewOf(enc as never);
    const coming = enc?.incoming.total ?? 0;
    const next = step(g, state, a);
    if (!next.ok) throw new Error(`${name} ${n}: ${key}`);
    const on = next.state.run.act > state.run.act;
    if (on) ends.push(bag());
    state = next.state;
    if (on) { gifts(); enters(state); }
    if (state.run.act > to) break;
    if (before !== null && at !== null && state.screen.screen === "encounter") {
      const now = (state.screen.enc.mech as Record<string, unknown>)[MOULT] as MoultView & { moults: number; shedLast: number };
      if (now.moults > before.moults && !key.startsWith("endTurn")) {
        const then = observe(g, state);
        at.moults.push({ shed: now.shedLast, might: Math.max(0, gritOf(state) - had), coming, after: then.screen.view === "encounter" ? then.screen.incoming.total : 0, turn: enc!.turn });
      }
    }
  }
  const lost = at as { id: string } | null;
  const won = state.screen.screen === "over" && (state.screen as { result: string }).result !== "lost" && stuck === null;
  const by = won ? null : (lost?.id ?? null);
  close(won ? state.run.hp : 0);
  return {
    pilot: name, seed: n, won, act: state.run.act, row: state.run.day, by, hp: state.run.hp, fights, offers, stuck, kinds, ends, ms: Math.round(performance.now() - began),
    deck: bag().deck, relics: bag().relics,
  };
}
