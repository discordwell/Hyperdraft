// The end of a fight on its page. Once the last blow has been held, or the trick that ended it seen, all she plays with
// goes: her hand, the line and the foes' plates off by the bottom edge, the place's board up on its chains, what is chalked
// on the place fades. The kerb with what is hers on it comes down to the page's foot, where the next page has it, and the
// picture after it (`StageScene.travels`), so what is left to see is the two of them. The blow that ends her lands in the
// light like any other, and what she plays with goes as she is thrown; once she lies there it gets dark round the two of
// them, and the light stays on her and on whoever struck her. With motion off nothing moves and the page stands as it is
// until it turns.

import { useLayoutEffect, useRef } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { FigureId, Point, Travelled } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { CURVE, PACE } from "./pace.ts";
import type { Ends, FightLayout } from "./shape.tsx";
import { FIG } from "./shape.tsx";
import { clamp01, useSince } from "./sum.tsx";

/** How far anything of hers is from the bottom edge at most, px of the page; and the place's sign from the top one. */
const OFF = { down: 420, up: -200 } as const;

/** One of them in the last picture: the feet, in px of the page, and the height; `tall`: how many of his heights he is with whoever stands on him. */
type Stood = { readonly feet: Point; readonly height: number; readonly tall?: number };
/** The last picture of a run lost: she where the blow threw her, `thrown` of her heights from where she stood, and whoever struck her where he stands then, or nobody; `over`: he has come to stand over her. */
export type LastPicture = { readonly her: Stood & { readonly thrown: number }; readonly him: (Stood & { readonly who: FigureId; readonly over: boolean }) | null };
/** An oval of light: its middle and how far it reaches. */
type Pool = { readonly x: number; readonly y: number; readonly rx: number; readonly ry: number };

/** It gets dark over this long from when she lies, ms at Normal, to so much of black. */
export const DARKENS = { ms: 300, to: 0.9 } as const;
/** The light on each: its middle from the feet, how far it reaches, in the heights of whoever it is on, and how much wider it is as it begins to close in. She lies on her back behind her feet. */
const LIGHT = { her: { x: -0.55, y: -0.14, rx: 1, ry: 0.5 }, him: { x: 0, y: -0.5, rx: 0.62, ry: 0.72 }, from: 2.4 } as const;
/** A light is whole so far out, a share of its reach, and gone at so much more than all of it. */
const EDGE = { whole: 0.7, gone: 1.35 } as const;

/** Where the light lies `ms` after she came to lie there, and how dark it is outside it: null while it is light everywhere. */
export function lightOf(p: { readonly her: Stood; readonly him: Stood | null }, ms: number): { readonly dark: number; readonly pools: readonly Pool[] } | null {
  if (ms <= 0) return null;
  const k = 1 - (1 - clamp01(ms / DARKENS.ms)) ** 2, wide = LIGHT.from + (1 - LIGHT.from) * k;
  const on = ({ feet, height, tall = 1 }: Stood, l: { readonly x: number; readonly y: number; readonly rx: number; readonly ry: number }): Pool => ({ x: feet.x + l.x * height, y: feet.y + l.y * height * tall, rx: l.rx * height * Math.sqrt(tall) * wide, ry: l.ry * height * tall * wide });
  return { dark: DARKENS.to * k, pools: [on(p.her, LIGHT.her), ...(p.him === null ? [] : [on(p.him, LIGHT.him)])] };
}

/** How much of the picture is lost in the dark at a point, 0 to 1. */
export function darkAt(light: ReturnType<typeof lightOf>, x: number, y: number): number {
  if (light === null) return 0;
  return light.pools.reduce((dark, l) => {
    const out = clamp01((Math.hypot((x - l.x) / l.rx, (y - l.y) / l.ry) - EDGE.whole) / (EDGE.gone - EDGE.whole));
    return dark * out * out * (3 - 2 * out);
  }, light.dark);
}

/** Both as the stage has them: he stands off his place by `strays` and she lies off hers by `thrown`, and the picture has gone as far as `gone` says. */
export function lastPicture(l: Pick<FightLayout, "hero" | "foes">, by: FigureId | null, strays: number, thrown: number, gone: Travelled | null, over = false): LastPicture {
  const drawn = (f: Stood, off = 0): Stood => (gone === null ? { feet: { x: f.feet.x + off, y: f.feet.y }, height: f.height } : { feet: { x: gone.from.x + (f.feet.x + off - gone.from.x - gone.x) * gone.nearer, y: gone.from.y + (f.feet.y - gone.from.y) * gone.nearer }, height: f.height * gone.nearer });
  const him = l.foes.find((f) => FIG.foe(f.uid) === by);
  return { her: { ...drawn(l.hero, thrown), thrown: thrown / l.hero.height }, him: him === undefined ? null : { who: FIG.foe(him.uid), over, ...drawn(him, strays), ...(him.tall === undefined ? {} : { tall: him.tall }) } };
}

