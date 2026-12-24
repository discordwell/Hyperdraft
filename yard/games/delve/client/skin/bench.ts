// Her workbench, on which everything there is to set lies (2026-12-23, asked for: "SETTINGS ARE GROOVES IN HER WORKBENCH: ten
// blocks in each, pushed in or out"): its top seen from above, its drawers from the front. Where each thing is on a page, and
// how the bench and what moves on it are painted. In texels, as world.ts, but told from the top left, as a page is.

import { INK as I, tone } from "../skin.tsx";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import { Raster, cached, noise, type Grain } from "./voxels.ts";
import { ROWS } from "./digs.ts";

export type Cells = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** A groove: its first block's left edge, how far apart its blocks stand, and where their feet are: pushed in, and out before it. */
export type Groove = { readonly x: number; readonly pitch: number; readonly foot: number; readonly out: number };
export type Bench = {
  /** How many px one texel is. */
  readonly unit: number;
  readonly w: number;
  readonly h: number;
  readonly top: Cells;
  /** Where its planks meet, clear of every word. */
  readonly joints: readonly number[];
  readonly front: Cells;
  readonly drawers: Cells;
  readonly music: Groove;
  readonly effects: Groove;
  readonly sound: Cells;
  readonly speed: Cells;
  readonly motion: Cells;
  /** The rows it knows by no name, each where there was room for it (`benchOf`), with as many holes as it has choices; a lever has none. */
  readonly more: readonly (Cells & { readonly holes: number })[];
  readonly labels: Cells;
  readonly record: Cells;
  readonly note: Cells;
  /** Null where a row has taken its place. */
  readonly vice: { readonly x: number; readonly foot: number } | null;
  readonly lamp: { readonly x: number; readonly foot: number };
};

export const BLOCKS = 10;
/** How tall a block's face is: each stands a little over the one before it, so a groove rises as what it sets grows loud. */
const tallOf = (i: number) => 4+Math.round(i*.8);
const TALLEST = tallOf(BLOCKS-1);

/** A row of the shell's this bench knows by no name: how wide its words stand, in texels, and how many holes it has (0: a lever). */
export type More = { readonly w: number; readonly holes: number };
/** What the vice and the lamp take of its foot. */
const VICE = 40, LAMP = 14;
/** A row of holes lies so much lower than a lever in the same place, and its title stays: the words of both stand in one line. */
export const SINK = 2;

/**
 * Where all of it stands on a page. `more`: the rows it knows by no name, FULL SCREEN the first of them. Each lies in the
 * next free place at its foot, from the levers to the left; the pick makes room for them, then the lamp, then the vice. What
 * finds none there lies on planks of its own under the others, and the bench is then higher than the page (../bench.tsx scrolls it).
 */
