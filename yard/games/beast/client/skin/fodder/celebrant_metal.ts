import * as THREE from 'three';
import { type Forge, type Recipe, TAU, V, bar, box, plate, rivet, set, skin, turned } from '../big/forge.ts';
import { block } from '../man.ts';

const { sin, cos, PI } = Math;
export const LINEN = 0, SUIT = 1, LEATHER = 2;
const STEEL = 3, BLACK = 4, PANE = 5, SILVER = 6, WATER = 7, BALL = 8, GRILLE = 9;
const iron = 0x929998, edge = 0xc2c6bd, latch = 0x505453, seal = 0x151921, silver = 0xeaf1f2;

export const FINISH: Recipe = {
  made: `
    float fine = lumps(p * 2.1, px * 2.1);
    if (kind == ${LINEN} || kind == ${SUIT}) {
      float slub = lumps(p * vec3(1.32, .26, 1.32), px * 1.32);
      float weave = sin(p.y * 22.) * sin((p.x + p.z) * 18.) * (1. - smoothstep(.035, .135, px));
      m.c *= .74 + .22 * slub + .29 * fine + .12 * weave;
      m.rough = .94; m.rim = .23; m.high = .14 * fine + .06 * slub + .023 * weave;
      if (kind == ${LINEN}) {
        float hem = 1. - smoothstep(.055, .085 + px, abs(w.y - 1.2));
        m.c *= (1. - hem * .23) * (.8 + .2 * smoothstep(6., 22., p.y));
        m.high -= .07 * hem;
        m.lit = .035 * m.c;
      }
    } else if (kind == ${LEATHER}) {
      m.rough = .46 + .22 * fine; m.high = .11 * fine; m.rim = .45;
      if (p.y < 12.) {
        m.c *= .73;
        m.rim = .29;
        m.rough = .61 + .16 * fine;
      }
    } else if (kind == ${BLACK}) {
      m.rough = .61; m.rim = .12;
    } else if (kind == ${PANE}) {
      m.rough = .16; m.metal = .9; m.rim = .08;
      float x = seen.x + .038 * w.y;
      float sky = smoothstep(.36, .54, w.y);
      m.lit = vec3(.025,.074,.095) * (.1 + sky + .7 * smoothstep(.16, .0, abs(x + .55)));
    } else if (kind == ${WATER}) {
      m.rough = .12; m.metal = .44;
      float r = length(w.xy);
      float wave = sin(r * 2.8 + seen.x * 31.);
      m.high = .065 * wave;
      m.lit = vec3(.017, .13, .18) * (1. + .31 * wave) + vec3(.34,.47,.52) * smoothstep(6.6,7.4,r);
    } else {
      bool bright = kind == ${SILVER} || kind == ${BALL};
      float brushed = lumps(p * vec3(.56, 4., .56), px * 4.);
      float stain = lumps(p * .37, px * .37);
      m.metal = bright ? .84 : .61;
      m.rough = (bright ? .20 : .39) + .10 * fine + .06 * brushed;
      m.high = .045 * fine + .045 * brushed;
      m.c *= .82 + .23 * stain + .13 * fine;
      m.rim = .56;
      if (bright) {
        // Long reflections of the window and the floor in the silver.
        float f = seen.x - .23 * seen.y;
        float strip = .68 * smoothstep(.19, .025, abs(f + .37)) + .31 * smoothstep(.12,.05,abs(f - .63));
        m.lit = vec3(.74, .87, .98) * (.13 + strip + .09 * seen.y) * (.4 + .6 * sunk.x);
      }
      if (kind == ${GRILLE} || kind == ${BALL}) {
        vec2 q = w.xy;
        if (kind == ${BALL}) q = vec2(w.x * 14., w.y * 8.);
        float row = floor(q.y + .5);
        q.x += .5 * mod(row, 2.);
        float d = length(fract(q + .5) - .5);
        float cut = 1. - smoothstep(.19, .31, d);
        if (kind == ${BALL}) cut *= smoothstep(.02,.08,w.y) * smoothstep(.98,.92,w.y);
        m.c *= 1. - .975 * cut; m.lit *= 1. - cut;
        m.high -= .16 * cut; m.rough += .42 * cut; m.rim *= 1. - cut;
      }
    }`,
};

