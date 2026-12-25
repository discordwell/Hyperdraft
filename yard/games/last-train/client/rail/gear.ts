// Running gear in the painting's own pixels. The tyre keeps its highlight while the web turns.
import { Container, ImageSource, Rectangle, Sprite, Texture } from "pixi.js";
import { again } from "../../../../packages/shell/src/art/again.ts";
import { inTurn } from "../../../../packages/shell/src/art/coming.ts";
import { MENU_CARS, drawnPose, figureSheet, paintedId } from "../art.tsx";
import { Handcars } from "./handcar.ts";
import { horse } from "./horse.ts";
import { LANDING, type Loop, STRETCHED, type Stride, strideOf } from "./strides.ts";
import { strides } from "./strides-drawn.ts";
import { BOUND, rigOf } from "./ride.ts";
import { SIZES } from "../sizes.tsx";
import { CUTS, FLAT_WHEELS } from "./gear-cuts.ts";
import STANDS from "./stands.json" with { type: "json" };
import type { Gear, Going, Standing } from "./parts.ts";
import { FULL_ENGINE, saltOf } from "./parts.ts";
import { MENU_CAR } from "../front.ts";
import { ART } from "../shape.tsx";

const files = import.meta.glob<string>("../../../../../art-runs/yard-last-train/final/night-line/gear/*.webp", { eager: true, query: "?url", import: "default" });
const fileOf = (name: string): string | undefined => Object.entries(files).find(([path]) => path.endsWith(`/${name}.webp`))?.[1];
const box = SIZES["char.engine.idle"]!.box;
export const ENGINE_WIDTH = box[2] - box[0];
export const DRIVER = 84 * FULL_ENGINE / ENGINE_WIDTH;
export const AXLES = [501, 671, 839, 1004] as const;

type Part = keyof typeof CUTS;
type Sheet = Record<Part, Texture>;
type Paint = (part: Part, x: number, y: number, scale?: number) => Sprite;
/** Moves a figure's gear on, on a drawing that is `turned` left for right or not; true when it has drawn the figure whole. */
/** `lift`: how far over its ground its feet are drawn, px, as in a leap; `loop`: how the rope over its head is held, where it is not only swung; `trips`: how far its forelegs have gone from under it (stumble.ts). */
type Run = (g: Going, at: Standing, pose: string, turned: boolean, lift: number, loop: Loop | null | undefined, trips: number) => boolean | void;

// Integrate the rail in a foe's own pixels. Pulling the camera back mustn't rewind a wheel.
function odometer(width: number) {
  let last = 0;
  let distance = 0;
  return (g: Going, at: Standing) => {
    distance += (g.way - last) * g.scale * width / at.w;
    last = g.way;
    return distance;
  };
}

