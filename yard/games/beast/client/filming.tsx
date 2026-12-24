// The moment SCP-1471 falls (2026-12-24, asked for so): it is only there while he films. In the stillness after the door that
// wins its fight his camera goes off and on again, once. The red light and the picture's corners go out, and until they are
// back the shut cage is empty (table.tsx `offFilm`); all else stands as it stood, and its keys work. Nothing fades, and
// nobody waits for it: it lies inside the stillness any boss's last door has (last-door.ts `offAir`).

import { useLayoutEffect } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { readMs, speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { runInStep, useMoves } from "./door.tsx";
import { LAST_DOOR, OFF_LEAST, offAir } from "./last-door.ts";
import type { Model } from "./shape.tsx";
import { fallsUnfilmed } from "./table.tsx";

export function Films(props: { readonly m: Pick<Model, "obs" | "shown" | "view" | "told"> }) {
  const store = useStore(), moves = useMoves();
  const pace = Math.max(0.01, speedFactor[useSnap().shell.settings.speed]);
  const falls = fallsUnfilmed(props.m);
  useLayoutEffect(() => {
    if (!falls) return;
    // With motion reduced the stillness is as long as its number takes to read (beats.tsx `hold`).
    const { off, on } = offAir(moves ? LAST_DOOR.boss.still : readMs(1));
    if ((on - off) * pace < OFF_LEAST) return;
    let films = true;
    return runInStep(store, pace, (ms) => {
      const now = ms < off || ms >= on;
      if (now !== films) store.send({ kind: "local", msg: { t: "films", on: (films = now) } });
      return ms < on;
    });
  }, [store, moves, falls]);
  return null;
}
