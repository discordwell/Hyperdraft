// An arm along a line of straights and round bends: every dot of the screen looks up where on the painted arm it lies, so neither its outline nor its shade breaks where it bends. It was drawn in slices, and every slice was seen (asked for so, 2026-12-23).
import { type Painting, whenSharp } from './softly.ts';
import type { Spot } from '../client/fight/arms-types.ts';
import { type Colour, type Tones, towards, usualOf } from './hide.ts';

/** What the arm is at one place of its length: which column of the painted arm lies there (0 to 1), how large a painted dot is, and how much of it is her skin, is there at all, has the shade of the hand, and is still her dark hide (`Rooted`). */
export type Here = { readonly u: number; readonly dot: number; readonly hers: number; readonly seen: number; readonly hand: number; readonly dark?: number };
/** Where in the picture of the hand its shade is taken from: the column, its middle, and half of it (below nought: the other way up). */
export type Shade = { readonly x: number; readonly mid: number; readonly half: number };
/** A straight from `a` on its way `x`, `y`, or a bend round `a` with this radius from this angle on, to the one side or the other. `long` along it. */
type Piece = { readonly a: Spot; readonly long: number } & ({ readonly x: number; readonly y: number } | { readonly round: number; readonly from: number; readonly side: 1 | -1 });
export type Way = { readonly pieces: readonly Piece[]; /** how far along it each piece begins */ readonly begins: readonly number[]; readonly long: number };
/** It stands on her or hangs from her: nothing of it is seen behind `at` the way it came, before it is `until` along. Her hide there, and her skin where it is no longer dark: the painted arm keeps its shade and takes their colour (asked for so, 2026-12-23). */
export type Rooted = { readonly at: Spot; readonly out: Spot; readonly until: number; readonly tones: Tones | null };
export type Limbs = { /** Half as broad as the painted arm is there, in dots. */ half(u: number): number; draw(g: CanvasRenderingContext2D, way: Way, here: (far: number) => Here, up: number, hand: Painting, shade: Shade, skin: readonly [number, number, number], d: number, back?: Back, /** How light it is and how much colour it has, 1 as it is painted; her skin at its root stays as it is. */ light?: readonly [number, number], rooted?: Rooted | null): void };
/** Where her back is at this `x`, or null where she is not. With it an arm grows out of her: over the black it is whole down to her outline and joins it in a small hollow, `soft` wide, and it is lost only under her skin (asked for so, 2026-12-23). */
export type Back = { readonly at: (x: number) => number | null; readonly soft: number };

const away = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y);
/** The way through these corners, round at each with the radius wanted there, or as round as there is room for: `room` is how much of the piece before it and after it a bend may take. */
export function wayOf(start: Spot, corners: readonly { readonly at: Spot; readonly round: number; readonly room: number }[], end: Spot): Way {
  const pieces: Piece[] = []; let from = start;
  const straight = (to: Spot): void => { const l = away(from, to); if (l > 0.01) pieces.push({ a: from, x: (to.x - from.x) / l, y: (to.y - from.y) / l, long: l }); from = to; };
  corners.forEach(({ at, round, room }, i) => {
    const next = corners[i + 1]?.at ?? end, l1 = away(from, at), l2 = away(at, next); if (l1 < 0.01 || l2 < 0.01) return;
    const x1 = (at.x - from.x) / l1, y1 = (at.y - from.y) / l1, x2 = (next.x - at.x) / l2, y2 = (next.y - at.y) / l2, turn = Math.atan2(x1 * y2 - y1 * x2, x1 * x2 + y1 * y2), half = Math.tan(Math.abs(turn) / 2); if (Math.abs(turn) < 0.004) return void straight(at);
    const take = Math.min(round * half, room), r = take / half, side = turn > 0 ? 1 : -1, o = { x: at.x - x1 * take, y: at.y - y1 * take }, c = { x: o.x - y1 * r * side, y: o.y + x1 * r * side };
    straight(o); pieces.push({ a: c, round: r, from: Math.atan2(o.y - c.y, o.x - c.x), side, long: Math.abs(turn) * r }); from = { x: at.x + x2 * take, y: at.y + y2 * take };
  });
  straight(end); const begins: number[] = []; let long = 0; for (const p of pieces) { begins.push(long); long += p.long; } return { pieces, begins, long };
}