export function benchOf({ w: wide, h: high }: DesignBox["size"], phone: boolean, more: readonly More[] = []): Bench {
  const unit = high/ROWS, w = Math.round(wide/unit), m = phone ? 5 : Math.round(w*.032), pad = phone ? 5 : Math.round(w*.022);
  const page: Cells = phone ? { x: m, y: 21, w: w-2*m, h: 120 } : { x: m, y: 19, w: w-2*m, h: 113 };
  const left = m+pad, span = w-2*left, lever = phone ? 46 : Math.round(span*.115), right = Math.round(span*(phone ? .45 : .385)), gap = phone ? 9 : Math.round(span*.026);
  const pitch = Math.floor((span-lever-right-3*gap)/BLOCKS), x = left+lever+gap+Math.floor((span-lever-right-3*gap-pitch*BLOCKS)/2), over = w-left-right;
  // The foot of its right side: two levers, each as wide as its title, and the scrap of paper, which may reach further left than what is over them.
  const half = phone ? Math.ceil(101/unit) : 31, scrap = Math.max(phone ? Math.ceil(172/unit) : 34, right-2*half-8), low = phone ? 100 : 102, from = w-left-scrap-2*half-8;
  const tall = phone ? 34 : 29, line = phone ? 40 : 34, under = page.y+page.h, below = phone ? 0 : 3, lies: Bench["more"][number][] = [];
  const lay = (x: number, y: number, w: number, holes: number) => void lies.push({ x, y: y+(holes > 0 ? SINK : 0), w, h: tall-(holes > 0 ? SINK : 0), holes });
  let first = from, x0 = left, lines = 0;
  for (const { w: words, holes } of more) {
    const w = Math.min(span, Math.max(half, words));
    if (lines === 0 && first-4-w >= left+LAMP) lay(first -= 4+w, low, w, holes);
    else {
      if (lines === 0 || x0+w > left+span) [x0, lines] = [left, lines+1];
      lay(x0, under+below+(lines-1)*line, w, holes);
      x0 += w+6;
    }
  }
  const top: Cells = { ...page, h: page.h+lines*line }, front: Cells = { x: m, y: top.y+top.h, w: top.w, h: phone ? ROWS-page.y-page.h : 27 };
  const stands = phone ? left+88 : left+Math.round(span*.3), vice = first >= left+VICE+LAMP;
  return {
    unit, w, h: ROWS+lines*line, top, front,
    joints: [...(phone ? [21, 42, 73, 98, 119] : [19, 42, 68, 91, 111]), ...Array.from({ length: lines }, (_, i) => under-(phone ? 2 : 0)+i*line)],
    drawers: { x: m+3, y: front.y+(phone ? 3 : 5), w: top.w-6, h: phone ? front.h-4 : 18 },
    music: { x, pitch, foot: phone ? 42 : 45, out: phone ? 57 : 61 },
    effects: { x, pitch, foot: phone ? 81 : 84, out: phone ? 96 : 100 },
    sound: { x: left, y: phone ? 26 : 27, w: lever, h: 42 },
    speed: { x: over, y: phone ? 22 : 24, w: right, h: phone ? 31 : 30 },
    motion: { x: over, y: phone ? 55 : 58, w: right, h: phone ? 43 : 33 },
    more: lies,
    labels: { x: from, y: low, w: half, h: tall },
    record: { x: from+half+4, y: low, w: half, h: tall },
    note: { x: w-left-scrap, y: low, w: scrap, h: phone ? 37 : 28 },
    vice: vice ? { x: left, foot: phone ? 136 : 128 } : null,
    lamp: { x: first === from ? stands : Math.max(vice ? left+VICE : left, Math.min(stands, first-76)), foot: phone ? 137 : 129 },
  };
}

/** `fill` and `box` told from the top left. A box's `foot` is the row under it. */
function hand(r: Raster) {
  return {
    put: (x: number, y: number, w: number, h: number, ink: string) => r.fill(x, r.h-y-h, w, h, ink),
    box: (x: number, foot: number, z: number, w: number, h: number, d: number, ink: string, grain?: Grain, light = 0) => r.box(x, r.h-foot, z, w, h, d, ink, grain, light),
  };
}

/** The darkest step of the wood a word is burnt into: `WORD` on it stands 4.9 to 1. */
const LEAST = -1;
export const WORD = I.soot;

/** Where the first of the rows at its foot begins. */
const levers = (b: Bench): number => Math.min(b.labels.x,...b.more.flatMap(s => s.y <= b.labels.y+SINK ? [s.x] : []));