// An isolation hood. The two pressings meet along the sides, with the catches
// across the joint. A narrow smoked window bends round the face.
export function helmet(it: Forge, head: THREE.Bone): void {
  const put = (kind: number, color: number, g: THREE.BufferGeometry) => it.put(head, kind, color, g);
  const shell = [[0, 20.9], [2.5, 20.7], [5.1, 20.02], [7.3, 18.7], [9, 16.8], [10.1, 14.4], [10.46, 12.3], [10.48, 9.3], [10.13, 6], [9.5, 3.5], [8.4, 1.4], [7.2, .45], [5, 0], [0, 0]] as const;
  for (const a of [-PI / 2 + .024, PI / 2 + .024]) {
    put(STEEL, iron, turned(shell, 32, .75, a, a + PI - .048).scale(1, 1, 1.05));
  }
  put(BLACK, seal, turned(shell, 36).scale(.986, .993, 1.036));
  put(BLACK, seal, turned([[6.9, 1.1], [7.15, .36], [7.05, -.12], [6.6, -.5], [4.9, -.7]], 36));
  for (const side of [-1, 1]) {
    for (const y of [5.1, 14.55]) {
      const clasp = (kind: number, c: number, g: THREE.BufferGeometry, z: number, x: number) =>
        put(kind, c, g.rotateY(side * PI / 2).translate(x * side, 0, z).rotateZ(side * (y < 8 ? .23 : -.29)).translate(side * 10.08, y, 0));
      clasp(BLACK, seal, box(4.6, 2.15, .5), 0, .04);
      clasp(STEEL, latch, box(4.3, 1.86, .58), 0, .32);
      clasp(STEEL, edge, box(2.45, 1.25, .32), .04, .73);
      clasp(STEEL, iron, bar(.33, [0, -.84, 0], [0, .84, 0]), -1.17, .79);
      for (const z of [-1.71, 1.71]) clasp(STEEL, edge, rivet(.25), z, .59);
    }
  }
  put(STEEL, latch, block(20.8, 4.08, 1.08, .32, 10.9).translate(0, 11.42, 10.87));
  put(BLACK, 0x080d13, block(20, 3.56, .66, .18, 11.3).translate(0, 11.42, 11.34));
  it.put(head, PANE, 0x06101d, skin(32, 5, (u, v) => {
    const a = (u - .5) * 1.59, r = 11.75 + .1 * sin(PI * v);
    return [r * sin(a), 10.21 + 2.38 * v, r * cos(a)];
  }, false), { at: n => [(n % 33) / 32, Math.floor(n / 33) / 5] });
  for (const s of [-1, 1]) {
    put(STEEL, edge, rivet(.22).translate(0, 11.46, 11.66).rotateY(s * .846));
  }
  // A perforated diaphragm sits flush against the chin.
  const front = (g: THREE.BufferGeometry) => g.rotateX(PI / 2 + .21).translate(0, 5.26, 10.37);
  put(BLACK, seal, front(turned([[0, .76], [3.37, .76], [3.59, .56], [3.7, -1.07]], 36)));
  put(STEEL, edge, front(turned([[2.74, .86], [2.94, 1.15], [3.14, 1.13], [3.28, .99], [3.35, .57]], 36)));
  const grille = turned([[0, 1.09], [1.7, 1.04], [2.8, .9]], 36), pos = grille.getAttribute('position');
  const dots = Array.from({length: pos.count}, (_, i) => [pos.getX(i) / .81, pos.getZ(i) / .72] as const);
  it.put(head, GRILLE, 0x747f80, front(grille), { at: i => dots[i]! });
}

// The shaft, grip and ball share a pivot in the fist.
export const REACH = 21;
export function sprinkler(it: Forge, on: THREE.Bone): void {
  it.put(on, SILVER, silver, turned([[0, 19], [1.33, 18.3], [1.57, 17.15], [1.55, 16.72], [.86, 16.31], [.65, 15.7], [.74, 4], [1.13, 3.8], [1.16, 3.14], [1.04, 3], [1.04, -4.7], [1.29, -5.2], [1.18, -5.9], [.68, -6.21], [0, -6.3]], 18));
  const r = 3.88;
  it.put(on, BALL, silver, skin(42, 24, (u, v) => {
    const a = u * TAU, d = sin(v * PI) * r;
    return [sin(a) * d, REACH - r * cos(v * PI), cos(a) * d];
  }, false), { at: k => [k % 43 / 42, Math.floor(k / 43) / 24] });
  it.put(on, SILVER, edge, new THREE.TorusGeometry(r, .105, 6, 36).rotateX(PI / 2).translate(0, REACH, 0));
}

export const BAIL = 10.5;
export function pail(it: Forge, can: THREE.Bone, bow: THREE.Bone, surface: THREE.Bone): void {
  const put = (g: THREE.BufferGeometry, c = silver) => it.put(can, SILVER, c, g);
  put(turned([[0, -12.1], [5.65, -12.1], [7.97, .53], [8.09, .96]], 40, .22), 0x455565);
  put(turned([[8.09, .96], [8.4, 1.08], [8.72, 1.02], [8.96, .72], [8.93, .38], [8.46, .07], [6.53, -12.71], [6.68, -12.98], [6.6, -13.49], [6.38, -13.69], [0, -13.69]], 40, .22));
  for (const [r, h] of [[6.78, -11.26], [8.12, -2.4]] as const)
    put(new THREE.TorusGeometry(r, .14, 6, 40).rotateX(PI / 2).translate(0, h, 0));
  it.put(surface, WATER, 0x6eb3bf, turned([[0, 0], [6.94, 0], [7.84, .18]], 40),
    { at: i => { const a = i % 41 * TAU / 40, d = i < 41 ? 0 : i < 82 ? 6.94 : 7.84; return [d * sin(a), d * cos(a)]; } });
  for (const s of [-1, 1]) {
    put(set(plate([[-.93, -2], [.93, -2], [.93, .07], [.46, .92], [-.46, .92], [-.93, .07]], .46), [8.55 * s, 0, 0], 0, s * PI / 2), latch);
    put(bar(.53, [s * 8.36, 0, 0], [s * 9.8, 0, 0]));
    put(rivet(.77).rotateY(s * PI / 2).translate(9.74 * s, 0, 0));
  }
  const curve = new THREE.CatmullRomCurve3([V(-9.34, 0, 0), V(-8.4, 5, 0), V(-5, 9.45, 0), V(0, BAIL, 0), V(5, 9.45, 0), V(8.4, 5, 0), V(9.34, 0, 0)]);
  it.put(bow, SILVER, silver, new THREE.TubeGeometry(curve, 30, .41, 8));
  it.put(bow, SILVER, edge, bar(.66, [-3.1, BAIL - .12, 0], [3.1, BAIL - .12, 0], 12));
}
