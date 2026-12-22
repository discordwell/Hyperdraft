import re, sys, pathlib
out = pathlib.Path('~/wt/cats/frontend/src/table/games/cats/paint'); out.mkdir(parents=True, exist_ok=True)
NUM = r'-?[\w.]+(?: [-+*/] [\w.()]+)*'
def collapse(s):
    # arrays of pairs of numbers, and arrays of those, on lines filled to 150
    pat = re.compile(r'\[\n((?:\s*\[[^\[\]\n]*\],?\n)+)\s*\]')
    def f(m):
        items = [x.strip().rstrip(',') for x in m.group(1).strip().split('\n')]
        start = s.rfind('\n', 0, m.start()) + 1
        ind = re.match(r'\s*', s[start:]).group(0)
        lines, cur = [], ''
        for it in items:
            if len(cur) + len(it) + 2 > 150 - len(ind) - 4: lines.append(cur); cur = ''
            cur += (', ' if cur else '') + it
        lines.append(cur)
        if len(lines) == 1 and len(cur) < 135: return '[' + cur + ']'
        return '[\n' + ''.join(f'{ind}  {l},\n' for l in lines) + ind + ']'
    s = pat.sub(f, s)
    # calls whose arguments now fit on a line
    pat2 = re.compile(r'(\w[\w.]*)\(\n((?:\s*[^\n{}]*,\n)+)\s*\);')
    def h(m):
        args = ' '.join(x.strip() for x in m.group(2).strip().split('\n')).rstrip(',')
        one = f'{m.group(1)}({args});'
        return one if len(one) < 140 else m.group(0)
    return pat2.sub(h, s)
def sub(s, pairs):
    for a, b in pairs:
        n = s.count(a)
        if n != 1: print('!!', n, a[:80])
        s = s.replace(a, b)
    return s
src = {f: collapse(pathlib.Path(f'out/{f}.js').read_text()) for f in ('util', 'cats', 'room')}