/** The bench with nothing on it that moves: its planks lit by her lamp, the grooves and the holes empty. */
export const benchTop = cached(3, key => {
  const b = JSON.parse(key) as Bench, r = new Raster(b.w, b.h), { put, box } = hand(r), { top, front, lamp } = b, foot = top.y+top.h;
  // The floor under it, in the dark.
  for (let y=0;y<b.h;y+=2) for (let x=0;x<b.w;x+=3) put(x,y,3,2,tone(I.peat,-5-(noise(x,y,3)%5 === 0 ? 1 : 0)+(noise(x,y,4)%9 === 0 ? 1 : 0)));
  for (let y=10;y<b.h;y+=17) for (let x=(y%2)*11;x<b.w;x+=29) { put(x,y,29,1,tone(I.peat,-8)); put(x,y,1,17,tone(I.peat,-8)); }
  // Its planks: by how far the lamp reaches, in steps.
  const butts = [b.music.x+9*b.music.pitch,b.music.x-6,b.speed.x-8,b.sound.x+7,levers(b)-7];
  for (let y=top.y;y<foot;y++) {
    const p = b.joints.findLastIndex(j => j <= y), into = y-b.joints[p]!, butt = butts[p%5]!;
    for (let x=top.x;x<top.x+top.w;x++) {
      const far = Math.hypot(x-lamp.x-5,(y-lamp.foot+9)*1.5)+noise(x>>1,y>>1,9)%9, end = x === butt;
      const grain = noise((x+p*31)>>3,y,20+p)%6 === 0 ? -1 : noise((x+p*17)>>4,y,30)%9 === 0 ? 1 : 0;
      const lit = far < 26 ? 3 : far < 58 ? 2 : far < 110 ? 1 : 0;
      put(x,y,1,1,into === 0 || end ? tone(I.oak,-4) : tone(I.wood,Math.max(LEAST,lit+grain+[0,-1,0,1,-1][p%5]!+(into === 1 ? 1 : 0))));
    }
    if (into === 4 || y === (b.joints[p+1] ?? foot)-5) for (const x of [butt-3,butt+3]) put(x,y,1,1,tone(I.oak,-5));
  }
  put(top.x,top.y,top.w,1,tone(I.wood,3));
  for (const g of [b.music,b.effects]) groove(put, g);
  for (const [s, n] of [[b.speed,3],[b.motion,4],...b.more.map(s => [s,s.holes] as const)] as const) if (n > 0) holes(put, s, n);
  // Its front edge, and what holds its drawers.
  put(front.x,front.y,front.w,1,tone(I.wood,4));
  put(front.x,front.y+1,front.w,2,tone(I.wood,-2));
  put(front.x,front.y+3,front.w,front.h-3,tone(I.oak,-4));
  put(front.x,front.y+3,front.w,1,tone(I.oak,-7));
  if (front.y+front.h < b.h) {
    put(front.x-2,front.y+front.h,front.w+4,2,tone(I.peat,-9));
    for (const x of [front.x+2,front.x+front.w-10]) { put(x,front.y+front.h,8,b.h,tone(I.oak,-5)); put(x,front.y+front.h,1,b.h,tone(I.oak,-2)); }
  }
  if (b.vice !== null) {
    vice(put, (...[a,c,z,w,h,d,ink,grain,light = 0]) => box(a,c,z,w,h,d,ink,grain,light-2), b.vice.x, b.vice.foot);
    shavings(put, b.vice, b);
  }
  const room = levers(b)-lamp.x-32;
  if (room > 30) pick(put, lamp.x+22, lamp.foot-12, Math.min(58,room));
  lampOn(r, box, lamp.x, lamp.foot);
  return r;
});

type Put = (x: number, y: number, w: number, h: number, ink: string) => void;
type Box = (x: number, foot: number, z: number, w: number, h: number, d: number, ink: string, grain?: Grain, light?: number) => void;

/** A groove cut across the planks: its far wall, its floor in the dark, its near edge lit, and before it the scrapes of blocks pushed. */
function groove(put: Put, { x, pitch, foot, out }: Groove) {
  const w = pitch*BLOCKS+3, left = x-2;
  put(left-1,foot-7,w+2,1,tone(I.oak,-5));
  put(left,foot-6,w,3,tone(I.oak,-3));
  put(left,foot-3,w,5,tone(I.coal,-1));
  put(left-1,foot-6,1,8,tone(I.oak,-5));
  put(left+w,foot-6,1,8,tone(I.wood,3));
  put(left-1,foot+2,w+2,1,tone(I.wood,4));
  for (let i=0;i<BLOCKS;i++) {
    if (i) put(x+i*pitch-1,foot-3,1,5,tone(I.oak,-6));
    for (const a of [1,pitch-4]) for (let y=foot+4;y<out-1;y+=3) put(x+i*pitch+a,y,1,2,tone(I.wood,-3));
  }
}

