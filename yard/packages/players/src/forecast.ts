// The forecast of a turn's end, before it is paid for (T5 r3, LN32 (4): delve's text game showed no forecast, and a row
// typed fired at once). A game whose pack exports one (`forecastWork`, delve's course) answers `session forecast` with
// what the typed end of the turn would do, said as the step would say it, and changes nothing.

import type { EventBlock, Game, GameState } from "@yard/core";
import { heroHealthWord, observe, step } from "@yard/core";
import { actionNames, foeName, nameActions, narrate, parseCommand, vocabularyOf } from "@yard/protocol";

/** A pack's forecast: the turn end `payload` on a copy of the fight, its events and the state after, or null when refused. */
export type ForecastWork = (game: Game, state: GameState, payload: string) => { readonly events: readonly EventBlock[]; readonly after: GameState } | null;

/**
 * What `typed` (an end of the turn as the screen names one, or its number in the action list) would do now: its name,
 * the lines the step would print for it, and where it leaves the fight before the foes' turn. Refused rows say why.
 */
export function forecastText(game: Game, state: GameState, typed: string, forecast: ForecastWork): string[] {
  const obs = observe(game, state);
  if (obs.screen.view !== "encounter") return ["No forecast: there is no fight on the screen."];
  const named = actionNames(obs);
  const parsed = parseCommand(typed, named, obs, game);
  if (!parsed.ok) return [`No forecast: ${parsed.error}`];
  const action = parsed.legal.action;
  if (action.t !== "endTurn") return [`No forecast: "${typed}" does not end the turn.`];
  const r = forecast(game, state, action.payload);
  if (r === null) {
    // The reason `act` gives for the same row, from the same step (T5 r4 looker-screen S24, looker-rules R4,
    // looker-first-timer F5: the forecast said only "cannot be done now").
    const refused = step(game, state, action, { events: false });
    const why = refused.ok ? null : refused.rejected.reason === "illegal" ? (refused.rejected.why ?? null) : refused.rejected.reason;
    return [`No forecast: "${typed}" cannot be done now${why === null ? "." : `: ${why}.`}`];
  }
  // The row by the module's own name for it, as the action list would name it, though a typed row is not listed.
  const name = nameActions(game, state, [parsed.legal])[0]?.name ?? typed;
  const after = observe(game, r.after);
  // In a person's words (T5 r4 looker-rules R8, looker-screen S33): "the foes' turn is not in it" read as a rule.
  const lines = [`Forecast: ${name}. This changes nothing, and it does not show the foes' turn.`, ...narrate(r.events, obs, after, { content: game.content, asListed: true }).map((l) => `  > ${l}`)];
  if (after.screen.view === "encounter") {
    // In the game's own words, as the screen's run line and foe rows say them (ask delve A1-forecast-words: "HP" and
    // every foe numbered, where delve says "health" and numbers only twins).
    const w = vocabularyOf(after).words;
    const enemies = after.screen.enemies;
    const foes = enemies.map((e) => `${foeName(e, enemies, w)} ${e.hp}/${e.maxHp}`);
    lines.push(`  After it: ${heroHealthWord(w)} ${after.run.hp}/${after.run.maxHp}; ${foes.length === 0 ? "no foe stands" : `foes ${foes.join(", ")}`}.`);
  }
  const outcome = r.after.screen.screen === "encounter" ? r.after.screen.enc.outcome : null;
  if (outcome === "victory") lines.push("  The fight would be won.");
  return lines;
}
