// "try <a command>": what an action would do, said as the step would say it, changing nothing. The engine's own step runs
// on a state drawn from what the player can see (core `publicSample`), and its events are told up to the first card that
// nobody has seen, or the next turn's start: what comes after them cannot be known, but for what a module says is sure
// whatever the cards are (core `MechAbout.sure`).

import type { EventBlock, Game, GameEvent, GameState, LogEntry } from "@yard/core";
import { SCREEN_SEED, observe, publicSample, step } from "@yard/core";
import { actionNames, nameActions, parseCommand } from "./names.ts";
import { narrate } from "./narrate.ts";

type Cut = "draw" | "turn" | null;

/** The events before the first that no player could know: a card off the unseen pile, or a new turn. `sure`: what a module still says for certain past the card. */
function known(blocks: readonly EventBlock[]): { readonly blocks: readonly EventBlock[]; readonly cut: Cut; readonly sure: readonly string[] } {
  let cut: Cut = null;
  let over = false;
  const sure: string[] = [];
  const at = (e: GameEvent): Cut => (e.e === "cardMoved" && e.from === "unseen" ? "draw" : e.e === "turnStarted" ? "turn" : null);
  const keep = (xs: readonly LogEntry[]): LogEntry[] => {
    const out: LogEntry[] = [];
    for (const x of xs) {
      if (cut === "turn") break;
      if ("children" in x) {
        const past = cut !== null;
        const children = keep(x.children);
        if (!past) out.push({ ...x, children });
      } else if (cut === null) {
        if ((cut = at(x)) === null) out.push(x);
      } else {
        over ||= at(x) === "turn";
        if (!over && x.e === "mech" && x.about?.sure === true && x.told !== undefined) sure.push(x.told);
      }
    }
    return out;
  };
  return { blocks: keep(blocks) as EventBlock[], cut, sure };
}

export function aheadText(game: Game, state: GameState, typed: string): string[] {
  const obs = observe(game, state);
  if (obs.screen.view !== "encounter") return ["There is no fight on the screen to try it in."];
  const parsed = parseCommand(typed, actionNames(obs), obs, game);
  if (!parsed.ok) return [parsed.error];
  const r = step(game, publicSample(game, state, SCREEN_SEED), parsed.legal.action);
  if (!r.ok) return [`rejected: ${r.rejected.reason === "illegal" ? (r.rejected.why ?? "illegal") : r.rejected.reason}`];
  const { blocks, cut, sure } = known(r.events);
  const name = nameActions(game, state, [parsed.legal])[0]?.name ?? typed;
  return [
    `It would go so (nothing has changed): ${name}`,
    ...narrate(blocks, obs, observe(game, r.state)).map((l) => `  ${l}`),
    ...(parsed.legal.action.t === "endTurn" && obs.screen.enemies.some((e) => e.intentHidden === true) ? ["  A foe whose intent is hidden is guessed at here."] : []),
    ...(cut === "draw" ? ["  Then you see new cards, and what follows may turn on them.", ...sure.map((l) => `  Whatever they are: ${l.charAt(0).toLowerCase()}${l.slice(1)}`)] : []),
  ];
}
