// SCP-3125 on his lens in a fight (fight.tsx `lensSpot` says where): from Act 2 on it is there, a little larger every day.
// In the first fight it is in, one sees it come (2026-12-23): once everybody stands there and his cards are dealt, a drop
// lands on the glass, runs out into five and soaks in. It is only seen: nothing says a word about it.

import { useEffect, useState } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { lensSmudgeSvg } from "./art.tsx";
import { useMoves } from "./door.tsx";
import type { LensSpot } from "./fight.tsx";
import { DrawnBox } from "./fight.tsx";

/** How long the picture has stood still as it lands, and how long it takes to spread, in ms at Normal. */
export const LANDS = { after: 700, ms: 600 } as const;
/** As far as its arms are out while it runs, by `lensGrown`'s measure. */
const RUNS = 0.55;
const CSS = `@keyframes beast-lens-runs { 0% { transform: scale(.05); opacity: 0; } 7% { transform: scale(.15); opacity: 1; } 24% { transform: scale(.2); } 62% { transform: scale(1.05); opacity: .95; } 100% { transform: scale(1); opacity: 0; } }
@keyframes beast-lens-soaks { 0%, 45% { transform: scale(.8); opacity: 0; } 100% { opacity: 1; } }`;

/** The run it has landed in on this page, so a page of the same fight opened again finds it there. */
let landedIn: string | null = null;

/** It where it sits. `first`: this is the first fight it is in, by the run's name, and its first turn; null in any other. */
export function OnLens(props: { readonly lens: LensSpot; readonly first: string | null; readonly onLands: () => void }) {
  const { lens, first } = props;
  const store = useStore(), { shell } = useSnap();
  const pace = useMoves() && !store.clock.frozen() ? speedFactor[shell.settings.speed] : 0;
  const [now, setNow] = useState<"not yet" | "lands" | "there">(() => (first === null || pace === 0 || landedIn === first ? "there" : "not yet"));
  const waits = now === "not yet" && first !== null && pace > 0;
  useEffect(() => {
    if (!waits || shell.busy) return;
    const at = setTimeout(() => {
      landedIn = first;
      props.onLands();
      setNow("lands");
    }, LANDS.after * pace);
    return () => clearTimeout(at);
  }, [waits, shell.busy]);
  if (waits) return null;
  const box = { position: "absolute", left: lens.x, top: lens.y } as const, ms = LANDS.ms * pace;
  return (
    <>
      <DrawnBox svg={lensSmudgeSvg({ w: lens.w, h: lens.h }, lens.grown)} w={lens.w} h={lens.h} attrs={{ "data-lens-smudge": "" }} style={now === "lands" ? { ...box, animation: `beast-lens-soaks ${ms}ms ease-out both` } : box} />
      {now === "lands" && (
        <>
          <style>{CSS}</style>
          <DrawnBox svg={lensSmudgeSvg({ w: lens.w, h: lens.h }, RUNS, "lens-runs")} w={lens.w} h={lens.h} style={{ ...box, animation: `beast-lens-runs ${ms}ms ease-out both` }} />
        </>
      )}
    </>
  );
}
