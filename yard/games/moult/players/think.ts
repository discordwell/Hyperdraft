// A player that knows the game, in a fight. It searches its own turn with the moult in it, ends each line through the
// foes' turn, and plays the best few on into the next turn, on several hands it might draw there. It reads only what a
// person sees: everything hidden is dealt again (sim model.ts `publicModel`).

import type { Action, CardUid, EncSim, Game, GameState } from "../../../packages/core/src/index.ts";
import { caseDef, cloneState, endTurnThroughEnemyTurn, playActionsOf, startPlayerTurn } from "../../../packages/core/src/index.ts";
import type { PublicModel } from "../../../packages/sim/src/index.ts";
import { applyInPlace, canMake, chanceMark, metChance, pendingChoice, resolvePending, simIn } from "../../../packages/sim/src/index.ts";
import { MOULT } from "../mechanics/kinds.ts";
import { fightOf, holdsNow } from "../mechanics/moult.ts";
import type { Temper } from "./worth.ts";
import { worthOf } from "./worth.ts";

export type Mind = {
  /** Lines kept at each card; positions opened in a turn's search. */
  readonly beam: number; readonly nodes: number;
  /** The best few lines played on into next turn: how many, on how many hands, how wide that turn is searched. 0 lines: none. */
  readonly on: number; readonly hands: number; readonly then: number;
  /** What it may never do: `false` for a player with no moult of its own. */
  readonly moults: boolean;
  /** Not on the first turn of a fight. */
  readonly later?: true;
  /** Her first moult on this turn and no other: not before it, and on it whenever a line of that turn can. */
  readonly at?: number;
  /** Nor does anything else moult for it: Shell is worth to it what it stops. */
  readonly stays?: true;
  /** It goes by the numbers of this turn, as on a first run, and climbs out only for 3 Might or more. */
  readonly plain?: true;
};
export const KNOWS: Mind = { beam: 8, nodes: 60, on: 4, hands: 3, then: 10, moults: true };
export const QUICK: Mind = { ...KNOWS, on: 0 };
export const FIRST: Mind = { ...KNOWS, on: 0, beam: 3, nodes: 14, plain: true };

type Line = { readonly plays: readonly Action[]; readonly value: number; readonly draws: boolean; readonly won: boolean };
type Node = { readonly state: GameState; readonly plays: readonly Action[]; readonly value: number };

const steps = { steps: 0 };
const isJar = (es: EncSim, uid: CardUid): boolean => (es.enc.rack ?? []).some((r) => r.card === uid);
/** What a jar is worth kept: less at a boss, where there is little after it. */
const JAR = { normal: 9, elite: 5, boss: 1.5 } as const;

