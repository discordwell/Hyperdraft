import * as T from 'three';
import { random } from './palette.ts';

/**
 * What stands behind her on a card's picture: the war's places cut out of dark paper against one lit sky, big and plain
 * enough to be told apart when the picture is a stamp. Each is drawn in shares of its distance: 0 is the ground she is
 * over, x runs to about 110 at the picture's edges, and a lens looking up sees to about 140. A tone runs from the
 * light's dark (0) through its middle (.5) to its fire (1).
 */
type XY = readonly [number, number];
export type Paper = {
  readonly poly: (tone: number, pts: readonly XY[]) => void;
  readonly rect: (tone: number, x: number, y: number, w: number, h: number, tilt?: number) => void;
  readonly disc: (tone: number, x: number, y: number, r: number, tall?: number) => void;
  readonly ring: (tone: number, x: number, y: number, r: number, wide: number, tall?: number) => void;
  readonly line: (tone: number, pts: readonly XY[], wide: number) => void;
};
/** Three sheets, the farthest first. */
export type Sheets = { readonly far: Paper; readonly mid: Paper; readonly near: Paper };

export function paper(p: T.Object3D, order: number): Paper {
  let up = 0;
  const lay = (tone: number, geo: T.BufferGeometry) => {
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: new T.Color(tone, tone, tone), side: T.DoubleSide, depthTest: false }));
    m.renderOrder = order*1000+up++; p.add(m);
  };
  const poly = (tone: number, pts: readonly XY[]) => lay(tone, new T.ShapeGeometry(new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y)))));
  return {
    poly,
    rect(tone, x, y, w, h, tilt = 0) {
      const c = Math.cos(tilt), s = Math.sin(tilt);
      poly(tone, ([[-w/2, -h/2], [w/2, -h/2], [w/2, h/2], [-w/2, h/2]] as const).map(([a, b]) => [x+a*c-b*s, y+a*s+b*c]));
    },
    disc(tone, x, y, r, tall = 1) { lay(tone, new T.CircleGeometry(r, 48).scale(1, tall, 1).translate(x, y, 0)); },
    ring(tone, x, y, r, wide, tall = 1) { lay(tone, new T.RingGeometry(r-wide, r, 64).scale(1, tall, 1).translate(x, y, 0)); },
    line(tone, pts, wide) {
      for (let i = 1; i < pts.length; i++) {
        const [a, b] = [pts[i-1]!, pts[i]!], l = Math.hypot(b[0]-a[0], b[1]-a[1]) || 1, nx = -(b[1]-a[1])/l*wide/2, ny = (b[0]-a[0])/l*wide/2;
        poly(tone, [[a[0]+nx, a[1]+ny], [b[0]+nx, b[1]+ny], [b[0]-nx, b[1]-ny], [a[0]-nx, a[1]-ny]]);
      }
    },
  };
}