/** How many places of its length are told, and how many pieces a way may have. */
const TOLD = 64, MOST = 7, LINE = 48;
const VERTEX = `#version 300 es
in vec2 at; void main() { gl_Position = vec4(at, 0., 1.); }`;
const COLOUR = `#version 300 es
precision highp float; uniform sampler2D arm, hand; uniform vec3 skin, shade, box; uniform vec2 ends, size; uniform float ends_at, up, dpr; uniform int n; uniform vec4 one[${MOST}], two[${MOST}], here[${TOLD}]; uniform vec4 more[${TOLD}]; uniform vec4 foot; uniform float until; uniform vec3 dark, pale; uniform float line[${LINE}]; uniform vec3 back; uniform vec2 light; out vec4 o;
vec3 lit(vec3 c, float hers) { return mix(mix(vec3(dot(c, vec3(.213, .715, .072))), c, light.y) * light.x, c, hers); }
void main() {
  vec2 p = vec2(gl_FragCoord.x, box.z - gl_FragCoord.y) / dpr + box.xy; float least = 1e6, off = 0., far = 0.;
  for (int i = 0; i < n; i++) {
    vec4 a = one[i], b = two[i]; vec2 q = p - a.xy; float t, s;
    if (b.z == 0.) { t = dot(q, a.zw); s = dot(q, vec2(-a.w, a.z)); }
    else { float all = b.x / a.z, w = b.z * (atan(q.y, q.x) - a.w), m = all * .5 - 3.14159265; w = m + mod(w - m, 6.2831853); t = w * a.z; s = -b.z * (length(q) - a.z); }
    if (t > -.6 && t < b.x + .6 && abs(s) < least) { least = abs(s); off = s; far = b.y + clamp(t, 0., b.x); }
  }
  if (least > 1e5) discard;
  float k = clamp(far / ends_at, 0., 1.) * ${TOLD - 1}., f = fract(k); int j = int(k), e = min(j + 1, ${TOLD - 1}); vec4 h = mix(here[j], here[e], f); /* how much of the hand's shade, the middle and half of the painted arm there, in dots, and how dark it is */ vec4 m3 = mix(more[j], more[e], f); float to = m3.x;
  /* above her outline, in pixels of the page */ float over = 1e3; if (back.z > 0.) { float m = clamp((p.x - back.x) / back.y, 0., 1.) * ${LINE - 1}.; int l = int(m); over = mix(line[l], line[min(l + 1, ${LINE - 1})], fract(m)) - p.y; }
  float y = ends.x * size.y + up * off / h.y, r = clamp((y - ends.x * size.y) / (ends.y * size.y), -.94, .94), fine = max(0., -log2(h.y * dpr));
  vec4 a = textureLod(arm, vec2(h.x, y / size.y), fine) * step(0., y) * step(y, size.y), s = textureLod(hand, vec2(shade.x, shade.y + r * shade.z), fine);
  /* out of the light: a thin cold edge on the dark hide */ float deep = dot(p - foot.xy, foot.zw), rim = smoothstep(.70, .90, (m3.y - y) / m3.z) * m3.w;
  vec3 c = mix(min(a.rgb * mix(pale, dark, m3.w) + rim * vec3(.15, .12, .27) * a.a, vec3(a.a)), s.rgb / max(s.a, .01) * a.a, to); float hers = h.z, seen = h.w;
  if (until > 0. && far < until) { seen *= clamp(deep * dpr + .5, 0., 1.); c *= mix(.62, 1., smoothstep(0., 9., deep)); }
  if (back.z > 0.) {
    hers *= 1. - smoothstep(0., back.z * 2.2, over); seen = max(seen, 1. - smoothstep(2., 2. + back.z, -over)); c = mix(c, skin * a.a, hers);
    /* the hollow between the arm and her back */ float side = (abs(y - m3.y) - m3.z) * h.y, soft = back.z * h.z, k = clamp(.5 + .5 * (over - side) / max(soft, .01), 0., 1.), d = mix(over, side, k) - soft * k * (1. - k), fills = clamp(.5 - d * dpr, 0., 1.) * step(-1.5, over) * smoothstep(0., .2, h.z) * smoothstep(0., .08, k);
    vec4 edge = textureLod(arm, vec2(h.x, (m3.y + sign(y - m3.y) * (m3.z - 8.)) / size.y), fine); vec3 tone = mix(lit(edge.rgb / max(edge.a, .01), 0.), skin, max(hers, 1. - k)); o = vec4(lit(c, hers), a.a) * seen; o += vec4(tone, 1.) * fills * (1. - o.a); return;
  }
  o = vec4(lit(mix(c, skin * a.a, hers), hers), a.a) * seen;
}`;

