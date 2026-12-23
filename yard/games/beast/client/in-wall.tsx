// SCP-106 gone into the wall (2026-12-23): he sinks into his rot, comes up beside him to hit, and comes home. Nothing of his
// may stand where he is not, as asked: the hole in his chest with the cards in it goes where his chest goes, and his plate
// goes with him. Where he went in the rot runs down the wall, with an arrow back out of it and his next move over it: that he
// comes back, and what he does until then. Desk and phone. The stage says where he is (`StageApi.probe`).

import type { CSSProperties, RefObject } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { Rect, StageProbe } from "../../../packages/shell/src/game.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { run, useMoves } from "./door.tsx";
import { foeActOf } from "./skin/foe-acts.ts";
import { PALETTE } from "./skin.tsx";

/** His rot, by the card he is behind, in his chest and on the wall. */
export const PIT = "#0b0715", RUST = "#9f502e";

/** Where his chest is, from the foot, in his own heights. */
export const CHEST = 0.46;

/** Where his body is: how far across from his place and how far down his chest is, in his own heights, and how deep he is in the rot, 0 to 1. */
export type BodyAt = { readonly across: number; readonly down: number; readonly deep: number };
export const AT_HOME: BodyAt = { across: 0, down: 0, deep: 0 };

/** How deep a blow, 0 to 1, has him (skin/elites2.ts `dive`). */
const deepIn = (blow: number): number => Math.min(1, Math.max(0, blow) * 2.28);
/** How far he crosses, in his own heights, for the whole of a blow (the shell's cinema/stage.tsx), and how far one that lands on him knocks him, upright. */
const CROSSES = 0.62, KNOCKED = 0.1;

/** Where his body is, by what the stage says of him; `home` is his place across the stage, and `tall` how tall he stands. `walks`: on his way to a new place, upright. */
export function bodyAt(it: StageProbe["figures"][number] | undefined, home: number, tall: number, walks = false): BodyAt {
  if (it === undefined) return AT_HOME;
  const across = (it.x - home) / tall;
  const own = it.act === undefined ? null : foeActOf(it.act.name);
  const pose = own === null ? null : own.at(it.act!.at * own.ms, null);
  // In an act of his own he stands as that has him, whatever blow has begun under it.
  const deep = pose !== null ? deepIn(pose.attack ?? 0) : walks ? 0 : it.pose === "attack" ? 1 : deepIn((Math.abs(across) - KNOCKED) / CROSSES);
  const chest = CHEST * (pose?.tall ?? 1) * (1 - 0.94 * deep) + (pose?.up ?? 0);
  return Math.abs(across) < 0.02 && deep < 0.02 && pose === null ? AT_HOME : { across, down: CHEST - chest, deep };
}

/**
 * Follows him from picture to picture: where his body is, and whether he is gone from his place, and not only down in the
 * rot there. Until he has stood in a new place he walks to it, and is in no wall.
 */
export function followed(): (it: StageProbe["figures"][number] | undefined, home: number, tall: number) => { readonly at: BodyAt; readonly gone: boolean } {
  let stood: number | null = null;
  return (it, home, tall) => {
    if (it !== undefined && Math.abs(it.x - home) < 0.02 * tall) stood = home;
    const at = bodyAt(it, home, tall, stood !== home);
    return { at, gone: at.deep > 0.5 && Math.abs(at.across) > 0.2 };
  };
}

/** How his chest's hole is drawn there: along with it, and out as he goes under. */
export const chestStyle = (b: BodyAt, tall: number): Readonly<Record<"translate" | "scale" | "opacity", string>> =>
  b === AT_HOME ? { translate: "", scale: "", opacity: "" } : { translate: `${(b.across * tall).toFixed(1)}px ${(b.down * tall).toFixed(1)}px`, scale: (1 - 0.6 * b.deep).toFixed(3), opacity: Math.min(1, 2.4 * (1 - b.deep)).toFixed(3) };

