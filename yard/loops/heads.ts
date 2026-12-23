// The two players a game is tried by from its first table on. `looks` plays as a newcomer does: one act at a time, and it
// takes the card that looks best. `knows` looks ahead and chooses by what things have been measured to be worth. In the
// trial of 2026-12-22 one player had been both for two hours, looking ahead and choosing like a newcomer, and the table
// was wrong for each: choosing by worth took the same fighter from 60 to 90 won of 100 on Hard, while strangers fared as
// the quick one did. So a game's first act is set by `looks` and by strangers, its last by `knows`.
//
// A game on core has both here. One with rules of its own gives them in its players/run.ts:
//
//   export const pilots = { looks: (seed) => (s) => key, knows: (seed) => (s) => key }
//
// and until then its one `pilot()` is `knows`, and a player that looks an action ahead by the pack's door is `looks`.

import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { Manifest } from "../packages/core/node/manifest.ts";
import { packUrl } from "../packages/core/node/manifest.ts";
import type { Game, GameState, Observation } from "../packages/core/src/index.ts";
import { gameForRun, observe } from "../packages/core/src/index.ts";
import type { ActionKey } from "../packages/shell/src/engine.ts";
import type { Bot } from "../packages/sim/src/index.ts";
import { SKILLS, makeBot, parseFlags, publicModel, splitFlags } from "../packages/sim/src/index.ts";
import type { E, Pick, S } from "./own-player.ts";
import { anyPick, doorOf, doorPick } from "./own-player.ts";

export type Head = "looks" | "knows";
/** A player, made afresh for each run. */
export type Make = (seed: number) => Pick;
/** `quick`: the one of them that comes far in a second or two, for whoever wants a late moment of a run and no measure. */
export type Heads = Readonly<Record<Head, { readonly said: string; readonly make: Make }>> & { readonly quick: Make };

/** Core's state inside a client's own, or null for a game with rules of its own. */
export const coreIn = (e: E, s: S): GameState | null => {
  const inner = e.pack === undefined ? s : e.pack.state(s);
  return typeof inner === "object" && inner !== null && "run" in inner && "screen" in inner ? (inner as GameState) : null;
};

const RARE = ["common", "uncommon", "rare"];
/** The key of the card on offer that looks best: the rarest, the first of those. A newcomer passes none. */
function bestLooking(game: Game, obs: Observation): string | null {
  if (obs.screen.view !== "reward" || obs.screen.choice.choice !== "card") return null;
  const cards = obs.legal.flatMap((l) => (l.action.t === "takeCard" ? [{ key: l.key, rare: RARE.indexOf(game.content.cards[l.action.card]?.rarity ?? "") }] : []));
  return cards.length === 0 ? null : cards.reduce((a, b) => (b.rare > a.rare ? b : a)).key;
}

const flagsOf = (skill: keyof typeof SKILLS) => parseFlags(splitFlags(SKILLS[skill].flags)).spec;

export async function headsOf(m: Manifest, e: E): Promise<Heads> {
  const pack = ((await import(packUrl(m))) as Readonly<Record<string, unknown>>)[m.pack.export];
  if (m.rules !== "own") {
    const game = pack as Game;
    const played = (make: () => Bot, own?: (g: Game, obs: Observation) => string | null) => (): Pick => {
      const bot = make();
      bot.reset();
      return (s) => {
        const at = coreIn(e, s)!;
        const g = gameForRun(game, at.run);
        const obs = observe(g, at);
        const key = own?.(g, obs) ?? bot.decide(obs, publicModel(g, at)).key;
        return e.pack === undefined ? [key as ActionKey] : e.pack.route(s, [key]);
      };
    };
    return {
      looks: { said: "one act at a time, the rarest card on offer", make: played(() => makeBot(game, flagsOf("greedy")), bestLooking) },
      knows: { said: "the strongest test player, choosing by the game's fitted worths where it has them (`pnpm sim:fit`)", make: played(() => makeBot(game, flagsOf("expert"))) },
      quick: played(() => makeBot(game, flagsOf("greedy"))),
    };
  }
  type Key = (seed: number) => (s: S) => string;
  const file = join(m.root, "yard/games", m.id, "players/run.ts");
  const own = existsSync(file) ? ((await import(pathToFileURL(file).href)) as { readonly pilots?: Partial<Readonly<Record<Head, Key>>>; readonly pilot?: () => (s: S) => string }) : {};
  const door = doorOf(pack);
  const by = (make: Key) => (seed: number): Pick => {
    const next = make(seed);
    return (s) => [next(s) as ActionKey];
  };
  const ahead = door === null ? { said: "whatever is offered", make: (seed: number) => anyPick(e, seed) } : { said: "one act ahead in a fight, anything between fights", make: (seed: number) => doorPick(e, door, seed) };
  const { looks, knows } = own.pilots ?? {};
  const best = knows !== undefined ? { said: "the game's own player that knows", make: by(knows) } : typeof own.pilot === "function" ? { said: "the game's one player, `pilot()`", make: by(() => own.pilot!()) } : ahead;
  return { looks: looks === undefined ? ahead : { said: "the game's own newcomer", make: by(looks) }, knows: best, quick: best.make };
}
