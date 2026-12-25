// A way to look at the story (2026-12-25): `?start=pages-1` to `pages-3` tell every painted page of an act one after another,
// as a run with none of its flags set is told them (seam.ts `between`), Act 1's from the opening on. Of the shell's starts,
// as gate.ts's are: they count nowhere, and the run he has under way stays as he left it.

import type { ActNo, GameState } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, flagId, newRun, seed } from "../../../packages/core/src/index.ts";
import { introLine } from "../../../packages/shell/src/game.ts";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { game } from "../content/index.ts";
import { between } from "./seam.ts";
import type { BeastObs } from "./shape.tsx";

const ACTS = [1, 2, 3] as const satisfies readonly ActNo[];
/** The flag of a run that tells an act's pages. */
const pagesFlag = (act: ActNo) => flagId(`beast_from_pages_${act}`);
const pagesStart = (act: ActNo) => (n: number): GameState => newRun(game, { seed: seed(n >>> 0), difficulty: "regular", profile: NEW_PROFILE, flags: [pagesFlag(act)] });

/** The pages such a run tells, or null for every other. */
export function pagesLookedAt(o: Pick<BeastObs, "run"> | null): readonly ScenePicture[] | null {
  const act = ACTS.find((a) => o?.run.flags.includes(pagesFlag(a)) === true);
  if (act === undefined) return null;
  const opening = act === 1 ? (game.content.intro?.screens ?? []).map((s) => ({ picture: s.picture, lines: s.lines.map(introLine) })) : [];
  return [...opening, ...between(game).filter((x) => x.id.startsWith(`a${act}-`)).flatMap((x) => x.pictures)];
}

export const STORY_STARTS: Readonly<Record<string, (n: number) => GameState>> = Object.fromEntries(ACTS.map((a) => [`pages-${a}`, pagesStart(a)]));