/** Every move that differs from the others: one copy of a card, one way at each foe. */
function moves(es: EncSim, m: Mind): Action[] {
  const seen = new Set<string>(), all = playActionsOf(es), backs = all.filter((a) => a.t === "mech" && a.payload !== "moult");
  // A relic somebody owes her costs nothing to take, and nothing is gained by waiting: she only has to say which.
  if (backs.length > 0) return backs;
  return all.filter((a) => {
    if (a.t === "mech") return m.moults && (m.later !== true || es.enc.turn > 1) && (m.at === undefined || es.enc.turn >= m.at) && (m.plain !== true || es.enc.player.block >= Math.min(15, holdsNow(fightOf(es)!)));
    if (a.t !== "play") return true;
    const c = es.run.deck[a.card];
    const free = es.enc.piles.hand.find((h) => h.uid === a.card)?.free === true;
    const k = `${c?.card}${c?.tier}${free}${a.target}${a.how ?? ""}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function keyOf(es: EncSim): string {
  const { player: p, piles, enemies, delayed, turnState: ts } = es.enc;
  const name = (u: CardUid): string => { const c = es.run.deck[u]!; return `${c.card}${c.tier}`; };
  const s = p.statuses as unknown as Record<string, number>;
  return `${es.run.hp}|${p.energy}|${p.block}|${s["grit"]},${s["exposed"]},${s["shaken"]},${s["bleeding"]}|${piles.hand.map((h) => name(h.uid) + (h.free === true ? "f" : "")).sort().join()}|${piles.habits.map(name).sort().join()}|${piles.exhausted.length}|${(es.enc.rack ?? []).length}|${
    enemies.map((e) => { const x = e.statuses as unknown as Record<string, number>; return `${e.uid}:${e.hp}:${e.block}:${x["grit"]},${x["exposed"]},${x["shaken"]},${x["bleeding"]}:${e.intent?.action}${e.intent?.hesitate}`; }).join(";")}|${delayed.length}|${(ts as { attacksPlayed?: number }).attacksPlayed}|${es.enc.tagged?.join() ?? ""}|${JSON.stringify(es.enc.mech?.[MOULT])}`;
}

/** The turn ended here, through the foes' turn. */
function ended(game: Game, state: GameState, t: Temper): number {
  const es = simIn(game, cloneState(state));
  endTurnThroughEnemyTurn(es, "");
  return worthOf(es, t);
}

/** The lines of a turn, best first. A line stops where a card is drawn: what follows is what the rest is worth on `hands` deals. */
function search(game: Game, root: GameState, m: Mind, t: Temper, deal: ((k: number) => GameState) | null): Line[] {
  const tier = caseDef(game.content, simIn(game, root).enc.caseId).tier;
  const lines: Line[] = [{ plays: [], value: ended(game, root, t), draws: false, won: false }];
  const seen = new Set<string>([keyOf(simIn(game, root))]);
  let level: Node[] = [{ state: root, plays: [], value: lines[0]!.value }];
  let opened = 0, drawn = 0;
  while (level.length > 0 && opened < m.nodes) {
    const next: Node[] = [];
    for (const node of level) {
      if (opened++ >= m.nodes) break;
      const from = simIn(game, node.state);
      for (const move of moves(from, m)) {
        const state = cloneState(node.state);
        const es = simIn(game, state);
        const mark = chanceMark(es);
        const jar = move.t === "play" && isJar(es, move.card) ? JAR[tier as keyof typeof JAR] ?? 6 : 0;
        applyInPlace(es, move);
        resolvePending(es, steps);
        const plays = [...node.plays, move];
        if (es.enc.outcome !== null) { lines.push({ plays, value: worthOf(es, t) - jar, draws: false, won: es.enc.outcome === "victory" }); continue; }
        const drew = metChance(mark, es);
        const key = keyOf(es);
        if (seen.has(key)) continue;
        seen.add(key);
        if (drew && deal !== null) {
          if (++drawn > DRAWS) continue;
          let sum = 0;
          const deals = 3;
          for (let k = 1; k <= deals; k++) {
            const other = simIn(game, cloneState(deal(k)));
            let ok = true;
            for (const a of plays) {
              if (!canMake(other, a)) { ok = false; break; }
              applyInPlace(other, a);
              resolvePending(other, steps);
              if (other.enc.outcome !== null) break;
            }
            sum += !ok ? ended(game, other.state, t) : other.enc.outcome !== null ? worthOf(other, t) : search(game, other.state, { ...m, beam: 3, nodes: 10 }, t, null)[0]!.value;
          }
          lines.push({ plays, value: sum / deals - jar, draws: true, won: false });
          continue;
        }
        const value = ended(game, state, t) - jar;
        lines.push({ plays, value, draws: false, won: false });
        next.push({ state, plays, value });
      }
    }
    next.sort((a, b) => b.value - a.value);
    level = next.slice(0, m.beam);
  }
  return lines.sort((a, b) => b.value - a.value);
}

/** Draws weighed in one turn's search; the lines worth most come first. */
const DRAWS = 8;

/** Where a line leaves what a turn's end does not price well: her Might, her Shell, the cast, who still stands. */
function leaves(game: Game, root: GameState, line: Line): string {
  const es = simIn(game, cloneState(root));
  for (const a of line.plays) { applyInPlace(es, a); resolvePending(es, steps); }
  if (es.enc.outcome !== null) return "over";
  const s = es.enc.mech![MOULT] as unknown as { cast: number; lost: number; moultsNow: number };
  return `${(es.enc.player.statuses as unknown as { grit: number }).grit}|${Math.round(es.enc.player.block / 4)}|${s.moultsNow}|${s.lost}|${es.enc.piles.habits.length}|${es.enc.enemies.map((e) => Math.round(e.hp / 12)).join()}|${line.draws}`;
}

/** What next turn comes to after a line, on one deal. */
function playedOn(game: Game, deal: GameState, line: Line, m: Mind, t: Temper): number {
  const small: Mind = { ...m, beam: 3, nodes: m.then };
  const es = simIn(game, cloneState(deal));
  let plays = line.plays;
  for (const a of plays) {
    if (es.enc.outcome !== null || !canMake(es, a)) break;
    applyInPlace(es, a);
    resolvePending(es, steps);
  }
  if (line.draws && es.enc.outcome === null) {
    plays = search(game, es.state, small, t, null)[0]!.plays;
    for (const a of plays) { if (es.enc.outcome !== null || !canMake(es, a)) break; applyInPlace(es, a); resolvePending(es, steps); }
  }
  if (es.enc.outcome !== null) return worthOf(es, t);
  endTurnThroughEnemyTurn(es, "");
  if (es.enc.outcome !== null || es.run.hp <= 0) return worthOf(es, t);
  startPlayerTurn(es);
  resolvePending(es, steps);
  if (es.enc.outcome !== null) return worthOf(es, t);
  return search(game, es.state, small, t, null)[0]!.value;
}

/** What it does next in a fight: the line it goes for, up to the first card it cannot know, or to the end of its turn. */
export function think(game: Game, model: PublicModel, m: Mind): readonly Action[] {
  const root = model.sample(0);
  const es = simIn(game, root);
  if (es.enc.pending !== null) return [pendingChoice(es)];
  const tier = caseDef(game.content, es.enc.caseId).tier;
  const t: Temper = { death: 90, boss: tier === "boss", ...(m.plain === true ? { plain: true } : {}), ...(m.stays === true ? { stays: true } : {}) };
  const dealt = new Map<number, GameState>();
  const deal = (k: number): GameState => dealt.get(k) ?? (dealt.set(k, model.sample(k)), dealt.get(k)!);
  let lines = search(game, root, m, t, deal);
  if (m.at === es.enc.turn && (es.enc.mech![MOULT] as unknown as { moults: number }).moults === 0) {
    const goes = lines.filter((l) => l.draws || l.won || l.plays.some((a) => a.t === "mech"));
    if (goes.length > 0) lines = goes;
  }
  const first = lines[0]!;
  let best = first;
  if (m.on > 1 && !first.won) {
    const some: Line[] = [];
    const kinds = new Set<string>();
    for (const l of lines.slice(0, 60)) {
      const k = leaves(game, root, l);
      if (kinds.has(k)) continue;
      kinds.add(k);
      some.push(l);
      if (some.length >= m.on) break;
    }
    if (some.length > 1) {
      const deals = Array.from({ length: m.hands }, (_, k) => deal(k + 1));
      let top = -Infinity;
      for (const l of some) {
        const v = deals.reduce((n, d) => n + playedOn(game, d, l, m, t), 0) / deals.length + 0.15 * l.value;
        if (v > top) { top = v; best = l; }
      }
    }
  }
  return best.draws || best.won ? best.plays : [...best.plays, { t: "endTurn", payload: "" }];
}
