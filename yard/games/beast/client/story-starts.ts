// Ways to look at the story (2026-12-25): `?start=after-the-doorman` stands before the scene after the Doorman (after.tsx)
// with the first of the Front Gate's decks, the Doorman shut in for good; `?start=pages-1` to `pages-3` tell every painted page
// of an act one after another, as a run with none of its flags set is told them (seam.ts `between`), Act 1's from the opening on. Of
// the shell's starts, as gate.ts's are: they count nowhere, and the run he has under way stays as he left it.

import type { ActNo, CaseId, GameState } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, createLog, encSim, flagId, legalAction, newRun, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { introLine } from "../../../packages/shell/src/game.ts";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { GATE_DECKS } from "../content/gate-decks.ts";
import { game } from "../content/index.ts";
import type { CageState } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";
import { BOSSES_LATER, gameOf } from "./acts.ts";
import { beforeGate } from "./gate.ts";
import { between } from "./seam.ts";
import type { BeastObs } from "./shape.tsx";

export const AFTER_START = "after-the-doorman";
/** The flag such a run is known by. */
export const AFTER_FLAG = flagId("beast_from_after_the_doorman");

/** Shuts in everybody who stands there as the turn ends, with bars enough and no scratch on him. */
function shutsIn(state: GameState): GameState {
  const game = gameOf(state), es = encSim({ game, state, log: createLog(false) }), cage = es.enc.mech![CAGE] as unknown as CageState;
  for (const e of es.enc.enemies) {
    e.hp = 0;
    if (!cage.inCage.includes(e.uid)) cage.inCage.push(e.uid);
  }
  cage.bars = 999;
  es.enc.player.block = 999;
  const r = step(game, state, legalAction(game, state, "endTurn:press")!.action, { events: false });
  if (!r.ok) throw new Error("the Doorman was not shut in");
  return r.state;
}

function afterTheDoorman(n: number): GameState {
  const state = beforeGate(n, GATE_DECKS[0]!);
  state.run.flags.push(AFTER_FLAG);
  startEncounter({ game: gameOf(state), state, log: createLog(false) }, { caseId: BOSSES_LATER.cases.gate as CaseId, soured: false, street: null });
  // His first form, then his second.
  const at = shutsIn(shutsIn(state));
  at.run.hp = 31;
  return at;
}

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

export const STORY_STARTS: Readonly<Record<string, (n: number) => GameState>> = { [AFTER_START]: afterTheDoorman, ...Object.fromEntries(ACTS.map((a) => [`pages-${a}`, pagesStart(a)])) };
