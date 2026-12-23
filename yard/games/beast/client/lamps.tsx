// How the Grey Man comes in (2026-12-23, asked for so): he was there all along. The lamps of the block go out as his fight
// begins, and stutter three times; each time he stands nearer, a dark shape before the lit wall, till they stay on and are on
// him, with his name over the door. The dark is drawn here over the stage; where he stands is his own move (skin/room-acts.ts
// `allAlong`), the sign the wall's (skin/world.ts), and client/beats.tsx has the fight wait for it.

import { useLayoutEffect, useRef } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { comesInDark, darkAt } from "./all-along.ts";
import { run, useMoves } from "./door.tsx";
import type { Model } from "./shape.tsx";
import { ALL_ALONG } from "./skin/room-acts.ts";
import type { FightLayout } from "./table.tsx";

const { third } = ALL_ALONG;

export function Lamps(props: { readonly m: Pick<Model, "told">; readonly l: Pick<FightLayout, "stage"> }) {
  const el = useRef<HTMLDivElement>(null);
  const store = useStore();
  const moves = useMoves();
  const pace = Math.max(0.01, speedFactor[useSnap().shell.settings.speed]);
  const on = comesInDark(props.m), { stage } = props.l;
  useLayoutEffect(() => {
    const show = (dark: number): void => void (el.current !== null && (el.current.style.opacity = String(dark)));
    if (!on || !moves) return show(0);
    let lit = false;
    const stop = run(store.clock, (now) => {
      const ms = now / pace;
      show(darkAt(ms));
      if (ms >= third && !lit) {
        lit = true;
        store.send({ kind: "local", msg: { t: "lit" } });
      }
      return ms < third;
    });
    return () => { stop(); show(0); };
  }, [store, moves, on]);
  return <div ref={el} data-lamps={on ? "out" : "on"} aria-hidden="true" style={{ position: "absolute", left: stage.x, top: stage.y, width: stage.w, height: stage.h, opacity: 0, background: "#01040a", zIndex: "var(--z-live)", pointerEvents: "none" }} />;
}
