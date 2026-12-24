// Runs to try the cards of the day with (2026-12-24, asked for so), each on the first morning, on Hard, with a small pack that
// holds them. Each is one of the shell's starts (`Engine.starts`), as a boss's is: it counts in no row of wins and is written
// nowhere, and the run she has under way stays as it was.
//   - `?start=where-it-lies`: the eight that go by where they lie, as she would find them.
//   - `?start=what-a-block-holds`: the four that leave something on a block, past the first choice of cards. With ten cards
//     they all come in the first two hands.
//   - `?start=laid-on-things`: the three that lie on something that stands, and One Last Job, with what they are laid on
//     and what counts it, past the first choice of cards.

import type { GameState } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, cardId, newRun, seed, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { DelveState } from "./shape.tsx";

const WHERE_IT_LIES = ["digin", "counterweight", "drawedge", "counting", "foot", "kit", "hurdle", "weakspot", "pick", "pick", "hammer", "mattock", "chisel", "brace", "brace", "wall", "cairn"];
const WHAT_A_BLOCK_HOLDS = ["mark", "drillline", "flaws", "freezethaw", "pick", "hammer", "hatchet", "featherplug", "brace", "brace"];
const LAID_ON_THINGS = ["heaped", "capstone", "anvil", "lastjob", "cairn", "drive", "pick", "pick", "mattock", "brace", "brace"];

const withPack = (pack: readonly string[], n: number): GameState =>
  newRun(game, { seed: seed(n >>> 0), difficulty: "hard", profile: NEW_PROFILE, deck: pack.map((k) => ({ card: cardId(`delve_${k}`), upgraded: false })), relics: [], flags: [] });

function pastFirst(s: GameState): GameState {
  const r = step(game, s, { t: "skipCard" });
  if (!r.ok) throw new Error(`the first choice is not passed: ${JSON.stringify(r.rejected)}`);
  return r.state;
}

export const TRY_STARTS: Readonly<Record<string, (n: number) => DelveState>> = {
  "where-it-lies": (n) => ({ inner: withPack(WHERE_IT_LIES, n), row: [] }),
  "what-a-block-holds": (n) => ({ inner: pastFirst(withPack(WHAT_A_BLOCK_HOLDS, n)), row: [] }),
  "laid-on-things": (n) => ({ inner: pastFirst(withPack(LAID_ON_THINGS, n)), row: [] }),
};