function locomotive(paint: Paint, group: Container, rivalWidth = 0): Run {
  paint("frame", 752, 416);
  const wheels = AXLES.map((x) => {
    paint("wheelBlur", x, 416);
    const face = paint("wheel", x, 416);
    const weight = paint("weight", x, 416);
    paint("cap", x, 416, 1.22);
    return { face, weight };
  });
  const small = [253, 359, 1218, 1295, 1401, 1478].map((x, i) => {
    const tender = i >= 2;
    const y = tender ? 459 : 450;
    const k = tender ? 0.8 : 1;
    paint("pilotBlur", x, y, k);
    const spokes = paint("pilot", x, y, k);
    const mark = paint("weight", x, y, 0.47 * k);
    mark.alpha = 0.75;
    if (!tender) paint("cap", x, y, 0.79);
    return { spokes, mark, radius: tender ? 39 : 48 };
  });
  paint("truck", 1256.5, 459);
  paint("truck", 1439.5, 459);

  const link = paint("link", 0, 0);
  const shimmer = paint("glint", 0, 0);
  const shaft = paint("shaft", 0, 391);
  shaft.anchor.x = 1;
  paint("cylinder", 291, 391);
  const shoe = paint("shoe", 0, 391);
  const main = paint("main", 0, 391);
  main.anchor.x = 1;
  const wrist = paint("pin", 0, 391, 0.78);
  const pin = paint("pin", 0, 0, 1.1);

  const travel = odometer(rivalWidth / 1.03);
  if (rivalWidth) {
    group.pivot.set(501, 416);
    group.scale.set(1.03, 1.045);
  }
  return (g, at, pose) => {
    if (rivalWidth) {
      // The Hangman's chassis is the same casting. On impact it tips five degrees.
      const hit = pose === "hit";
      group.position.set(hit ? 521 : 543, hit ? 768 : 790);
      group.rotation = hit ? Math.PI / 36 : 0;
    }
    const distance = rivalWidth ? travel(g, at) : g.way * ENGINE_WIDTH / FULL_ENGINE;
    const angle = -distance / 84;
    // Ten spokes pass nearly a whole pitch per 30 Hz frame, even cruising.
    const clear = Math.max(0, 1 - 0.63 * g.pace);
    for (let i = 0; i < wheels.length; ++i) {
      const w = wheels[i]!;
      w.weight.rotation = w.face.rotation = angle;
      w.face.alpha = clear;
    }
    for (let i = 0; i < small.length; ++i) {
      const w = small[i]!;
      w.spokes.rotation = w.mark.rotation = -distance / w.radius;
      w.spokes.alpha = clear * 0.56;
    }
    const dx = 39 * Math.cos(angle);
    const dy = 39 * Math.sin(angle);
    link.position.set(752.5 + dx, 416 + dy);
    shimmer.position.set(919 + dx * 1.88, 415 + dy);
    shimmer.alpha = 0.6 - dy / 110;
    const x = AXLES[1] + dx;
    const y = 416 + dy;
    pin.position.set(x, y);
    // The little end can only slide along the cylinder axis. The big end rides pin two.
    const rise = y - main.y;
    const run = Math.sqrt(CUTS.main[2] ** 2 - rise * rise);
    main.position.set(x, y);
    wrist.position.set(x - run, main.y);
    shoe.position.set(x - run, main.y);
    shaft.position.set(x - run, main.y);
    main.rotation = Math.atan2(rise, run);
  };
}

type ByPose<T> = Readonly<Record<string, readonly T[]>>;
/** A wheel in its figure's own pixels: middle and radius, and its breadth for its height where it is seen from a corner. */
type Wheel = readonly [x: number, y: number, r: number, narrow?: number];
/** The wheels each carriage and machine stands on in each of its pictures, left to right. */
const WHEELS = STANDS.wheels as unknown as Readonly<Record<string, ByPose<Wheel>>>;
/** The middle and the span of the boots of each who stands on a handcar, in his painting's px. */
const BOOTS = STANDS.boots as unknown as Readonly<Record<string, ByPose<number>>>;
/** What a figure turns: its wheels' places, or null for one that has none. */
const wheelsOf = (id: string): ByPose<Wheel> | null => (id === ART.flat ? { idle: FLAT_WHEELS } : MENU_CARS[id] !== undefined ? { idle: MENU_CAR.wheels } : WHEELS[id]) ?? null;

function rolling(paint: Paint, group: Container, id: string, width: number, wheels: ByPose<Wheel>): Run {
  const most = Math.max(0, ...Object.values(wheels).map((w) => w.length));
  const marks = Array.from({ length: most }, () => {
    const face = group.addChild(new Container());
    return { face, mark: face.addChild(paint("silver", 0, 0)) };
  });
  let axles: readonly Wheel[] = [];
  let lastPose = "";
  const travel = odometer(width);
  return (g, at, pose, turned) => {
    if (pose !== lastPose) {
      lastPose = pose;
      // A picture whose wheels are not known shows them as painted.
      axles = wheels[drawnPose(id, pose) ?? "idle"] ?? [];
      for (let i = 0; i < marks.length; ++i) {
        const { face } = marks[i]!;
        const axle = axles[i];
        face.visible = axle !== undefined;
        if (axle === undefined) continue;
        const [x, y, r, narrow = 1] = axle;
        face.position.set(x, y);
        face.scale.set(r * narrow / 40, r / 40);
      }
    }
    const way = travel(g, at) * (turned ? -1 : 1);
    for (let i = 0; i < axles.length; ++i) {
      const { mark } = marks[i]!;
      mark.rotation = -way / axles[i]![2] + i * 2.4;
      mark.alpha = 0.75 / g.pace;
    }
  };
}

