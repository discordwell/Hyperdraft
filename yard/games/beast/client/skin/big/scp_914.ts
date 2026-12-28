import * as THREE from 'three';
import type { Build, Point } from '../kit.ts';
import type { Stance } from '../foe-acts.ts';
import { heave } from '../foe-pose.ts';
import { Spring, clock } from '../fodder/coats.ts';
import { Thrust } from './bend.ts';
import { shard } from './scp_2317.ts';
import { type Bead, type Flat, Forge, TAU, V, bar, box, dice, hull, mix, nut, plate, rivet, set, step, turned } from './forge.ts';

// SCP-914 (2026-12-24, after its page: https://scp-wiki.wikidot.com/scp-914, and the painter's picture of it): a clockwork as big
// as a lorry, black iron and brass, more than a hundred years old. It stands; its wheels turn all the time and its weights rise
// and fall. The rule is what one sees (mechanics/cage/foes/scp_914.ts): a card goes in at the left booth, between the rollers;
// the hand on the copper dial says on which of five marks it works; and what it made of the card comes out of the right one.
// What it strikes with is its own ram, a toothed bar that its wheels drive out of the side of the left booth.
const { sin, cos, abs, max, min, PI, floor, atan2 } = Math;

const IRON = 0, BRASS = 1, COPPER = 2, STEEL = 3, WOOD = 4, STRAP = 5, ROPE = 6, DARK = 7, LAMP = 8, LIGHT = 9, WITHIN = 10, CAST = 11, RAM = 12, SPARK = 13, SOOT = 14;
/** Where the lamp hangs in the left booth, and the door of the right one. */
const LAMP_AT = [-42.5, 49.5, 5] as const, DOOR = { x: 40.5, y: 30, wide: 21, high: 40, z: 15 } as const;
const DIAL = { x: 0, y: 48, r: 19.5, z: 13.5 } as const;
/** How long the toothed rod is, pushed right out: within the booth it is run together. */
const LONG = 215;
/** How far one mark of the dial is from the next. */
const MARK = TAU / 5;

const MADE = `
  float fine = lumps(p * 1.5, px * 1.5), dirt = lumps(p * .13 + 4., px * .13), soft = lumps(p * .9, px * 4.), edge = kind == ${CAST} ? 0. : edges(faces);
  // The light of its lamp, and what comes round the edge of its right door.
  vec3 to = vec3(${LAMP_AT.map(x => x.toFixed(1)).join()}) - p; float far = length(to);
  float warm = works.x * (max(0., dot(faces, to / far)) * .75 + .25) / (1. + far * far * .0045) * smoothstep(44., 12., far) * step(p.x, -26.) * step(-56.8, p.x);
  vec2 off = abs(p.xy - vec2(${DOOR.x.toFixed(1)}, ${DOOR.y.toFixed(1)})) - vec2(${(DOOR.wide / 2).toFixed(1)}, ${(DOOR.high / 2).toFixed(1)});
  float round_ = abs(max(off.x, off.y)) + max(0., ${DOOR.z.toFixed(1)} - 1. - p.z) * .8, cold = works.y * exp(-round_ * 1.1) * step(${(DOOR.z - 5).toFixed(1)}, p.z);
  if (kind == ${IRON} || kind == ${WITHIN} || kind == ${CAST}) {
    float worn = edge * smoothstep(.30, .62, fine * .7 + dirt * .5), rust = smoothstep(.60, .80, dirt * .85 + fine * .22);
    m.c = vec3(.020, .021, .024) * (.6 + .9 * dirt + .35 * (fine - .5));
    m.c = mix(mix(m.c, vec3(.060, .030, .016), rust * .7), vec3(.17, .165, .16), worn * .8);
    m.metal = mix(.55, .95, worn) * (1. - rust * .8); m.rough = mix(.40, .30, worn) + .34 * rust + .14 * (fine - .5) + (kind == ${CAST} ? .06 : 0.);
    // Soot where no hand gets to, and oil that has run down from the bearings.
    float oil = smoothstep(.60, .80, lumps(vec3(p.x * .55, p.y * .05, p.z * .3) + 9., px)) * smoothstep(12., 40., p.y);
    m.c *= mix(.38, 1.08, sunk.x) * (1. - .5 * oil); m.rough = mix(m.rough, .17, oil * .7);
    m.high = soft * .16 + rust * .05; m.rim = .16;
    if (kind == ${WITHIN}) { m.c = vec3(.105, .058, .032) * (.6 + .8 * dirt); m.metal = 0.; m.rim = -1.; }
  } else if (kind == ${BRASS}) {
    float dull = smoothstep(.30, .66, dirt * .55 + fine * .34 + (1. - sunk.x) * .5), worn = edge * smoothstep(.2, .6, fine);
    // Gone brown a hundred years ago; only where two teeth meet it is bare.
    m.c = mix(vec3(.330, .190, .066), vec3(.080, .045, .020), dull * (1. - worn * .5)); m.c = mix(m.c, vec3(.50, .33, .125), worn * .5) * mix(.42, 1.15, sunk.x);
    m.metal = .85; m.rough = .44 + .34 * dull - .12 * worn; m.high = soft * .10; m.rim = .10;
  } else if (kind == ${COPPER}) {
    vec2 c = p.xy - vec2(${DIAL.x.toFixed(1)}, ${DIAL.y.toFixed(1)}); float r = length(c), a = atan(c.y, c.x), beaten = lumps(p * .9 + 2., px * 1.6);
    m.c = mix(vec3(.47, .170, .080), vec3(.150, .056, .032), smoothstep(.34, .72, dirt * .5 + beaten * .3 + fine * .18));
    // Brushed round and round, it throws the light back in two fans.
    float fans = pow(abs(cos(a - 1.75)), 26.) + .55 * pow(abs(cos(a - .25)), 40.);
    float brushed = lump(vec3(r * 3.2, a * .6, 1.)) * (1. - smoothstep(.1, .3, px));
    m.metal = .88; m.rough = .42 + .2 * beaten; m.high = beaten * .10 + brushed * .015;
    m.lit = m.c * vec3(1.9, 1.5, 1.25) * fans * smoothstep(2., 9., r) * (.4 + .7 * beaten) * .5 * sunk.y; m.rim = .35;
  } else if (kind == ${STEEL} || kind == ${RAM}) {
    bool rod = kind == ${RAM}; m.c = mix(rod ? vec3(.36, .355, .35) : vec3(.17, .165, .16), rod ? vec3(.13, .11, .10) : vec3(.055, .046, .040), smoothstep(.36, .72, dirt * .5 + fine * .4)) * mix(.4, 1., sunk.x); m.metal = .9; m.rough = .32 + .32 * fine; m.high = fine * .06; m.rim = rod ? .5 : .15;
  } else if (kind == ${WOOD}) {
    float plank = floor(atan(w.y, w.z) * 3.82), grain = lumps(vec3(p.x * .22, w.y * 2.2 + plank * 9., w.z * 2.2), px * 2.);
    float gap = smoothstep(.12, .03, abs(fract(atan(w.y, w.z) * 3.82) - .5) < .44 ? 1. : .0);
    m.c = mix(vec3(.50, .185, .095), vec3(.21, .075, .042), grain) * (.75 + .5 * thrown(vec3(plank, 3., 7.))) * (1. - .75 * gap); m.rough = .5 + .2 * grain; m.high = grain * .1 - gap * .3; m.rim = .4;
  } else if (kind == ${STRAP}) {
    float along = w.y - turns * (w.z < .5 ? 1. : -1.), weave = lumps(vec3(along * 1.4, w.x * 9., 2.), px * 2.) - .5, seam = smoothstep(.86, .97, sin(along * .52));
    m.c = mix(vec3(.40, .29, .17), vec3(.19, .125, .07), fine * .7 + seam * .5) * (.9 + .5 * weave); m.rough = .8; m.high = weave * .04 + seam * .12; m.rim = .3;
  } else if (kind == ${ROPE}) {
    float twist = sin(6.2832 * (w.x * 2. + w.y * .9)) * (1. - smoothstep(.15, .5, px));
    m.c = vec3(.28, .19, .10) * (.7 + .5 * fine + .25 * twist); m.rough = .85; m.high = twist * .08; m.rim = .3;
  } else if (kind == ${LAMP}) {
    m.c = vec3(.5, .3, .12); m.rough = .2; m.lit = vec3(1.55, .60, .13) * works.x * (.55 + .6 * smoothstep(-.9, .6, faces.z)); m.rim = 0.;
  } else if (kind == ${LIGHT}) {
    vec2 in_ = (p.xy - vec2(${DOOR.x.toFixed(1)}, ${DOOR.y.toFixed(1)})) / vec2(${(DOOR.wide / 2).toFixed(1)}, ${(DOOR.high / 2).toFixed(1)}); float rim_ = smoothstep(.72, .98, max(abs(in_.x), abs(in_.y)));
    float haze = lumps(vec3(p.x * .12, p.y * .06 - turns * .02, 3.), 0.);
    m.c = vec3(.02); m.lit = vec3(.46, .82, 1.15) * mix((.20 + .75 * haze) * mix(.35, 1.25, in_.y * .5 + .5), 1.1, rim_) * (.3 + 1.1 * works.y); m.rim = 0.;
  } else if (kind == ${SPARK}) {
    m.c = vec3(.1, .03, 0.); m.lit = vec3(2.4, 1.05, .22); m.rim = 0.;
  } else if (kind == ${SOOT}) {
    m.c = vec3(.260, .235, .200) * (.6 + .8 * fine); m.rough = 1.; m.rim = .2;
  } else {
    m.c = vec3(.006, .005, .005); m.rough = .9; m.rim = -1.;
  }
  if (kind != ${LAMP} && kind != ${LIGHT} && kind != ${RAM} && kind != ${SPARK} && kind != ${SOOT}) m.lit += (m.c * .85 + .02) * (vec3(9., 3.7, 1.0) * warm + vec3(.55, 1.05, 1.5) * cold * 1.4) * (.35 + .65 * sunk.x);`;

