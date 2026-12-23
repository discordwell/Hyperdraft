// Each thing that lives in a painted picture (voxels.ts `Raster.living`), as the few small pictures of its own cells that lie
// over the painting at a step, twelve steps in a second. alive.ts lays them and has the clock. None of it is anything that
// happens: at any step it can stand still, and it is read off the painting alone, so that it always fits what is round it.

import { INK as I, ramp, tone } from "../skin.tsx";
import { Raster, noise, type Lives } from "./voxels.ts";

/** One step of it all, in ms: twelve in a second. */
export const STEP = 1000/12;

/** A thing's cells in the picture, one empty all round, and its picture over them at a step; null where it is as it was painted. */
export type Thing = { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly at: (step: number) => Raster | null };

const inkOf = (r: Raster, x: number, y: number): string => (x < 0 || y < 0 || x >= r.w || y >= r.h ? "" : r.pixels[y*r.w+x]!);
const steps = (...inks: readonly string[]): ReadonlySet<string> => new Set(inks.flatMap(ramp));

/** A picture over the cells of `at`: `ink` for each, "" where it leaves what is there. */
function over(at: Omit<Thing, "at">, ink: (x: number, y: number) => string): Raster {
  const r = new Raster(at.w, at.h);
  for (let j = 1; j < at.h-1; j++) for (let i = 1; i < at.w-1; i++) r.pixels[j*at.w+i] = ink(at.x+i, at.y+j);
  return r;
}
/** Each picture made as it is first shown. */
function kept<K>(make: (key: K) => Raster): (key: K) => Raster {
  const had = new Map<K, Raster>();
  return (key) => {
    const was = had.get(key), r = was ?? make(key);
    if (was === undefined) had.set(key, r);
    return r;
  };
}

/** How bright a flame behind glass is at a step, against how it was painted: it sways, and about every fourth second it gutters. */
export function flicker(seed: number, step: number): -2 | -1 | 0 | 1 {
  const at = step+seed%997;
  if (noise(Math.floor(at/12), seed, 3)%4 === 0) return ([-2, -1, -1, 0, 0, 1] as const)[noise(Math.floor(at/2), seed, 5)%6]!;
  return noise(Math.floor(at/6), seed, 7)%3 === 0 ? 1 : 0;
}

/** How far a lamp's light and a fire's reach over what is round them, in cells past their own. */
const REACH = { lamp: 9, fire: 12 } as const;

/** What burns at `box`, its cells `burning`, and the light round it, brighter and darker together. */
function glow(world: Raster, box: Lives, reach: number, burning: ReadonlySet<string>, own: boolean, seed: number): Thing {
  const at = { x: box.x-reach-1, y: box.y-reach-1, w: box.w+2*reach+2, h: box.h+2*reach+2 };
  const [mx, my, rx, ry] = [box.x+box.w/2, box.y+box.h/2, box.w/2+reach, box.h/2+reach];
  const shown = kept((by: number) => over(at, (x, y) => {
    const ink = inkOf(world, x, y);
    if (ink === "") return "";
    if (burning.has(ink)) return own ? tone(ink, by*2) : "";
    // It falls on things and not on the open sky, and its edge is broken up, so that no ring is seen.
    const far = Math.hypot((x+.5-mx)/rx, (y+.5-my)/ry)+(noise(x >> 1, y >> 1, seed)%40)/100;
    const open = [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => inkOf(world, x+a!, y+b!) === ink);
    return far > 1.1 || open ? "" : tone(ink, by < -1 && far < .7 ? -2 : Math.sign(by));
  }));
  return { ...at, at: (step) => { const by = flicker(seed, step); return by === 0 ? null : shown(by); } };
}

/** The lamp behind a window, seen from outside: only its panes, and seldom. */
function pane(world: Raster, box: Lives, seed: number): Thing {
  const at = { x: box.x-1, y: box.y-1, w: box.w+2, h: box.h+2 }, lit = steps(I.lamp);
  const dim = kept((_: "dim") => over(at, (x, y) => { const ink = inkOf(world, x, y); return lit.has(ink) ? tone(ink, -2) : ""; }));
  return { ...at, at: (step) => noise(Math.floor((step+seed%997)/5), seed, 7)%6 === 0 ? dim("dim") : null };
}