const LEGS = ["hoof0", "hoof1", "hoof2", "hoof3", "hoof4"] as const;
const HIP = [-40, -23, 23, 41, 59];

function town(paint: Paint, width: number): Run {
  const wheels = [260, 825].map((x) => {
    const y = 658;
    paint("bed", x, y);
    const legs = LEGS.map((name, i) => {
      const leg = paint(name, x + HIP[i]!, y + 15);
      leg.anchor.y = 0.1;
      return leg;
    });
    const cows = paint("cattle", x, y - 20);
    const rim = paint("tyre", x, y);
    const spokes = paint("bars", x, y);
    paint("boss", x, y);
    return { legs, cows, rim, spokes };
  });
  paint("idlerBlur", 543, 722);
  const idler = paint("idler", 543, 722);
  const travel = odometer(width);
  return (g, at) => {
    const d = travel(g, at);
    idler.rotation = -d / 103;
    idler.alpha = 0.37 / g.pace;
    for (let i = 0; i < wheels.length; ++i) {
      const w = wheels[i]!;
      w.rim.rotation = w.spokes.rotation = 0.26 - d / 170;
      w.rim.alpha = 0.66 / g.pace;
      w.spokes.alpha = Math.min(1, 1.45 / g.pace);
      const step = d / 97 + i * 2.3;
      const lift = 6 * Math.abs(Math.sin(step));
      w.cows.y = 638 - lift;
      w.cows.rotation = 0.044 * Math.cos(step * 2);
      for (let j = 0; j < w.legs.length; ++j) {
        const leg = w.legs[j]!;
        const phase = step + j * 3.5;
        leg.rotation = 0.39 * Math.sin(phase);
        leg.y = 673 - lift - Math.max(0, Math.cos(phase)) * 8;
      }
    }
  };
}

// Centres and radii in the models' three-quarter view, in pose order.
const MODELS = [
  [[341, 538, 50], [539, 537, 50], [636, 536, 43]],
  [[640, 541, 47], [845, 452, 40], [907, 426, 36]],
  [[239, 491, 46], [406, 538, 46], [500, 546, 38]],
] as const;

function model(paint: Paint, group: Container, width: number): Run {
  const wheels = MODELS[0].map(() => {
    const axle = group.addChild(new Container());
    const blur = axle.addChild(paint("modelBlur", 0, 0));
    const face = axle.addChild(paint("model", 0, 0));
    const mark = axle.addChild(paint("silver", 0, 0, 1.21));
    axle.addChild(paint("modelHub", 0, 0));
    return { axle, blur, face, mark };
  });
  const travel = odometer(width);
  return (g, at, pose) => {
    const d = travel(g, at);
    const index = pose === "attack" ? 1 : pose === "hit" ? 2 : 0;
    for (let i = 0; i < wheels.length; ++i) {
      const { axle, face, mark } = wheels[i]!;
      const [x, y, r] = MODELS[index][i]!;
      axle.position.set(x, y);
      axle.scale.set(0.62 * r / 39, 0.78 * r / 39);
      axle.rotation = index === 0 ? 0 : index === 1 ? 0.25 : 0.32;
      face.rotation = mark.rotation = -d / MODELS[0][i]![2];
      face.alpha = mark.alpha = 0.68 / g.pace;
    }
  };
}