/** Follows him on the stage: his chest's hole (`chest`) is drawn where his chest is, and `gone` says whether he is away from his place. */
export function useInWall(figure: string, home: number, tall: number): { readonly chest: RefObject<HTMLDivElement | null>; readonly gone: boolean } {
  const chest = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  const store = useStore();
  const moves = useMoves();
  const now = useRef({ home, tall });
  now.current = { home, tall };
  useLayoutEffect(() => {
    if (!moves) return;
    const follow = followed();
    let was = AT_HOME, away = false, still: number | null = null;
    const stop = run(store.clock, () => {
      // Nothing takes him anywhere but a step that is played, and what of it is still under way.
      const { home, tall } = now.current;
      if (store.replayer.progress() === null && was === AT_HOME && still === home) return true;
      const { at, gone } = follow(store.stageApi?.probe()?.figures.find((f) => f.id === figure), home, tall);
      if (at !== was && chest.current !== null) Object.assign(chest.current.style, chestStyle(at, tall));
      was = at;
      still = at === AT_HOME ? home : null;
      if (gone !== away) setGone((away = gone));
      return true;
    });
    return () => {
      stop();
      setGone(false);
      if (chest.current !== null) Object.assign(chest.current.style, chestStyle(AT_HOME, 1));
    };
  }, [store, moves, figure]);
  return { chest, gone };
}

const DRIPS = "@keyframes beast-drips { from { transform: scaleY(.25); } to { transform: scaleY(1); } }";
const OPENS = "@keyframes beast-rot-opens { from { transform: scale(.2); opacity: 0; } }";
/** Its drips: where each hangs across the rot, how far it has run and how wide its drop is, and how late it runs. */
const RUNS = [[-26, 17, 5, 60], [-14, 46, 7, 0], [-2, 25, 5, 120], [11, 36, 6, 40], [24, 20, 5.5, 160]] as const;
/** How high up the wall he went in, from his foot, in his own heights: over the skirting, where his head was. */
const WENT_IN = 0.78;

/** What the rot says in words. */
export const goneSaid = (who: string): string => `${who} comes out of the wall beside you, does this, and is back here before your turn.`;

/**
 * The rot on the wall where he went in, about as large as a card's number: it runs down, and an arrow comes back out of it.
 * `figure`: the box he stands in at home; `head`: where his next move hangs over him, which comes down to the rot.
 */
export function InWall(props: { readonly who: string; readonly figure: string; readonly box: Rect; readonly head: { readonly y: number }; readonly u: number }) {
  const { box, u } = props;
  const tip = useTip({ title: "In the wall", line: goneSaid(props.who) });
  const [w, h] = [84 * u, 74 * u];
  const y = box.y + box.h * (1 - WENT_IN) - 18 * u;
  const lower = y - 8 * u - props.head.y;
  const at: CSSProperties = { position: "absolute", left: box.x + box.w / 2 - w / 2, top: y, width: w, height: h, zIndex: "var(--z-live)" };
  return (
    <>
      <style>{`${DRIPS}${OPENS}[data-plate-of=${props.figure}]{opacity:0!important}[data-intent-of=${props.figure}]{translate:0 ${lower.toFixed(1)}px!important}`}</style>
      <span {...tip} data-in-wall={props.figure} role="img" aria-label={`In the wall. ${goneSaid(props.who)}`} style={at}>
        <svg width={w} height={h} viewBox="-42 -18 84 74" aria-hidden="true" style={{ display: "block", overflow: "visible", animation: "beast-rot-opens 140ms ease-out backwards", transformOrigin: "50% 24%" }}>
          {[RUST, PIT].map((ink, i) => (
            <g key={ink} fill={ink}>
              <path d={blot(36 - 3 * i, 16 - 3 * i)} />
              {RUNS.map(([x, long, wide, late]) => (
                <path key={x} d={`M${x - wide * 0.3} 4L${x - wide / 2 + 0.8 * i} ${long}a${wide / 2 - 0.8 * i} ${wide / 2 - 0.8 * i} 0 0 0 ${wide - 1.6 * i} 0L${x + wide * 0.3} 4Z`} style={{ animation: `beast-drips 700ms ${late}ms ease-in both`, transformOrigin: "0 4px" }} />
              ))}
            </g>
          ))}
          <path d="M-11 6C-13 -5 -3 -10 6 -6M1 -12L8 -5.5L-1 -1" fill="none" stroke={PALETTE.paper} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </>
  );
}

/** A blot of rot, `a` by `b`, its edge swelling. */
function blot(a: number, b: number): string {
  const points = Array.from({ length: 40 }, (_, i) => {
    const t = (i / 40) * 2 * Math.PI, k = 1 + 0.07 * Math.sin(5 * t) + 0.05 * Math.sin(9 * t + 1);
    return `${(a * k * Math.cos(t)).toFixed(1)},${(b * k * Math.sin(t)).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
}
