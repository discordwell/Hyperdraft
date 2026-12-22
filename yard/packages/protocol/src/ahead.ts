// "try <a command>": what an action would do, said as the step would say it, changing nothing. The engine's own step runs
// on a state drawn from what the player can see (core `publicSample`), and its events are told up to the first card that
// nobody has seen, or the next turn's start: what comes after them cannot be known.

import type { EventBlock, Game, GameEvent, GameState, LogEntry } from "@yard/core";
import { SCREEN_SEED, observe, publicSample, step } from "@yard/core";
import { actionNames, nameActions, parseCommand } from "./names.ts";
import { narrate } from "./narrate.ts";

type Cut = "draw" | "turn" | null;

/** The events before the first that no player could know: a card off the unseen pile, or a new turn. */
function known(blocks: readonly EventBlock[]): { readonly blocks: readonly EventBlock[]; readonly cut: Cut } {
  let cut: Cut = null;
  const at = (e: GameEvent): Cut => (e.e === "cardMoved" && e.from === "unseen" ? "draw" : e.e === "turnStarted" ? "turn" : null);
  const keep = (xs: readonly LogEntry[]): LogEntry[] => {
    const out: LogEntry[] = [];
    for (const x of xs) {
      if (cut !== null) break;
      if ("children" in x) out.push({ ...x, children: keep(x.children) });
      else if ((cut = at(x)) === null) out.push(x);
    }
    return out;
  };
  return { blocks: keep(blocks) as EventBlock[], cut };
}

export function aheadText(game: Game, state: GameState, typed: string): string[] {
  const obs = observe(game, state);
  if (obs.screen.view !== "encounter") return ["There is no fight on the screen to try it in."];
  const parsed = parseCommand(typed, actionNames(obs), obs, game);
  if (!parsed.ok) return [parsed.error];
  const r = step(game, publicSample(game, state, SCREEN_SEED), parsed.legal.action);
  if (!r.ok) return [`rejected: ${r.rejected.reason === "illegal" ? (r.rejected.why ?? "illegal") : r.rejected.reason}`];
  const { blocks, cut } = known(r.events);
  const name = nameActions(game, state, [parsed.legal])[0]?.name ?? typed;
  return [
    `It would go so (nothing has changed): ${name}`,
    ...narrate(blocks, obs, observe(game, r.state)).map((l) => `  ${l}`),
    ...(parsed.legal.action.t === "endTurn" && obs.screen.enemies.some((e) => e.intentHidden === true) ? ["  A foe whose intent is hidden is guessed at here."] : []),
    ...(cut === "draw" ? ["  Then you see new cards, and what follows may turn on them."] : []),
  ];
}
