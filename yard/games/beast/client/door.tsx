// The door's moment on the page (2026-12-22): as it slams, the bars shake where the cage stands, with everything he caught
// behind them (skin/foe-bodies.ts `shut` is what they do in there); then the shut cell goes to its place in the room with
// them in it. The stage moves the things, and the cell is read off where the stage has them, so the two never part.

import type { ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { FigureId, Rect } from "../../../packages/shell/src/game.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";

/** How long the bars shake, and how far at first, as a share of the cage's width. */
const SHAKES = { ms: 300, far: 0.05 };
/** The things are down by then, and what the cell pays drops on it with them. */
const PAYS_AT = 330;
/** A door not carried off by then has been overtaken (a skip, another page): it stands at its place. */
const GIVE_UP = 4000;

const shake = (ms: number): number => (ms >= SHAKES.ms ? 0 : SHAKES.far * (1 - ms / SHAKES.ms) ** 2 * Math.cos(ms / 13));

/** Runs `frame` on the page's clock from now, with the ms since, until it answers false. */
function run(clock: { now(): number; loop(frame: () => boolean): void }, frame: (ms: number) => boolean): () => void {
  const began = clock.now();
  let on = frame(0);
  if (on) clock.loop(() => (on &&= frame(clock.now() - began)));
  return () => {
    on = false;
  };
}

/** Where the last cell shut is: `there`, in the open cage's place, `going` to its own, or null, none on its way. */
export type Door = "there" | "going" | null;

/** Whether the page moves at all. */
const useMoves = (): boolean => levelOf(useSnap().shell.settings.motion) !== "off";

/** The cage as the door that wins the fight slams: it shakes on its foot. */
export function Slammed(props: { readonly children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  const store = useStore();
  const moves = useMoves();
  useLayoutEffect(() => (moves ? run(store.clock, (ms) => { if (el.current !== null) el.current.style.transform = `translateX(${100 * shake(ms)}%)`; return ms < SHAKES.ms; }) : undefined), [store, moves]);
  return <div ref={el} style={{ position: "absolute", inset: 0 }}>{props.children}</div>;
}

/**
 * A shut cell and its tag. One the page saw shut stands in the open cage's place first (`cage`, drawn as `shut`), shaking,
 * and goes with the thing in it (`figure`, whose place is `home` across the stage) to its own (`box`). `onDoor` says where
 * it is, so the open cage is not drawn under it.
 */
export function CellGoes(props: { readonly figure: FigureId; readonly home: number; readonly box: Rect; readonly cage: Rect; readonly onDoor: (door: Door) => void; readonly shut: ReactNode; readonly cell: ReactNode; readonly tag: ReactNode }) {
  const bars = useRef<HTMLDivElement>(null);
  const el = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const store = useStore();
  const moves = useMoves();
  const now = useRef(props);
  now.current = props;
  const [there, setThere] = useState(false);
  // Only as it is first drawn: a cell stands where it is from then on.
  useLayoutEffect(() => {
    const at = (): number => {
      const it = store.stageApi?.probe()?.figures.find((f) => f.id === now.current.figure);
      return it?.place ?? it?.x ?? now.current.home;
    };
    const from = at();
    if (!moves || Math.abs(from - now.current.home) < 2) return;
    let shut = true, gone = false;
    setThere(true);
    now.current.onDoor("there");
    const stop = run(store.clock, (ms) => {
      const { box, cage, home, onDoor } = now.current;
      const left = ms > GIVE_UP ? 0 : Math.min(1, Math.max(0, (at() - home) / (from - home)));
      if (shut && (left === 0 || (left < 0.98 && ms > SHAKES.ms))) {
        shut = false;
        setThere(false);
      }
      // The open cage is there again once this one is out of its way.
      if (!gone && left < 0.55) {
        gone = true;
        onDoor("going");
      }
      const k = shut ? 1 : left;
      const mix = (a: number, b: number): number => a + (b - a) * k;
      const [wide, tall] = [mix(box.w, cage.w) / box.w, mix(box.h, cage.h) / box.h];
      if (bars.current !== null) bars.current.style.transform = `translateX(${shake(ms) * cage.w}px)`;
      if (el.current !== null) el.current.style.transform = k === 0 ? "" : `translate(${mix(box.x, cage.x)}px, ${mix(box.y, cage.y)}px) scale(${wide}, ${tall}) translate(${-box.x}px, ${-box.y}px)`;
      if (tag.current !== null) {
        // As large as it reads at its place, however small the cell is, and stamped on.
        const stamped = 1 + 0.7 * Math.max(0, 1 - Math.max(0, ms - PAYS_AT) / 150) ** 2;
        Object.assign(tag.current.style, k === 0 ? { opacity: "", transform: "" } : { opacity: ms < PAYS_AT ? "0" : "", transformOrigin: `${box.x + box.w / 2}px ${box.y}px`, transform: `scale(${stamped / wide}, ${stamped / tall})` });
      }
      if (k === 0) onDoor(null);
      return k > 0;
    });
    return () => {
      stop();
      now.current.onDoor(null);
    };
  }, [store]);
  const { cage } = props;
  return (
    <>
      {there && <div ref={bars} style={{ position: "absolute", left: cage.x, top: cage.y, zIndex: 1 }}>{props.shut}</div>}
      <div ref={el} style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformOrigin: "0 0", zIndex: 1 }}>
        <div style={there ? { opacity: 0 } : undefined}>{props.cell}</div>
        <div ref={tag} style={{ position: "absolute", left: 0, top: 0, zIndex: 2 }}>{props.tag}</div>
      </div>
    </>
  );
}