/** How many shapes a fire has, each of them two steps long. */
const SHAPES = 5;
/** Flames: each two cells of them reach a little higher or less high from one shape to the next. */
function flames(world: Raster, box: Lives, seed: number): Thing {
  const at = { x: box.x-1, y: box.y-4, w: box.w+2, h: box.h+5 }, hot = steps(I.amber, I.flame);
  /** The highest cell that burns in each column. */
  const tops = new Map<number, number>();
  for (let x = box.x; x < box.x+box.w; x++) for (let y = box.y; y < box.y+box.h; y++) if (hot.has(inkOf(world, x, y))) {
    tops.set(x, y);
    break;
  }
  const shape = kept((k: number) => over(at, (x, y) => {
    const top = tops.get(x);
    if (top === undefined) return "";
    const by = noise(x >> 1, k, seed)%5-2;
    if (y < top) return top-y <= by ? inkOf(world, x, top) : "";
    if (y < top-by) return inkOf(world, x, top-1);
    // Inside, the white of it runs up.
    const ink = inkOf(world, x, y);
    return hot.has(ink) && noise(x >> 1, y-k*2, seed)%7 === 0 ? tone(ink, 2) : "";
  }));
  return { ...at, at: (step) => shape(noise(step >> 1, seed, 9)%SHAPES) };
}

/**
 * So many cubes of smoke are over a chimney at once, and each climbs this long, in steps. They are of two kinds by turns,
 * so that the whole is the same again once two have come out: each picture of it is made and sent to the stage once.
 */
const SMOKE = { cubes: 6, climbs: 72, again: 24 } as const;
/** Smoke out of a chimney `box`: cubes that come out small, grow, go off with the wind and are gone. */
function smoke(world: Raster, box: Lives, seed: number): Thing {
  const k = Math.min(1, box.w/9), foot = { x: Math.round(box.x+box.w*.3), y: box.y+Math.round(box.h*.4) };
  // Under a low sky it lies down with the wind.
  const high = Math.round(34*k)+6, rises = Math.max(4, Math.min(high, foot.y-3)), goes = Math.round(18*k)+4+Math.round((high-rises)*1.4);
  const at = { x: foot.x-3, y: foot.y-rises-9, w: goes+14, h: rises+10 };
  const shown = kept((step: number) => {
    const r = new Raster(at.w, at.h, { x: 2, y: 1, cell: 0 });
    for (let i = 0; i < SMOKE.cubes; i++) {
      const u = (step/SMOKE.climbs+i/SMOKE.cubes)%1, kind = i%2;
      const n = Math.max(1, Math.round((1.5+(4.5-kind)*Math.sin(Math.PI*u**.6))*k)), sway = Math.sin(u*6+kind*2.5)*1.4*k;
      r.box(Math.round(goes*u**1.4+sway), Math.round(rises*u+goes*u**1.4/4), 0, n, n, n, I.mist, "rock", -3-Math.round(u*3), kind);
    }
    // Where the picture has nothing there is no smoke either, nor before what stands nearer.
    for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) if (inkOf(world, at.x+i, at.y+j) === "" || box.open?.(at.x+i, at.y+j) === false) r.pixels[j*r.w+i] = "";
    return r;
  });
  return { ...at, at: (step) => shown((step+seed)%SMOKE.again) };
}

/** A star goes out now and then, over a step each way, and comes back. */
function star(world: Raster, box: Lives, seed: number): Thing | null {
  const { x, y } = box, ink = inkOf(world, x, y), sky = inkOf(world, x-1, y);
  // One behind the hills is none, nor one that has another beside it.
  if ((ink !== I.mist && ink !== I.moon) || sky === "" || sky === ink || [inkOf(world, x+1, y), inkOf(world, x, y-1), inkOf(world, x, y+1)].some(s => s !== sky)) return null;
  const at = { x: x-1, y: y-1, w: 3, h: 3 }, shown = kept((how: "dim" | "out") => over(at, () => (how === "out" ? sky : tone(ink, -4))));
  const every = 70+seed%130, out = 6+seed%9;
  return { ...at, at: (step) => { const on = (step+seed%997)%every; return on > out ? null : shown(on === 0 || on === out ? "dim" : "out"); } };
}