const ring = (r: number, n: number, x = 0, y = 0, from = 0): Flat => Array.from({ length: n }, (_, k) => [x + r * cos(from + k / n * TAU), y + r * sin(from + k / n * TAU)] as const);
/** A bow of a circle as a flat bar, `wide` across. */
const bow = (x: number, y: number, r: number, wide: number, from: number, to: number, n = 8): Flat => [...Array.from({ length: n + 1 }, (_, k) => { const a = mix(from, to, k / n); return [x + (r + wide / 2) * cos(a), y + (r + wide / 2) * sin(a)] as const; }), ...Array.from({ length: n + 1 }, (_, k) => { const a = mix(to, from, k / n); return [x + (r - wide / 2) * cos(a), y + (r - wide / 2) * sin(a)] as const; })];
/** A flat with its corners cut round. */
const rounded = (l: number, r: number, b: number, t: number, bottom: number, top: number, n = 4): Flat => [[r - bottom, b, bottom, -PI / 2], [r - top, t, top, 0], [l + top, t, top, PI / 2], [l + bottom, b, bottom, PI]].flatMap(([x, y, q, from], k) => { const cy = k === 0 || k === 3 ? y! + q! : y! - q!; return q! < .05 ? [[x!, y!] as const] : Array.from({ length: n + 1 }, (_, i) => { const a = from! + i / n * PI / 2; return [x! + q! * cos(a), cy + q! * sin(a)] as const; }); });

/** A toothed wheel cut out of a plate, on spokes. */
function wheel(it: Forge, on: THREE.Bone, r: number, teeth: number, thick: number, spokes: number): void {
  const rim: (readonly [number, number])[] = [], deep = TAU * r / teeth * .55;
  for (let k = 0; k < teeth; k++) for (const [a, d] of [[-.29, -deep], [-.19, 0], [.19, 0], [.29, -deep]] as const) { const b = (k + a) / teeth * TAU; rim.push([(r + d) * cos(b), (r + d) * sin(b)]); }
  const out = r - deep - r * .14, hub = r * .27, holes: Flat[] = [];
  for (let k = 0; k < spokes; k++) {
    const a = k / spokes * TAU, b = (k + 1) / spokes * TAU, half = r * .085, n = 6, hole: (readonly [number, number])[] = [], i = half / out, o = min(.9, half * 1.5 / hub);
    for (let j = 0; j <= n; j++) { const c = mix(a + i, b - i, j / n); hole.push([out * cos(c), out * sin(c)]); }
    for (let j = 0; j <= 3; j++) { const c = mix(b - o, a + o, j / 3); hole.push([hub * cos(c), hub * sin(c)]); }
    holes.push(hole);
  }
  it.put(on, BRASS, 0xffffff, plate(rim, thick, thick * .13, holes));
  it.put(on, BRASS, 0xffffff, turned([[r * .16, thick * 1.15], [r * .23, thick * 1.05], [r * .25, thick * .5], [r * .25, -thick * .5]], 20, .4).rotateX(PI / 2));
  it.put(on, IRON, 0xffffff, turned([[0, thick * 1.7], [r * .10, thick * 1.7], [r * .12, thick * 1.5], [r * .12, -thick]], 12, .4).rotateX(PI / 2));
}