/** A strip let into the planks with a hole for each choice. */
const STRIP = { down: 11, h: 9 } as const;
function holes(put: Put, s: Cells, n: number) {
  const y = s.y+STRIP.down;
  put(s.x,y,s.w,STRIP.h,tone(I.oak,-2));
  put(s.x,y,s.w,1,tone(I.oak,-6));
  put(s.x,y+STRIP.h-1,s.w,1,tone(I.wood,3));
  for (let x=s.x+3;x<s.x+s.w-3;x+=2) if (noise(x>>2,y,5)%3 === 0) put(x,y+3+noise(x,y,6)%4,4,1,tone(I.oak,-3));
  for (let i=0;i<n;i++) {
    const at = pegAt(s,n,i);
    put(at-3,y+3,7,4,tone(I.coal,-2));
    put(at-2,y+2,5,6,tone(I.coal,-2));
    put(at-2,y+7,5,1,tone(I.wood,2));
  }
}
/** The middle of hole `i` of `n`, and the row its peg's foot stands in. */
export const pegAt = (s: Cells, n: number, i: number): number => Math.round(s.x+(i+.5)*s.w/n);
export const pegFoot = (s: Cells): number => s.y+STRIP.down+6;
export const underHoles = STRIP.down+STRIP.h+1;

/** The vice, from its side: a plank's end between its jaws, and its screw's handle. */
function vice(put: Put, box: Box, x: number, foot: number) {
  put(x-1,foot-1,34,2,tone(I.oak,-3));
  box(x+2,foot,0,16,3,8,I.basalt,"steel",-1);
  box(x+5,foot-3,1,9,4,6,I.iron,"steel",-3);
  box(x,foot-6,1,21,4,6,I.iron,"steel",-2);
  box(x,foot-10,1,6,6,6,I.iron,"steel",-1);
  box(x+7,foot-9,2,4,14,4,I.wood,"grain",3);
  box(x+12,foot-10,1,5,6,6,I.iron,"steel",-1);
  box(x+21,foot-7,3,6,2,2,I.iron,"steel",1);
  box(x+27,foot-2,3,2,12,2,I.iron,"steel");
  box(x+26,foot-1,2.5,4,2,3,I.brass,"steel",1);
  box(x+26,foot-13,2.5,4,2,3,I.brass,"steel",1);
}

/** Shavings: curls off the plank's end, and chips. */
function shavings(put: Put, vice: NonNullable<Bench["vice"]>, b: Bench) {
  const { lamp, top } = b;
  const curl = (x: number, y: number, up: number) => {
    const a = tone(I.ash,up), b = tone(I.wood,-1);
    put(x+1,y,4,1,a); put(x,y+1,1,2,a); put(x+5,y+1,1,2,b); put(x+1,y+3,3,1,a); put(x+3,y+2,1,1,b); put(x+6,y+3,2,1,a);
  };
  for (const [a, b, up] of [[34,-3,3],[40,-9,1],[44,-2,2],[36,-13,2],[50,-6,3]] as const) if (vice.x+a+8 < lamp.x) curl(vice.x+a,vice.foot+b-2,up);
  for (let i=0;i<26;i++) {
    const x = vice.x+20+noise(i,1,2)%50, y = Math.min(top.y+top.h-2,vice.foot-14+noise(i,2,3)%18);
    if (x < lamp.x-3 || (x > lamp.x+16 && x < levers(b)-4)) put(x,y,1+noise(i,3,4)%3,1,tone(I.ash,noise(i,4,5)%4));
  }
}

/** Her pick, laid down: its handle along the planks, its head across. Duller than what can be pressed, as the vice is. */
function pick(put: Put, x: number, y: number, long: number) {
  put(x+2,y+3,long-6,1,tone(I.oak,-4));
  for (let a=0;a<long-4;a++) { put(x+a,y,1,1,tone(I.oak,1)); put(x+a,y+1,1,2,tone(I.oak,(a>>2)%5 === 0 ? -1 : 0)); }
  for (let b=-10;b<=9;b++) {
    const at = x+long-3-Math.round(b*b/22), w = Math.abs(b) > 8 ? 2 : Math.abs(b) > 4 ? 4 : 5;
    put(at+1,y+b+3,w,1,tone(I.oak,-4));
    put(at,y+b+1,w,1,tone(I.iron,-4)); put(at,y+b+1,1,1,tone(I.iron,-1));
  }
  put(x+long-6,y-1,7,5,tone(I.brass,-3)); put(x+long-6,y-1,7,1,I.brass);
}

