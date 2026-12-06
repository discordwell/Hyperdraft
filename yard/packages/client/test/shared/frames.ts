// The states the client's unit tests read (loops-verify gap 1, screen fix 5, 2026-12-05): the gameplay loop's frame
// file, `loops/frames.jsonl`, which `pnpm game:frames` records from real play by the named skills. A test whose
// question is one state (what it draws, what a preview or a plan of it says) reads these instead of playing the game
// with the sim's players inside `pnpm gfx`. Each frame is loaded through the client's own Session.

import type { Observation } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { Frame } from "../../gfx/frames.ts";
import { GAME_FRAMES, readFrames } from "../../gfx/frames.ts";
import { saveSession } from "../../src/shared/hooks/fixtures.ts";
import type { Session } from "../../src/shared/session/session.ts";

let frames: readonly Frame[] | null = null;

/** Every frame the gameplay loop recorded; throws when `pnpm game:frames` has not run. */
export function gameFrames(): readonly Frame[] {
  frames ??= readFrames([GAME_FRAMES]);
  return frames;
}

/** Each recorded state as a Session, with its observation, where `want` takes it. */
export function* frameSessions(want: (o: Observation) => boolean = () => true): Generator<{ readonly frame: Frame; readonly session: Session; readonly obs: Observation }> {
  for (const frame of gameFrames()) {
    const session = saveSession(noir, structuredClone(frame.save));
    const obs = session.obs();
    if (want(obs)) yield { frame, session, obs };
  }
}