# ---- tools.ts
u = src['util']
u = sub(u, [
 ("// ── small tools: chance, curves, paint ─────────────────────────────────────\nconst TAU = Math.PI * 2,\n  lerp = (a, b, t) => a + (b - a) * t,\n  clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));\nconst ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2),\n  easeOut = (t) => 1 - (1 - t) ** 3;\nconst backOut = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;\n",
  """/** Small tools for everything that is painted: chance, curves, fur, a brush over flat colour, and numbers from a flat brush. */
export type Pt = number[];
export type Poly = Pt[];
export type Sheet = HTMLCanvasElement;
export type Brush = CanvasRenderingContext2D;
export type Rand = () => number;
export type Box = readonly number[]; // x, y, width, height

export const TAU = Math.PI * 2;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
"""),
 ("function rng(seed)", "/** The same numbers every time for the same seed: a cat keeps its hairs. */\nexport function rng(seed: string | number): Rand"),
 ("const hex = (c)", "export const hex = (c: string)"),
 ("const mix = (a, b, t)", "export const mix = (a: string, b: string, t: number)"),
 ("const rgba = (c, a)", "export const rgba = (c: string, a: number)"),
 ("const lum = (c)", "export const lum = (c: string)"),
 ("function canvas(w, h) {\n  const c = document.createElement('canvas');\n  c.width = Math.max(1, Math.ceil(w));\n  c.height = Math.max(1, Math.ceil(h));\n  return c;\n}",
  """/** A sheet to paint on. In a worker there is no page to make one: both kinds are painted on alike. */
export function canvas(w: number, h: number): Sheet {
  const wide = Math.max(1, Math.ceil(w));
  const high = Math.max(1, Math.ceil(h));
  if (typeof document === 'undefined') return new OffscreenCanvas(wide, high) as unknown as Sheet;
  const c = document.createElement('canvas');
  c.width = wide;
  c.height = high;
  return c;
}
export const brushOf = (c: Sheet): Brush => c.getContext('2d')!;"""),
 ("// a smooth curve through points; closed for a shape\nfunction curve(p, closed = true, n = 7) {\n  const out = [],", "/** A smooth curve through points; closed for a shape. */\nexport function curve(p: Poly, closed = true, n = 7): Poly {\n  const out: Poly = [],"),
 ("at = (i) =>", "at = (i: number) =>"),
 ("const mirror = (half) =>", "export const mirror = (half: Poly): Poly =>"),
 ("function pathOf(poly, close = true)", "export function pathOf(poly: Poly, close = true)"),
 ("function resample(poly, step, closed = true) {\n  const out = [];", "export function resample(poly: Poly, step: number, closed = true): Poly {\n  const out: Poly = [];"),
 ("const area = (p) =>", "const area = (p: Poly) =>"),
 ("// an edge of fur: tufts that lean along the outline\nfunction furry(poly, amp, per, R, lean = 0.8, where = null) {", "/** An edge of fur: tufts that lean along the outline. */\nexport function furry(poly: Poly, amp: number, per: number, R: Rand, lean = 0.8, where: ((x: number, y: number) => number) | null = null): Poly {"),
 ("    N = p.length,\n    out = [];\n  let left", "    N = p.length,\n    out: Poly = [];\n  let left"),
 ("// a limb: a centre line with a width that changes, round at the end\nfunction limb(pts, w, n = 8) {", "/** A limb: a centre line (`mid`) with a width that changes, round at the end. */\nexport function limb(pts: Poly, w: number[] | ((t: number) => number), n = 8): Poly & { mid: Poly } {"),
 ("    L = [],\n    R = [],\n    W = (t) =>", "    L: Poly = [],\n    R: Poly = [],\n    W = (t: number) =>"),
 ("    r = W(1) / 2,\n    cap = [];", "    r = W(1) / 2,\n    cap: Poly = [];"),
 ("    r0 = W(0) / 2,\n    cap0 = [];", "    r0 = W(0) / 2,\n    cap0: Poly = [];"),
 ("  const poly = [...L, ...cap, ...R.reverse(), ...cap0];\n  poly.mid = c;\n  return poly;", "  return Object.assign([...L, ...cap, ...R.reverse(), ...cap0], { mid: c });"),
 ("const ell = (x, y, a, b, rot = 0, n = 28) =>", "export const ell = (x: number, y: number, a: number, b: number, rot = 0, n = 28): Poly =>"),
 ("// a brush: rows of bristle, used over a flat colour so that it looks laid on by hand\nconst BRISTLE = (() => {", "// A brush: rows of bristle, used over a flat colour so that it looks laid on by hand.\nlet bristle: Sheet | null = null;\nfunction bristles(): Sheet {\n  if (bristle) return bristle;"),
 ("    g = c.getContext('2d'),\n    R = rng(7),", "    g = brushOf(c),\n    R = rng(7),"),
 ("  const row = [];\n  let v = 0;", "  const row: number[] = [];\n  let v = 0;"),
 ("    S = (x, y) => {", "    S = (x: number, y: number) => {"),
 ("q = (a, b) => slow", "q = (a: number, b: number) => slow"),
 ("  g.putImageData(d, 0, 0);\n  return c;\n})();", "  g.putImageData(d, 0, 0);\n  return (bristle = c);\n}"),
 ("function brushed(g, path, amount = 0.35, ang = 0, scale = 1, mode = 'soft-light') {", "export function brushed(g: Brush, path: Path2D | null, amount = 0.35, ang = 0, scale = 1, mode: GlobalCompositeOperation = 'soft-light') {"),
 ("g.createPattern(BRISTLE, 'repeat');", "g.createPattern(bristles(), 'repeat')!;"),
 ("  path ? g.fill(path) : g.fillRect(-4000, -4000, 9000, 9000);", "  if (path) g.fill(path);\n  else g.fillRect(-4000, -4000, 9000, 9000);"),
 ("// flat colour, then a few strokes of its neighbours, then the bristle\nfunction gouache(g, path, col, o = {}) {", """export interface Strokes {
  ang?: number;
  tex?: number;
  near?: string[];
  n?: number;
  box?: Box | null;
  R?: Rand;
  w?: number;
  len?: number;
  a?: number;
  scale?: number;
}
/** Flat colour, then a few strokes of its neighbours, then the bristle. */
export function gouache(g: Brush, path: Path2D, col: string, o: Strokes = {}) {"""),
 ("// ── numbers, painted with a flat brush ─────────────────────────────────────\nconst GLYPH = (() => {", "// ---- numbers, painted with a flat brush\nlet glyphs: Record<string, { w: number; p: Path2D }> | null = null;\nfunction glyphsOf() {\n  if (glyphs) return glyphs;"),
 ("  const l = (...p) =>", "  const l = (...p: Poly) =>"),
 ("    s = (...p) => {\n      const o = [];", "    s = (...p: Poly) => {\n      const o: Poly = [];"),
 ("  const D = {", "  const D: Record<string, [number, ...Poly[]]> = {"),
 ("  const out = {};\n  for (const k in D)", "  const out: Record<string, { w: number; p: Path2D }> = {};\n  for (const k in D)"),
 ("  return out;\n})();", "  return (glyphs = out);\n}"),
 ("const numW = (s, h) => ([...String(s)].reduce((n, c) => n + (GLYPH[c]?.w || 30), 0) * h) / 100;", "export const numW = (s: string | number, h: number) => ([...String(s)].reduce((n, c) => n + (glyphsOf()[c]?.w || 30), 0) * h) / 100;"),
 ("function num(g, s, x, y, h, fill, align = 0.5) {\n  s = String(s)", "export function num(g: Brush, value: string | number, x: number, y: number, h: number, fill: string, align = 0.5) {\n  const s = String(value)"),
 ("const q = GLYPH[c];", "const q = glyphsOf()[c];"),
])
(out/'tools.ts').write_text(u)

