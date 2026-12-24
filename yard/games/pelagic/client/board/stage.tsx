// The fight's stage (packages/shell/src/game.ts `Theatre`), the game's own: four canvases, one over another. The sea is
// the depth's 3D place, which only drifts; the water is painted with a 2D pen under the animals (places, lanes, ink); the
// animals are the game's 3D figures on a clear canvas; and the last is painted over them (a defender's arm, food,
// bubbles). The page's numbers ride on the animals above it all (live.ts). It draws the scene the page shows (live.ts
// `show`), moves it by the replay's clock and beats, and says who stands in their place.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { FigureId, StageProbe, StageProps } from "../../../../packages/shell/src/game.ts";
import { sayTouch } from "../../../../packages/shell/src/audio/touch.ts";
import { StageClock } from "../../../../packages/shell/src/stage/driver.ts";
import { frameEnd } from "../../../../packages/shell/src/stage/frame-end.ts";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { stageResolution } from "../../../../packages/shell/src/stage/resolution.ts";
import { LOOM } from "../../audio/touch.ts";
import { subjectOf } from "../../skin/cast.ts";
import type { Act } from "../../skin/palette.ts";
import { depthOf } from "../../skin/places.ts";
import { coast, svg } from "../../skin/sea.ts";
import { bedIn } from "../../skin/shore.ts";
import { makesWebgl2 } from "../../skin/theatre.ts";
import { waterOf } from "../../skin/waters.ts";
import type { Thing } from "../ready.ts";
import { ART } from "../shape.tsx";
import type { Cast } from "./cast.ts";
import { readyPlace } from "./ink/skin-place.ts";
import { cast3d, castFlat, learnCast, onSheet, readyCast, readyFor, readyOne } from "./cast.ts";
import { figuresNow, order, paintOver, paintUnder } from "./draw.ts";
import type { Solid } from "./left.ts";
import { leaves } from "./left.ts";
import { live } from "./live.ts";
import { givenBy } from "./blows.ts";
import { goneBy } from "./onward.ts";
import { slide } from "./slides.ts";
import { heardNow } from "./looms.ts";
import type { Scene } from "./scene.ts";
import { drawSea, learnSea, readySea, sea3d } from "./sea.ts";
import type { Pt } from "./measure.ts";
import { GLOOM } from "./skin-paint.ts";

/** The sea is drawn this seldom, in ms: it drifts a hair a second. */
const DRIFT_MS = 90;
/** With nobody moving and nothing held, a frame this seldom is enough for the idle breath. */
const IDLE_MS = 30;

