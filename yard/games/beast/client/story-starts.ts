// A way to look at the story (2026-12-25): `?start=pages-1` to `pages-3` tell every painted page of an act one after another,
// as a run with none of its flags set is told them (seam.ts `between`): Act 1's from the opening on, Act 3's with the owner's
// scene after the Doorman, the pages before the last two fights and every ending. Of the shell's starts, as gate.ts's
// are: they count nowhere, and the run he has under way stays as he left it.

import type { ActNo, CaseId, GameState, RunState } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, flagId, newRun, panelsOf, seed } from "../../../packages/core/src/index.ts";
import { introLine } from "../../../packages/shell/src/game.ts";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { ACT_THREE, BEFORE_LAST } from "../content/act3/index.ts";
import { AFTER_THE_DOORMAN } from "../content/act3/script.ts";
import { game } from "../content/index.ts";
import { speakerName } from "./dress.tsx";
import { beforePictures, between, pictureOf } from "./seam.ts";
import type { BeastObs } from "./shape.tsx";

const ACTS = [1, 2, 3] as const satisfies readonly ActNo[];
/** The flag of a run that tells an act's pages. */
const pagesFlag = (act: ActNo) => flagId(`beast_from_pages_${act}`);
const pagesStart = (act: ActNo) => (n: number): GameState => newRun(game, { seed: seed(n >>> 0), difficulty: "regular", profile: NEW_PROFILE, flags: [pagesFlag(act)] });

/** The pages such a run tells, or null for every other. */
export function pagesLookedAt(o: Pick<BeastObs, "run"> | null): readonly ScenePicture[] | null {
  const act = ACTS.find((a) => o?.run.flags.includes(pagesFlag(a)) === true);
  if (act === undefined) return null;
  const told = between(game).filter((x) => x.id.startsWith(`a${act}-`)).flatMap((x) => x.pictures);
  if (act === 1) return [...(game.content.intro?.screens ?? []).map((s) => ({ picture: s.picture, lines: s.lines.map(introLine) })), ...told];
  return act === 2 ? told : [...told, ...lastPages()];
}

/** From the owner's scene on to the last page of all: the run that beat SCP-3125, and then what only another one is shown. */
function lastPages(): readonly ScenePicture[] {
  const { won, kept, out } = ACT_THREE.endingFlags, ending = (...flags: readonly string[]) => panelsOf(game, { flags, kit: [] } as unknown as RunState, ACT_THREE.act.ending ?? []).map(pictureOf);
  const all = ending(won, kept, out), known = new Set(all.map((p) => JSON.stringify(p)));
  return [
    ...AFTER_THE_DOORMAN.map((p) => ({ picture: `scene/${p.picture}`, lines: [{ by: speakerName(p.line.by), text: p.line.text }] })),
    ...(Object.keys(BEFORE_LAST) as CaseId[]).flatMap((fight) => beforePictures(fight)),
    ...all,
    ...[...ending(won), ...ending()].filter((p) => !known.has(JSON.stringify(p))),
  ];
}

export const STORY_STARTS: Readonly<Record<string, (n: number) => GameState>> = Object.fromEntries(ACTS.map((a) => [`pages-${a}`, pagesStart(a)]));