/** Its letters, as strokes on a field four wide and six high. */
const LETTERS: Readonly<Record<string, readonly string[]>> = {
  R: ['00063645443303', '2340'], O: ['100105163645413010'], U: ['060110304146'], G: ['45361605011030414323'], H: ['0006', '4046', '0343'], C: ['4536160501103041'], A: ['002640', '1232'], S: ['453616050413334241301001'],
  E: ['46060040', '0333'], F: ['460600', '0333'], I: ['2026'], N: ['00064046'], V: ['062046'], Y: ['0623', '462320'], 1: ['152620', '1030'], ':': ['2122', '2425'],
};
function written(it: Forge, on: THREE.Bone, word: string, x: number, y: number, high: number, z: number): void {
  const k = high / 6, wide = [...word].reduce((s, c) => s + (c === ' ' ? 3 : c === ':' ? 3.2 : c === 'I' || c === '1' ? 3.6 : 5.6), -1.6);
  let at = x - wide * k / 2;
  for (const c of word) {
    for (const stroke of LETTERS[c] ?? []) {
      const beads: Bead[] = [], narrow = c === ':' || c === 'I' || c === '1' ? 1 : 0;
      for (let i = 0; i + 1 < stroke.length; i += 2) beads.push({ at: V(at + (Number(stroke[i]) - narrow) * k, y + (Number(stroke[i + 1]) - 3) * k, z), r: high * .075, on: [[on, 1]] });
      it.rope(DARK, 0xffffff, beads.flatMap((b, i) => (i === 0 || i === beads.length - 1 ? [b] : [{ ...b, at: b.at.clone().lerp(beads[i - 1]!.at, .02) }, { ...b, at: b.at.clone().lerp(beads[i + 1]!.at, .02) }])), 4, 1);
    }
    at += (c === ' ' ? 3 : c === ':' ? 3.2 : c === 'I' || c === '1' ? 3.6 : 5.6) * k;
  }
}

type Bones = { readonly frame: THREE.Bone; readonly wheels: readonly THREE.Bone[]; readonly pulleys: readonly THREE.Bone[]; readonly hand: THREE.Bone; readonly left: THREE.Bone; readonly right: THREE.Bone; readonly rollers: readonly THREE.Bone[]; readonly drums: readonly THREE.Bone[]; readonly weights: readonly THREE.Bone[]; readonly ram: THREE.Bone; readonly rod: THREE.Bone; readonly sparks: readonly THREE.Bone[]; readonly soot: readonly THREE.Bone[]; readonly blade: THREE.Bone; readonly lamp: THREE.Bone };

/** The wheels: where each is, how big, how many teeth, how many spokes. The five on top stand in one row, each a little lower. */
const WHEELS = [
  [-19, 80, -1, 20, 62, 6], [6, 80.5, -4, 15, 48, 6], [21, 78.5, -1.5, 12, 40, 6], [32, 75, -4.5, 10, 34, 5], [-31, 80, -6.5, 8, 28, 5],
  [-21, 46, 2, 12.5, 42, 6], [22, 55, 2, 11.5, 38, 6], [-24, 22, -7, 9, 30, 5], [25, 23, -7, 9.5, 32, 5], [-5, 72, 1, 8.5, 28, 5], [7.5, 70.5, 2.4, 6.4, 22, 4],
] as const;
/** The pulleys and the straps between them: two by two, a small one over a larger one. */
const PULLEYS = [[-15.5, 78, 13.4, 3.6], [-21.5, 44, 12, 5.2], [18.5, 76.5, 13.4, 3], [22, 41, 12, 4.6]] as const;
const WEIGHTS = [[-26.4, 10.5, 2.9], [-20.8, 12, 2.4], [20.4, 11, 2.4], [26, 10.5, 2.9]] as const;