function lampOn(r: Raster, box: Box, x: number, foot: number) {
  box(x,foot,0,11,2,8,I.brass,"steel");
  box(x+1,foot-2,1,9,1,6,I.iron,"steel",-2);
  box(x+2,foot-3,1.5,7,8,5,I.lamp,"glass",1);
  for (const a of [1,9]) box(x+a,foot-3,.5,1,8,1,I.brass,"steel",-1);
  box(x+1,foot-11,1,9,2,6,I.brass,"steel");
  box(x+3,foot-13,2,5,2,4,I.brass,"steel",1);
  for (const [a, b, w, h] of [[2,-15,1,3],[9,-15,1,3],[3,-17,6,1]] as const) box(x+a,foot+b+(h === 1 ? 0 : 2),3,w,h,1,I.iron,"steel");
  r.lives("lamp",x+2,r.h-foot+3,1.5,7,8,5);
}

/** A block: `lit` in its groove with the sound on, `still` there with it off, or `out`, before it. */
export type BlockIs = "lit" | "still" | "out";
/** What each groove's blocks are of. */
const OF = { music: I.bluesilver, effects: I.gemLight } as const;
const DEEP = 6;
export const block = cached(80, key => {
  const [of, i, pitch, is] = JSON.parse(key) as [keyof typeof OF, number, number, BlockIs], w = pitch-2, h = tallOf(i), r = new Raster(w+3, h+3);
  r.box(0,0,0,w,h,DEEP,is === "lit" ? OF[of] : is === "still" ? I.basalt : I.oak,is === "out" ? "grain" : "rock",is === "lit" ? 1 : is === "still" ? -1 : 0,i);
  return r;
});
/** The most a groove's blocks reach over their feet. */
export const REACH = TALLEST+3;

/** A peg, `stem` high under its head: a phone's is shorter, so its row's title stands clear of it. */
export const peg = cached(2, key => {
  const stem = Number(key), r = new Raster(9, 8+stem);
  r.box(1,0,0,4,stem,4,I.wood,"grain",1);
  r.box(0,stem,-.5,6,5,5,I.work,"hide",0);
  return r;
});

/** A lever thrown to the left (on) or to the right, `k` times as large as the least. */
export const lever = cached(4, key => {
  const [on, k] = JSON.parse(key) as [boolean, number], r = new Raster(Math.round(26*k), Math.round(18*k));
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, ink: string, grain: Grain, light = 0) => r.box(x*k,y*k,z*k,w*k,h*k,d*k,ink,grain,light);
  box(1,0,0,20,2,6,I.basalt,"steel",0);
  box(4,2,1.5,14,.5,2.5,I.coal,"rock",-3);
  box(8.5,2,1,5,3,4,I.iron,"steel",-2);
  for (let i=0;i<8;i++) box(10+(on ? -i : i)*.85,4+i,2,2,1.5,2,I.iron,"steel",0);
  box(on ? 1 : 15,11,1,6,5,5,on ? I.lamp : I.slate,"glass",on ? 0 : -4);
  return r;
});

/** A drawer's front with its two knobs. */
export const drawer = cached(8, key => {
  const [w, h] = JSON.parse(key) as [number, number], r = new Raster(w, h), { put, box } = hand(r);
  for (let y=0;y<h;y++) for (let x=0;x<w;x++) put(x,y,1,1,tone(I.wood,noise((x+w)>>3,y,7)%6 === 0 ? LEAST : noise(x>>4,y,8)%8 === 0 ? 1 : 0));
  put(0,0,w,1,tone(I.wood,3)); put(0,0,1,h,tone(I.wood,2)); put(0,h-1,w,1,tone(I.oak,-5)); put(w-1,0,1,h,tone(I.oak,-4));
  for (const x of [3,w-7]) { put(x,Math.round(h/2)+1,5,3,tone(I.oak,-3)); box(x,Math.round(h/2)+2,0,4,4,3,I.brass,"steel",1); }
  return r;
});

/** The scrap of paper that says what is recorded, held by a nail. */
export const scrap = cached(3, key => {
  const [w, h] = JSON.parse(key) as [number, number], r = new Raster(w, h), { put } = hand(r);
  put(1,1,w-1,h-1,tone(I.oak,-3));
  put(0,0,w-1,h-1,I.furPale);
  for (let i=0;i<w/3;i++) if (noise(i,h,1)%3 === 0) put(i*3,h-2,3,1,tone(I.oak,-2));
  put(0,0,w-1,1,tone(I.furPale,3));
  put(Math.round(w/2),1,2,2,tone(I.iron,-3));
  return r;
});