function assemble(paint: Paint, group: Container, art: string): Run | null {
  if (art === "engine") return locomotive(paint, group);
  const id = paintedId(art);
  if (!id) return null;
  const bounds = figureSheet(id, "idle")?.box;
  const width = id === ART.flat ? 1144 : MENU_CARS[id] !== undefined ? MENU_CAR.w : bounds === undefined ? null : bounds[2] - bounds[0];
  if (width === null) return null;
  const rig = rigOf(id);
  if (rig === "engine") return locomotive(paint, group, width);
  if (rig === "town") return town(paint, width);
  if (rig === "model") return model(paint, group, width);
  const wheels = wheelsOf(id);
  if (wheels !== null) return rolling(paint, group, id, width, wheels);
  return null;
}

/** Where a man's boots at rest are, from his feet: their middle, and their span, in stage px. `share`: how large his picture on the page is for its painting. */
function bootsOf(id: string, at: Standing, share: number, feet: number, turned: boolean): { readonly boots: number; readonly span: number } {
  const [x, span] = BOOTS[id]!["idle"] as readonly [number, number];
  const { w, box: [left, , right] } = SIZES[`char.${id}.idle`]!;
  const px = at.w / (right - left);
  return { boots: ((turned ? w - x : x) - feet / share) * px, span: span * px };
}

/** A rider's horse at the gallop: whole, its own drawing left out, while it does nothing but run. */
function rider(id: string, sheet: Texture, group: Container, bare: boolean): Run {
  const stand = horse(id, sheet, group, !bare);
  return (g, at, pose) => {
    group.visible = pose === "idle";
    if (group.visible) stand((g.stride / BOUND + saltOf(at.id)) % 1, g.rush);
    return group.visible;
  };
}

/** How far off the ground one is in the air, as a share of its height: stretched out, and from so low on its way down reaching for the ground with its forefeet. */
const ALOFT = 0.1;
const REACHES = 0.65;

/** One that runs in painted drawings of its stride, whole, its own drawing left out, while it does nothing but run; and one that throws a rope, as it has thrown it. */
function runs(stride: Stride, sheet: Texture, group: Container, salt: number): Run {
  const stand = strides(stride, sheet, group, salt);
  let was = 0;
  return (g, at, pose, _turned, lift, loop, trips) => {
    const falls = lift < was;
    was = lift;
    const threw = pose === "attack" && stride.throw !== undefined;
    group.visible = pose === "idle" || threw;
    if (group.visible) stand(g.stride, { k: at.h / stride.tall, aloft: lift <= ALOFT * at.h ? null : falls && lift < REACHES * at.h ? LANDING : STRETCHED, threw, trips, loop });
    return group.visible;
  };
}

/** The sheet one runs by: the one with his rope apart, where that is among the pictures. */
export const strideName = (id: string): string => (fileOf(`stride-${id}-rope`) !== undefined ? `${id}-rope` : id);

/** A sheet's picture, once it is in; until it comes the painted figures stand alone. */
function sheetOf(name: string, then: (source: ImageSource) => void, later = false): () => void {
  const url = fileOf(name);
  return url === undefined ? () => {} : pictureOf(url, then, later);
}

/** A picture, once it is in: one the line refused is asked for again. `later`: a page does not wait for it, so it comes in its turn (next.ts). What it gives back lets it go. */
export function pictureOf(url: string, then: (source: ImageSource) => void, later = false): () => void {
  let source: ImageSource | null = null;
  let stop = (): void => {};
  const get = (): void => {
    const image = new Image();
    stop = () => {
      image.onload = null;
      image.onerror = null;
    };
    image.onload = () => {
      source = new ImageSource({ resource: image, autoGenerateMipmaps: true });
      then(source);
    };
    image.onerror = () => {
      stop = again(url, get);
    };
    image.src = url;
  };
  if (later) stop = inTurn(url, get);
  else get();
  return () => {
    stop();
    source?.destroy();
  };
}