function shapes(it: Forge, b: Bones): void {
  const { frame } = b, throwOf = dice(914), iron = (g: THREE.BufferGeometry, at: Point = [0, 0, 0], x = 0, y = 0, z = 0): void => it.put(frame, IRON, 0xffffff, set(g, at, x, y, z));
  const brass = (g: THREE.BufferGeometry, at: Point = [0, 0, 0], x = 0, y = 0, z = 0): void => it.put(frame, BRASS, 0xffffff, set(g, at, x, y, z)), steel = (g: THREE.BufferGeometry, at: Point = [0, 0, 0], x = 0, y = 0, z = 0): void => it.put(frame, STEEL, 0xffffff, set(g, at, x, y, z));
  /** Rivets in a row on a face that looks to the front. */
  const rivets = (x0: number, y0: number, x1: number, y1: number, z: number, n: number, r = .62, kind = IRON): void => { for (let k = 0; k < n; k++) it.put(frame, kind, 0xffffff, set(rivet(r, 6), [mix(x0, x1, n === 1 ? 0 : k / (n - 1)), mix(y0, y1, n === 1 ? 0 : k / (n - 1)), z])); };

  // ---- the bed it stands on
  iron(box(116, 4.4, 30, .7), [-1, 5.6, 0]);
  iron(box(119, 1.6, 33, .5), [-1, 3.2, 0]);
  iron(box(113, 1.3, 31.4, .4), [-1, 8, 0]);
  rivets(-56, 5.7, 54, 5.7, 15.1, 27);
  for (const x of [-54, -27, 0, 26, 52]) { // A broad cast foot from the front to the back, wider at the floor, flat on it.
    iron(plate([[-7.6, 0], [7.6, 0], [7.2, 1.7], [4.7, 2.8], [3.9, 4.6], [-3.9, 4.6], [-4.7, 2.8], [-7.2, 1.7]], 37, .35), [x, 0, 0]); for (const s of [-1, 1]) iron(nut(1), [x + s * 5.9, 2.3, 16.6], -PI / 2); }

  // ---- the frame: two of it, one before the other, with bars between
  for (const z of [10, -10]) {
    const d = z > 0 ? 3.2 : 2.4;
    for (const x of [-26, -14, 14, 26]) iron(box(2.7, x * x > 200 ? 60 : z > 0 ? 50 : 74, d, .45), [x, x * x > 200 ? 38 : z > 0 ? 54 : 45, z]);
    iron(plate(bow(-16, 68, 11.5, 3, PI / 2, PI), d, .4), [0, 0, z]); iron(plate(bow(16, 68, 11.5, 3, 0, PI / 2), d, .4), [0, 0, z]);
    iron(box(33, 3, d, .45), [0, 79.5, z]);
    for (const y of [27.5, 61]) iron(box(51, 2.6, d, .4), [0, y, z]);
    if (z < 0) continue;
    for (const s of [-1, 1]) {
      iron(plate(bow(s * 19, 20, 5.8, 1.9, s < 0 ? PI / 2 : 0, s < 0 ? PI : PI / 2), d, .3), [0, 0, z]);
      rivets(s * 26, 12, s * 26, 66, 11.7, 14); 
      for (const y of [27.5, 61]) { iron(box(6, 5, 1, .3), [s * 26, y, 11.9]); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) it.put(frame, STEEL, 0xffffff, set(nut(.65), [s * 26 + i * 2, y + j * 1.5, 12.4])); }
    }
    rivets(-24, 27.5, 24, 27.5, 11.7, 13); rivets(-15, 79.5, 15, 79.5, 11.7, 9);
  }
  for (const [x, y] of [[-26, 61], [26, 61], [-26, 27.5], [26, 27.5], [-11.5, 79.5], [11.5, 79.5]] as const) iron(box(2, 2, 20, .3), [x, y, 0]);
  // The dark that is behind it all.
  it.put(frame, DARK, 0xffffff, plate([[-26, 9], [26, 9], [26, 66], [14, 78], [-14, 78], [-26, 66]], 1), { id: 1 });

  // ---- shafts and what sits on them
  for (const [x, y, z, r] of WHEELS) { steel(bar(r * .075 + .5, [x, y, -11], [x, y, z + 6], 10)); iron(box(r * .42 + 2.2, r * .42 + 2.2, 2.6, .5), [x, y, -9.4]); }
  // Bearings that carry the ones on top.
  for (const [x, y, z, r] of WHEELS.slice(0, 5)) { iron(plate([[-r * .30 - 1.2, -y + 79], [r * .30 + 1.2, -y + 79], [r * .20 + .8, 1.4], [0, 2.6 + r * .1], [-r * .20 - .8, 1.4]], 2.6, .35), [x, y, z + 3.4]); brass(turned([[0, 1.2], [r * .13, 1.2], [r * .15, .8], [r * .15, 0]], 14).rotateX(PI / 2), [x, y, z + 4.7]); }
  for (const [y, z, x0, x1, r] of [[70.5, 7, -25, 25, .85], [66, 4, -24, 24, .55], [36, 8.4, -25, -9, .8], [34, 8.4, 10, 25, .8], [57.5, 8.6, -26, -16, .7], [59, 8.6, 14, 26, .7], [86, 1.5, -34, -26, .7], [41, 4, -26, 26, .6], [17.5, 9.5, -8, 9, .7]] as const) {
    steel(bar(r, [x0, y, z], [x1, y, z], 8));
    for (let k = 0; k < 4; k++) { const x = mix(x0, x1, .12 + .76 * throwOf()), w = r * (1.8 + throwOf()); brass(turned([[0, 1.3], [w * .8, 1.3], [w, 1], [w, .4], [w * .72, .2], [w * .72, -.2], [w, -.4], [w, -1], [w * .8, -1.3], [0, -1.3]], 12, .4).rotateZ(PI / 2), [x, y, z]); }
  }
  // Oilers, tappets and stays, wherever there was room.
  for (let k = 0; k < 34; k++) {
    const x = (throwOf() < .5 ? -1 : 1) * (12.5 + 12.5 * throwOf()), low = k % 3 === 0 ? 62 : k % 3 === 1 ? 30 : 38, high = low + 5 + 10 * throwOf(), z = 1 + 7 * throwOf(), r = .35 + .35 * throwOf();
    if (high > 78) continue;
    (k % 4 === 0 ? steel : brass)(bar(r, [x, low, z], [x, high, z], 6));
    brass(turned([[0, 1.5], [r * 1.5, 1.2], [r * 2.4, .5], [r * 2.4, -.4], [r * 1.6, -.9], [0, -1]], 10, .5), [x, high, z]);
    if (k % 2 === 0) brass(turned([[0, .7], [r * 2.2, .7], [r * 2.2, -.7], [0, -.7]], 6, .2), [x, mix(low, high, .4), z]);
  }
  for (const [x, y] of [[-14.5, 70.5], [-6, 70.5], [6.5, 70.5], [15, 70.5]] as const) { iron(box(3, 5, 5, .5), [x, y, 8]); brass(turned([[0, 2.4], [.9, 2.2], [1.1, 1.4], [.5, .9], [.5, 0]], 10), [x, 73, 8]); }

  // ---- the wheels
  WHEELS.forEach(([, , , r, teeth, spokes], n) => wheel(it, b.wheels[n]!, r, teeth, r > 12 ? 2.6 : 2, spokes));
  // The straps over their pulleys.
  PULLEYS.forEach(([, , , r], n) => {
    it.put(b.pulleys[n]!, BRASS, 0xffffff, turned([[r * .4, 1.9], [r * 1.12, 1.9], [r * 1.12, 1.4], [r * .94, 1.1], [r * .94, -1.1], [r * 1.12, -1.4], [r * 1.12, -1.9], [0, -1.9]], 22, .3).rotateX(PI / 2));
    it.put(b.pulleys[n]!, IRON, 0xffffff, turned([[0, 2.9], [r * .25, 2.9], [r * .3, 2.6], [r * .45, 1.7]], 14, .4).rotateX(PI / 2));
    for (let k = 0; k < 4; k++) it.put(b.pulleys[n]!, DARK, 0xffffff, set(turned([[0, .2], [r * .16, .2], [r * .16, 0]], 8).rotateX(PI / 2), [r * .66 * cos(k * PI / 2), r * .66 * sin(k * PI / 2), 1.85]));
  });
  for (const n of [0, 2]) {
    const [x0, y0, z0, r0] = PULLEYS[n]!, [x1, y1, z1, r1] = PULLEYS[n + 1]!, a = atan2(y1 - y0, x1 - x0), beads: Bead[] = [], on = [[frame, 1]] as const;
    for (let k = 0; k <= 8; k++) { const c = a + PI / 2 + k / 8 * PI; beads.push({ at: V(x0 + r0 * 1.02 * cos(c), y0 + r0 * 1.02 * sin(c), z0), r: .8, on }); }
    for (let k = 0; k <= 8; k++) { const c = a - PI / 2 + k / 8 * PI; beads.push({ at: V(x1 + r1 * 1.02 * cos(c), y1 + r1 * 1.02 * sin(c), z1), r: .8, on }); }
    beads.push(beads[0]!);
    for (const z of [-.7, 0, .7]) it.rope(STRAP, 0xffffff, beads.map(p => ({ ...p, at: p.at.clone().add(V(0, 0, z)) })), 5, 2, .4);
  }

  // ---- the dial
  const { x: dx, y: dy, r, z } = DIAL;
  it.put(frame, COPPER, 0xffffff, set(turned([[0, 1.1], [r - 2.4, 1.1], [r - 2.2, .7], [r - 1.8, .7], [r - 1.6, 1.2], [r - .4, 1.2], [r, .8], [r, -1]], 72, .5).rotateX(PI / 2), [dx, dy, z]));
  iron(turned([[r - 1, 0], [r + .5, 0], [r + .5, -2.6], [r - 3, -2.6]], 60, .3).rotateX(PI / 2), [dx, dy, z]);
  for (const s of [-1, 1]) iron(box(3, 34, 3, .4), [dx + s * 13, dy + 6, z - 4]);
  for (let k = 0; k < 30; k++) it.put(frame, COPPER, 0xffffff, set(rivet(.55, 6), [dx + (r - 1) * cos((k + .5) / 30 * TAU), dy + (r - 1) * sin((k + .5) / 30 * TAU), z + 1.15]));
  // Its five marks, and the word at each.
  for (let k = 0; k < 5; k++) {
    const a = PI / 2 - (k - 2) * MARK, c = cos(a), s = sin(a);
    it.put(frame, DARK, 0xffffff, set(box(1.3, 3.4, .5, .1), [dx + (r - 4) * c, dy + (r - 4) * s, z + 1.05], 0, 0, a - PI / 2));
    // Beside the way the hand goes, so that it never lies on the word it is at.
    for (const [part, x, y] of ([[['ROUGH', -9.4, -5.8]], [['COARSE', -10.6, -.5]], [['1:1', 5, 11.4]], [['FINE', 10.6, -.5]], [['VERY', 9.2, -4.7], ['FINE', 9.2, -7.7]]] as const)[k]!) written(it, frame, part, dx + x, dy + y, 2.2, z + 1.12);
  }
  it.put(b.hand, IRON, 0xffffff, plate([[-1.7, -4.5], [1.7, -4.5], [2.6, 0], [1.8, 5], [.25, 14.6], [-.25, 14.6], [-1.8, 5], [-2.6, 0]], 1.2, .4), { id: 2 });
  it.put(b.hand, IRON, 0xffffff, turned([[0, 2.6], [1.9, 2.6], [2.3, 2.2], [2.3, 1.3], [3.7, 1.3], [4.1, .9], [4.1, -1]], 22, .3).rotateX(PI / 2));
  it.put(b.hand, BRASS, 0xffffff, set(turned([[0, .8], [.9, .7], [1.2, .3], [1.2, 0]], 14, .5).rotateX(PI / 2), [0, 0, 2.6]));

  // ---- under the dial: two drums the straps wind on, and between them what sets the hand
  b.drums.forEach(drum => {
    const w = 10;
    it.put(drum, WOOD, 0xffffff, turned([[6.6, w / 2], [7, w / 2 - .5], [7, -w / 2 + .5], [6.6, -w / 2]], 26, .4).rotateZ(PI / 2));
    for (const s of [-1, 1]) it.put(drum, BRASS, 0xffffff, set(turned([[0, .8], [2, .8], [2.4, .3], [7.2, .3], [8, 0], [8, -.8], [6.8, -.8]], 26, .3).rotateZ(-s * PI / 2), [s * (w / 2 + .1), 0, 0]));
    it.put(drum, STRAP, 0xffffff, turned([[7, 1.7], [7.5, 1.5], [7.5, -1.5], [7, -1.7]], 26, .3).rotateZ(PI / 2), { id: 1 });
    steel(bar(.9, [drum.position.x - 7.4, drum.position.y, drum.position.z], [drum.position.x + 7.4, drum.position.y, drum.position.z], 10));
    for (const s of [-1, 1]) iron(plate([[-2.4, -9], [2.4, -9], [1.8, 1], [0, 2.4], [-1.8, 1]], 1.4, .3).rotateY(PI / 2), [drum.position.x + s * 6.5, drum.position.y, drum.position.z]);
  });
  iron(box(4, 7, 4, .6), [0, 12.6, 9]); brass(turned([[0, 4], [1, 3.8], [1.3, 3], [.7, 2.4], [.7, 0]], 12), [0, 16, 9]); brass(turned([[0, .9], [2.6, .9], [3, .5], [3, -.5], [2.6, -.9], [0, -.9]], 18, .4).rotateX(PI / 2), [0, 22.6, 10]);

  // ---- the weights on their ropes
  b.weights.forEach((weight, n) => {
    const [x, , rad] = WEIGHTS[n]!;
    for (let k = 0; k < 3; k++) it.put(weight, IRON, 0xffffff, set(turned([[.8, 1.5], [rad - .3, 1.5], [rad, 1.2], [rad, -1.2], [rad - .3, -1.5], [.8, -1.5]], 20, .3), [0, k * 3.15 - 3.1, 0]));
    it.put(weight, IRON, 0xffffff, bar(.45, [0, 4, 0], [0, 8, 0], 6));
    it.put(weight, IRON, 0xffffff, set(new THREE.TorusGeometry(1.1, .38, 6, 14), [0, 8.8, 0]));
    const top = 58, at = weight.position;
    it.rope(ROPE, 0xffffff, [{ at: V(x, top, at.z), r: .55, on: [[frame, 1]] }, { at: V(x, mix(top, at.y + 9.6, .5), at.z), r: .55, on: [[frame, .5], [weight, .5]] }, { at: V(x, at.y + 9.6, at.z), r: .55, on: [[weight, 1]] }], 6, 4);
    iron(box(3, 2.6, 4, .4), [x, top + 1, at.z - .6]); it.put(frame, BRASS, 0xffffff, set(turned([[0, 1], [1.5, 1], [1.5, .6], [1, .3], [1, -.3], [1.5, -.6], [1.5, -1], [0, -1]], 14, .3).rotateX(PI / 2), [x, top - 1.6, at.z]));
  });

  // ---- the booths
  for (const s of [-1, 1] as const) {
    const x = s < 0 ? -42.5 : 40.5, open = rounded(x - 10.5, x + 10.5, 10, 50, .02, 4), wall = rounded(x - 15, x + 15, 8.6, 56, .4, 1.4);
    iron(plate(wall, 2.4, .4, [open]), [0, 0, 13.8]);
    // The rim of the doorway.
    iron(plate(rounded(x - 12, x + 12, 9, 51.6, .02, 5.4), 1.2, .3, [rounded(x - 10.3, x + 10.3, 9.8, 49.8, .02, 3.8)]), [0, 0, 15.2]);
    for (const e of [-1, 1]) { iron(box(2, 47, 27, .5), [x + e * 14, 32, 0]); rivets(x + e * 13.4, 12, x + e * 13.4, 54, 15.1, 10, .55); }
    iron(box(29, 47, 1.6, .4), [x, 32, -13]);
    // Within it: the walls the lamp shines on.
    it.put(frame, WITHIN, 0xffffff, set(box(24, 42, .8, .1), [x, 30, -9]));
    for (const e of [-1, 1]) it.put(frame, WITHIN, 0xffffff, set(box(.8, 42, 21, .1), [x + e * 12.4, 30, 1.6]));
    it.put(frame, WITHIN, 0xffffff, set(box(25, .8, 21, .1), [x, 52, 1.6])); it.put(frame, WITHIN, 0xffffff, set(box(25, .8, 21, .1), [x, 9.4, 1.6]));
    // Its roof: a cornice, four sides that bend in, and a ball on top.
    iron(box(33, 2, 31, .5), [x, 57, 0]); iron(box(31.4, 2.2, 29.4, .5), [x, 58.8, 0]); rivets(x - 14, 57, x + 14, 57, 15.6, 11, .5);
    it.put(frame, CAST, 0xffffff, set(hull([[0, 0, 0, 29.4, 27.4, 1.4], [-3, 0, 0, 27.6, 25.6, 1.4], [-6.4, 0, 0, 23.6, 21.6, 1.4], [-9.4, 0, 0, 17, 15.4, 1.4], [-11.4, 0, 0, 9.6, 8.6, 1.4], [-12, 0, 0, 5, 5, 1.4]], 3).rotateX(PI / 2), [x, 59.8, 0]));
    for (const e of [-1, 1]) iron(plate(bow(x + e * 3.2, 58.4, 11.6, 1.1, e < 0 ? PI * .53 : 0, e < 0 ? PI : PI * .47, 6), 1, .2), [0, 0, 10.2], -.5);
    iron(turned([[0, 5.6], [.8, 5.3], [1.1, 4.4], [.9, 3.4], [1.6, 2.6], [1.7, 1.8], [1.2, 1.2], [3.6, .5], [4, 0]], 18, .7), [x, 71.2, 0]);
  }
  // The left one is open. Its lamp behind a wire basket, and the rollers that take a card in.
  const [lx, ly, lz] = LAMP_AT;
  it.put(b.lamp, LAMP, 0xffffff, turned([[0, 2.4], [1.5, 2.2], [2, 1], [2, -1.2], [1.3, -2.6], [0, -3]], 16, .8));
  it.put(b.lamp, IRON, 0xffffff, turned([[.7, 5], [1.2, 4.6], [1.4, 3.4], [3.2, 2.6], [3.4, 1.9], [2.6, 1.9]], 18, .4));
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; it.rope(IRON, 0xffffff, [[2.7, 1.9], [2.8, 0], [2.5, -1.8], [1.4, -3.4], [0, -3.9]].map(([q, h]) => ({ at: V(lx + q! * cos(a), ly + h!, lz + q! * sin(a)), r: .2, on: [[b.lamp, 1]] })), 4, 1); }
  it.rope(IRON, 0xffffff, [{ at: V(lx, ly + 5, lz), r: .5, on: [[b.lamp, 1]] }, { at: V(lx - 3, ly + 3.6, lz - 4), r: .45, on: [[frame, 1]] }, { at: V(lx - 8, ly + 2, lz - 9), r: .45, on: [[frame, 1]] }, { at: V(lx - 12, ly - 2, lz - 9), r: .45, on: [[frame, 1]] }], 6, 3);
  b.rollers.forEach((roller, n) => {
    const rad = n < 2 ? 4.1 : 1.9, wide = 17, profile: (readonly [number, number])[] = [[0, wide / 2]];
    for (let k = 0; k < 11; k++) { const y0 = wide / 2 - k * wide / 11; profile.push([rad * .78, y0], [rad, y0 - .3], [rad, y0 - wide / 11 + .5], [rad * .78, y0 - wide / 11 + .25]); }
    profile.push([0, -wide / 2]);
    it.put(roller, STEEL, 0xffffff, turned(profile, 22, .3).rotateZ(PI / 2));
    it.put(roller, BRASS, 0xffffff, bar(1, [-10.5, 0, 0], [10.5, 0, 0], 10));
    for (const s of [-1, 1]) iron(box(2, rad * 2 + 2, 5, .5), [roller.position.x + s * 9.8, roller.position.y, roller.position.z - 1]);
  });
  for (const s of [-1, 1]) iron(box(2.4, 26, 3, .5), [lx + s * 10.4, 24, 9]);

  // The doors: both hang on their left edge, a plate with a frame, straps and a bent handle.
  for (const [door, s] of [[b.left, 1], [b.right, -1]] as const) {
    const w = 20.6, h = 39.5, c = s * w / 2, face = (kind: number, g: THREE.BufferGeometry, at: Point = [0, 0, 0], x = 0, y = 0, q = 0): void => it.put(door, kind, 0xffffff, set(g, at, x, y, q));
    face(IRON, plate(rounded(c - w / 2, c + w / 2, -h / 2, h / 2, .4, 3.6), 1.5, .3));
    for (const side of [1, -1]) {
      face(IRON, plate(rounded(c - w / 2 + .8, c + w / 2 - .8, -h / 2 + .8, h / 2 - .8, .4, 3), .7, .2, [rounded(c - w / 2 + 3, c + w / 2 - 3, -h / 2 + 3, h / 2 - 3, .2, 1.4)]), [0, 0, side * 1]);
      face(IRON, box(w - 5, 2.2, .7, .2), [c, 1, side * 1]);
      for (let k = 0; k < 6; k++) for (const e of [-1, 1]) face(IRON, set(rivet(.45, 6), [0, 0, 0], side > 0 ? 0 : PI), [c + e * (w / 2 - 1.9), (k - 2.5) * 6.6, side * 1.4]);
      it.rope(IRON, 0xffffff, [[-4.4, .6], [-3.8, 2.6], [0, 3], [3.8, 2.6], [4.4, .6]].map(([y, q]) => ({ at: V(door.position.x + s * (w - 3.6), door.position.y + 2 + y!, door.position.z + side * (q! + .7)), r: .62, on: [[door, 1]] })), 7, 3);
    }
    for (const y of [-12, 12]) { face(IRON, turned([[0, 2], [1, 2], [1, -2], [0, -2]], 10, .2), [0, y, 1.2]); face(IRON, box(6, 1.8, .7, .2), [s * 3, y, 1.4]); }
  }
  // Behind the right one there is light.
  it.put(frame, LIGHT, 0xffffff, set(box(21, 40, .5, .1), [DOOR.x, DOOR.y, 13.2]));

  // ---- the ram in the side of the left booth: a plate as a buffer has, and behind it the toothed bar its wheels drive
  const { ram, rod, blade } = b, up = ram.position.y;
  it.put(ram, IRON, 0xffffff, turned([[0, 2.2], [5.6, 2], [6.8, 1.3], [7.2, .3], [7.2, -1.4], [6.2, -2], [3.6, -3], [3.2, -7], [2.4, -7.6]], 28, .45).rotateZ(PI / 2));
  it.put(ram, BRASS, 0xffffff, set(turned([[5.2, .5], [5.9, .5], [5.9, -.5], [5.2, -.5]], 28, .3).rotateZ(PI / 2), [-1.7, 0, 0]));
  for (let k = 0; k < 8; k++) it.put(ram, STEEL, 0xffffff, set(rivet(.8, 6).rotateY(-PI / 2), [-2, 4 * cos(k / 8 * TAU), 4 * sin(k / 8 * TAU)]));
  const teeth: (readonly [number, number])[] = [[0, -2.4], [0, 1.7]];
  for (let k = 0; k < 74; k++) { const x = 2 + k * LONG / 75; teeth.push([x, 1.7], [x + .7, 3.2], [x + 1.6, 3.2], [x + 2.2, 1.7]); }
  teeth.push([LONG, 1.7], [LONG, -2.4]);
  it.put(rod, RAM, 0xffffff, plate([...teeth].reverse(), 3.4, .3), { bare: true });
  for (const z of [-1.9, 1.9]) it.put(rod, RAM, 0xffffff, set(box(LONG - 4, 1.1, .5, .15), [LONG / 2, -1, z]), { bare: true });
  iron(turned([[4.4, 2.4], [8, 2.2], [8.4, 1.6], [8.4, -.4]], 26, .4).rotateZ(PI / 2), [-57.4, up, ram.position.z]);
  // What flies up under its feet as it is pushed over the floor, and what falls off its cornices as it is struck.
  for (const spark of b.sparks) it.put(spark, SPARK, 0xffffff, box(3.4, .34, .34, .1), { bare: true });
  for (const bit of b.soot) it.put(bit, SOOT, 0xffffff, shard(throwOf, .7 + 1.2 * throwOf()), { bare: true });
  // And for the finer work a wheel with teeth like a saw's, that comes round in front of the plate.
  const saw = Array.from({ length: 28 }, (_, k) => [[9.4, k], [12, k + .12], [9.6, k + .62]] as const).flat().map(([q, k]) => [q * cos(k / 28 * TAU), q * sin(k / 28 * TAU)] as const);
  it.put(blade, RAM, 0xffffff, plate(saw, .7, .15, [0, 1, 2, 3, 4].map(k => ring(1.9, 10, 5.8 * cos(k / 5 * TAU), 5.8 * sin(k / 5 * TAU)))), { bare: true });
  it.put(blade, BRASS, 0xffffff, turned([[0, 1.4], [1.8, 1.4], [2.1, 1], [2.1, -1], [1.8, -1.4], [0, -1.4]], 16, .4).rotateX(PI / 2));
}