/** The wind comes over the picture from its left about every ten seconds, so many steps to a cell, and bends what grows there. */
const WIND = { every: 118, cells: 9, bends: [0, 1, 2, 2, 1, 2, 1, 0, 1, 1, 0] } as const;
function tuft(world: Raster, box: Lives): Thing | null {
  const grows = steps(I.turfLit, I.turf), at = { x: box.x-1, y: box.y-1, w: box.w+4, h: box.h+2 };
  const is = (x: number, y: number) => x >= box.x && x < box.x+box.w && y >= box.y && y < box.y+box.h && grows.has(inkOf(world, x, y));
  /** What a cell shows once no blade is there: what is beside it. */
  const behind = (x: number, y: number): string => { let i = x; while (is(i, y)) i--; return inkOf(world, i, y); };
  const goes = (y: number, by: number): number => Math.round(by*Math.max(0, (box.y+box.h-y)/box.h-.3)*1.5);
  const bent = kept((by: number) => over(at, (x, y) => {
    const off = goes(y, by);
    if (off === 0) return "";
    return is(x-off, y) ? inkOf(world, x-off, y) : is(x, y) ? behind(x, y) : "";
  }));
  return { ...at, at: (step) => {
    const by = WIND.bends[(step+WIND.every-Math.floor(box.x/WIND.cells))%WIND.every] ?? 0;
    return by === 0 ? null : bent(by);
  } };
}

// ---- in the rock (2026-12-23, as asked: "dust that falls in the shafts, water that drips and runs where rock is wet, lamp
// light that breathes on the walls, a mole or a beetle that crosses once in a while") -------------------------------------

/** A picture of the last step asked for, and no other: for what goes far and is seldom there. */
function latest(make: (step: number) => Raster | null): (step: number) => Raster | null {
  let had: { readonly step: number; readonly r: Raster | null } | null = null;
  return (step) => (had?.step === step ? had : (had = { step, r: make(step) })).r;
}
/** The cells of a thing `box`, one empty all round. */
const about = (box: Pick<Lives, "x" | "y" | "w" | "h">, by = 1): Omit<Thing, "at"> => ({ x: box.x-by, y: box.y-by, w: box.w+2*by, h: box.h+2*by });

/** Light swells and sinks about every five seconds, by so many steps of it each way. */
const BREATH = { every: 64, most: 6 } as const;
/** The light of a lamp in the middle of `box` on the walls round it: it swells and sinks by a tone or two, cell after cell, most near it. */
function breath(world: Raster, box: Lives, seed: number): Thing {
  const at = about(box), mx = box.x+box.w/2, my = box.y+box.h/2;
  // Each cell the light falls on: where it lies in the picture, its ink, and how many tones the whole swell is there and what is over of the last.
  const falls: { readonly i: number; readonly ink: string; readonly tones: number; readonly rest: number }[] = [];
  for (let y = box.y; y < box.y+box.h; y++) for (let x = box.x; x < box.x+box.w; x++) {
    const near = 1-Math.hypot((x+.5-mx)*2/box.w, (y+.5-my)*2/box.h), ink = inkOf(world, x, y);
    if (near > 0 && ink !== "" && box.open?.(x, y) !== false) falls.push({ i: (y-at.y)*at.w+x-at.x, ink, tones: 1.2*near, rest: (noise(x, y, seed)%64)/64 });
  }
  const shown = kept((by: number) => {
    const r = new Raster(at.w, at.h);
    for (const { i, ink, tones, rest } of falls) {
      const much = Math.floor(tones*Math.abs(by)/BREATH.most+rest);
      if (much > 0) r.pixels[i] = tone(ink, Math.sign(by)*much);
    }
    return r;
  });
  return { ...at, at: (step) => { const by = Math.round(BREATH.most*Math.sin(2*Math.PI*(step+seed%997)/BREATH.every)); return by === 0 ? null : shown(by); } };
}

