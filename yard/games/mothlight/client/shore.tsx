// The frame every page between fights stands in: the coast of the act you are in, at night, over the whole window, lit by
// what the run has lit. The beacons of the acts before burn far off, this act's burns once its boss is down, and the
// lantern stands on the quay at the left with a moth round it for every fight of its streak.
//
// A page that is `open` stands on the sea itself, where that is drawn (sea.tsx): the fight's own stage lies behind it with
// Pip at the left (water.ts), and nothing is painted here.
//
// To set a page in it, give it the page's content:
//
//   <Shore {...props} region="market" bar={<Bar {...props} />} head="Market" foot={<button>Leave</button>}>…</Shore>
//
// - `children` stand in the middle, over the water. `stand="quay"` sets them on the quay instead, for things with their
//   words under them (three lanterns, three relics); `wide` gives them the whole width, with nothing at the sides.
// - `head` is the page's one line, `foot` its controls. `left` is the lantern unless the page puts something else there
//   (null: nothing), `right` is the page's own.
// - `quiet` darkens the coast, for a page with much to read.
// - The act, the beacons and the lantern are read from the model; `act` and `beacon` say otherwise (a title, an ending).
//
// Sizes inside are in `--u`, a design px on a page 900 high: `calc(24 * var(--u))` holds its place at every window.
// `unitOf(box)` is the same in numbers. The picture is painted by skin/shore.ts, the page's own styles are in
// skin/pages.ts; what moves is CSS and stands still when motion is off.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useMemo, useRef } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { Shape } from "./engine.tsx";
import { LanternStand } from "./lantern.tsx";
import { paceOf } from "./pace.ts";
import { useSea } from "./sea.tsx";
import { useTurning } from "./turning.ts";
import { otherOf, pipOn, sideOf } from "./water.ts";
import { paintShore, spotsOf } from "./skin/shore.ts";
import { installBoardCss } from "./skin/boards.ts";
import { installPageCss } from "./skin/pages.ts";
import { useCalm } from "./phone/calm.ts";
import { overWindow, windowIn } from "./phone/edges.ts";
import { ReadFirst } from "./phone/sheet.tsx";
import { scaled } from "./skin/phone.ts";
import { berthOf } from "./berth.ts";
import { topOf } from "./table.tsx";

installPageCss();
installBoardCss();

type Box = ViewProps<Shape>["box"];

/** A design px of a page 900 high, in this box's px; held down on a narrow box, where width is what runs out. */
export const unitOf = (box: Box): number => Math.min(box.size.h / 900, box.size.w / 1440);

/** Where a page begins under the string of lights: its first line stands clear of the lowest lamp. */
export const underLine = (box: Box): number => topOf(box) - (box.form === "phone" ? 0 : 28);

/** How wide a page's left corner is Pip's boat's. */
export const boatOn = (box: Box): number => { const { x, w } = berthOf(box, false); return x + w + (box.form === "phone" ? 6 : 14); };

/** Whether the act's own beacon burns: its boss is down, or the run is won. */
export function beaconLit(o: Observation | null): boolean {
  if (o === null) return false;
  if (o.screen.view === "over") return o.screen.result === "won";
  return o.screen.view === "reward" && (o.screen.choice?.choice === "bossRelic" || o.run.map?.stops.find((s) => s.id === o.run.map!.at)?.kind === LAST_STOP);
}

export type ShoreProps = Pick<ViewProps<Shape>, "box" | "model"> & {
  readonly region: string;
  readonly children?: ReactNode;
  readonly bar?: ReactNode;
  readonly head?: ReactNode;
  readonly foot?: ReactNode;
  readonly left?: ReactNode;
  readonly right?: ReactNode;
  readonly stand?: "water" | "quay";
  readonly wide?: boolean;
  readonly quiet?: boolean;
  /** A phone's head stands beside its buttons, as on every quiet page. */
  readonly strip?: boolean;
  readonly act?: number;
  readonly beacon?: boolean;
  /** It stands on the sea itself, where that is drawn. */
  readonly open?: boolean;
  /** The page's own picture of the sea until that is drawn: it is laid out alike on both. */
  readonly still?: ReactNode;
  /** Where what is chosen here goes, in the page's px; absent: into the deck, or among the relics. */
  readonly goes?: { readonly x: number; readonly y: number } | undefined;
  /** A picture of the page's own, in the coast's place. */
  readonly ground?: ReactNode;
};