/** The stage of the fight on the page, while there is one, and what it said last (`leftStanding`). */
let stage: ((by: FigureId | null) => LastPicture | null) | null = null;
let left: LastPicture | null = null;
/**
 * How the fight that lost the run leaves the two of them, in px of its page: where the stage has her lie and where whoever
 * struck her ends his way to her, whichever of its pictures were drawn, so that the page after it goes on from there and
 * stands so until the next fight. Null where nothing moves, or no fight was on the page. Regression (filmed, 2026-12-24): it was
 * where they stood in the last picture drawn, and where the page stood still for half a second that was one of his way.
 */
export function leftStanding(by: FigureId | null): LastPicture | null {
  if (stage !== null) left = stage(by);
  return left;
}

/** The dark is painted this many times smaller than the page: it has no edge anywhere. */
const COARSE = 6;
/** Paints the dark round a light on a canvas; `x` and `y`: where its corner is in px of the page. */
export function paintDark(el: HTMLCanvasElement | null, light: ReturnType<typeof lightOf>, x = 0, y = 0): void {
  const pen = el?.getContext("2d");
  if (el == null || pen == null || light === null) return;
  const w = Math.max(1, Math.ceil(el.clientWidth / COARSE)), h = Math.max(1, Math.ceil(el.clientHeight / COARSE));
  if (el.width !== w || el.height !== h) (el.width = w), (el.height = h);
  const dark = pen.createImageData(w, h);
  for (let down = 0, i = 0; down < h; down++) for (let across = 0; across < w; across++, i += 4) {
    dark.data[i] = 4;
    dark.data[i + 1] = 5;
    dark.data[i + 2] = 12;
    dark.data[i + 3] = Math.round(255 * darkAt(light, x + (across + 0.5) * COARSE, y + (down + 0.5) * COARSE));
  }
  pen.putImageData(dark, 0, 0);
}

function LastLight(props: { readonly ends: Extract<Ends, { readonly how: "lost" }>; readonly layout: FightLayout }) {
  const { ends, layout } = props, store = useStore(), canvas = useRef<HTMLCanvasElement>(null);
  // Once the replay is over it is as dark as it gets, until the page has turned.
  const t = useSince(ends) ?? Number.POSITIVE_INFINITY;
  const picture = lastPicture(layout, ends.by, ends.by === null ? 0 : (store.stageApi?.drawnAt?.(ends.by)?.strays ?? 0), store.stageApi?.drawnAt?.(FIG.hero)?.thrown ?? 0, store.stageApi?.travelled?.() ?? null);
  const light = lightOf(picture, t - ends.lies);
  useLayoutEffect(() => paintDark(canvas.current, light));
  return <canvas ref={canvas} data-region="last-light" data-dark={light === null ? 0 : light.dark.toFixed(2)} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", visibility: light === null ? "hidden" : undefined }} />;
}

/** What goes, and how: the board her hand lies on and every plate, and whatever bears `data-goes` (all that lies on that board does); what stands over a head (`out`), or on the place (`all-out`, whatever is in it), is too far up to leave by an edge, and goes out where it is. */
const GOING = { foot: '[data-region="kerb"]', down: ':is([data-region="band"], .plate, [data-goes=""])', up: '[data-region="place-sign"]', out: ':is([data-goes="out"], [data-goes="all-out"] > *)' } as const;

export function FightEnds(props: { readonly ends: Ends | null; readonly layout: FightLayout; /** How far the kerb comes down (kerb.tsx `kerbFalls`). */ readonly falls: number }) {
  const store = useStore(), { speed, motion } = useSnap().shell.settings;
  const { ends, layout, falls } = props, still = levelOf(motion) === "off", now = useRef({ layout, still });
  useLayoutEffect(() => void (now.current = { layout, still }));
  useLayoutEffect(() => {
    const mine = (by: FigureId | null): LastPicture | null => {
      const { layout, still } = now.current, his = by === null ? null : (store.stageApi?.drawnAt?.(by) ?? null), hers = store.stageApi?.drawnAt?.(FIG.hero) ?? null;
      return still || hers === null ? null : lastPicture(layout, by, his?.comes ?? 0, hers.thrown ?? 0, store.stageApi?.travelled?.() ?? null, his?.comes !== undefined);
    };
    left = null;
    stage = mine;
    return () => {
      if (stage === mine) stage = null;
    };
  }, [store]);
  if (ends === null || still) return null;
  const k = speedFactor[speed];
  const goes = (how: keyof typeof GOING): string => `[data-region="fight"] ${GOING[how]} { animation: skate-goes-${how} ${PACE.flip * k}ms ${CURVE.fall} ${ends.after * k}ms forwards; pointer-events: none; }`;
  return (
    <>
      <style>{`@keyframes skate-goes-foot { to { translate: 0 ${falls}px; } }
@keyframes skate-goes-down { to { translate: 0 ${OFF.down}px; } }
@keyframes skate-goes-up { to { translate: 0 ${OFF.up}px; } }
@keyframes skate-goes-out { to { opacity: 0; } }
${(["foot", "down", "up", "out"] as const).map(goes).join("\n")}`}</style>
      {ends.how === "lost" && <LastLight ends={ends} layout={layout} />}
    </>
  );
}
