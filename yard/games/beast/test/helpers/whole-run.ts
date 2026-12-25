// A whole run with every fight won unfought: the game's own steps from stop to stop, each fight closed as won by core
// (`finishEncounter`), the ways, the rewards and the shops answered by a player's own actions, any of them as likely, but
// for the kind of room he makes for or keeps away from. What it met and what it was offered, in order.

import type { ActNo, CaseId, Difficulty, GameState, RelicId, StopKind } from "../../../../packages/core/src/index.ts";
import { createLog, encSim, finishEncounter, legalActions, newRun, seed, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";

export type Fought = { readonly act: ActNo; readonly row: number; readonly case: CaseId; /** The Hard rooms he had walked past by the row before, by the flags they left. */ readonly loose: readonly string[] };
export type WholeRun = { readonly fights: readonly Fought[]; /** Each time trophies lay before him: in a choice, a shop, or a room one hand long. */ readonly offers: readonly (readonly RelicId[])[]; readonly state: GameState };

export function wholeRun(n: number, difficulty: Difficulty, likes: (kind: StopKind) => number = () => 0): WholeRun {
  let roll = n * 7919 + 17;
  const below = (k: number): number => ((roll = (roll * 1103515245 + 12345) & 0x7fffffff) >> 8) % k;
  let state = newRun(game, { seed: seed(n), difficulty });
  const fights: Fought[] = [], offers: (readonly RelicId[])[] = [];
  let before: readonly string[] = [], loose: readonly string[] = [];
  for (let steps = 0; steps < 2000; steps++) {
    const { screen, run } = state;
    if (screen.screen === "over") return { fights, offers, state };
    if (screen.screen === "encounter") {
      const sim = { game, state, log: createLog(false) }, es = encSim(sim);
      fights.push({ act: run.act, row: run.day, case: es.enc.caseId, loose: before });
      const shown = (es.enc.mech?.["cage"] as unknown as { readonly oneHand?: { readonly trophies: readonly (readonly RelicId[])[] } } | undefined)?.oneHand?.trophies.flat() ?? [];
      if (shown.length > 0) offers.push(shown);
      es.enc.outcome = "victory";
      finishEncounter(es);
      before = loose = [...run.flags];
      continue;
    }
    if (screen.screen === "reward" && screen.queue[0] !== undefined && screen.queue[0].choice !== "card" && screen.queue[0].choice !== "thing") offers.push(screen.queue[0].options as readonly RelicId[]);
    const may = legalActions(game, state).map((l) => l.action);
    const ways = may.flatMap((a) => (a.t === "travel" ? [{ a, like: likes(run.map!.stops.find((s) => s.id === a.stop)!.kind) }] : []));
    const best = Math.max(...ways.map((w) => w.like));
    const leave = may.find((a) => a.t === "leaveFence" || a.t === "finishStudy");
    const from = ways.length > 0 ? ways.filter((w) => w.like === best).map((w) => w.a) : leave !== undefined && below(2) === 0 ? [leave] : may;
    if (ways.length > 0) before = loose;
    const r = step(game, state, from[below(from.length)]!, { events: false });
    if (!r.ok) throw new Error(r.rejected.reason);
    if (r.state.screen.screen === "fence" && screen.screen !== "fence") offers.push(r.state.screen.stock.relics.map((x) => x.relic));
    state = r.state;
    loose = [...state.run.flags];
  }
  throw new Error(`run ${n} does not end`);
}