export const clockworks: Build = kit => {
  const TURN = .17;
  kit.turn(TURN);
  const works = { value: new THREE.Vector2(1, .5) }, turns = { value: 0 };
  const it = new Forge(kit, 'scp_914', TURN, { before: 'uniform vec2 works; uniform float turns;', made: MADE, uniforms: { works, turns } });
  const frame = it.bone(), at = (list: readonly (readonly [number, number, number, ...number[]])[]): THREE.Bone[] => list.map(([x, y, z]) => it.bone([x, y, z], frame));
  const wheels = at(WHEELS), pulleys = at(PULLEYS), hand = it.bone([DIAL.x, DIAL.y, DIAL.z + 2.6], frame), lamp = it.bone([...LAMP_AT], frame);
  const left = it.bone([-53, 30, 16.4], frame), right = it.bone([DOOR.x + 9.6, DOOR.y, DOOR.z + .4], frame);
  const rollers = at([[-42.5, 21.2, 6], [-42.5, 30.4, 6], [-42.5, 37.4, 4]]), drums = at([[-12.6, 18, 4.5], [12.6, 18, 4.5]]), weights = WEIGHTS.map(([x, y]) => it.bone([x, y + 10, 13.4], frame));
  const ram = it.bone([-60, 60 - 6, 0], frame), rod = it.bone([3, 0, 0], ram), sparks = Array.from({ length: 14 }, () => it.bone([0, 0, 0])), soot = Array.from({ length: 22 }, () => it.bone([0, 0, 0])), blade = it.bone([-60.6, 54, 2], frame);
  hand.name = 'dial';
  it.stands();
  if (it.first) shapes(it, { frame, wheels, pulleys, hand, left, right, rollers, drums, weights, ram, rod, sparks, soot, blade, lamp });
  it.finish(44, [[-62, 0, -18.5], [57.6, 101, 18.5]]);
  // It never crosses the floor to him: what goes out to him is the ram.
  kit.reaches(-150);
  it.upright(kit, TURN);

  // How far each setting is from 1:1, by the way the machine stands on it; on 1:1 its right door is open a crack, and wide once he has aimed at it (foe-acts.ts `STANCES`).
  const settings: readonly (readonly [Stance, number])[] = [['rough', -2], ['coarse', -1], ['ajar', 0], ['gapes', 0], ['even', 0], ['fine', 1], ['veryFine', 2]];
  const tick = clock(), shuts = new Spring(), swings = new Spring(-2.1), jolts = new Spring(), swayed = weights.map(() => new Spring());
  let dial: number | null = null, was: number | null = null, ran = 0, cuts = false;
  const thrust = new Thrust();
  /** Seconds since it was struck last. */
  let fell = 9, struck = false;
  const MAIN = WHEELS[0]![4];
  kit.move((time, attack, hit) => {
    const dt = tick(time), { mood } = kit, down = max(mood.down, kit.stands('penned', time)), own = max(0, mood.own), runs = max(0, mood.flees), out = max(0, -mood.flees), sleeps = kit.stands('sleeps', time), shoves = kit.stands('shoves', time), push = shoves * heave(time * 1000), blow = min(1.1, max(0, attack)) * (1 - shoves);
    // Its hand turns from the setting it was on to the one it is on, and stays there; with no fight to say one, it goes from mark to mark.
    let held = 0, sum = 0;
    for (const [so, at] of settings) { const part = kit.wears(so, time); held += part; sum += part * at; }
    if (held > 0) dial = sum / held;
    const beat = time * 1.35, wanders = [0, 1, 2, 1, 0, -1, -2, -1][floor(beat / 4) % 8]!, goes = [1, 1, -1, -1, -1, -1, 1, 1][floor(beat / 4) % 8]! * step(3.75, 4, beat % 4);
    const points = dial ?? wanders + goes;
    // As it comes to its mark there is a knock through all of it.
    if (was !== null && dt > 0) { const on = floor(points + .5), had = floor(was + .5); if (on !== had) jolts.now += .9; }
    was = points;
    const knock = jolts.to(0, dt, 26, .72);
    hand.rotation.z = -MARK * points + (hit > .02 ? .35 * hit * sin(time * 58) : 0) + .05 * own * sin(time * 47);

    // The wheels: a tooth at a time as a clock's, and all at once when it works.
    const wakes = 1 - sleeps, ticks = (floor(time * 2.6) + step(0, .3, time * 2.6 % 1)) * .55, races = own * 26 + blow * 20 + runs * 22 + out * 14 + push * 9;
    ran += dt * races * wakes;
    const travels = (ticks + ran) * TAU / 6 * wakes, slip = .55 * hit * sin(min(1, hit * 1.3) * PI);
    WHEELS.forEach(([x, y, , r, teeth], n) => {
      const wheel = wheels[n]!, way = [1, -1, 1, -1, -1, -1, 1, 1, -1, -1, 1][n]!;
      wheel.rotation.z = way * travels * MAIN / teeth * (n < 5 ? 1 : .6) * .5 + (n === 1 || n === 6 ? slip : 0) + n * .13;
      wheel.position.set(x + .25 * hit * sin(time * 70 + n * 2), y + .5 * hit * abs(sin(time * 51 + n)) + .12 * own * sin(time * 90 + n), WHEELS[n]![2] + (n === 1 ? 3 : 0) * hit);
    });
    pulleys.forEach((pulley, n) => { pulley.rotation.z = -travels * (n % 2 === 0 ? 1.5 : 1.5 * PULLEYS[n - 1]![3] / PULLEYS[n]![3]); });
    turns.value = (travels * 1.5 * PULLEYS[0]![3]) % 700;
    drums.forEach((drum, n) => { drum.rotation.x = (n === 0 ? 1 : -1) * travels * .32; });
    weights.forEach((weight, n) => {
      const [x, y] = WEIGHTS[n]!, rise = (.5 + .5 * sin(time * .21 + n * 1.9 + ran * .05)) * wakes, swing = swayed[n]!.to(-(mood.goes * .22) + .16 * knock * (n % 2 === 0 ? 1 : -1) + 1.3 * hit * (n % 2 === 0 ? 1 : .7) + .25 * runs * sin(time * 9 + n) + .10 * own * sin(time * 13 + n), dt, 7, .85);
      weight.position.set(x + 9 * swing, y + 5.4 + 9.5 * rise * (1 - .5 * down), 13.4);
      weight.rotation.z = swing * .5;
    });

    // The left booth: its door claps as it is moved, and is shut behind his. The rollers go as the wheels do.
    const opens = kit.stands('gapes', time) * 1.9 + kit.stands('ajar', time) * (.5 + .04 * sin(time * 9)), out_ = shuts.to(max(opens, 2.2 * step(.12, .5, own), .5 * hit), dt, 15, .55);
    left.rotation.y = swings.to(-2.1 + 1.95 * max(down, runs * (.5 + .5 * sin(time * 17))) - .25 * blow - .3 * hit + .2 * knock * .4, dt, 11, .7);
    right.rotation.y = min(2.5, max(0, out_));
    rollers.forEach((roller, n) => { roller.rotation.x = (n === 1 ? -1 : 1) * (travels * .8 + ran * .5) * (n === 2 ? 2 : 1); });
    const flicker = 1 - .5 * hit * abs(sin(time * 40)) - .06 * abs(sin(time * 7.3) * sin(time * 3.1));
    works.value.set((.95 + .5 * own + .4 * blow) * flicker * (1 - .85 * sleeps) * (1 - .3 * down), (.34 + .10 * sin(time * 2.2) + 1.1 * own + .5 * min(1, right.rotation.y)) * (1 - .8 * sleeps));
    lamp.rotation.z = .12 * swayed[0]!.now + .1 * hit * sin(time * 31);

    // The ram: back a hand's breadth, and out through the side; for the finer work the saw is on it.
    const saws = kit.stands('braced', time), ready = max(saws, kit.stands('braced_2', time));
    if (blow < .04) { cuts = saws > .1 || kit.wears('fine', time) + kit.wears('veryFine', time) > .4; }
    const { grasps } = mood, winds = thrust.landed ? 0 : step(0, .1, blow) * (1 - step(.1, .25, blow)), alone = thrust.at(grasps === null ? blow : 0, dt), far = grasps === null ? alone : grasps.arms[0] ?? 0;
    // On the stage it goes just as far as he stands away, and with nobody there a rod's length out of its side.
    const rig = kit.body.parent!.scale.x || 1, reach = grasps === null ? 92 : max(20, -grasps.to.across / rig / cos(TURN) - 60 + (cuts ? .02 : .12) * grasps.to.tall / rig);
    // Before it strikes the ram stands out of the side by a hand's breadth, and trembles.
    ram.position.x = -60 + 3.5 * winds - reach * far - 9 * ready * (1 - max(0, far)) - .35 * ready * sin(time * 53) - 6 * push - .5 * abs(knock);
    rod.scale.x = min(1, max(.44, (28 - ram.position.x) / LONG));
    blade.position.x = ram.position.x - 5 + (cuts ? 0 : 8); blade.scale.setScalar(cuts ? min(1, .001 + max(far * 3, saws)) : .001);
    blade.rotation.z = time * 30;

    // It weighs several tons: a blow has its wheels jam and its weights swing, and soot falls off its cornices, and it does not stir. Driven in it is pushed over the
    // floor on its own feet, and sparks fly from under them.
    const pushed = max(runs, out), grinds = pushed * (.5 + .5 * sin(time * 31)) * .22;
    frame.rotation.set(0, 0, .004 * pushed * sin(time * 61));
    frame.position.set(-1.2 * push + grinds, 0, 0);
    if (hit > .5 && !struck) fell = 0;
    struck = hit > .5; fell += dt;
    soot.forEach((bit, k) => {
      const t = fell - .012 * (k % 7), x = [-42, 41, -20, 8, 24][k % 5]! + 13 * sin(k * 5.3), top = k % 5 < 2 ? 57 : 78, y = top - 150 * t * t - 8 * t;
      const falls = t > 0 && y > .5; bit.scale.setScalar(falls ? 1 : .001); bit.position.set(falls ? x + 5 * t * sin(k * 9.1) : 0, falls ? y : 30, falls ? 16.5 + 5 * t : 0); bit.rotation.set(k + 9 * t, 7 * t, k);
    });
    sparks.forEach((spark, k) => {
      const u = (time * 3.4 + k * .37) % 1, way = runs >= out ? 1 : -1, x = [-54, -27, 0, 26, 52][k % 5]!, up = 26 + 16 * sin(k * 7.7), vy = up - 92 * u;
      spark.scale.setScalar(pushed > .3 ? (1 - u) * 1.1 : .001);
      if (pushed <= .3) { spark.position.set(0, 30, 0); return; }
      spark.position.set(x + way * (6 + (34 + 14 * sin(k * 3.1)) * u), max(.3, 1 + up * u - 46 * u * u), 17 + 6 * u);
      spark.rotation.z = atan2(vy, way * 48);
    });
  });
};