/** A needle tower with its buttresses, and some of its windows lit. */
function spire(p: Paper, tone: number, x: number, w: number, h: number, lit = 0): void {
  p.rect(tone, x, h*.27-10, w, h*.54+20);
  p.poly(tone, [[x-w*.62, h*.52], [x-w*.3, h*.6], [x, h], [x+w*.3, h*.6], [x+w*.62, h*.52]]);
  p.rect(tone, x, h*.53, w*1.34, h*.024);
  for (const s of [-1, 1]) {
    p.poly(tone, [[x+s*w*.44, h*.4], [x+s*w*.56, h*.78], [x+s*w*.68, h*.4]]);
    p.poly(tone, [[x+s*w*.4, -10], [x+s*w*.4, h*.36], [x+s*w*.62, h*.34], [x+s*w*.95, h*.12], [x+s*w*.95, -10]]);
    p.poly(tone, [[x+s*w*.82, h*.1], [x+s*w*.93, h*.36], [x+s*w*1.04, h*.1]]);
  }
  for (let i = 0; i < lit; i++) for (const s of [-1, 1]) {
    const y = h*(.1+.115*i), k = w*.11;
    p.poly(1, [[x+s*w*.19-k, y], [x+s*w*.19-k, y+h*.055], [x+s*w*.19, y+h*.08], [x+s*w*.19+k, y+h*.055], [x+s*w*.19+k, y]]);
  }
}
function skyline(p: Paper, tone: number, seed: number, high: number, from = -190, to = 190): void {
  const r = random(seed);
  for (let x = from; x < to; x += 7+r()*9) {
    const w = 6+r()*8, h = high*(.3+.7*r()**2);
    if (r() < .55) p.poly(tone, [[x-w/2, -20], [x-w/2, h*.6], [x, h], [x+w/2, h*.6], [x+w/2, -20]]);
    else p.rect(tone, x, h*.35-10, w*1.3, h*.7+20);
  }
  p.rect(tone, 0, -12, to-from, 26);
}
/** A chain from one place to another, `r` its links' half length. */
function chain(p: Paper, tone: number, a: XY, b: XY, r: number): void {
  const l = Math.hypot(b[0]-a[0], b[1]-a[1]), n = Math.round(l/(r*1.5)), dx = (b[0]-a[0])/n, dy = (b[1]-a[1])/n, ux = dx/Math.hypot(dx, dy), uy = dy/Math.hypot(dx, dy);
  for (let i = 0; i <= n; i++) {
    const x = a[0]+dx*i, y = a[1]+dy*i, side = i%2 ? .16 : .58, ring: XY[] = [], hole: XY[] = [];
    for (let j = 0; j <= 20; j++) { const t = j/20*Math.PI*2, c = Math.cos(t)*r, s = Math.sin(t)*r*side; ring.push([x+ux*c-uy*s, y+uy*c+ux*s]); hole.push([x+(ux*c-uy*s)*.6, y+(uy*c+ux*s)*.6]); }
    if (i%2) p.poly(tone, ring); else for (let j = 1; j < ring.length; j++) p.poly(tone, [ring[j-1]!, ring[j]!, hole[j]!, hole[j-1]!]);
  }
}
function helmet(p: Paper, tone: number, x: number, y: number, k: number, gun = 1): void {
  p.disc(tone, x, y, 9*k, 1.05); p.disc(tone, x, y+6*k, 14*k, .3);
  p.poly(tone, [[x-10*k, y+6*k], [x-8*k, y+14*k], [x, y+17*k], [x+8*k, y+14*k], [x+10*k, y+6*k]]);
  p.poly(tone, [[x-24*k, y-60*k], [x-21*k, y-15*k], [x-8*k, y-7*k], [x+8*k, y-7*k], [x+21*k, y-15*k], [x+24*k, y-60*k]]);
  p.line(tone, [[x+gun*20*k, y-40*k], [x+gun*27*k, y+30*k]], 3.4*k);
  p.poly(tone, [[x+gun*25.6*k, y+28*k], [x+gun*30.4*k, y+54*k], [x+gun*28.6*k, y+28*k]]);
}
const arc = (x: number, y: number, r: number, a: number, b: number, n = 24, tall = 1): XY[] => Array.from({ length: n+1 }, (_, i) => { const t = a+(b-a)*i/n; return [x+r*Math.cos(t), y+r*Math.sin(t)*tall] as const; });

