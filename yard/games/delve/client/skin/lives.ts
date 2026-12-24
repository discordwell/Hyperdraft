// Each thing that lives in a painted picture (voxels.ts `Raster.living`), as the few small pictures of its own cells that lie
// over the painting at a step, twelve steps in a second. alive.ts lays them and has the clock. None of it is anything that
// happens: at any step it can stand still, and it is read off the painting alone, so that it always fits what is round it.

import { INK as I, ramp, tone } from "../skin.tsx";
import { timbersOf } from "./places/rig.ts";
import { Raster, moving, noise, type ByBox, type Kind, type Moves } from "./voxels.ts";

/** One step of it all, in ms: twelve in a second. */
export const STEP = 1000/12;

/** A thing's cells in the picture, one empty all round, and its picture over them at a step; null where it is as it was painted. `to`: how far to the right and down from its own corner a picture smaller than all of them lies then. */
export type Thing = { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly at: (step: number) => Raster | null; readonly to?: (step: number) => readonly [number, number] };

const inkOf = (r: Raster, x: number, y: number): string => (x < 0 || y < 0 || x >= r.w || y >= r.h ? "" : r.pixels[y*r.w+x]!);
const steps = (...inks: readonly string[]): ReadonlySet<string> => new Set(inks.flatMap(ramp));
/** An ink in a thing's box as it was before the place's light fell on it. */
const bareInk = (box: ByBox, ink: string): string => box.under?.[ink] ?? ink;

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
    const was = had.get(key), r = was ?? brief(make(key));
    if (was === undefined) had.set(key, r);
    return r;
  };
}
/** Marks a picture as one that nobody reads the cells of once it is shown. */
const brief = (r: Raster): Raster => Object.assign(r, { brief: true });

/**
 * The light that falls on `box`, as pictures of the cells `at`. `falls`: how many tones the most of it is at a cell, and what of
 * one more is over there, in 64ths; null where none falls. `by`: how many tones that makes in this picture. Kept as rows of
 * numbers: with an object for each cell they were 3.6 MB over a run (2026-12-24).
 */
function falling(world: Raster, at: Omit<Thing, "at">, box: Omit<Thing, "at">, falls: (x: number, y: number) => readonly [tones: number, rest: number] | null): (by: (tones: number, rest: number) => number) => Raster {
  const cells: number[] = [], most: number[] = [], rests: number[] = [];
  for (let y = box.y; y < box.y+box.h; y++) for (let x = box.x; x < box.x+box.w; x++) {
    const here = inkOf(world, x, y) === "" ? null : falls(x, y);
    if (here === null) continue;
    cells.push((y-at.y)*at.w+x-at.x);
    most.push(here[0]);
    rests.push(here[1]);
  }
  const where = Uint32Array.from(cells), tones = Float64Array.from(most), rest = Uint8Array.from(rests);
  return (by) => {
    const r = new Raster(at.w, at.h);
    for (const [n, i] of where.entries()) {
      const much = by(tones[n]!, rest[n]!/64);
      if (much !== 0) r.pixels[i] = tone(inkOf(world, at.x+i%at.w, at.y+Math.floor(i/at.w)), much);
    }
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
function glow(world: Raster, box: ByBox, reach: number, burning: ReadonlySet<string>, own: boolean, seed: number): Thing {
  const at = { x: box.x-reach-1, y: box.y-reach-1, w: box.w+2*reach+2, h: box.h+2*reach+2 };
  const [mx, my, rx, ry] = [box.x+box.w/2, box.y+box.h/2, box.w/2+reach, box.h/2+reach];
  const shown = kept((by: number) => over(at, (x, y) => {
    const ink = inkOf(world, x, y);
    if (ink === "") return "";
    if (burning.has(bareInk(box, ink))) return own ? tone(ink, by*2) : "";
    // It falls on things and not on the open sky, and its edge is broken up, so that no ring is seen.
    const far = Math.hypot((x+.5-mx)/rx, (y+.5-my)/ry)+(noise(x >> 1, y >> 1, seed)%40)/100;
    const open = [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => inkOf(world, x+a!, y+b!) === ink);
    return far > 1.1 || open ? "" : tone(ink, by < -1 && far < .7 ? -2 : Math.sign(by));
  }));
  return { ...at, at: (step) => { const by = flicker(seed, step); return by === 0 ? null : shown(by); } };
}

/** The lamp behind a window, seen from outside: only its panes, and seldom. */
function pane(world: Raster, box: ByBox, seed: number): Thing {
  const at = { x: box.x-1, y: box.y-1, w: box.w+2, h: box.h+2 }, lit = steps(I.lamp);
  const dim = kept((_: "dim") => over(at, (x, y) => { const ink = inkOf(world, x, y); return lit.has(bareInk(box, ink)) ? tone(ink, -2) : ""; }));
  return { ...at, at: (step) => noise(Math.floor((step+seed%997)/5), seed, 7)%6 === 0 ? dim("dim") : null };
}

/** How many shapes a fire has, each of them two steps long. */
const SHAPES = 5;
/** Flames: each two cells of them reach a little higher or less high from one shape to the next. */
function flames(world: Raster, box: ByBox, seed: number): Thing {
  const at = { x: box.x-1, y: box.y-4, w: box.w+2, h: box.h+5 }, hot = steps(I.amber, I.flame);
  /** The highest cell that burns in each column. */
  const tops = new Map<number, number>();
  for (let x = box.x; x < box.x+box.w; x++) for (let y = box.y; y < box.y+box.h; y++) if (hot.has(bareInk(box, inkOf(world, x, y)))) {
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
    return hot.has(bareInk(box, ink)) && noise(x >> 1, y-k*2, seed)%7 === 0 ? tone(ink, 2) : "";
  }));
  return { ...at, at: (step) => shape(noise(step >> 1, seed, 9)%SHAPES) };
}