/** One for each painted arm, for as long as the game is open: a page that made its own waited for the graphics card each time, and a browser lets go of the first when there are sixteen (asked for so, 2026-12-23). */
const all = new WeakMap<Painting, Limbs>();
export function limbsOn(arm: Painting, ends: Ends): Limbs { let it = all.get(arm); if (it === undefined) all.set(arm, (it = made(arm, ends))); return it; }
/** The middle and half of the painted arm where the hand begins, in dots. */
type Ends = { readonly mid: number; readonly half: number };
function made(arm: Painting, ends: Ends): Limbs {
  const c = document.createElement('canvas'), found = c.getContext('webgl2', { premultipliedAlpha: true, antialias: false }); if (found === null) throw new Error('No arm can be drawn here: this browser has no WebGL 2.'); const gl = found;
  // How broad the painted arm is, column by column: what fills the hollow at her back goes on in its outline.
  const read = document.createElement('canvas'), pen = read.getContext('2d', { willReadFrequently: true })!; read.width = arm.width; read.height = arm.height; pen.drawImage(arm, 0, 0); const dots = pen.getImageData(0, 0, arm.width, arm.height).data;
  const usual = usualOf(dots);
  const edges = (u: number): readonly [number, number] => { const x = Math.max(0, Math.min(arm.width - 1, Math.round(u * arm.width))), on = (y: number): boolean => dots[(y * arm.width + x) * 4 + 3]! > 128; let a = 0, b = arm.height - 1; while (a < b && !on(a)) a++; while (b > a && !on(b)) b--; return [(a + b + 1) / 2, (b + 1 - a) / 2]; };
  let pictures = new Map<Painting, WebGLTexture>(), at: (name: string) => WebGLUniformLocation | null = () => null;
  const picture = (im: Painting): WebGLTexture => {
    const had = pictures.get(im); if (had !== undefined) return had; const t = gl.createTexture()!; pictures.set(im, t); whenSharp(im, () => { gl.deleteTexture(t); if (pictures.get(im) === t) pictures.delete(im); }); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v); return t;
  };
  function begin(): void {
    pictures = new Map(); const p = gl.createProgram()!; for (const [kind, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, COLOUR]] as const) { const s = gl.createShader(kind)!; gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? 'the arm'); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p) ?? 'the arm'); gl.useProgram(p); const places = new Map<string, WebGLUniformLocation | null>(); at = (name) => { let l = places.get(name); if (l === undefined) places.set(name, (l = gl.getUniformLocation(p, name))); return l; };
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); const l = gl.getAttribLocation(p, 'at'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1i(at('arm'), 0); gl.uniform1i(at('hand'), 1); gl.uniform2f(at('ends'), ends.mid / arm.height, ends.half / arm.height); gl.uniform2f(at('size'), arm.width, arm.height);
  }
  begin(); c.addEventListener('webglcontextlost', (e) => e.preventDefault()); c.addEventListener('webglcontextrestored', begin);
  return {
    half: (u) => edges(u)[1],
    draw(g, way, here, up, hand, shade, skin, d, back, light = [1, 1], rooted = null) {
      if (gl.isContextLost() || way.long < 1) return; const told = Array.from({ length: TOLD }, (_, i) => here((way.long * i) / (TOLD - 1))), most = (arm.height / 2) * Math.max(...told.map((q) => q.dot));
      const spots = way.pieces.flatMap((p) => ('round' in p ? [0, 0.25, 0.5, 0.75, 1].map((k) => { const w = p.from + (p.side * p.long * k) / p.round; return { x: p.a.x + Math.cos(w) * p.round, y: p.a.y + Math.sin(w) * p.round }; }) : [p.a, { x: p.a.x + p.x * p.long, y: p.a.y + p.y * p.long }]));
      const xs = spots.map((q) => q.x), ys = spots.map((q) => q.y), x = Math.max(0, Math.floor((Math.min(...xs) - most) * d)), y = Math.max(0, Math.floor((Math.min(...ys) - most) * d)), w = Math.min(g.canvas.width, Math.ceil((Math.max(...xs) + most) * d)) - x, t = Math.min(g.canvas.height, Math.ceil((Math.max(...ys) + most) * d)) - y; if (w <= 0 || t <= 0) return;
      if (c.width < w || c.height < t) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, t); }
      gl.viewport(0, c.height - t, w, t); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, picture(hand)); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, picture(arm));
      const one = new Float32Array(MOST * 4), two = new Float32Array(MOST * 4); way.pieces.forEach((p, i) => { one.set('round' in p ? [p.a.x, p.a.y, p.round, p.from] : [p.a.x, p.a.y, p.x, p.y], i * 4); two.set([p.long, way.begins[i]!, 'round' in p ? p.side : 0, 0], i * 4); });
      gl.uniform1i(at('n'), way.pieces.length); gl.uniform4fv(at('one'), one); gl.uniform4fv(at('two'), two); gl.uniform4fv(at('here'), told.flatMap((q) => [q.u, q.dot, q.hers, q.seen])); gl.uniform4fv(at('more'), told.flatMap((q) => [q.hand, ...edges(q.u), q.dark ?? 0])); for (const name of ['dark', 'pale'] as const) { const tone: Colour = rooted?.tones == null ? [1, 1, 1] : towards(usual, rooted.tones[name]); gl.uniform3f(at(name), ...tone); } gl.uniform1f(at('until'), rooted?.until ?? 0); gl.uniform4f(at('foot'), rooted?.at.x ?? 0, rooted?.at.y ?? 0, rooted?.out.x ?? 0, rooted?.out.y ?? 0);
      gl.uniform3f(at('box'), x / d, y / d, c.height); gl.uniform1f(at('dpr'), d); gl.uniform1f(at('ends_at'), way.long); gl.uniform1f(at('up'), up); gl.uniform2f(at('light'), light[0], light[1]); const wide = w / d, line = back === undefined ? null : Array.from({ length: LINE }, (_, i) => back.at(x / d + (wide * i) / (LINE - 1))); gl.uniform3f(at('back'), x / d, wide, line === null || line.every((q) => q === null) ? 0 : (back?.soft ?? 0)); if (line !== null) gl.uniform1fv(at('line'), line.map((q) => q ?? 1e4)); gl.uniform3f(at('skin'), ...skin); gl.uniform3f(at('shade'), shade.x / hand.width, shade.mid / hand.height, shade.half / hand.height); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(c, 0, 0, w, t, x, y, w, t);
    },
  };
}