const fill = { position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" } as const;

/** The picture gives to a blow: all of it at once, moved and not drawn again, and that much larger, so that no edge of it shows. */
function gives(el: HTMLDivElement | null, give: Pt): void {
  if (el === null) return;
  const far = Math.max(Math.abs(give.x) / Math.max(1, el.clientWidth), Math.abs(give.y) / Math.max(1, el.clientHeight));
  const says = far < 0.0002 ? "" : `translate(${give.x.toFixed(2)}px, ${give.y.toFixed(2)}px) scale(${(1 + 2 * far).toFixed(4)})`;
  if (el.style.transform !== says) el.style.transform = says;
}

/** The sea as it is drawn now, as a picture that stands still. Only right after it is drawn: a canvas of the GPU's is empty by the next frame. */
function stillOf({ canvas }: { readonly canvas: HTMLCanvasElement }): HTMLElement {
  const still = document.createElement("canvas");
  Object.assign(still, { width: canvas.width, height: canvas.height });
  Object.assign(still.style, fill);
  still.getContext("2d")?.drawImage(canvas, 0, 0);
  return still;
}

/** The dark a boss comes out of, over the place and under all that swims in it: it falls from the side the boss comes from, and leaves by the side its light comes from. Only moved and thinned, never drawn again. */
function darkens(el: HTMLDivElement | null, s: Scene): void {
  if (el === null) return;
  const dark = s.gloom;
  const side = s.looms !== null && s.clock - s.looms.at > s.looms.how.comes ? s.looms.how.light : "right";
  const sweeps = side !== "all";
  const says = sweeps ? `translateX(${((side === "right" ? -100 : 100) * (1 - dark)).toFixed(2)}%)${side === "right" ? "" : " scaleX(-1)"}` : "";
  if (el.style.transform !== says) el.style.transform = says;
  const seen = dark <= 0 ? "0" : sweeps ? "1" : dark.toFixed(3);
  if (el.style.opacity !== seen) el.style.opacity = seen;
}

/** In whose water the figures have their fins torn. */
const isTorn = (backdrop: string): boolean => backdrop.includes("broadbill");

/** The 3D of it, its two canvases laid where the page has room for them: they were there before this hunt and stay after it (glass.ts). `had`: as another page has them. */
export function solidOn(at: HTMLElement, seaAt: HTMLElement, backdrop: string, act: Act, had: Solid | null = null): Solid {
  const lay = (canvas: HTMLCanvasElement, on: HTMLElement): void => {
    Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", display: "block" });
    on.append(canvas);
  };
  const animals = had?.animals ?? cast3d(act, isTorn(backdrop));
  try {
    const place = had?.place ?? sea3d(backdrop);
    Object.assign(place.canvas.dataset, { cinema: "fight", coast: backdrop });
    lay(place.canvas, seaAt);
    lay(animals.canvas, at);
    return { animals, place };
  } catch (error) {
    animals.destroy();
    throw error;
  }
}

/** Who is sure to be in the hunt in this water, by their drawings: Maren, and a boss, whose place is called by his. */
export function sureIn(backdrop: string): readonly string[] {
  const at = backdrop.slice(backdrop.lastIndexOf(".") + 1);
  return subjectOf(at) === null ? [ART.hero] : [ART.hero, at];
}
/** What the next hunt's 3D is drawn on and with, the place it is in and who is sure to be in it, to be made while no hunt is on. */
export function huntReady(backdrop: string): readonly Thing[] {
  const act = depthOf(backdrop), torn = isTorn(backdrop), who = sureIn(backdrop), boss = who.length > 1;
  const things: readonly Thing[] = [() => readyCast(act, boss), () => readySea(backdrop, boss), () => readyFor(who, act, torn), learnCast, ...who.map((art) => () => readyOne(art, act, torn)), learnSea, drawSea, () => readyPlace(act)];
  return things.map((make) => () => (makesWebgl2() ? make() : undefined));
}

export function WaterStage(props: StageProps) {
  const latest = useRef(props);
  latest.current = props;
  const { rect, backdrop } = props.scene;
  /** Where the sea's canvas and the animals' are laid. */
  const sea = useRef<HTMLDivElement>(null);
  const solidAt = useRef<HTMLDivElement>(null);
  const under = useRef<HTMLCanvasElement>(null);
  const flat = useRef<HTMLCanvasElement>(null);
  const over = useRef<HTMLCanvasElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const dark = useRef<HTMLDivElement>(null);
  // Whether this browser draws 3D now; where it does not, the same animals' flat drawings and the place's flat picture.
  const [solid, setSolid] = useState(makesWebgl2);
  const act = depthOf(backdrop);

  useLayoutEffect(() => {
    const [c2, c4] = [under.current, over.current];
    const g = c2?.getContext("2d") ?? null;
    const o = c4?.getContext("2d") ?? null;
    if (c2 === null || c4 === null || g === null || o === null) return;
    let drawn: Solid | null;
    let animals: Cast;
    try {
      drawn = solid ? solidOn(solidAt.current!, sea.current!, backdrop, act) : null;
      animals = drawn?.animals ?? castFlat(flat.current!, act);
    } catch (error) {
      console.warn("The fight's 3D did not start; drawing it flat", error);
      setSolid(false);
      return;
    }
    const place = drawn?.place ?? null;
    const c3 = drawn?.animals.canvas ?? flat.current!;
    const { clock, replay } = latest.current;
    const time = new StageClock(clock, replay);
    // As she swims on into the next water of the lesson, what is under and behind her goes by.
    const seen = (): HTMLElement | null => (place === null ? null : sea.current);
    const goes = [slide(seen, () => stillOf(place!)), slide(() => live.floor, (el) => el.cloneNode(true) as HTMLElement)];
    let on = true;
    let at = time.now();
    let real = clock.now();
    let shown = -1e9;
    let drifted = -1e9;
    let seaAt = 0;
    let renders = 0;
    let told: Scene | null = null;
    let way: Scene["way"] = null;
    let present = "";
    let facts: StageProbe = { t: 0, acting: null, figures: [], moving: false, renders: 0 };

    const telling = (): boolean => replay.progress() !== null;
    const draw = (): void => {
      end.drew();
      const p = latest.current;
      const s = live.scene;
      const now = time.now();
      const level = levelOf(p.motion());
      const held = p.frozen && p.holding?.() !== true;
      if (s === null) return;
      told = s;
      s.calm = level === "off" || held;
      s.lively = level === "lively" ? 1 : 0.65;
      s.telling = telling;
      s.fore = animals.fore;
      s.spot = animals.spot;
      s.slice = animals.slice;
      s.box = animals.box;
      s.bed = bedIn(act, waterOf(backdrop));
      if (s.calm && level === "off") {
        s.step(Math.max(0, now - at) / 1000);
        if (replay.progress() === null) s.settle();
      } else if (held) s.settle();
      else {
        // A press that goes past a boss's way in has him as far as the page is.
        if (s.looms !== null) s.leaps((now - at - (clock.now() - real)) / 1000);
        // Never a leap: a page that slept wakes where it was.
        let dt = Math.min(0.12, Math.max(0, now - at) / 1000);
        for (; dt > 0; dt -= 0.034) s.step(Math.min(dt, 0.034));
        if (s.looms !== null) for (const sound of heardNow(s.looms, s.clock)) sayTouch("back", { kind: "control", id: `${LOOM}${sound}` });
      }
      at = now;
      real = clock.now();
      const { w, h } = latest.current.scene.rect;
      const ratio = stageResolution(devicePixelRatio || 1, p.scale, p.form ?? "desk", "three", w);
      const pen = Math.min(p.form === "phone" ? 2.5 : 2, (devicePixelRatio || 1) * p.scale);
      for (const c of [c2, c4]) {
        const W = Math.round(w * pen);
        const H = Math.round(h * pen);
        if (c.width !== W) c.width = W;
        if (c.height !== H) c.height = H;
      }
      animals.size(w, h, ratio);
      if (place !== null) {
        const sized = place.size(w, h, Math.min(ratio, 1.25));
        // On the way it is the picture that moves, and it is the same at both ends of it.
        if (sized || (s.way === null ? clock.now() - drifted > DRIFT_MS : s.way !== way)) {
          place.draw((seaAt = s.calm ? 0 : now / 1000));
          drifted = clock.now();
        }
      }
      way = s.way;
      for (const x of goes) x.to(way, goneBy(s));
      const k = (c2.height / h) * s.m.k;
      const q = s.calm ? 0 : s.mood.quake;
      const dx = q * Math.sin(s.clock * 71) * 7;
      const dy = q * Math.cos(s.clock * 63) * 5;
      // The animals first: what is drawn in the water holds on to them where they are now, not where they were a frame ago.
      animals.draw(figuresNow(s), s.m);
      s.tip = animals.tip();
      s.marks = animals.marks();
      for (const [pencil, paint, more] of [[g, paintUnder, "under"], [o, paintOver, "over"]] as const) {
        pencil.setTransform(1, 0, 0, 1, 0, 0);
        pencil.clearRect(0, 0, c2.width, c2.height);
        pencil.setTransform(k, 0, 0, k, dx * k, dy * k);
        paint(pencil, s, act);
        live.painter?.[more](pencil, s, act);
      }
      gives(frame.current, givenBy(s.blows));
      darkens(dark.current, s);
      // What lies in the water is as dark as she is.
      const lit = s.gloom === 0 ? "" : (1 - 0.7 * s.gloom).toFixed(3);
      if (c4.style.opacity !== lit) c4.style.opacity = lit;
      const sand = s.gloom === 0 ? "" : (1 - 0.88 * s.gloom).toFixed(3);
      if (live.floor !== null && live.floor.style.opacity !== sand) live.floor.style.opacity = sand;
      const list = order(s);
      live.ride();
      renders++;
      facts = {
        t: now,
        acting: null,
        moving: s.moving(),
        renders,
        figures: list.map((a) => ({ id: a.id, pose: a.hit > 0.3 ? "hit" : a.strike > 0.3 || a.coil > 0.3 ? "attack" : "idle", x: a.x * s.m.k, y: (a.y + a.h / 2) * s.m.k, skew: 0, rotation: a.rot, rise: 0, flash: a.hit > 0.5, alpha: a.fade, box: { x: (a.x - a.w / 2) * s.m.k, y: (a.y - a.h / 2) * s.m.k, w: a.w * s.m.k, h: a.h * s.m.k } })),
      };
      const ids = [...s.actors.values()].filter((a) => !a.gone).map((a) => a.id);
      if (ids.join() !== present) {
        present = ids.join();
        p.onPresent(ids);
      }
    };
    // Once a frame, at its end: a blow is seen in the frame its number changes in, not in the next.
    const end = frameEnd(draw);
    live.onStage(() => {
      if (latest.current.frozen) draw();
    });
    onSheet(draw);
    const reach = (who: FigureId): number => (who === "hero" ? 60 : 0);
    replay.setReach(reach);
    replay.setGoing((_who, how) => (how === "flee" ? 900 : 560));
    replay.setPlaced(() => live.scene === null || live.scene.placed());
    const off = replay.subscribe((d) => {
      live.cued(d);
      const s = live.scene;
      if (s === null) return;
      if (d.snap) {
        for (const b of d.beats) s.play(b, 0);
        s.settle();
      } else {
        const factor = replay.progress()?.factor ?? 1;
        for (const b of d.beats) s.play(b, d.dur / (factor || 1) / 1000);
      }
      if (latest.current.frozen) draw();
      else end.ask();
    });
    draw();
    latest.current.onApi({ ready: async () => {}, probe: () => facts, draw });
    clock.loop(() => {
      if (!on) return false;
      const s = live.scene;
      if (s !== null && !(latest.current.frozen && latest.current.holding?.() !== true)) {
        const quick = s.hand !== null || replay.progress() !== null || s.moving() || s.clock - s.touched < 1.2;
        if (quick || clock.now() - shown >= IDLE_MS) {
          end.ask();
          shown = clock.now();
        }
      }
      return true;
    });
    const lost = (): void => setSolid(false);
    c3.addEventListener("webglcontextlost", lost);
    return () => {
      on = false;
      for (const x of goes) x.end();
      c3.removeEventListener("webglcontextlost", lost);
      off();
      live.onStage(null);
      onSheet(() => {});
      replay.setReach(null);
      replay.setGoing(null);
      replay.setPlaced(null);
      latest.current.onApi(null);
      // The page after a hunt that is won is the same water.
      leaves(told, seaAt, drawn, [c2, c4]);
      if (drawn === null) animals.destroy();
    };
  }, [solid, backdrop, act]);

  useEffect(() => {
    if (props.frozen) live.draw();
  });

  return (
    <div data-region="stage" data-flat={solid ? undefined : ""} aria-hidden="true" style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, overflow: "hidden" }}>
      <div ref={frame} style={fill}>
      {solid ? <div key="sea" ref={sea} style={fill} /> : <div style={fill} dangerouslySetInnerHTML={{ __html: svg({ w: rect.w, h: rect.h }, 1600, 800, coast(backdrop)) }} />}
      {/* Wider than the water by the edge it leaves with. */}
      <div ref={dark} style={{ ...fill, left: "-60%", width: "220%", opacity: 0, background: GLOOM }} />
      <canvas ref={under} style={fill} />
      {solid ? <div key="solid" ref={solidAt} style={fill} /> : <canvas key="flat" ref={flat} style={fill} />}
      <canvas ref={over} style={fill} />
      </div>
    </div>
  );
}