/**
 * So many cubes of smoke are over a chimney at once, and each climbs this long, in steps. They are of two kinds by turns,
 * so that the whole is the same again once two have come out: each picture of it is made and sent to the stage once.
 */
const SMOKE = { cubes: 6, climbs: 72, again: 24 } as const;
/** Smoke out of a chimney `box`: cubes that come out small, grow, go off with the wind and are gone. */
function smoke(world: Raster, box: ByBox, seed: number): Thing {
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
function star(world: Raster, box: ByBox, seed: number): Thing | null {
  const { x, y } = box, ink = inkOf(world, x, y), sky = inkOf(world, x-1, y);
  // One behind the hills is none, nor one that has another beside it.
  if ((ink !== I.mist && ink !== I.moon) || sky === "" || sky === ink || [inkOf(world, x+1, y), inkOf(world, x, y-1), inkOf(world, x, y+1)].some(s => s !== sky)) return null;
  const at = { x: x-1, y: y-1, w: 3, h: 3 }, shown = kept((how: "dim" | "out") => over(at, () => (how === "out" ? sky : tone(ink, -4))));
  const every = 70+seed%130, out = 6+seed%9;
  return { ...at, at: (step) => { const on = (step+seed%997)%every; return on > out ? null : shown(on === 0 || on === out ? "dim" : "out"); } };
}

/** The wind comes over the picture from its left about every ten seconds, so many steps to a cell, and bends what grows there. */
const WIND = { every: 118, cells: 9, bends: [0, 1, 2, 2, 1, 2, 1, 0, 1, 1, 0] } as const;
function tuft(world: Raster, box: ByBox): Thing | null {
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
const about = (box: Pick<ByBox, "x" | "y" | "w" | "h">, by = 1): Omit<Thing, "at"> => ({ x: box.x-by, y: box.y-by, w: box.w+2*by, h: box.h+2*by });

/** Light swells and sinks about every five seconds, by so many steps of it each way. */
const BREATH = { every: 64, most: 6 } as const;
/** The light of a lamp in the middle of `box` on the walls round it: it swells and sinks by a tone or two, cell after cell, most near it. */
function breath(world: Raster, box: ByBox, seed: number): Thing {
  const at = about(box), mx = box.x+box.w/2, my = box.y+box.h/2;
  const light = falling(world, at, box, (x, y) => {
    const near = 1-Math.hypot((x+.5-mx)*2/box.w, (y+.5-my)*2/box.h);
    return near > 0 && box.open?.(x, y) !== false ? [1.2*near, noise(x, y, seed)%64] : null;
  });
  const shown = kept((by: number) => light((tones, rest) => Math.sign(by)*Math.floor(tones*Math.abs(by)/BREATH.most+rest)));
  return { ...at, at: (step) => { const by = Math.round(BREATH.most*Math.sin(2*Math.PI*(step+seed%997)/BREATH.every)); return by === 0 ? null : shown(by); } };
}

/** All the dust of a shaft has gone round once after so many steps, a picture for each two of them; one mote for so many of its cells, `least` to `most`; and so many steps a few crumbs of its rim take to its foot, once in that time. */
const DUST = { again: 192, cells: 220, least: 2, most: 12, crumbs: 4 } as const;
/** Dust in an open shaft or room: motes that sink through its light, and once in a while a few crumbs off its rim. */
function dust(world: Raster, box: ByBox, seed: number): Thing {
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
function drip(_: Raster, box: ByBox, seed: number): Thing {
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
function runs(world: Raster, box: ByBox, seed: number): Thing {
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
function pool(world: Raster, box: ByBox, seed: number): Thing {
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
function goer(who: Goer): (world: Raster, box: ByBox, seed: number) => Thing {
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
function cloth(world: Raster, box: ByBox): Thing {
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
function glint(world: Raster, box: ByBox, seed: number): Thing {
  const x = box.x+(box.w >> 1), y = box.y+(box.h >> 1), at = { x: x-3, y: y-3, w: 7, h: 7 }, every = 70+seed%64;
  const shown = kept((reach: number) => over(at, (i, j) => {
    const far = Math.abs(i-x)+Math.abs(j-y);
    return (i !== x && j !== y) || far > reach ? "" : far === 0 ? I.rime : tone(inkOf(world, i, j) || I.gold, 9-far*2);
  }));
  return { ...at, at: (step) => { const reach = GLINT[(step+seed%997)%every]; return reach === undefined ? null : shown(reach); } };
}

/** A moth goes round the middle of `box` once in so many steps. */
const MOTH = 132;
function moth(_: Raster, box: ByBox, seed: number): Thing {
  const at = about(box), shown = kept((step: number) => {
    const r = new Raster(at.w, at.h), u = 2*Math.PI*step/MOTH, wide = step%2 === 0;
    const x = Math.round(at.w/2+(at.w/2-4)*Math.sin(3*u)*(.7+.3*Math.cos(2*u))), y = Math.round(at.h/2+(at.h/2-3)*Math.cos(2*u+.6)*(.75+.25*Math.sin(5*u)));
    for (const [i, j] of wide ? [[-1, -1], [0, 0], [1, -1]] as const : [[0, 0], [0, -1]] as const) r.pixels[(y+j)*at.w+x+i] = i === 0 && j === 0 ? tone(I.paperDim, -2) : I.paper;
    return r;
  });
  return { ...at, at: (step) => shown((step+seed)%MOTH) };
}

// ---- in the places of the fights (2026-12-23, as asked: "a few KINDS of movement, not one for each place: what turns, what
// flickers, what swings, what drips or runs, what drifts. Small and slow: nothing blinks faster than twice a second ... It
// moves in whole blocks of the picture") ------------------------------------------------------------------------------------
//
// At the step 0 each of them is as it was painted, and so it stands wherever nothing may move.

type Of<W extends Moves["what"]> = Extract<Moves, { readonly what: W }>;
/** What the picture shows at a cell of a thing's box; "" where something stands before it. */
function clear(world: Raster, o: Moves): (x: number, y: number) => string {
  return (x, y) => {
    if (x < o.x || y < o.y || x >= o.x+o.w || y >= o.y+o.h) return "";
    const ink = inkOf(world, x, y);
    return ink === o.seen[(y-o.y)*o.w+x-o.x] ? ink : "";
  };
}
const wave = (step: number, every: number): number => Math.sin(2*Math.PI*step/every);

/** So many steps does what hangs take to go to and fro, and so many what lies on the wind; that in so many pictures. */
const SWING = { every: 84, blown: 60, of: 12 } as const;
/** It hangs, and is a cell to one side for a while, and then to the other. */
function hangs(world: Raster, o: Of<"hangs">, seed: number): Thing {
  const seen = clear(world, o), bare = (x: number, y: number) => o.bare[(y-o.y)*o.w+x-o.x] ?? "";
  const rows = o.bare.flatMap((ink, i) => (ink === "" ? [] : [o.y+Math.floor(i/o.w)])), from = (rows[0] ?? 0)+o.holds;
  /** Its cells, each gone by so much; and what was behind it where it is no more. */
  const gone = (by: (x: number, y: number) => readonly [number, number]) => over(o, (x, y) => {
    if (seen(x, y) === "") return "";
    const [a, b] = by(x, y);
    if (a === 0 && b === 0) return "";
    return bare(x-a, y-b) !== "" ? o.seen[(y-b-o.y)*o.w+x-a-o.x]! : bare(x, y);
  });
  if (o.blown) {
    const shown = kept((k: number) => gone((x) => { const far = (o.x+o.w-x)/o.w; return [0, Math.round(1.3*far*Math.sin(2*Math.PI*k/SWING.of-3*far))]; }));
    return { ...o, at: (step) => (step === 0 ? null : shown(Math.floor((step+seed)*SWING.of/SWING.blown)%SWING.of)) };
  }
  const shown = kept((side: number) => gone((_, y) => [y < from ? 0 : side, 0]));
  return { ...o, at: (step) => { const a = wave(step+seed%997, SWING.every), side = step === 0 || Math.abs(a) < .5 ? 0 : Math.sign(a); return side === 0 ? null : shown(side); } };
}

/** A wheel goes on by so many degrees in every so many steps. After a third of a round each timber of it stands where another did. */
const WHEEL = { by: 5, each: 15, again: 24 } as const;
/** It goes round, a little at a time. Its next picture is painted while it rests, a timber in each frame, and laid together in the frame after the last. */
function turns(world: Raster, o: Of<"turns">): Thing {
  const seen = clear(world, o), { x: vx, y: vy, cell } = o.view, left = o.x, foot = world.h-o.y-o.h, had = new Map<number, Raster>();
  let next: { readonly k: number; readonly r: Raster; readonly timbers: readonly ((r: Raster) => void)[]; laid: number } | null = null;
  const begin = (k: number) => {
    const r = new Raster(o.w, o.h, { x: vx-left, y: vy-foot, cell });
    for (const l of o.lit) r.lamp(l.x, l.y, l.z, l.radius, l.most);
    return { k, r, timbers: timbersOf({ ...o.wheel, turn: o.wheel.turn-k*WHEEL.by }), laid: 0 };
  };
  const paint = (k: number, much: number): Raster | null => {
    const was = had.get(k);
    if (was !== undefined) return was;
    if (next?.k !== k) next = begin(k);
    const { r, timbers } = next;
    let n = 0;
    while (n < much && next.laid < timbers.length) { timbers[next.laid++]!(r); n++; }
    if (n === much) return null;
    const whole = brief(over(o, (x, y) => { const i = (y-o.y)*o.w+x-o.x; return seen(x, y) === "" ? "" : r.pixels[i] || o.bare[i]!; }));
    had.set(k, whole);
    next = null;
    return whole;
  };
  return { ...o, at: (step) => {
    if (step === 0) return null;
    const k = Math.floor(step/WHEEL.each)%WHEEL.again, now = k === 0 ? null : paint(k, Infinity);
    paint((k+1)%WHEEL.again || 1, 1);
    return now;
  } };
}

/** A light goes down and comes up again in about so many steps, and once in so many it ducks for a moment; in so many depths. It takes so many cells from a side of its box to go down whole. */
const DIMS = { sways: 58, ducks: 131, long: 9, of: 4, edge: 10 } as const;
/** A light sinks, cell after cell, most where it comes from. It is never lighter than it was painted. */
function dims(world: Raster, o: Of<"dims">, seed: number): Thing {
  const [mx, up] = o.about, flat = o.flat ?? 1, lamps = world.living.filter((l) => l.what === "lamp");
  const light = falling(world, o, about(o, -1), (x, y) => {
    const near = 1-Math.hypot(x-mx, (world.h-1-y-up)*flat)/o.reach;
    // A lamp of the stage lights what is about it.
    if (near <= 0 || lamps.some((l) => Math.hypot((x-l.x-l.w/2)/(l.w/2+REACH.lamp), (y-l.y-l.h/2)/(l.h/2+REACH.lamp)) < 1)) return null;
    // Nor does it end at the box's sides at once.
    const edge = Math.min(1, (x-o.x)/DIMS.edge, (o.x+o.w-x)/DIMS.edge, (y-o.y)/DIMS.edge);
    return [o.most*edge*Math.min(1, 1.6*near), noise(x >> 1, y >> 1, seed)%64];
  });
  const shown = kept((depth: number) => light((tones, rest) => -Math.floor(tones*depth/DIMS.of+rest*.99)));
  return { ...o, at: (step) => {
    if (step === 0) return null;
    const on = step+seed%997, duck = on%DIMS.ducks < DIMS.long ? 2 : 0, depth = Math.min(DIMS.of, Math.round(1-wave(on, DIMS.sways))+duck);
    return depth === 0 ? null : shown(depth);
  } };
}

/** Flecks of what is wet or misty, lighter than the rest of it, that go along it or down. */
function glints(world: Raster, o: Of<"glints">, seed: number): Thing {
  const seen = clear(world, o), down = o.goes === "down";
  const shown = kept((k: number) => over(o, (x, y) => {
    const ink = seen(x, y);
    if (ink === "") return "";
    const [along, row] = down ? [y, x >> 1] : [x, y >> 1], own = noise(row, 23, seed%97), way = o.goes === undefined && row%2 !== 0 ? -1 : 1;
    if (own%3 === 0 && !down) return "";
    return (((along-way*k+(own >>> 4))%o.apart)+o.apart)%o.apart < o.long-(own >>> 9)%3 ? tone(ink, o.by) : "";
  }));
  return { ...o, at: (step) => (step === 0 ? null : shown(Math.floor((step+seed%997)/o.each)%o.apart)) };
}

/** A speck of an ink, so many cells square. */
const speck = (ink: string, size: number): Raster => { const r = new Raster(size, size); r.pixels.fill(ink); return r; };
/** Specks in a light, or out of a deep place: each goes the whole way, faint where it comes and where it is gone, and then another way. One comes a second after the last has gone by at the soonest, so a low picture has fewer, and none goes to a side but as it goes a cell on: no cell blinks. */
function drifts(world: Raster, o: Of<"drifts">, seed: number): readonly Thing[] {
  const seen = clear(world, o), lamps = world.living.filter((l) => l.what === "lamp"), lasts = o.h*o.each, many = Math.min(o.many, Math.floor(lasts/(1000/STEP+o.size*o.each))), sizes = Array.from({ length: o.size }, (_, n) => ({ n, full: speck(o.ink, n+1), faint: speck(tone(o.ink, -4), n+1) }));
  const free = (x: number, y: number) => seen(x, y) !== "" && !lamps.some((l) => x >= l.x-3 && x < l.x+l.w+3 && y >= l.y-3);
  return Array.from({ length: many }, (_, i): Thing => {
    const { n: last, full, faint } = sizes[i%o.size]!;
    /** Where it is at a step, how much of its way is gone. */
    const where = (step: number) => {
      const t = step+Math.floor((i+(noise(i, seed)%25)/100)*lasts/many), turn = Math.floor(t/lasts), gone = Math.floor((t%lasts)/o.each), u = gone/o.h, y = o.up ? o.h-1-gone : gone, f = y/o.h;
      const across = (noise(i, turn, seed)%100)/100, from = o.top[0]+(o.foot[0]-o.top[0])*f, to = o.top[1]+(o.foot[1]-o.top[1])*f;
      return { x: Math.round(from+(to-from)*across+o.sways*Math.sin(u*9+i)), y, u };
    };
    return {
      x: o.x, y: o.y, w: o.w, h: o.h,
      at: (step) => {
        const { x, y, u } = where(step);
        return step === 0 || !free(o.x+x, o.y+y) || !free(o.x+x+last, o.y+y+last) ? null : u < .12 || u > .8 ? faint : full;
      },
      to: (step) => { const { x, y } = where(step); return [x, y]; },
    };
  });
}

/** A drop gathers so long, falls no faster than so many cells in a step, and another comes after so many steps; so many cells are between two grains of what runs, which goes a cell in so many steps. */
const FALLS = { gathers: 18, pull: .12, most: 2, every: 74, apart: 6, each: 2 } as const;
/** A drop, or a thin run of grains, from the top of a box to its foot. */
function falls(world: Raster, o: Of<"falls">, seed: number): readonly Thing[] {
  const seen = clear(world, o), box = { x: o.x, y: o.y, w: o.w, h: o.h }, mid = o.w >> 1;
  if (!o.drop) {
    const many = Math.ceil(o.h/FALLS.apart), grains = [speck(o.ink, 1), speck(o.ink, 2)] as const;
    return Array.from({ length: many }, (_, i): Thing => {
      const where = (step: number): readonly [number, number] => { const t = Math.floor(step/FALLS.each)+i*FALLS.apart+noise(i, seed)%4, y = t%o.h; return [Math.max(0, Math.min(o.w-2, mid+noise(i, Math.floor(t/o.h), seed)%3-1)), y]; };
      return { ...box, at: (step) => { const [x, y] = where(step); return step === 0 || seen(o.x+x, o.y+y) === "" ? null : grains[i%2]!; }, to: where };
    });
  }
  const whole = speck(o.ink, 2), small = new Raster(2, 1), ways = [0];
  small.pixels.fill(o.ink);
  for (let f = 1; ways.at(-1)! < o.h-2; f++) ways.push(Math.min(o.h-2, ways.at(-1)!+Math.min(FALLS.most, Math.ceil(FALLS.pull*f*f))));
  const every = FALLS.every+FALLS.gathers+ways.length+seed%31;
  return [{ ...box, to: (step) => [mid, ways[Math.max(0, (step+seed%997)%every-FALLS.gathers)] ?? 0], at: (step) => {
    const t = (step+seed%997)%every, y = ways[Math.max(0, t-FALLS.gathers)];
    return step === 0 || y === undefined || seen(o.x+mid, o.y+y) === "" ? null : t < FALLS.gathers/2 ? small : whole;
  } }];
}

function movesOf(world: Raster, o: Exclude<Moves, { readonly what: "dims" }>, seed: number): readonly Thing[] {
  switch (o.what) {
    case "hangs": return [hangs(world, o, seed)];
    case "turns": return [turns(world, o)];
    case "glints": return [glints(world, o, seed)];
    case "drifts": return drifts(world, o, seed);
    case "falls": return falls(world, o, seed);
  }
}

// ---- all of them -----------------------------------------------------------------------------------------------------

type Make = (world: Raster, box: ByBox, seed: number) => Thing | null;
const LIT = steps(I.lamp), HOT = steps(I.amber, I.flame);
/** A lamp or a fire that is painted out is none. */
const where = (inks: ReadonlySet<string>, make: Make): Make => (world, o, seed) => {
  for (let y = o.y; y < o.y+o.h; y++) for (let x = o.x; x < o.x+o.w; x++) if (inks.has(bareInk(o, inkOf(world, x, y)))) return make(world, o, seed);
  return null;
};
/** What each thing is made of: the light it throws, which lies under all that stands in it, and itself. */
const MAKES: { readonly [W in Kind]: { readonly light?: Make; readonly own?: Make } } = {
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
    const seed = noise(o.x, o.y, 17);
    if (moving(o)) {
      // A light that sinks lies under the lamps' own.
      if (o.what === "dims") lights.unshift(dims(world, o, seed)); else own.push(...movesOf(world, o, seed));
      continue;
    }
    const makes = MAKES[o.what];
    if (o.what === "star" && (seed%STARS.of !== 0 || stars >= STARS.most)) continue;
    const light = makes.light?.(world, o, seed) ?? null, thing = makes.own?.(world, o, seed) ?? null;
    if (light !== null) lights.push(light);
    if (thing === null) continue;
    own.push(thing);
    if (o.what === "star") stars++;
  }
  return [...lights, ...own];
}