export function makeGear(): Gear {
  const sheet = {} as Sheet;
  const back = new Container();
  let ready = false;
  let cars: Handcars | null = null;
  let horses: Texture | null = null;
  /** The drawings of those that run in a stride's: a figure's are asked for when the first of its kind comes. */
  const running = new Map<string, { sheet: Texture | null; drop: () => void }>();
  const runningOf = (id: string): { readonly stride: Stride; readonly sheet: Texture } | null => {
    const name = strideName(id);
    const stride = strideOf(name);
    if (stride === undefined) return null;
    let one = running.get(id);
    if (one === undefined) {
      const asked: { sheet: Texture | null; drop: () => void } = { sheet: null, drop: () => {} };
      running.set(id, (one = asked));
      asked.drop = sheetOf(`stride-${name}`, (source) => {
        // Drawn smaller than painted: this keeps a thin outline whole (as the stage does with the paintings).
        source.style.mipmapFilter = "nearest";
        asked.sheet = new Texture({ source });
      }, true);
    }
    return one.sheet === null ? null : { stride, sheet: one.sheet };
  };
  const drop = [
    sheetOf("running", (source) => {
      for (const key of Object.keys(CUTS) as Part[]) {
        const [x, y, width, height] = CUTS[key];
        sheet[key] = new Texture({ source, frame: new Rectangle(x, y, width, height) });
      }
      ready = true;
      cars = new Handcars(sheet);
      back.addChild(cars.root);
    }),
    sheetOf("horses", (source) => {
      horses = new Texture({ source });
    }, true),
  ];
  const rigs = new WeakMap<Container, { art: string; drawn: boolean; run: Run | null }>();
  return {
    horses: () => horses,
    strideOf: (art) => {
      const id = paintedId(art);
      return id === null ? null : (runningOf(id)?.stride ?? null);
    },
    back,
    hindWheel: (who) => cars?.hindWheel(who) ?? null,
    draw: (g) => cars?.draw(g),
    dress(who, art, layer, g, turned = false, man, loop, trips = 0) {
      const id = paintedId(art.art);
      const rides = id !== null && rigOf(id) === "horse";
      const drawn = id === null ? null : runningOf(id);
      // Standing, it is as it is painted.
      layer.visible = g.moving && g.pace > 0 && (drawn !== null || (rides ? horses !== null : ready));
      if (!layer.visible) return false;
      const at = g.standing.find((s) => s.id === who);
      if (at === undefined) return false;
      if (id !== null && BOOTS[id] !== undefined) {
        if (man !== undefined) {
          const { boots, span } = bootsOf(id, at, layer.scale.x, man.feet, turned);
          cars!.under(g, at, { x: man.x, y: man.y, boots: art.pose === "idle" ? boots : null, span, ...(man.behind === undefined ? {} : { behind: man.behind }), ...(man.struck === undefined ? {} : { struck: man.struck }) });
        }
        return false;
      }
      // A drawing turned left for right has its gear turned with it.
      layer.scale.x = Math.abs(layer.scale.x) * (turned ? -1 : 1);
      layer.x = turned ? art.w : 0;
      let rig = rigs.get(layer);
      if (!rig || rig.art !== art.art || rig.drawn !== (drawn !== null)) {
        for (const child of layer.removeChildren()) child.destroy({ children: true });
        const group = layer.addChild(new Container());
        const paint: Paint = (part, x, y, scale = 1) => {
          const sprite = group.addChild(new Sprite(sheet[part]));
          sprite.anchor.set(0.5);
          sprite.position.set(x, y);
          sprite.scale.set(scale);
          return sprite;
        };
        rig = {
          art: art.art,
          drawn: drawn !== null,
          run: drawn !== null ? runs(drawn.stride, drawn.sheet, group, saltOf(who)) : rides ? rider(id, horses!, group, at.bare === true) : assemble(paint, group, art.art),
        };
        rigs.set(layer, rig);
      }
      return rig.run !== null && rig.run(g, at, art.pose, turned, man?.lift ?? 0, loop, trips) === true;
    },
    destroy() {
      for (const texture of Object.values(sheet)) texture.destroy();
      horses?.destroy();
      for (const off of drop) off();
      for (const one of running.values()) {
        one.sheet?.destroy();
        one.drop();
      }
    },
  };
}