/** All the dust of a shaft has gone round once after so many steps, a picture for each two of them; one mote for so many of its cells, `least` to `most`; and so many steps a few crumbs of its rim take to its foot, once in that time. */
const DUST = { again: 192, cells: 220, least: 2, most: 12, crumbs: 4 } as const;
/** Dust in an open shaft or room: motes that sink through its light, and once in a while a few crumbs off its rim. */
function dust(world: Raster, box: Lives, seed: number): Thing {
  const at = about(box), n = Math.max(DUST.least, Math.min(DUST.most, Math.round(box.w*box.h/DUST.cells)));
  const shown = kept((step: number) => {
    const r = new Raster(at.w, at.h);
    const put = (x: number, y: number, by: number | string, w = 1) => {
      for (let i = x; i < x+w; i++) if (i >= box.x && i < box.x+box.w && y >= box.y && y < box.y+box.h && box.open?.(i, y) !== false) {
        const ink = inkOf(world, i, y);
        if (ink !== "") r.pixels[(y-at.y)*at.w+i-at.x] = typeof by === "string" ? by : tone(ink, by);
      }
    };
    for (let i = 0; i < n; i++) {
      const s = noise(i, seed, 19), u = (step*(1+s%2)/DUST.again+(s >> 4)%1000/1000)%1;
      put(box.x+(s >> 8)%box.w+Math.round(1.6*Math.sin(u*9+i)), box.y+Math.floor(u*box.h), u < .12 || u > .85 ? 3 : tone(I.lamp, -(s >> 6)%3));
    }
    for (let i = 0; i < DUST.crumbs; i++) {
      const t = step-i*2-noise(i, seed)%3;
      if (t >= 0) put(box.x+2+seed%Math.max(1, box.w-8)+i%3*2, box.y+Math.floor(.3*t*t), -5, 1+i%2);
    }
    return r;
  });
  return { ...at, at: (step) => shown(((step+seed)%DUST.again) & ~1) };
}

/** A drop gathers at the roof this long, in steps, and falls ever faster by so much. */
const DROP = { waits: 10, gathers: 14, pull: .42 } as const;
/** Water that drips from the top of `box` to its foot, and splashes there. */
function drip(_: Raster, box: Lives, seed: number): Thing {
  const at = about({ ...box, x: box.x-2, w: 5 }), falls = Math.ceil(Math.sqrt((box.h-1)/DROP.pull)), begins = DROP.waits+DROP.gathers, every = begins+falls+4+seed%31;
  const shown = kept((t: number) => {
    const r = new Raster(at.w, at.h), put = (x: number, y: number, by = 0) => { r.pixels[(y+1)*at.w+x+3] = tone(I.drip, by); };
    const f = t-begins, down = Math.floor(DROP.pull*f*f);
    if (f < 0) for (let i = 0; i < (f > -5 ? 2 : 1); i++) put(0, i, -3+i*2);
    else if (f < falls) for (let i = 0; i < Math.min(3, 1+(f >> 1)); i++) put(0, Math.max(0, Math.min(box.h-1, down)-i), -i*2);
    else for (const side of [-1, 1]) put(side*(1+Math.min(1, f-falls)), box.h-1-(f === falls ? 1 : 0), -2-(f-falls)*2);
    return r;
  });
  return { ...at, at: (step) => { const t = (step+seed%997)%every; return t < DROP.waits || t >= begins+falls+3 ? null : shown(t); } };
}

/** What water is painted in. */
const WET = [I.water, I.drip, I.lake] as const;
/** Water that runs down: each two cells of it lighter where a wave of it is, and the waves come so many steps apart. */
function runs(world: Raster, box: Lives, seed: number): Thing {
  const at = about(box), wet = steps(...WET), WAVE = 14;
  const shown = kept((k: number) => over(at, (x, y) => {
    const ink = inkOf(world, x, y);
    if (!wet.has(ink)) return "";
    const on = (((y-k-noise(x >> 1, seed)%WAVE)%WAVE)+WAVE)%WAVE;
    return on < 2 ? tone(ink, 4) : on < 4 ? tone(ink, 2) : on > WAVE-3 ? tone(ink, -1) : "";
  }));
  return { ...at, at: (step) => shown((step+seed)%WAVE) };
}
/** Water that stands: here and there a glint goes along it. */
function pool(world: Raster, box: Lives, seed: number): Thing {
  const at = about(box), wet = steps(...WET), AGAIN = 6, LONG = 5;
  const shown = kept((k: number) => over(at, (x, y) => {
    const ink = inkOf(world, x, y);
    return wet.has(ink) && noise((x+k*(y%2 ? 1 : -1)) >> 2, y, seed)%6 === 0 ? tone(ink, 3) : "";
  }));
  return { ...at, at: (step) => shown(Math.floor((step+seed)/LONG)%AGAIN) };
}