# ---- cats
c = src['cats']
i_scr = c.index('const SCR ='); i_pose = c.index('// ── poses.'); i_headbox = c.index('const HEADBOX'); i_spr = c.index('// ── a finished cat, kept')
data, brushwork, poses, body, rest = c[:i_scr], c[i_scr:i_pose], c[i_pose:i_headbox], c[i_headbox:i_spr], c[i_spr:]
pathlib.Path('out/coats.part.ts').write_text(data)
pathlib.Path('out/finished.part.js').write_text(rest)
poses = sub(poses, [("const POSE = {", "export const POSE = {")]) if poses.count("const POSE = {")==1 else poses
poses = re.sub(r'^    body\(B\) \{', '    body(B: Limbs) {', poses, flags=re.M)
poses = re.sub(r'^// ── poses.*\n(//.*\n)*', '', poses)
poses = '''/**
 * Ten ways to lie, sit and leap. The origin is on the ground under the cat, up is minus, and a sitting cat is about 100
 * high (110 with its ears). `body` draws it with a few limbs; the head and the tail are separate sheets, so that they can move.
 */
import type { Box, Poly } from './tools';

export interface Marks {
  bib?: Poly | null;
  belly?: Poly | null;
  stripes?: Poly[];
  swirl?: number[];
  badge?: number[];
}
/** What a pose is drawn with. `front`: it lies over the body. `air`: the pads of the paw are seen. */
export interface Limbs {
  body: (outline: Poly, marks: Marks) => void;
  leg: (line: Poly, width: number[], front?: number, air?: number) => void;
  paw: (x: number, y: number, a: number, b: number) => void;
  line: (line: Poly, width: number) => void;
}
export interface Pose {
  box: Box;
  /** Where the head sits: x, y, its turn, its size. */
  head: number[];
  tail: { base: number[]; pts: Poly; w: number[]; front?: number; still?: number };
  /** Where the collar tag hangs. */
  tag?: number[];
  shadow?: number[];
  sleep?: number;
  half?: number;
  happy?: number;
  down?: number;
  /** It hangs from the scruff, or is in the air. */
  hang?: number;
  air?: number;
  wide?: number;
  body: (B: Limbs) => void;
}
export type PoseName = 'sit' | 'loaf' | 'curl' | 'sprawl' | 'belly' | 'stretch' | 'eat' | 'eatfront' | 'dangle' | 'leap';

''' + poses.replace('export const POSE = {', 'export const POSE: Record<PoseName, Pose> = {')
(out/'poses.ts').write_text(poses)
b = brushwork + body
b = sub(b, [
 ("const SCR = [canvas(8, 8), canvas(8, 8)].map((c) => ({ c, g: c.getContext('2d', { willReadFrequently: false }) }));", """/** A sheet that is painted in a cat's own units: `box` is what of them it shows, `px` the pixels to one. */
interface Leaf {
  c: Sheet;
  g: Brush;
  box: Box;
  px: number;
}
let spare: { c: Sheet; g: Brush }[] | null = null;"""),
 ("function sheet(box, px) {", "export function leaf(box: Box, px: number): Leaf {"),
 ("function scratch(i, L) {\n  const s = SCR[i],", "function scratch(i: number, L: Leaf) {\n  spare ??= [0, 1].map(() => canvas(8, 8)).map((c) => ({ c, g: brushOf(c) }));\n  const s = spare[i],"),
 ("// one part of a cat: flat colour, its pattern, hairs, shade on the far side from the window, light on the near side\nfunction part(L, poly, base, paint, o = {}) {", """interface PartWays {
  R?: Rand;
  hair?: number;
  flow?: (x: number, y: number) => number;
  shade?: number;
  rim?: number;
  len?: number;
  deep?: number;
}
/** One part of a cat: flat colour, its pattern, hairs, shade on the far side from the window, light on the near side. */
function part(L: Leaf, poly: Poly, base: string, paint: ((g: Brush) => void) | null, o: PartWays = {}) {"""),
 ("  paint && paint(a);", "  paint?.(a);"),
 ("const band = (dx, dy, col, al, mode) => {", "const band = (dx: number, dy: number, col: string, al: number, mode: GlobalCompositeOperation) => {"),
 ("const EDGE = (s) =>", "const edge = (s: Coat) =>"),
 ("function stripe(g, pts, w, col, R, a = 0.88) {", "function stripe(g: Brush, pts: Poly, w: number, col: string, R: Rand, a = 0.88) {"),
 ("function blob(g, x, y, r, col, R) {", "function blob(g: Brush, x: number, y: number, r: number, col: string, R: Rand) {"),
 ("const HEADBOX = [", "export const HEADBOX: Box = ["),
 ("function coatOn(g, s, o, R, box) {\n  // everything that lies on the base colour of a body or a leg\n  const f = (p) => pathOf(p);", "/** Everything that lies on the base colour of a body or a leg. */\nfunction coatOn(g: Brush, s: Coat, o: Marks & { body?: boolean }, R: Rand, box: Box) {\n  const f = pathOf;"),
 ("    const p = [];\n    for (let i = 0; i <= 50; i++) {", "    const p: Poly = [];\n    for (let i = 0; i <= 50; i++) {"),
 ("const bounds = (p) => {", "const bounds = (p: Poly): Box => {"),
 ("function paintBody(L, s, P) {", "export function paintBody(L: Leaf, s: Coat, P: Pose) {"),
 ("    X = (p) => p && p.map(([x, y]) => [x * W, y * (P.hang ? 1 : H)]),\n    [amp, per] = EDGE(s);", "    X = (p: Poly): Poly => p.map(([x, y]) => [x * W, y * (P.hang ? 1 : H)]),\n    [amp, per] = edge(s);"),
 ("const flow = (x, y) =>", "const flow = (x: number, y: number) =>"),
 ("  const B = {\n    body(p, o) {\n      p = curve(X(p));\n      const b = bounds(p);\n      o = {\n        ...o,\n        body: 1,", "  const B: Limbs = {\n    body(line, m) {\n      const p = curve(X(line));\n      const b = bounds(p);\n      const o = {\n        body: true,"),
 ("stripes: o.stripes?.map(X),", "stripes: m.stripes?.map(X),"),
 ("bib: X(o.bib),", "bib: m.bib && X(m.bib),"),
 ("belly: X(o.belly),", "belly: m.belly && X(m.belly),"),
 ("swirl: o.swirl && [o.swirl[0] * W, o.swirl[1] * H, o.swirl[2]],", "swirl: m.swirl && [m.swirl[0] * W, m.swirl[1] * H, m.swirl[2]],"),
 ("badge: o.badge && [o.badge[0] * W, o.badge[1] * H, o.badge[2]],", "badge: m.badge && [m.badge[0] * W, m.badge[1] * H, m.badge[2]],"),
 ("    leg(p, w, front, air) {\n      p = X(p);\n      const k = s.fur > 0.6 ? 1.18 : 1,", "    leg(line, w, _front, air) {\n      const p = X(line);\n      const k = (s.fur ?? 0) > 0.6 ? 1.18 : 1,"),
 ("coatOn(g, { ...s, chevrons: 0, swirl: 0, toast: 0, bib: 0, belly: 0, shade: 0, points: 0 }, {}, R, b);", "coatOn(g, { ...s, chevrons: undefined, swirl: undefined, toast: undefined, bib: undefined, belly: undefined, shade: undefined, points: undefined }, {}, R, b);"),
 ("const cap = (r, col) => {", "const cap = (r: number, col: string) => {"),
 ("g.strokeStyle = s.socks || s.toes ? 'rgba(80,50,80,.45)' : line;", "g.strokeStyle = s.socks || s.toes ? 'rgba(80,50,80,.45)' : ink;"),
 ("    line = lum(s.coat) < 0.3 ? 'rgba(170,175,220,.3)' : 'rgba(60,35,70,.42)';", "    ink = lum(s.coat) < 0.3 ? 'rgba(170,175,220,.3)' : 'rgba(60,35,70,.42)';"),
 ("    line(p, w) {\n      p = X(p);\n      const g = L.g;\n      g.fillStyle = line;", "    line(line, w) {\n      const p = X(line);\n      const g = L.g;\n      g.fillStyle = ink;"),
 ("    paw(x, y, a, b) {\n      x *= W;", "    paw(x0, y, a, b) {\n      const x = x0 * W;"),
 ("function paintTail(L, s, P) {", "export function paintTail(L: Leaf, s: Coat, P: Pose) {"),
 ("(s.fur > 0.6 ? Math.sin(t * 3)", "((s.fur ?? 0) > 0.6 ? Math.sin(t * 3)"),
 ("    [amp, per] = EDGE(s),\n    c = s.darktail", "    [amp, per] = edge(s),\n    c = s.darktail"),
 ("rgba(s.stripe || s.swirl, 0.8)", "rgba(s.stripe ?? s.swirl!, 0.8)"),
 ("g.fillStyle = s.socks || s.toast;", "g.fillStyle = s.socks ?? s.toast!;"),
 ("// ── the face ──\nfunction paintHead(L, s, o = {}) {\n  const { eyes = 'open', ears = 'up', look = 0, sick = 0 } = o,", """export interface Mien {
  eyes?: 'open' | 'shut' | 'half' | 'happy' | 'wide' | 'dizzy';
  ears?: 'up' | 'back' | 'twitch';
  /** Which way it looks: -1 left, 1 right. */
  look?: number;
  sick?: boolean;
}
export function paintHead(L: Leaf, s: Coat, o: Mien = {}) {
  const { eyes = 'open', ears = 'up', look = 0, sick = false } = o,"""),
 ("    [amp, per] = EDGE(s),\n    dark =", "    [amp, per] = edge(s),\n    dark ="),
 ("      q = (u, v, w) =>", "      q = (u: Pt, v: Pt, w: Pt): Poly =>"),
 ("      i ? g.lineTo(X, Y) : g.moveTo(X, Y);", "      if (i) g.lineTo(X, Y);\n      else g.moveTo(X, Y);"),
 ("  const E = (S) => {", "  const E = (S: number) => {"),
])
(out/'cat.ts').write_text("import { POSE, type Limbs, type Marks, type Pose, type PoseName } from './poses';\nimport { CREAM, type Coat } from './coats';\nimport { TAU, brushOf, canvas, curve, ell, furry, limb, lerp, lum, mirror, mix, pathOf, rgba, rng, type Box, type Brush, type Poly, type Pt, type Rand, type Sheet } from './tools';\n\n" + b)
pathlib.Path('out/room.collapsed.js').write_text(src['room'])
