// The searching bot as Pelagic's own tools seat it, and the flags they read.

import type { Game } from "../../../packages/core/src/index.ts";
import type { Bot, T2Params } from "../../../packages/sim/src/index.ts";
import { BOT_DEFAULTS, SearchBot, T2_DEFAULTS } from "../../../packages/sim/src/index.ts";

export type Flags = { readonly has: (name: string) => boolean; readonly text: (name: string, or: string) => string; readonly number: (name: string, or: number) => number };
export function flagsOf(argv: readonly string[]): Flags {
  const at = (name: string): string | undefined => {
    const i = argv.indexOf(`--${name}`);
    return i < 0 ? undefined : (argv[i + 1] ?? "");
  };
  return { has: (name) => argv.includes(`--${name}`), text: (name, or) => at(name) ?? or, number: (name, or) => Number(at(name) ?? or) };
}

/** The turn search with the probes the test players' measures set, at a width a fight can be watched at. */
export function searcher(game: Game, flags: Flags): SearchBot {
  const t2: T2Params = { ...T2_DEFAULTS, beam: flags.number("beam", T2_DEFAULTS.beam), maxNodes: flags.number("nodes", T2_DEFAULTS.maxNodes), probes: true, distinct: true, maxSteps: flags.number("steps", 6_000) };
  return new SearchBot(game, { ...BOT_DEFAULTS, t2 });
}

/** The same player, who ends every turn on the orders the screen proposes: what it costs more is what arranging the orders is worth. */
export const onShownOrders = (bot: Bot): Bot => ({
  name: `${bot.name} on the shown orders`,
  reset: () => bot.reset(),
  decide: (obs, model) => {
    const d = bot.decide(obs, model);
    const shown = obs.legal.find((l) => l.action.t === "endTurn");
    return shown !== undefined && d.key.startsWith("endTurn") ? { ...d, key: shown.key } : d;
  },
});