/** Who goes through the rock: his shape in two steps of his feet, facing right, and what each letter of it is. */
type Goer = { readonly steps: readonly [readonly string[], readonly string[]]; readonly inks: Readonly<Record<string, string>>; /** Whether he digs his way, which falls in behind him. */ readonly digs: boolean; /** How far he goes in a step, in cells. */ readonly pace: number };
const MOLE_BACK = ["....ddddd...", "..dddDdddd..", ".ddDdddddddn", "pdddddddddnn"] as const;
const GOERS = {
  mole: { steps: [[...MOLE_BACK, ".ddddddddd..", "..pp...ppp.."], [...MOLE_BACK, ".ddddddddpp.", "...pp....p.."]], inks: { d: tone(I.furDeep, -1), D: tone(I.furDeep, 2), n: I.rose, p: I.skin }, digs: true, pace: .62 },
  beetle: { steps: [["..bbb...", ".bBbbbh.", "bbbbbhhk", ".l.l.l.."], ["..bbb...", ".bBbbbhk", "bbbbbhh.", "l.l.l..."]], inks: { b: tone(I.azure, -2), B: I.ice, h: I.oak, k: I.brass, l: I.wood }, digs: false, pace: .5 },
} as const satisfies Record<"mole" | "beetle", Goer>;
/** So many steps from one crossing to the next, and how long a mole's way stands open behind him, in cells. */
const GOES = { every: 1100, open: 30 } as const;
/** One who crosses `box` once in a while, from one side of it to the other, now this way and now that. */
function goer(who: Goer): (world: Raster, box: Lives, seed: number) => Thing {
  return (world, box, seed) => {
    const at = about(box), [w, h] = [who.steps[0][0]!.length, who.steps[0].length], foot = box.y+box.h-2;
    const way = box.w+(who.digs ? GOES.open : w)+4;
    const shown = latest((step) => {
      const on = step+seed%GOES.every, turn = Math.floor(on/GOES.every), t = on%GOES.every, gone = Math.floor(who.pace*t+2.5*Math.sin(t/8));
      if (gone >= way) return null;
      const back = noise(turn, seed)%2 === 1, floor = (a: number) => foot-(who.digs ? Math.round(1.4*Math.sin(a/15+seed)) : 0), top = floor(gone-w/2)-h+1;
      return over(at, (x, y) => {
        // Told as if he went from left to right.
        const a = back ? box.x+box.w-1-x : x-box.x, i = a-gone+w-1, own = who.inks[who.steps[(step >> 1)%2]![y-top]?.[i] ?? ""];
        if (own !== undefined) return own;
        if (!who.digs || i > w) return "";
        // His way: ragged at its roof, and it falls in again behind him.
        const age = -i, high = h+1-(age > GOES.open-12 ? Math.floor((age-GOES.open+12)/2) : 0)-noise(a >> 1, seed)%2, ink = inkOf(world, x, y);
        return age < GOES.open && y <= floor(a) && y > floor(a)-high && ink !== "" ? tone(ink, -6) : "";
      });
    });
    return { ...at, at: shown };
  };
}

// ---- at the stall (2026-12-23, as asked: "the keeper's lamp, cloth that stirs, ... coins or ore that glint now and then") --

/** So many steps from one gust to the next, and how fast it goes along the cloth, in cells a step. */
export const GUST = { every: WIND.every, pace: 4, wide: 24 } as const;
/** A cloth roof whose hem is the foot of `box`: it hangs nearly still, and a gust that goes along it lifts its hem and lets light run down its folds. */
function cloth(world: Raster, box: Lives): Thing {
  const at = about(box), woven = steps(I.beard, I.scarf), foot = box.y+box.h-1, HEM = 9;
  const is = (x: number, y: number) => y >= box.y && woven.has(inkOf(world, x, y));
  const shown = kept((step: number) => {
    const turn = 2*Math.PI*step/GUST.every, front = GUST.pace*step-GUST.wide;
    const blows = (x: number) => Math.exp(-(((x-box.x-front)/GUST.wide)**2));
    return over(at, (x, y) => {
      const wind = blows(x), low = y > foot-HEM;
      // By how many cells the hem has gone down here, or up.
      const by = low ? Math.round(1.7*wind*Math.sin((x-box.x)*.3-step*.7)+.62*Math.sin((x-box.x)*.13-2*turn)) : 0;
      const from = is(x, y-by) ? inkOf(world, x, y-by) : "";
      if (by !== 0 && from === "") {
        // The hem was here: what hangs behind it is seen.
        if (!is(x, y)) return "";
        let under = y;
        while (is(x, under) && under < foot+4) under++;
        return inkOf(world, x, under);
      }
      const fold = wind > .25 && from !== "" ? Math.round(1.3*wind*Math.sin((x-box.x)*.22+(y-box.y)*.12-step*.7)) : 0;
      return by === 0 && fold === 0 ? "" : tone(from, fold);
    });
  });
  return { ...at, at: (step) => shown(step%GUST.every) };
}