export const BACKS = {
  /** The needle towers of Holy Ground, leaning in over her. */
  spires({ far, mid }) { skyline(far, .3, 41, 62); spire(mid, .12, -96, 30, 170, 4); spire(mid, .1, 104, 34, 200, 4); spire(mid, .16, -46, 17, 112, 3); spire(mid, .18, 60, 16, 104, 3); },
  /** One cathedral, dead ahead. */
  cathedral({ far, mid }) { skyline(far, .32, 7, 44); for (const s of [-1, 1]) { spire(mid, .13, s*36, 24, 176, 4); spire(mid, .18, s*76, 18, 104, 3); } mid.poly(.1, [[-30, -10], [-30, 74], [0, 108], [30, 74], [30, -10]]); mid.disc(1, 0, 66, 13); for (let i = 0; i < 6; i++) mid.rect(.1, 0, 66, 2, 27, i*Math.PI/6); mid.ring(.1, 0, 66, 7, 2); },
  /** The dome over the drained pool, all ribs. */
  dome({ far, mid }) {
    for (let i = -7; i <= 7; i++) far.line(.24, Array.from({ length: 13 }, (_, j) => { const t = j/12; return [i*34*Math.cos(t*1.5), -20+175*Math.sin(t*1.5)] as const; }), 4.6);
    for (const [y, k] of [[42, .93], [92, .76], [128, .5], [148, .24]] as const) far.line(.2, arc(0, y+16, 250*k, Math.PI*1.12, Math.PI*1.88, 20, .16), 4);
    mid.rect(.1, 0, -10, 420, 22); for (let i = -4; i <= 4; i++) { mid.rect(.14, i*46, 9, 30, 20); mid.ring(.86, i*46, 24, 17, 1.6, .22); }
  },
  /** Steps going up to a lit door. */
  steps({ far, mid }) {
    skyline(far, .3, 19, 58); far.poly(.12, [[-34, 20], [-34, 96], [0, 138], [34, 96], [34, 20]]); far.poly(1, [[-17, 40], [-17, 82], [0, 108], [17, 82], [17, 40]]);
    for (let i = 13; i >= 0; i--) { const y = -26+i*5.2+i*i*.02, w = 210-i*13; mid.rect(i%2 ? .1 : .2, 0, y, w, 6.4); mid.rect(.52, 0, y+2.9, w, .9); }
    for (const s of [-1, 1]) { mid.line(.04, [[s*118, 4], [s*22, 62]], 4.4); for (let i = 0; i < 7; i++) { const t = i/6; mid.line(.04, [[s*(118-96*t), 4+58*t], [s*(118-96*t), -22+66*t]], 3-1.8*t); } }
  },
  /** The guns of the front, and what they light. */
  guns({ far, mid, near }) {
    skyline(far, .3, 77, 26);
    for (const [x, y, a, l] of [[78, -4, 2.36, 150], [122, 6, 2.2, 160], [28, -12, 2.5, 120]] as const) {
      const c = Math.cos(a), s = Math.sin(a), at = (d: number): XY => [x+c*d, y+s*d];
      mid.line(.1, [at(0), at(l)], 9); mid.line(.1, [at(0), at(l*.45)], 17); mid.line(.1, [at(l*.93), at(l*1.03)], 14); mid.line(.5, [[at(8)[0]-2, at(8)[1]+5], [at(l*.9)[0]-2, at(l*.9)[1]+3]], 1.2); mid.rect(.08, x, y-6, 44, 34, .2);
    }
    for (let i = -6; i <= 6; i++) near.rect(.03, i*26+Math.sin(i*4)*5, 0, 3, 34, Math.sin(i*3)*.18);
    for (const h of [6, 14]) for (let i = -7; i < 7; i++) near.line(.03, arc(i*26+13, h+8, 14, Math.PI*1.12, Math.PI*1.88, 6, .4), .9);
  },
  /** One great bell, hung over the city. */
  bell({ far, mid }) {
    skyline(far, .32, 23, 50); mid.line(.08, [[-150, 146], [150, 128]], 13); mid.line(.08, [[-150, 126], [150, 108]], 4);
    const b: XY[] = [[-8, 128], [-22, 118], [-31, 92], [-36, 60], [-50, 34], [-56, 24], [56, 24], [50, 34], [36, 60], [31, 92], [22, 118], [8, 128]];
    mid.poly(.12, b); mid.poly(.36, [[-22, 118], [-31, 92], [-36, 60], [-50, 34], [-40, 34], [-27, 62], [-22, 92], [-14, 118]]); mid.rect(.42, 0, 32, 100, 2.2); mid.rect(.42, 0, 84, 62, 1.8); mid.disc(.06, 6, 18, 12);
  },
  /** A cog as big as a church. */
  cog({ far, mid }) {
    skyline(far, .32, 91, 34); const x = 0, y = 70, r = 78;
    for (let i = 0; i < 18; i++) { const a = i/18*Math.PI*2; mid.rect(.13, x+Math.cos(a)*(r+4), y+Math.sin(a)*(r+4), 15, 14, a); }
    mid.ring(.13, x, y, r, 17); mid.ring(.4, x, y, r-17, 1.6); for (let i = 0; i < 6; i++) mid.rect(.13, x+Math.cos(i*Math.PI/3)*36, y+Math.sin(i*Math.PI/3)*36, 66, 8, i*Math.PI/3); mid.disc(.13, x, y, 17); mid.disc(.8, x, y, 6);
  },
  /** Chains as thick as she is. */
  chains({ far, mid }) { skyline(far, .32, 5, 46); chain(mid, .1, [-120, 170], [-52, -20], 15); chain(mid, .13, [66, 170], [124, -20], 13); chain(far, .24, [10, 170], [34, 20], 8); },
  /** Drop ships over the roofs. */
  ships({ far, mid }) {
    skyline(far, .3, 63, 40);
    for (const [x, y, k] of [[-74, 104, 1.5], [70, 124, 1.1], [116, 70, .62], [-10, 142, .6]] as const) {
      mid.poly(.12, [[x-34*k, y-6*k], [x-28*k, y+7*k], [x+18*k, y+11*k], [x+34*k, y+3*k], [x+30*k, y-7*k]]); mid.poly(.1, [[x-12*k, y+7*k], [x-26*k, y+24*k], [x-18*k, y+24*k], [x+8*k, y+9*k]]); mid.poly(.1, [[x-10*k, y-6*k], [x-30*k, y-20*k], [x-20*k, y-20*k], [x+10*k, y-6*k]]);
      for (let i = 0; i < 4; i++) mid.rect(1, x+(i*7-6)*k, y+2*k, 3.4*k, 2.6*k); mid.disc(.95, x-34*k, y, 4*k, 1.4);
    }
  },
  /** Soldiers, heads and bayonets, looking up. */
  troops({ far, mid, near }) { skyline(far, .34, 29, 52); for (let i = -5; i <= 5; i++) helmet(mid, .2, i*32+9, 17+3*Math.sin(i*5), .8, i%2 ? 1 : -1); for (let i = -3; i <= 3; i++) helmet(near, .04, i*48, -2+5*Math.sin(i*3), 1.35, i%2 ? 1 : -1); },
  /** A bowl's lip and a lamp or two: the park. */
  park({ far, mid }) {
    skyline(far, .34, 57, 36); for (const x of [-92, 88]) { mid.rect(.1, x, 50, 3.4, 130); mid.line(.1, [[x, 112], [x+(x < 0 ? 22 : -22), 120]], 3.2); mid.disc(1, x+(x < 0 ? 26 : -26), 118, 6.5, .7); }
    for (const s of [-1, 1]) { mid.poly(.08, [[s*180, -30], ...arc(s*46, 60, 82, s > 0 ? -Math.PI/2 : -Math.PI/2, s > 0 ? -.06 : -Math.PI+.06, 16), [s*180, 54]]); mid.line(.85, [[s*127, 55], [s*182, 55]], 3); }
    mid.rect(.08, 0, -28, 360, 14);
  },
  /** Inside a pipe, looking down it. */
  pipe({ far }) { for (let i = 0; i < 8; i++) far.ring(i%2 ? .1 : .27, i*2.4, 62-i*2, 172-i*19, 19.4); far.disc(1, 19, 47, 21); for (let i = 0; i < 12; i++) { const a = i/12*Math.PI*2+.2; far.line(.05, [[19+Math.cos(a)*21, 47+Math.sin(a)*21], [Math.cos(a)*180, 62+Math.sin(a)*180]], 1.8); } },
  /** The viaduct, over her head. */
  arches({ far, mid }) { skyline(far, .34, 83, 60); mid.rect(.1, 0, 118, 420, 20, -.05); mid.rect(.5, 0, 129.5, 420, 1.6, -.05); for (let i = -2; i <= 2; i++) { const x = i*78+20, y = 110-i*3.9; mid.rect(.1, x, y/2-10, 13, y+20); mid.poly(.1, [[x-39, y], [x-39, y-4], ...arc(x-39, y-40, 33, Math.PI/2, 0, 10), [x, y-40], ...arc(x+39, y-40, 33, Math.PI, Math.PI/2, 10), [x+39, y]]); } },
  /** Unbendings: doors on two legs with a bell for a head, their hammers of two bells up. */
  knights({ far, mid }) {
    skyline(far, .34, 11, 48);
    for (const [x, k, s] of [[-84, 1.25, 1], [88, 1.4, -1], [-34, .8, 1]] as const) {
      const at = (a: number, b: number): XY => [x+a*k*s, b*k-12]; const t = k < 1 ? .22 : .1;
      for (const a of [-14, 13]) mid.poly(t, [at(a-10, 0), at(a-7, 32), at(a+7, 32), at(a+10, 0)]);
      mid.poly(t, [at(-31, 26), at(-28, 88), at(28, 88), at(31, 26)]);
      mid.poly(t, [at(-24, 87), at(-17, 94), at(-13, 108), at(-7, 115), at(7, 115), at(13, 108), at(17, 94), at(24, 87)]); mid.ring(t, ...at(0, 119), 5*k, 2.2*k);
      mid.line(t, [at(-30, 80), at(-41, 62), at(-38, 40)], 11*k); mid.line(t, [at(27, 78), at(43, 66), at(47, 88)], 11*k); mid.line(t, [at(42, 40), at(49, 130)], 5*k);
      mid.poly(t, [at(23, 117), at(23, 151), at(43, 139), at(56, 139), at(76, 151), at(76, 117), at(56, 129), at(43, 129)]); mid.line(.95, [at(-8, 99), at(5, 99)], 2.4*k);
    }
  },
  /** Barbed wire and nothing else. */
  wire({ far, mid }) { skyline(far, .36, 3, 20); for (let i = -4; i <= 4; i++) { const x = i*40+8; mid.rect(.05, x, 16, 4.4, 74, Math.sin(i*7)*.22); } for (const h of [14, 32, 48]) for (let i = -5; i < 5; i++) { const x = i*40+8; mid.line(.05, arc(x+20, h+10, 21, Math.PI*1.1, Math.PI*1.9, 8, .42), 1.4); for (let j = 1; j < 4; j++) { const bx = x+j*10; mid.line(.05, [[bx-2, h-1], [bx+2, h+6]], 1.1); mid.line(.05, [[bx+2, h-1], [bx-2, h+6]], 1.1); } } },
  /** Roofs, far under her. */
  roofs({ far, mid }) { skyline(far, .34, 71, 30); skyline(mid, .14, 13, 22); },
  /** A gate over the water, alone. */
  gate({ far, mid }) { skyline(far, .36, 47, 16); for (const s of [-1, 1]) { mid.poly(.08, [[s*54, -20], [s*48, 104], [s*56, 104], [s*64, -20]]); mid.rect(.08, s*52, 92, 5, 40); } mid.rect(.08, 0, 78, 140, 8); mid.poly(.08, [[-96, 126], [-88, 108], [88, 108], [96, 126], [48, 117], [0, 115], [-48, 117]]); mid.rect(.08, 0, 94, 10, 26); mid.rect(.2, 0, -10, 420, 22); },
  /** Lamps on a stage, all on her. */
  lamps({ far, mid }) { for (const [x, to] of [[-104, -10], [-52, -4], [0, 0], [52, 4], [104, 10]] as const) { far.poly(.86, [[x-4, 142], [x+4, 142], [to+30, -10], [to-30, -10]]); mid.poly(.06, [[x-9, 150], [x-7, 134], [x+7, 134], [x+9, 150]]); mid.disc(1, x, 134, 6.4, .4); } mid.rect(.06, 0, 150, 420, 5); for (let i = -9; i <= 9; i++) { const y = 4+4*Math.sin(i*5); mid.disc(.05, i*16, y, 6.4, 1.15); mid.disc(.05, i*16, y-20, 11, 1.2); if (i%3) mid.line(.05, [[i*16+9, y-16], [i*16+13+3*Math.sin(i*9), y+15]], 3.6); } },
  /** Nothing: the sky has the picture. */
  sky() { /* the sky alone */ },
} satisfies Record<string, (s: Sheets) => void>;
export type Back = keyof typeof BACKS;
