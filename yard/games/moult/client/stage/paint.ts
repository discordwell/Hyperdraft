// The painter with a graphics card: every figure as its picture on a mesh fine enough to bend, over the leaf the page draws
// (book/Leaf.tsx). One frame is one mesh a figure and one batch of small shapes. Nothing is made anew from frame to frame.

import { MANNER } from "../book/manner.ts";
import { LINE } from "../hand/lay.ts";
import { LEAVES } from "./leaves.ts";
import type { Burst, Ink, Sink } from "./bits.ts";
import { LET_DOWN, lay } from "./bits.ts";
import type { Look, Made, Seen } from "./company.ts";
import type { Dye } from "./dye.ts";
import { DYED, THIN, isHers, letDown } from "./dye.ts";
import { stillOf } from "../../../../packages/shell/src/art/coming.ts";
import { smallComes } from "../../../../packages/shell/src/art/small.ts";
import { imageOf, sheetOf } from "./fetched.ts";
import { onPins } from "./limbs.ts";
import { PICTURES } from "./pictures.ts";
import { SOLID } from "./solid.ts";
import { standIn } from "./outline.ts";
import { clamp } from "./shape.ts";

const COLS = 18, ROWS = 26;
/** So long is a picture looked for before its small copy stands in for it, ms. */
const SLOW_MS = 160;
/** How much larger than its picture a leaf's figure is drawn; and one that is finished, and whole. */
const PAD = 0.08;
/** The line round one that a card can go to, round the one pointed at, and the dark hair about both. */
const AIMS = { can: [0.98, 0.95, 0.86], over: [0.99, 0.86, 0.36], edge: [0.17, 0.11, 0.075] } as const;
/** The leaf left bare round everybody, px, at a desk and on a phone: on blue and in the wood alike, what is dark or brown on them is lost otherwise. */
const SPARED = [2.2, 1] as const;
/** So much of its health is gone when each place is first struck bare. */
const SCARS = [0.1, 0.26, 0.42, 0.56, 0.7, 0.84] as const;
const bared = new Map<string, readonly (readonly [u: number, v: number, r: number])[]>();
/** Where a picture is scraped, one after another, from its front: whole places of its body (solid.ts), and none at its head. */
function placesOf(pic: string): readonly (readonly [u: number, v: number, r: number])[] {
  const had = bared.get(pic), def = PICTURES[pic];
  if (had !== undefined) return had;
  const along = def !== undefined && def.w > 1.25 * def.h, all = [...(SOLID[pic] ?? [])].filter(([u, v]) => (along ? u > 0.3 : v > 0.24)).sort((a, b) => a[0] - b[0]);
  const now = [0, 2, 1, 4, 3, 5].flatMap((i) => (all[i] === undefined ? [] : [all[i]!]));
  bared.set(pic, now);
  return now;
}
/** Whether a rim of bare leaf is laid under it: the paint that has just come off her has none, or her whole shape would go blank under it (2026-12-23). */
export const spared = (l: Look): boolean => l.aim === undefined && l.made?.fell === undefined;
const WHOLE: Made = { done: 1, drawn: 1, hard: [1, 1], would: 0, scraped: 0, lag: [0, 0], cracked: false, numb: false, leaking: false, dice: 0 };
const BEND = `#version 300 es
precision highp float;
layout(location=0) in vec2 corner;
uniform vec2 uPage; uniform vec4 uTable; uniform vec3 uPunch;
uniform vec4 uPlace; uniform vec4 uPic;
uniform vec4 uMove; uniform vec4 uTurn; uniform vec4 uFront; uniform vec3 uMore;
uniform vec4 uWing; uniform vec4 uPin; uniform vec2 uOut; uniform float uPad;
out vec2 vUv; out float vUp; out vec2 vBody;
float bump(float x, float c, float w) { float q = (x - c) / w; return exp(-q * q); }
void main() {
  // Wings that beat go above the picture's own edge: its sheet is taken higher.
  vec2 at = vec2(corner.x, uWing.z > 0.0 ? corner.y * 1.3 - 0.3 : corner.y);
  // A leaf's figure is drawn a little larger than its picture: the line can lag past the colour's edge.
  at += (at - 0.5) * uPad;
  // uPlace: feet x, feet y, height of the figure at rest px, face. uPic: width (under 0 for one turned round) and height against it, foot x and y.
  float H = uPlace.z, face = uPlace.w;
  float fx = (at.x - uPic.z) * uPic.x * face, up = (uPic.w - at.y) * uPic.y;
  vUv = at; vBody = vec2(fx, up);
  // A limb on its pin: where that goes through it, how far it is turned (up and forward), and how much larger it is drawn; uOut: how far from there.
  if (uPin.w > 0.0) {
    vec2 arm = (vec2(fx, up) - uPin.xy) * uPin.w; float ac = cos(uPin.z), as = sin(uPin.z);
    fx = uPin.x + uOut.x + arm.x * ac - arm.y * as; up = uPin.y + uOut.y + arm.x * as + arm.y * ac;
  }
  float lean = uTurn.x, bend = uTurn.y, rot = uTurn.z, about = uTurn.w;
  float reach = uFront.x, rear = uFront.y, breath = uFront.z, shake = uFront.w;
  float swing = uMore.x, sink = uMore.y, time = uMore.z;
  float tallest = max(uPic.y, 0.2), h = clamp(up / tallest, 0.0, 1.2);
  float before = max(0.05, (face * uPic.x > 0.0 ? 1.0 - uPic.z : uPic.z) * abs(uPic.x)), q = clamp(fx / before, 0.0, 1.0);
  float x = fx, y = up;
  // The chest fills; what is above it rides on it.
  x += breath * bump(h, 0.62, 0.24) * sign(fx) * min(1.0, abs(fx) * 5.0) * 0.9;
  y += breath * smoothstep(0.35, 0.9, h) * 0.9;
  // The front goes forward and lifts.
  x += reach * q * q; y += rear * q * q * tallest * 1.4;
  // Forward from the feet up, and folded about the middle.
  float hh = h * tallest;
  x += lean * hh * hh + bend * (0.55 * h * h - 0.6 * sin(3.1416 * min(h, 1.0)) * 0.42);
  y -= (abs(lean) * 0.3 * lean * lean + max(bend, 0.0) * 0.22) * h * h;
  // What hangs from her comes after her.
  x += swing * bump(up, 0.36, 0.2) * smoothstep(-0.02, 0.28, abs(fx) + 0.12);
  x += shake * sin(time * 0.11 + up * 21.0); y += shake * 0.5 * sin(time * 0.17 + fx * 17.0);
  x *= uMove.z; y *= uMove.w;
  float py = about * tallest * 0.5 * uMove.w; float c = cos(rot), s = sin(rot);
  vec2 r = vec2(x, y - py); r = vec2(r.x * c + r.y * s, -r.x * s + r.y * c); x = r.x; y = r.y + py;
  x += uMove.x; y += uMove.y - sink;
  vUp = y;
  vec2 p = vec2(uPlace.x + x * face * H, uPlace.y - y * H);
  p = (p - uPunch.xy) * (1.0 + uPunch.z) + uPunch.xy + uTable.xy;
  gl_Position = vec4(p.x / uPage.x * 2.0 - 1.0, 1.0 - p.y / uPage.y * 2.0, 0.0, 1.0);
}`;