/** What a glint is at each step of it: how far its light reaches from its middle, in cells. */
const GLINT = [0, 1, 2, 1, 0] as const;
/** Metal at the middle of `box` that catches the light now and then. */
function glint(world: Raster, box: Lives, seed: number): Thing {
  const x = box.x+(box.w >> 1), y = box.y+(box.h >> 1), at = { x: x-3, y: y-3, w: 7, h: 7 }, every = 70+seed%64;
  const shown = kept((reach: number) => over(at, (i, j) => {
    const far = Math.abs(i-x)+Math.abs(j-y);
    return (i !== x && j !== y) || far > reach ? "" : far === 0 ? I.rime : tone(inkOf(world, i, j) || I.gold, 9-far*2);
  }));
  return { ...at, at: (step) => { const reach = GLINT[(step+seed%997)%every]; return reach === undefined ? null : shown(reach); } };
}

/** A moth goes round the middle of `box` once in so many steps. */
const MOTH = 132;
function moth(_: Raster, box: Lives, seed: number): Thing {
  const at = about(box), shown = kept((step: number) => {
    const r = new Raster(at.w, at.h), u = 2*Math.PI*step/MOTH, wide = step%2 === 0;
    const x = Math.round(at.w/2+(at.w/2-4)*Math.sin(3*u)*(.7+.3*Math.cos(2*u))), y = Math.round(at.h/2+(at.h/2-3)*Math.cos(2*u+.6)*(.75+.25*Math.sin(5*u)));
    for (const [i, j] of wide ? [[-1, -1], [0, 0], [1, -1]] as const : [[0, 0], [0, -1]] as const) r.pixels[(y+j)*at.w+x+i] = i === 0 && j === 0 ? tone(I.paperDim, -2) : I.paper;
    return r;
  });
  return { ...at, at: (step) => shown((step+seed)%MOTH) };
}

// ---- all of them -----------------------------------------------------------------------------------------------------

type Make = (world: Raster, box: Lives, seed: number) => Thing | null;
const LIT = steps(I.lamp), HOT = steps(I.amber, I.flame);
/** A lamp or a fire that is painted out is none. */
const where = (inks: ReadonlySet<string>, make: Make): Make => (world, o, seed) => {
  for (let y = o.y; y < o.y+o.h; y++) for (let x = o.x; x < o.x+o.w; x++) if (inks.has(inkOf(world, x, y))) return make(world, o, seed);
  return null;
};
/** What each thing is made of: the light it throws, which lies under all that stands in it, and itself. */
const MAKES: { readonly [W in Lives["what"]]: { readonly light?: Make; readonly own?: Make } } = {
  lamp: { light: where(LIT, (world, o, seed) => glow(world, o, REACH.lamp, LIT, true, seed)) },
  light: { light: (world, o, seed) => glow(world, o, REACH.fire, LIT, false, seed) },
  breath: { light: breath },
  fire: { light: where(HOT, (world, o, seed) => glow(world, o, REACH.fire, HOT, false, seed)), own: where(HOT, flames) },
  window: { own: where(LIT, pane) },
  smoke: { own: smoke }, star: { own: star }, tuft: { own: tuft },
  dust: { own: dust }, drip: { own: drip }, runs: { own: runs }, pool: { own: pool }, mole: { own: goer(GOERS.mole) }, beetle: { own: goer(GOERS.beetle) },
  cloth: { own: cloth }, glint: { own: glint }, moth: { own: moth },
};
/** At most so many stars of a sky go out, one in so many of them. */
const STARS = { most: 24, of: 3 } as const;

/** All that lives in a picture, what gives light first and what stands in it over that. */
export function thingsOf(world: Raster): readonly Thing[] {
  const lights: Thing[] = [], own: Thing[] = [];
  let stars = 0;
  for (const o of world.living) {
    const seed = noise(o.x, o.y, 17), makes = MAKES[o.what];
    if (o.what === "star" && (seed%STARS.of !== 0 || stars >= STARS.most)) continue;
    const light = makes.light?.(world, o, seed) ?? null, thing = makes.own?.(world, o, seed) ?? null;
    if (light !== null) lights.push(light);
    if (thing === null) continue;
    own.push(thing);
    if (o.what === "star") stars++;
  }
  return [...lights, ...own];
}