export function Shore(props: ShoreProps) {
  const { box, model } = props;
  const o = model.shown ?? model.obs;
  const act = props.act ?? o?.run.act ?? 1;
  const drawn = useSea() && props.open === true, sea = drawn || props.still !== undefined;
  const left = props.left !== undefined ? props.left : o === null ? null : <LanternStand o={o} inHand={sea} />;
  useCalm(box.form === "phone");
  const still = levelOf(model.shell.settings.motion) === "off";
  const pace = paceOf(model), page = useTurning(drawn ? "open" : "covered", pace), all = windowIn(box);
  return (
    <ReadFirst box={box}>
    <div ref={page} className={`shore shore-${props.region}`} data-region={props.region} data-act={act} data-sea={sea ? "" : undefined} data-goes={props.goes === undefined ? undefined : `${props.goes.x} ${props.goes.y}`} data-still={still ? "" : undefined} style={{ "--u": `${unitOf(box)}px`, "--window": `${all.y}px ${box.size.w - all.x - all.w}px ${box.size.h - all.y - all.h}px ${all.x}px`, "--pace": pace, "--side": `${sideOf(box)}px`, "--other": `${otherOf(box, props.right == null)}px`, "--feet": `${pipOn("reward", box).feet.y - (props.bar === undefined ? 0 : underLine(box))}px`, "--bar": props.bar === undefined ? "0px" : `${underLine(box)}px`, "--boat": props.bar === undefined ? "12px" : `${boatOn(box)}px`, ...scaled(box) } as CSSProperties}>
      {props.still !== undefined && <div aria-hidden="true" style={{ ...overWindow(box), zIndex: -1 }}>{props.still}</div>}
      {props.ground ?? (sea ? null : <Coast box={box} act={act} beacon={props.beacon ?? beaconLit(o)} />)}
      {props.quiet === true && <div className="shore-quiet" style={overWindow(box)} />}
      <div className="shore-page" data-stand={props.stand ?? "water"} data-wide={props.wide === true ? "" : undefined} data-full={props.quiet === true ? "" : undefined} data-strip={props.quiet === true || props.strip === true ? "" : undefined}>
        {props.head !== undefined && <div className="shore-head">{typeof props.head === "string" ? <h2>{props.head}</h2> : props.head}</div>}
        {props.wide !== true && <div className="shore-side">{left}</div>}
        <div className="shore-main">{props.children}</div>
        {props.wide !== true && <div className="shore-side" data-at="right">{props.right}</div>}
        {props.foot !== undefined && <div className="shore-foot">{props.foot}</div>}
      </div>
      {props.bar}
    </div>
    </ReadFirst>
  );
}

/** The last few coasts painted: going from page to page of an act paints nothing again. */
const painted = new Map<string, HTMLCanvasElement>();

function coastOf(act: number, w: number, h: number, scale: number): HTMLCanvasElement {
  const key = `${act} ${w} ${h} ${scale}`;
  const known = painted.get(key);
  if (known !== undefined) return known;
  const canvas = document.createElement("canvas");
  paintShore(canvas, act, w, h, scale);
  if (painted.size > 2) painted.delete(painted.keys().next().value!);
  painted.set(key, canvas);
  return canvas;
}

const px = (n: number): string => `${Math.round(n * 10) / 10}px`;

function Coast({ box, act, beacon }: { readonly box: Box; readonly act: number; readonly beacon: boolean }) {
  const { w, h } = windowIn(box);
  const host = useRef<HTMLCanvasElement>(null);
  const scale = Math.min(2, box.scale * (globalThis.devicePixelRatio ?? 1));
  useLayoutEffect(() => {
    const ctx = host.current?.getContext?.("2d");
    if (!ctx) return;
    const coast = coastOf(act, w, h, scale);
    ctx.canvas.width = coast.width;
    ctx.canvas.height = coast.height;
    ctx.drawImage(coast, 0, 0);
  }, [act, w, h, scale]);
  const s = useMemo(() => spotsOf(act, w, h), [act, w, h]);
  return (
    <div className="shore-coast" aria-hidden="true" style={overWindow(box)}>
      <canvas ref={host} />
      <Stars w={w} h={s.horizon} seed={act} />
      <div className="shore-mist" style={{ top: px(s.horizon - 46 * s.u), height: px(84 * s.u) }} />
      <Glitter x={s.moon.x} r={s.moon.r} top={s.horizon} deep={s.quay - s.horizon - 40 * s.u} />
      {s.past.map((p, i) => (
        <Beacon key={i} x={p.x} y={p.y} reach={210 * s.u} water={s.horizon} far delay={i * -3.1} />
      ))}
      {beacon && <Beacon x={s.beacon.x} y={s.beacon.y} reach={760 * s.u} water={s.horizon} delay={-1} />}
    </div>
  );
}

/** A lit beacon: its lamp, the beam going round it (seen from the side, so it is long, then short, then full on), and its light in the water. */
function Beacon(props: { readonly x: number; readonly y: number; readonly reach: number; readonly water: number; readonly far?: boolean; readonly delay: number }) {
  const { reach } = props;
  return (
    <div className="beacon" data-far={props.far === true ? "" : undefined} style={{ left: px(props.x), top: px(props.y), "--reach": px(reach), "--lag": `${props.delay}s` } as CSSProperties}>
      <i className="beacon-beam" />
      <i className="beacon-glow" />
      <i className="beacon-lamp" />
      <i className="beacon-water" style={{ top: px(props.water - props.y) }} />
    </div>
  );
}

/** A handful of the painted stars that twinkle: the same ones every time. */
function Stars({ w, h, seed }: { readonly w: number; readonly h: number; readonly seed: number }) {
  return Array.from({ length: 14 }, (_, i) => {
    const a = Math.abs(Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453) % 1;
    const b = Math.abs(Math.sin((i + 1) * 39.425 + seed * 11.135) * 24634.6345) % 1;
    return <i key={i} className="shore-star" style={{ left: px(a * w), top: px((0.08 + b * 0.62) * h), animationDelay: `${-(a * 7).toFixed(1)}s`, animationDuration: `${(3 + b * 5).toFixed(1)}s` }} />;
  });
}

/** The moon on the water, breaking and closing again. */
function Glitter(props: { readonly x: number; readonly r: number; readonly top: number; readonly deep: number }) {
  return Array.from({ length: 12 }, (_, i) => {
    const t = (i + 0.6) / 12, off = Math.sin(i * 2.4) * props.r * (0.3 + 1.1 * t), long = props.r * (0.2 + 0.5 * t);
    return <i key={i} className="shore-glitter" style={{ left: px(props.x + off - long / 2), top: px(props.top + t * props.deep), width: px(long), height: px(1 + 2.4 * t), animationDelay: `${-((i * 1.7) % 4).toFixed(1)}s` }} />;
  });
}