/**
 * A figure of the bestiary (book/manner.ts): flat colour in one dark contour. How much of her is finished is how much of it
 * she has: from the feet up the colour is laid, and a little under that its contour drawn; above, she is the lead point's drawing on vellum.
 */
const TEMPERA = `#version 300 es
precision highp float;
in vec2 vUv; in float vUp; in vec2 vBody;
uniform sampler2D uTex; uniform sampler2D uOrder; uniform bool uOrdered;
// uDone: how much of it is painted; how far its scraping off the leaf has come (1 the colour, 2 the drawing too); its own dice; the time.
// uDrawn: how much has its contour. uFell: the paint that has just come off, from how much to how much, and how far it has crumbled.
uniform vec4 uDone; uniform float uDrawn; uniform vec3 uFell;
// Where there is no paint one sees the leaf: its vellum and its ruled lines, where the page has them (uLeaf: the stage's corner in the buffer, the buffer's px for one of the page's, its height; uRule: the first ruled line under the miniature), and on them her drawing.
uniform sampler2D uVellum; uniform sampler2D uPen; uniform bool uPenned; uniform vec4 uLeaf; uniform vec2 uRule;
// 1: a drawing and nothing else. 2: one that is not in the book yet, whose drawing is made of its old painting. 3: she, a drawing, beside the shell she was in, painted; uOrder says which is which.
uniform int uSketch; uniform vec2 uLag; uniform vec4 uTone; uniform vec2 uSize;
// Cracked, numb, leaking.
uniform vec3 uState; uniform float uPale; uniform float uLid;
// How far she is cooked: her blue goes over to a boiled shell's red.
uniform float uRed; uniform float uSunk;
// The colours of the shell she walked out in, in place of her blue, and its first coat.
${DYED}
uniform vec3 uThin;
// How far up her shell is hard, its blue and its gold; over it is what she has put on since. And how far up a card would take it.
uniform vec3 uHard;
/** How much of a thing done plate by plate from below is done here, when it has come so far up. */
float upTo(float far, vec3 order, float first, float soft, float ragged) { return far <= 0.001 ? 0.0 : far >= 0.995 || order.g <= far + 0.004 ? 1.0 : first >= far - 0.002 ? 0.0 : smoothstep(-soft, soft, far - order.r + ragged); }
// The line round one a card can go to: its colour, and its width in heights of the figure; where that is not 0, nothing but the line is drawn.
uniform vec4 uAim;
out vec4 o;
const vec3 INK = vec3(0.36, 0.215, 0.125), LINE = vec3(0.17, 0.11, 0.075), RULE = vec3(0.541, 0.435, 0.314);
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7)) + uDone.z) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
}
// Where a foe has been struck the paint is off it, down to the drawing: each place's middle, shares of the picture, how large it is, in heights of the figure, and its own dice.
uniform vec4 uScars[6];
float scarred() {
  float off = 0.0;
  for (int i = 0; i < 6; i++) {
    vec4 s = uScars[i];
    if (s.z <= 0.0) continue;
    // A blade's strokes, longer than they are wide, all one way, their ends ragged and here and there a line of paint between them.
    vec2 d = (vUv - s.xy) * uSize; float a = -0.72 + 0.5 * s.w; vec2 p = vec2(d.x * cos(a) - d.y * sin(a), d.x * sin(a) + d.y * cos(a)) / s.z;
    if (abs(p.x) > 1.6 || abs(p.y) > 1.0) continue;
    float row = floor(p.y * 5.0 + s.w * 7.0), ends = 0.62 + 0.75 * hash(vec2(row, s.w * 31.0)) - 0.5 * p.y * p.y, shift = 0.35 * (hash(vec2(row, s.w * 57.0)) - 0.5);
    float edge = ends - abs(p.x - shift) + 0.16 * (noise(p * vec2(4.0, 26.0) + s.w * 19.0) - 0.5), between = abs(fract(p.y * 5.0 + s.w * 7.0) - 0.5);
    float px = fwidth(p.y) * 5.0;
    off = max(off, smoothstep(0.0, 0.06, edge) * smoothstep(0.0, 0.1, 0.9 - abs(p.y)) * (1.0 - smoothstep(0.47 - px, 0.5, between) * step(px, 0.4)));
  }
  return off;
}
// The size of the copy is asked for before the branch: texture() behind it reads the smallest copy at the picture's edge,
// whose mean alpha draws a pale box round every figure.
vec4 at(vec2 q) {
  vec2 dx = dFdx(vUv), dy = dFdy(vUv);
  return q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0 ? vec4(0.0) : textureGrad(uTex, q, dx, dy);
}
float light(vec4 c) { vec3 v = c.rgb / max(c.a, 0.01); return 0.65 * max(v.r, max(v.g, v.b)) + 0.35 * dot(v, vec3(0.3, 0.59, 0.11)); }
/** How much of the contour's black there is. */
float inked(vec4 c) { return c.a * smoothstep(0.27, 0.18, light(c)); }
vec3 leaf() {
  vec2 p = (vec2(gl_FragCoord.x, uLeaf.w - gl_FragCoord.y) - uLeaf.xy) / uLeaf.z;
  vec3 c = texture(uVellum, p / uRule.y).rgb;
  float y = mod(p.y - uRule.x, ${LINE}.0), line = step(${LINE - 1}.0, y);
  // The two lines that bound the text run up the leaf beside her.
  line = max(line, step(abs(p.x - 256.5), 0.5) + step(abs(p.x - 260.5), 0.5));
  c = mix(c, RULE, 0.3 * line);
  // Pricked by a compass where it was measured.
  float prick = length(p - vec2(256.0, uRule.x - ${LINE}.0 * 10.0));
  return mix(c, LINE, 0.7 * smoothstep(1.7, 0.9, prick));
}
/** The pen's line at a point of her: thin and sure, and here and there drawn a second time, where an arm was put right. */
float pen(vec2 q) {
  if (uPenned) {
    float once = 1.0 - texture(uPen, q).r, twice = 1.0 - texture(uPen, q + vec2(0.011, -0.006)).r;
    return max(once * (0.84 + 0.16 * noise(vBody * 14.0)), twice * 0.42 * smoothstep(0.6, 0.72, noise(vBody * 3.4 + 4.0)));
  }
  if (uSketch != 1) {
    // Where a painting is darker than what is about it, or on black a thin light line, and round its outside.
    vec4 fine = textureLod(uTex, q, 0.7), wide = textureLod(uTex, q, 3.3);
    float here = light(fine), about = light(wide), off = uSketch == 2 ? about - here : abs(about - here);
    float rim = 1.0;
    for (int i = 0; i < 8; i++) { float a = float(i) * 0.7854; rim = min(rim, at(q + vec2(cos(a) / uSize.x, sin(a) / uSize.y) * 0.0055).a); }
    return fine.a * max(0.85 * smoothstep(0.035, 0.12, off / (0.35 + about)), 0.9 * smoothstep(0.75, 0.25, rim));
  }
  vec4 c = at(q); vec2 r = vec2(0.0035) / uSize;
  return min(min(inked(c), inked(at(q + r))), min(inked(at(q - r)), inked(at(q + vec2(r.x, -r.y)))));
}
/** Boiled, her blue is a lobster's red. */
vec3 cooked(vec3 v) {
  float blue = smoothstep(0.015, 0.1, v.b - v.r), lit = dot(v, vec3(0.3, 0.5, 0.2));
  return mix(v, mix(vec3(0.34, 0.05, 0.03), vec3(0.95, 0.46, 0.28), smoothstep(0.08, 0.6, lit)), blue * clamp(uRed * (1.0 + 0.16 * (noise(vBody * 6.0) - 0.5) * (1.0 - uRed)), 0.0, 1.0));
}
/** A colour of her as it is painted, in the colours it has now. */
vec3 worn(vec3 v) { return dyed(cooked(v)); }
/** The colour as it was before the contour went on: under a line, the deepest of what lies beside it. */
vec3 plain(vec4 c) {
  vec3 best = c.rgb / max(c.a, 0.01); float v = 9.0;
  for (int i = 0; i < 12; i++) {
    float a = float(i) * 1.0472, r = i < 6 ? 0.009 : 0.016; vec4 n = at(vUv + vec2(cos(a) / uSize.x, sin(a) / uSize.y) * r); float l = light(n);
    if (n.a > 0.95 && l > 0.36 && l < v) { v = l; best = n.rgb / n.a; }
  }
  return best;
}
/** A knife's strokes over it, one beside another, to and fro: 1 where they have been, all of it at k = 1. */
float scraped(float k) {
  if (k <= 0.0) return 0.0;
  if (k >= 1.0) return 1.0;
  vec2 p = vec2(vBody.x * 0.83 + (vBody.y - 0.45) * 0.56, (vBody.y - 0.45) * 0.83 - vBody.x * 0.56);
  float band = p.y / 0.13 + 0.25 * (noise(vec2(p.x * 7.0, 3.0)) - 0.5), n = floor(band);
  float goes = clamp(k * 1.7 - 0.7 * hash(vec2(n, 5.0)), 0.0, 1.0), side = mod(n, 2.0) * 2.0 - 1.0;
  return step(p.x * side + 0.08 * (noise(vec2(p.x * 3.0, band * 9.0)) - 0.5), mix(-1.3, 1.3, goes));
}
// Where one who is not dead ends and what was his begins, from the top down (beasts/kinds.ts, "alive").
uniform vec2 uAlive[8];
float alive() {
  for (int i = 0; i < 7; i++) { vec2 p = uAlive[i], q = uAlive[i + 1]; if (vUv.y <= q.y) return step(vUv.x, mix(p.x, q.x, clamp((vUv.y - p.y) / max(q.y - p.y, 0.001), 0.0, 1.0))); }
  return 0.0;
}
void main() {
  if (vUp < 0.0 && uTone.w > 0.5) discard;
  // Its feet are in the sand, which lies against it a little higher here and there.
  float sand = uSunk <= 0.0 ? -9.0 : uSunk + 0.014 * sin(vBody.x * 23.0) + 0.03 * (noise(vec2(vBody.x * 7.0, 2.0)) - 0.5);
  if (vBody.y < sand) discard;
  if (uLeaf.w - gl_FragCoord.y - uLeaf.y < uLid * uLeaf.z) discard;
  // The leaf's own colour, once round and thin: a feeler is no wider than this line.
  if (uAim.w < 0.0) {
    float near = at(vUv).a;
    for (int i = 0; i < 12; i++) { float a = float(i) * 0.5236; near = max(near, at(vUv - vec2(cos(a), sin(a)) / uSize * uAim.w).a); }
    o = vec4(leaf(), 1.0) * smoothstep(0.2, 0.6, near) * (1.0 - scraped(uDone.y - 1.0));
    return;
  }
  if (uAim.w > 0.0) {
    float near = 0.0;
    for (int i = 0; i < 24; i++) { float a = float(i) * 0.2618; vec2 way = vec2(cos(a), sin(a)) / uSize * uAim.w; near = max(near, max(at(vUv + way).a, at(vUv + way * 0.5).a)); }
    o = vec4(uAim.rgb, 1.0) * smoothstep(0.25, 0.75, near);
    return;
  }
  vec4 c = at(vUv);
  float lag = dot(uLag, uLag) > 0.0 ? inked(at(vUv + uLag)) : 0.0;
  float a = max(c.a, lag);
  if (a < 0.004) discard;
  vec3 full = c.rgb / max(c.a, 0.01);
  float line = inked(c), px = fwidth(vBody.y);
  // Plate by plate from below, each laid on from its own foot up, and the last one as far as the brush has come: ragged.
  vec3 order = uOrdered ? texture(uOrder, vUv).rgb : vec3(vBody.y / uSize.y, vBody.y / uSize.y, 0.2);
  float first = order.g - order.b * 0.25, soft = clamp(fwidth(order.r), 0.0005, 0.006);
  vec2 along = vec2(vBody.x * 0.9 + vBody.y * 0.44, vBody.y * 0.9 - vBody.x * 0.44);
  float ragged = order.b * 0.25 * (0.42 * (noise(along * vec2(9.0, 46.0)) - 0.5) + 0.2 * (noise(along * vec2(30.0, 150.0)) - 0.5));
  // Scraped off, it leaves its lines in the leaf, faint, for as long as anybody is there to see it.
  float gone = scraped(uDone.y - 1.0), trace = 0.3 * gone;
  if (uSketch == 3 ? texture(uOrder, vUv).r > 0.5 : uSketch > 0) { float ink = pen(vUv), k = c.a * uTone.z * mix(1.0, ink * trace, gone); o = vec4(mix(mix(leaf(), INK, ink), INK, gone), 1.0) * k; return; }
  float laid = upTo(uDone.x, order, first, soft, ragged), dry = upTo(uHard.x, order, first, soft, ragged), gilt = upTo(uHard.y, order, first, soft, ragged), would = uHard.z > uDone.x ? upTo(uHard.z, order, first, soft, ragged) : 0.0;
  float drawn = uDrawn >= 0.995 || order.g <= uDrawn + 0.004 ? 1.0 : 0.0;
  // A new shell: the blue let down with white and laid thin on the vellum, its edges drawn and not yet gold.
  vec3 pale = vec3(0.0), under = leaf(); float gold = 0.0;
  if (min(dry, gilt) < 1.0 || would > laid) {
    vec3 own = uLag == vec2(0.0) ? full : plain(c);
    gold = smoothstep(0.4, 0.54, (own.r - own.b) / max(own.r, 0.05)) * smoothstep(0.42, 0.55, light(c));
    float shell = smoothstep(-0.03, 0.05, own.b - own.r);
    bool other = uLight != vec3(0.0);
    pale = mix(mix(other ? uThin * ${THIN.toFixed(2)} : vec3(0.4, 0.55, 0.79), other ? uThin : vec3(0.71, 0.81, 0.92), smoothstep(0.12, 0.5, dot(own, vec3(0.3, 0.5, 0.2)))), vec3(0.93, 0.68, 0.58), uRed);
    // Her face and her hair have no shell: they are let down in their own colour.
    pale = mix(mix(own, under, 0.5), mix(mix(pale, under, 0.16 + 0.22 * noise(along * vec2(5.0, 22.0))), INK, 0.85 * max(pen(vUv), 0.6 * gold)), max(gold, shell));
  }
  if (uFell.y > uFell.x) {
    // What has come off her: the plates that had their colour a moment ago, crumbling as they fall.
    if (c.a < 0.1 || order.g <= uFell.x + 0.004 || order.r > uFell.y || noise(vBody * 26.0) * 0.75 + noise(vBody * 9.0) * 0.35 < uFell.z * 1.15) discard;
    o = vec4(dry < 0.5 ? pale : worn(full), 1.0);
    return;
  }
  // Struck, it jumps as one piece, and its contour comes after it.
  if (line > 0.02 && (lag > 0.0 || uLag != vec2(0.0) || drawn < 1.0)) full = mix(plain(c), full, uLag == vec2(0.0) ? drawn : 0.0);
  full = worn(full);
  if (min(dry, gilt) < 1.0 || would > laid) {
    full = mix(pale, mix(full, mix(full, uLight == vec3(0.0) ? vec3(0.16, 0.2, 0.42) : uDark, gold), 1.0 - gilt), dry * laid);
    if (would > laid) { full = mix(under, pale, 0.62); laid = max(laid, would); }
  }
  vec3 skin = under, draft = mix(skin, INK, pen(vUv) * (1.0 - 0.45 * step(0.001, uDone.y)));
  float n = uState.y * smoothstep(0.3, 0.4, vBody.x / uSize.x + (noise(vBody * 20.0) - 0.5) * 0.1);
  full = mix(full, vec3(dot(full, vec3(0.32, 0.5, 0.18))) * 1.05 + 0.03, n * 0.92);
  if (uState.x > 0.0) {
    // The paint has cracked: a net of thin lines with the vellum in them, closer in some places than in others.
    vec2 p = vBody * 11.0, i = floor(p), f = p - i; float d1 = 9.0, d2 = 9.0;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); float d = length(g + 0.85 * vec2(hash(i + g), hash(i + g + 31.0)) - f); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
    float wide = 0.02 + 0.075 * smoothstep(0.42, 0.75, noise(vBody * 4.0 + 9.0));
    full = mix(full, skin, smoothstep(wide, wide * 0.5, d2 - d1));
  }
  if (uState.z > 0.0) {
    // It runs from it, and dries.
    for (int j = 0; j < 4; j++) {
      float f = float(j), x = (hash(vec2(f, 2.0)) - 0.5) * 0.9 * uSize.x, top = uSize.y * (0.72 - 0.13 * f), k = fract(uDone.w / 2600.0 + hash(vec2(f, 4.0))), low = top - 0.3 * uSize.y * smoothstep(0.0, 0.8, k);
      float w = 0.008 + 0.004 * hash(vec2(f, 6.0)), here = abs(vBody.x - x - 0.006 * sin(vBody.y * 40.0));
      float run = step(low, vBody.y) * step(vBody.y, top) * smoothstep(w + px, w, here), drop = smoothstep(0.017 + px, 0.017, length((vBody - vec2(x, low)) * vec2(1.0, 0.8)));
      full = mix(full, vec3(0.36, 0.47, 0.16), max(run, drop) * (1.0 - smoothstep(0.86, 1.0, k)));
    }
  }
  full *= mix(1.0, 0.9, uTone.y);
  if (uScars[0].z > 0.0) {
    // The drawing under it holds: its contour stays, and thin paint in the grain of the vellum.
    float off = scarred() * (1.0 - 0.85 * line);
    full = mix(full, mix(mix(skin, INK, 0.55 * pen(vUv)), full, 0.1), off);
  }
  vec3 col = mix(draft, full, laid * (1.0 - scraped(uDone.y) * (1.0 - alive())));
  col = mix(mix(col, LINE, lag * laid), skin, uPale);
  col = mix(col, INK, 1.0 - smoothstep(0.006, 0.006 + px, vBody.y - sand));
  a *= uTone.z * mix(1.0, pen(vUv) * trace, gone);
  o = vec4(mix(col, INK, gone) * a, a);
}`;

const BIT_V = `#version 300 es
precision highp float;
layout(location=0) in vec2 at; layout(location=1) in vec2 uv; layout(location=2) in vec4 ink;
uniform vec2 uPage; uniform vec4 uTable; uniform vec3 uPunch;
out vec2 vUv; out vec4 vInk;
void main() {
  vUv = uv; vInk = ink;
  vec2 p = (at - uPunch.xy) * (1.0 + uPunch.z) + uPunch.xy + uTable.xy;
  gl_Position = vec4(p.x / uPage.x * 2.0 - 1.0, 1.0 - p.y / uPage.y * 2.0, 0.0, 1.0);
}`;
const BIT = `#version 300 es
precision mediump float;
in vec2 vUv; in vec4 vInk; uniform sampler2D uTex; uniform bool uPlain; out vec4 o;
${DYED}
void main() { if (uPlain) { o = vec4(vInk.rgb * vInk.a, vInk.a); return; } vec4 c = texture(uTex, vUv); c.rgb = dyed(c.rgb / max(c.a, 0.01)) * c.a; o = vec4(c.rgb * vInk.rgb, c.a) * vInk.a; }`;

type Program = { readonly p: WebGLProgram; readonly u: (name: string) => WebGLUniformLocation | null };
type Tex = { readonly t: WebGLTexture; ready: boolean };
const DEAD = new Float32Array(16);
const BIT_FLOATS = 8;
const BITS_MOST = 6000;

export type Ground = { readonly pic: string; readonly x: number; readonly y: number; readonly w: number; readonly h: number; /** Where the picture begins under its border. */ readonly top: number; /** And where it begins and ends across the page. */ readonly sides: readonly [number, number]; };
export type Painter = {
  /** The page's size in design px, and the buffer's pixels for each of them; of a leaf besides how much of it is above the stage, and its first ruled line under the miniature. */
  size(w: number, h: number, per: number, head?: number, ruled?: number): void;
  draw(seen: Seen, ground: Ground, t: number): void;
  /** The shell she is in from now on: her own blue (null), or the colours of another. */
  dye(dye: Dye | null): void;
  /** Have a picture ready before it is asked for. */
  want(pic: string): void;
  /** Whether it is here to be painted with. */
  has(pic: string): boolean;
  /** Whether every picture asked for is in. */
  ready(): Promise<void>;
  /** Keeps no picture but these: the beasts of the last fight go when another begins. */
  keeps(those: (pic: string) => boolean): void;
  /** Triangles and pictures of the last frame, for whoever counts the work. */
  work(): { readonly draws: number; readonly triangles: number; readonly pixels: number };
  destroy(): void;
};

export function painter(canvas: HTMLCanvasElement, again: () => void): Painter {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (gl === null) throw new Error("no WebGL2");
  let page = { w: 1, h: 1, head: 0, ruled: 0 }, per = 1, dead = false, dye: Dye | null = null;
  const NONE = [0, 0, 0] as const;
  /** What a picture is dyed with: only hers are. */
  const dyes = (p: Program, pic: string | null): void => { const on = pic !== null && isHers(pic) ? dye : null; gl!.uniform3fv(p.u("uDark"), on?.dark ?? NONE); gl!.uniform3fv(p.u("uLight"), on?.light ?? NONE); gl!.uniform3fv(p.u("uThin"), on?.thin ?? NONE); };
  const texes = new Map<string, Tex>();
  const waits = new Set<Promise<void>>();
  let count = { draws: 0, triangles: 0, pixels: 0 };
  let kit: ReturnType<typeof build>;

  function program(v: string, f: string): Program {
    const p = gl!.createProgram()!;
    for (const [type, src] of [[gl!.VERTEX_SHADER, v], [gl!.FRAGMENT_SHADER, f]] as const) {
      const s = gl!.createShader(type)!;
      gl!.shaderSource(s, src);
      gl!.compileShader(s);
      if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS) && !gl!.isContextLost()) throw new Error(gl!.getShaderInfoLog(s) ?? "shader");
      gl!.attachShader(p, s);
    }
    gl!.linkProgram(p);
    if (!gl!.getProgramParameter(p, gl!.LINK_STATUS) && !gl!.isContextLost()) throw new Error(gl!.getProgramInfoLog(p) ?? "program");
    const at = new Map<string, WebGLUniformLocation | null>();
    return { p, u: (name) => { if (!at.has(name)) at.set(name, gl!.getUniformLocation(p, name)); return at.get(name)!; } };
  }

  function build() {
    const g = gl!;
    const figure = program(BEND, TEMPERA), bit = program(BIT_V, BIT);
    const grid = g.createVertexArray()!;
    g.bindVertexArray(grid);
    const pts = new Float32Array((COLS + 1) * (ROWS + 1) * 2), idx = new Uint16Array(COLS * ROWS * 6);
    for (let r = 0, i = 0; r <= ROWS; r++) for (let c = 0; c <= COLS; c++) { pts[i++] = c / COLS; pts[i++] = r / ROWS; }
    for (let r = 0, i = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const a = r * (COLS + 1) + c, b = a + COLS + 1;
      idx.set([a, a + 1, b, b, a + 1, b + 1], i);
      i += 6;
    }
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, pts, g.STATIC_DRAW);
    g.enableVertexAttribArray(0);
    g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ELEMENT_ARRAY_BUFFER, idx, g.STATIC_DRAW);
    const bits = g.createVertexArray()!, bitsAt = g.createBuffer()!;
    g.bindVertexArray(bits);
    g.bindBuffer(g.ARRAY_BUFFER, bitsAt);
    g.bufferData(g.ARRAY_BUFFER, BITS_MOST * 3 * BIT_FLOATS * 4, g.DYNAMIC_DRAW);
    for (const [i, n, from] of [[0, 2, 0], [1, 2, 2], [2, 4, 4]] as const) {
      g.enableVertexAttribArray(i);
      g.vertexAttribPointer(i, n, g.FLOAT, false, BIT_FLOATS * 4, from * 4);
    }
    g.bindVertexArray(null);
    g.enable(g.BLEND);
    g.disable(g.DEPTH_TEST);
    return { figure, bit, grid, bits, bitsAt };
  }
  kit = build();

  function upload(tex: Tex, src: TexImageSource): void {
    const g = gl!;
    g.bindTexture(g.TEXTURE_2D, tex.t);
    // A sheet is unpacked with its colours multiplied already (fetched.ts).
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !(src instanceof ImageBitmap));
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    tex.ready = true;
  }
  function textured(named: string): Tex {
    // Without her arm she is painted in the same order, drawn with the same lines, and strikes with the same claw.
    const pic = named.replace("-short#", "#"), had = texes.get(pic);
    if (had !== undefined) return had;
    const tex: Tex = { t: gl!.createTexture()!, ready: false };
    texes.set(pic, tex);
    // `<name>#<n>`: the nth of what turns on a pin; `<name>#order`: in what order it is painted.
    const [name, part] = pic.split("#") as [string, string?], whole = PICTURES[name], url = pic === "leaf" ? MANNER.book.vellum.url : part === undefined ? whole?.url : part === "order" ? whole?.order : part === "pen" ? whole?.pen : whole?.arm?.[Number(part)]?.url;
    if (url === undefined) {
      if (!pic.startsWith("ground/")) upload(tex, standIn(pic).canvas);
      return tex;
    }
    // On a slow line its small copy is painted with until it is here: the one the page was opened with (pages/title.tsx), or the build's.
    // One that comes at once is not painted twice.
    const still = stillOf(url, 0), small: Promise<TexImageSource | null> = still !== null ? imageOf(still).decode().then(() => imageOf(still)) : new Promise((late) => setTimeout(late, SLOW_MS)).then(() => (tex.ready || dead ? null : smallComes(url)));
    void small.then((copy) => {
      if (copy === null || tex.ready || dead || texes.get(pic) !== tex || gl!.isContextLost()) return;
      upload(tex, copy);
      again();
    }, () => undefined);
    const wait: Promise<void> = sheetOf(url).catch(() => imageOf(url).decode().then(() => imageOf(url))).then((sheet) => {
      if (dead || texes.get(pic) !== tex || gl!.isContextLost()) return;
      upload(tex, sheet);
      if (sheet instanceof ImageBitmap) sheet.close();
      if (pic === "leaf") for (const k of [gl!.TEXTURE_WRAP_S, gl!.TEXTURE_WRAP_T]) gl!.texParameteri(gl!.TEXTURE_2D, k, gl!.REPEAT);
      again();
    }).catch(() => undefined).finally(() => waits.delete(wait));
    waits.add(wait);
    return tex;
  }

  /** A picture with all it is painted with. Drawn before the last of it is here, it stood there black (2026-12-23, a cold page). */
  function whole(pic: string): boolean {
    const p = PICTURES[pic];
    return [pic, "leaf", ...(p?.order === undefined ? [] : [`${pic}#order`]), ...(p?.pen === undefined ? [] : [`${pic}#pen`]), ...(p?.arm ?? []).map((_, i) => `${pic}#${i}`)].map(textured).every((t) => t.ready);
  }

  // The browser gives its graphics back empty: everything is made again.
  const restored = (): void => { texes.clear(); kit = build(); size(page.w, page.h, per, page.head, page.ruled); };
  const lost = (e: Event): void => e.preventDefault();
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", restored);

  function size(w: number, h: number, p: number, head = 0, ruled = 0): void {
    page = { w, h, head, ruled };
    per = p;
    const bw = Math.max(2, Math.round(w * p)), bh = Math.max(2, Math.round(h * p));
    if (canvas.width !== bw) canvas.width = bw;
    if (canvas.height !== bh) canvas.height = bh;
  }

  // ---- the small shapes: runs of one picture (or none), in the order they are laid ----
  const data = new Float32Array(BITS_MOST * 3 * BIT_FLOATS);
  let used = 0;
  let runs: { pic: string | null; from: number; n: number }[] = [];
  function put(pic: string | null, pts: readonly number[], uvs: readonly number[] | null, ink: Ink): void {
    const n = pts.length / 2;
    if (used + (n - 2) * 3 > BITS_MOST * 3) return;
    let run = runs[runs.length - 1];
    if (run === undefined || run.pic !== pic) runs.push((run = { pic, from: used, n: 0 }));
    for (let i = 1; i < n - 1; i++) for (const j of [0, i, i + 1]) {
      const o = used * BIT_FLOATS;
      data[o] = pts[j * 2]!; data[o + 1] = pts[j * 2 + 1]!;
      data[o + 2] = uvs === null ? 0 : uvs[j * 2]!; data[o + 3] = uvs === null ? 0 : uvs[j * 2 + 1]!;
      data[o + 4] = ink[0]; data[o + 5] = ink[1]; data[o + 6] = ink[2]; data[o + 7] = ink[3];
      used += 1;
      run.n += 1;
    }
  }
  const sink: Sink = { poly: (pts, ink) => put(null, pts, null, ink === LET_DOWN ? letDown(dye) ?? ink : ink), piece: (pic, pts, uvs, k) => put(pic, pts, uvs, [k, k, k, 1]) };

  function table(p: Program, seen: Seen): void {
    gl!.uniform2f(p.u("uPage"), page.w, page.h);
    gl!.uniform4f(p.u("uTable"), seen.shove.x, seen.shove.y, 0, 0);
    gl!.uniform3f(p.u("uPunch"), seen.shove.cx, seen.shove.cy, seen.shove.near);
  }
  const scars = new Float32Array(24);
  /** Where a foe's paint is scraped off, and how large each place is by now. */
  function scarsOf(l: Look, wide: number): Float32Array {
    scars.fill(0);
    if (l.lost !== undefined && l.lost > SCARS[0]) placesOf(l.pic).forEach(([u, v, r], i) => {
      const grown = clamp((l.lost! - SCARS[i]!) / 0.16);
      if (grown > 0) scars.set([u, v, Math.min(0.13, r * wide) * (0.6 + 0.5 * grown), ((i * 0.37 + u * 5.3) % 1) + 0.001], i * 4);
    });
    return scars;
  }
  /** What a leaf's figure has besides: how far it is finished, and what has been done to its paint. */
  function made(l: Look, t: number): void {
    const g = gl!, p = kit.figure, def = PICTURES[l.pic] ?? standIn(l.pic), m = l.made ?? WHOLE, wide = (def.tall * def.w) / def.h, way = l.turned === true ? -l.face : l.face;
    const order = PICTURES[l.pic]?.order === undefined ? null : textured(`${l.pic}#order`), pen = PICTURES[l.pic]?.pen === undefined ? null : textured(`${l.pic}#pen`), skin = textured("leaf");
    g.uniform4f(p.u("uDone"), m.done, m.scraped, m.dice, t % 100000);
    g.uniform1f(p.u("uDrawn"), m.drawn);
    g.uniform3f(p.u("uFell"), m.fell?.[0] ?? 0, m.fell?.[1] ?? 0, m.fell?.[2] ?? 0);
    g.uniform1i(p.u("uOrder"), 1);
    g.uniform1i(p.u("uOrdered"), order?.ready === true ? 1 : 0);
    g.activeTexture(g.TEXTURE1);
    g.bindTexture(g.TEXTURE_2D, order?.t ?? null);
    g.uniform1i(p.u("uPen"), 2);
    g.uniform1i(p.u("uPenned"), pen?.ready === true ? 1 : 0);
    g.uniform1i(p.u("uSketch"), l.pic.startsWith("hero/soft") ? 1 : l.pic === "hero/out" || l.pic === "hero/free" ? 3 : LEAVES[l.pic] === undefined ? 2 : 0);
    g.activeTexture(g.TEXTURE2);
    g.bindTexture(g.TEXTURE_2D, pen?.t ?? null);
    g.uniform1i(p.u("uVellum"), 3);
    g.activeTexture(g.TEXTURE3);
    g.bindTexture(g.TEXTURE_2D, skin.t);
    g.uniform4f(p.u("uLeaf"), 0, page.head * per, per, canvas.height);
    g.uniform2f(p.u("uRule"), page.ruled, MANNER.book.vellum.px);
    g.activeTexture(g.TEXTURE0);
    g.uniform2f(p.u("uLag"), (m.lag[0] * way) / wide, -m.lag[1] / def.tall);
    g.uniform2f(p.u("uSize"), wide, def.tall);
    g.uniform1f(p.u("uRed"), l.red ?? 0);
    dyes(p, l.pic);
    g.uniform1f(p.u("uSunk"), l.sunk ?? 0);
    g.uniform3f(p.u("uHard"), m.hard[0], m.hard[1], m.would);
    g.uniform4fv(p.u("uScars[0]"), scarsOf(l, wide));
    g.uniform2fv(p.u("uAlive[0]"), l.alive === undefined ? DEAD : l.alive.flat());
    g.uniform3f(p.u("uState"), m.cracked ? 1 : 0, m.numb ? 1 : 0, m.leaking ? 1 : 0);
  }
  function mesh(p: Program, l: Look, t: number, pad = PAD): void {
    const g = gl!, def = PICTURES[l.pic] ?? standIn(l.pic), s = l.s, high = def.tall, wide = (def.tall * def.w) / def.h;
    g.uniform4f(p.u("uPlace"), l.x, l.y, l.tall, l.face);
    g.uniform4f(p.u("uPic"), l.turned === true ? -wide : wide, high, def.foot[0], def.foot[1]);
    g.uniform4f(p.u("uMove"), s.x, s.y, s.sx, s.sy);
    g.uniform4f(p.u("uTurn"), s.lean, s.bend, s.rot, s.about);
    g.uniform4f(p.u("uFront"), s.reach, s.rear, s.breath, s.shake);
    g.uniform3f(p.u("uMore"), l.swing, s.sink, t % 100000);
    const w = l.wings;
    g.uniform4f(p.u("uWing"), w?.hung[0] ?? 0, w?.hung[1] ?? 0, w === undefined ? 0 : 1, Math.floor(t / 34) % 2 === 0 ? 1 : -1);
    g.uniform1f(p.u("uPad"), pad);
    g.uniform4f(p.u("uPin"), 0, 0, 0, 0);
    g.drawElements(g.TRIANGLES, COLS * ROWS * 6, g.UNSIGNED_SHORT, 0);
    count.draws += 1;
    count.triangles += COLS * ROWS * 2;
    count.pixels += wide * high * l.tall * l.tall * per * per;
  }

  function lies(seen: Seen, t: number, fallen: boolean): void {
    used = 0;
    runs = [];
    for (const b of seen.bursts) if ((b.lies === true && t - b.t > 900) === fallen) lay(b as Burst, t, sink);
    if (used === 0) return;
    const g = gl!, p = kit.bit;
    g.useProgram(p.p);
    table(p, seen);
    g.uniform1i(p.u("uTex"), 0);
    g.bindVertexArray(kit.bits);
    g.bindBuffer(g.ARRAY_BUFFER, kit.bitsAt);
    g.bufferSubData(g.ARRAY_BUFFER, 0, data.subarray(0, used * BIT_FLOATS));
    for (const r of runs) {
      const tex = r.pic === null ? null : textured(r.pic);
      if (tex !== null && !tex.ready) continue;
      g.uniform1i(p.u("uPlain"), tex === null ? 1 : 0);
      dyes(p, r.pic);
      if (tex !== null) g.bindTexture(g.TEXTURE_2D, tex.t);
      g.drawArrays(g.TRIANGLES, r.from, r.n);
      count.draws += 1;
      count.triangles += r.n / 3;
    }
  }

  function draw(seen: Seen, ground: Ground, t: number): void {
    const g = gl!;
    if (g.isContextLost()) return;
    count = { draws: 0, triangles: 0, pixels: 0 };
    g.activeTexture(g.TEXTURE0);
    g.viewport(0, 0, canvas.width, canvas.height);
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT);
    g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    lies(seen, t, true);
    everybody(seen, t, ground);
  }

  function everybody(seen: Seen, t: number, ground: Ground): void {
    const g = gl!;
    // From the back.
    g.useProgram(kit.figure.p);
    table(kit.figure, seen);
    g.uniform1i(kit.figure.u("uTex"), 0);
    g.bindVertexArray(kit.grid);
    /** It, and over it whatever turns on a pin, each with its share of the turn. */
    const pieces = (l: Look, pad = 0): void => {
      const def = PICTURES[l.pic] ?? standIn(l.pic);
      g.bindTexture(g.TEXTURE_2D, textured(l.pic).t);
      mesh(kit.figure, l, t, pad);
      const arms = PICTURES[l.pic]?.arm ?? [], wide = (def.tall * def.w) / def.h;
      const pins = arms.map((a) => ({ x: (a.pin[0] - def.foot[0]) * wide * (l.turned === true ? -l.face : l.face), y: (def.foot[1] - a.pin[1]) * def.tall, on: a.on }));
      const at = l.arm?.turns === undefined ? arms.map((a) => ({ turn: (l.arm?.turn ?? 0) * a.share, large: 1 + ((l.arm?.large ?? 1) - 1) * a.share, x: 0, y: 0 })) : onPins(l.arm.turns, pins);
      for (const i of arms.keys()) {
        const limb = textured(`${l.pic}#${i}`);
        if (!limb.ready) continue;
        g.bindTexture(g.TEXTURE_2D, limb.t);
        g.uniform4f(kit.figure.u("uPin"), pins[i]!.x, pins[i]!.y, at[i]!.turn, at[i]!.large);
        g.uniform2f(kit.figure.u("uOut"), at[i]!.x, at[i]!.y);
        g.drawElements(g.TRIANGLES, COLS * ROWS * 6, g.UNSIGNED_SHORT, 0);
        count.draws += 1;
      }
    };
    for (const l of seen.looks) {
      const tex = textured(l.pic);
      if (!whole(l.pic) || (l.inside === true && l.aim === undefined)) continue;
      const def = PICTURES[l.pic] ?? standIn(l.pic);
      g.bindTexture(g.TEXTURE_2D, tex.t);
      g.uniform4f(kit.figure.u("uTone"), l.flash, l.dark, 1, l.s.sink > 0 ? 1 : 0);
      g.uniform1f(kit.figure.u("uPale"), l.pale ?? 0);
      g.uniform1f(kit.figure.u("uLid"), l.hung === true ? ground.top : -100000);
      if (l.wings !== undefined) g.uniform4f(kit.figure.u("uEdge"), ...l.wings.low);
      // Who is walking on comes out from behind the border.
      if (l.comes !== undefined) {
        const [from, to] = ground.sides, out = 400 * l.comes ** 6;
        g.enable(g.SCISSOR_TEST);
        g.scissor(Math.round((from - out) * per), 0, Math.round((to - from + 2 * out) * per), canvas.height);
      }
      made(l, t);
      if (l.aim !== undefined) {
        // Dark without and light within, so that it is seen on the gold, on the green, and round a pale beast.
        for (const [ink, px] of l.aim === 2 ? [[AIMS.edge, 8], [AIMS.over, 6]] as const : [[AIMS.edge, 5], [AIMS.can, 3.5]] as const) {
          g.uniform4f(kit.figure.u("uAim"), ink[0], ink[1], ink[2], px / l.tall);
          pieces(l, 0.36);
        }
      } else if (spared(l)) {
        g.uniform4f(kit.figure.u("uAim"), 0, 0, 0, -SPARED[ground.w < 1000 ? 1 : 0] / l.tall);
        pieces(l);
      }
      g.uniform4f(kit.figure.u("uAim"), 0, 0, 0, 0);
      pieces(l);
      if (l.comes !== undefined) g.disable(g.SCISSOR_TEST);
    }
    lies(seen, t, false);
    g.bindVertexArray(null);
  }

  return {
    size, draw,
    dye: (to) => { dye = to; },
    want: (pic) => void whole(pic),
    has: whole,
    ready: async () => { while (waits.size > 0) await Promise.all(waits); },
    keeps: (those) => { for (const [pic, tex] of texes) if (pic !== "leaf" && !those(pic.split("#")[0]!)) { gl.deleteTexture(tex.t); texes.delete(pic); } },
    work: () => count,
    destroy: () => {
      dead = true;
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
