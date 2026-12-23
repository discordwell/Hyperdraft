// What stands in a fight beside her own body, put down with the same marks (manner.ts): ships and hands from their pictures and the relief of each, arms as
// bent limbs of their own, a torn plate that has been sewn on. A picture only says what there is, how it is lit and which lines are cut in it; the strokes are drawn here.
import * as THREE from 'three';

/** A place on the page, in its pixels, y down. */
export type P2 = readonly [number, number];
export type Cut =
  /** a picture, `turn` radians clockwise. `way`: the angle of its long side in the picture. `foot`: below this share of it, it runs into what it grows from */
  | { is: 'picture'; what: 'ship' | 'pale' | 'hand' | 'box'; url: string; relief?: string; at: P2; pin?: P2; wide: number; tall: number; turn?: number; flip?: boolean; /** its picture is a drawing by the same pen already, and only has to be laid down */ inked?: boolean; way?: number; foot?: number; behind?: boolean; layer: number; seed: number }
  /** an arm from the shoulder over the elbow to the wrist */
  | { is: 'arm'; line: readonly [P2, P2, P2]; thick: number; layer: number; seed: number }
  /** a piece of a ship's picture, torn out and sewn into her: `from` is its middle and its width in shares of the picture */
  | { is: 'graft'; url: string; relief?: string; at: P2; wide: number; tall: number; turn?: number; inked?: boolean; from: readonly [number, number, number, number]; layer: number; seed: number };

export const CUT_V = /* glsl */ `
in vec2 tex, own, way; in float round; uniform vec2 page; uniform float z0; out vec2 vTex, vOwn, vWay; out float vRound;
void main(){ vTex = tex; vOwn = own; vWay = way; vRound = round; gl_Position = vec4(position.x/page.x*2.-1., 1.-position.y/page.y*2., z0, 1.); }`;

/** Goes after MARKS and INK of manner.ts. */
export const CUT_F = /* glsl */ `
uniform sampler2D skin, relief; uniform float has, inked, turned, before, seed, axis, foot, far1, thick; uniform int sort; uniform vec2 half2;
in vec2 vTex, vOwn, vWay; in float vRound;
const vec3 LAMP = vec3(-.409,.759,.506);
float tile(vec2 t, vec2 q){ return textureLod(relief, clamp(t,.004,.996)*.5 + q, 0.).r; }
void main(){
  Way w; w.crease = 0.; w.vein = 0.; w.wet = 0.; w.bend = 0.; vec2 px = vOwn/dots; float one = length(vec2(dFdx(px.x),dFdy(px.x))); w.fs = w.ft = one;
  float L, ao = 1., press = 1.; int k = 5; vec3 tint = vec3(.5), n = vec3(0,0,1); vec2 q = vTex, X = normalize(vWay), Y = vec2(X.y,-X.x);   // X, Y: along the thing and across it, on the page, y up
  if (sort == 1) {   // an arm. vOwn: how far along it, how far across; vRound: -1..1 across
    float a = vOwn.x/far1, v = vRound, th = asin(clamp(v,-1.,1.)); k = 1; n = vec3(0., v, sqrt(max(0.,1.-v*v)));
    // the dome of the shoulder
    float dome = sat(1.-vOwn.x/(thick*1.1)); n = normalize(vec3(-dome*1.1, n.yz));
    // five long muscles that turn round the bone, each with its own edge
    for (int i=0;i<6;i++){ float f = float(i), r = h1(vec2(f,seed)), r2 = h1(vec2(f+9.,seed)), a0 = i < 3 ? .10+.12*r : .50+.09*r, a1 = i < 3 ? .46+.05*r2 : .86+.12*r2, e = (a-a0)/(a1-a0); if (e < 0. || e > 1.) continue;
      float c = (i < 3 ? -.75+.62*f : -.70+.52*(f-3.)) + (r-.5)*.3 + .55*(e-.5)*(r2-.35) + .10*sin(e*5.+r*6.), d = th - c, s = sin(e*3.1416);
      n.y += .55*s*exp(-abs(d)*5.)*sign(d)*-1.; w.crease = max(w.crease, smoothstep(.055,.015, abs(d) - .03*s*s*soft(vec3(vOwn*.12,f)))*smoothstep(.25,.75,s)*(.55+.45*r)); }
    n = normalize(n); float fold = abs(a-.475); w.crease = max(w.crease, smoothstep(.006,.002, abs(fract(a*70.)-.5)*.02 + max(0.,fold-.022)*2.)*step(abs(v+.1),.45)*.8);
    w.t = vOwn.x/dots + .35*sqrt(max(0.,1.-v*v))*thick/dots; w.s = vOwn.y/dots; w.p = vec3(px, seed);
    press = smoothstep(.0,.20,a); n = vec3(X*n.x + Y*n.y, n.z);
  } else {
    vec4 c = texture(skin, q); if (sort != 4 && sort != 5 && inked > .5) { if (c.a < .5) discard; g1 = vec4(c.rgb/max(.5,c.a), .16); g0 = vec4(before, 20., 0., 0.); return; }
    if (sort != 4 && (c.a < .5 || (foot > 0. && q.y > foot))) discard;
    vec4 far = textureLod(skin, q, 4.5); float lum = dot(c.rgb, vec3(.3,.55,.15)), low = dot(far.rgb, vec3(.3,.55,.15))/max(.2,far.a), rel = lum/(low+.05), high = 0., glow = 0.;
    if (has > .5) { vec2 e = vec2(tile(q,vec2(0.)), tile(q,vec2(.5,0.)))*2.-1.; n = vec3(e, sqrt(max(.03,1.-dot(e,e)))); high = tile(q,vec2(0.,.5)); glow = tile(q,vec2(.5)); }
    float ca = cos(axis), sa = sin(axis); vec2 r = vec2(px.x*ca + px.y*sa, -px.x*sa + px.y*ca); w.p = vec3(px + seed*3., seed);
    w.crease = 0.; float deep = lum/.30;   // how light it was painted, against the middle of these pictures
    if (sort == 2) { k = 1; w.t = px.y + .30*high; w.s = px.x; w.crease = smoothstep(.72,.50,rel)*.9; press = 1.-smoothstep(foot-.10, foot-.03, q.y); }
    else { w.s = r.x*1.22; w.t = (r.y + .45*high)*1.22; w.fs = w.ft = one*1.22; }
    n = vec3(X*n.x - Y*n.y*turned, n.z);
    L = 0.;
    if (sort == 0) { k = 5; L = -.40 + .46*min(1.7,deep) + (rel-1.)*.55 + glow*.9; w.crease = smoothstep(.50,.30,rel) ; } if (sort == 3) { k = 3; L = -.12 + .42*smoothstep(.10,.62,lum) + (rel-1.)*.45; w.crease = smoothstep(.55,.35,rel); } if (sort == 2) L = .05 + (rel-1.)*.45;
    if (sort == 5) { k = 7; tint = far.rgb/max(.2,far.a)*1.15; L = .16 + (rel-1.)*.5; w.crease = smoothstep(.84,.66,rel)*.85; w.s = px.y; w.t = px.x; }
    if (sort == 4) {   // a torn plate. d: how far outside its edge, in dots of the page
      vec2 o = vOwn/half2; float an = atan(o.y,o.x), rag = (soft(vec3(vOwn*.035,seed))-.5)*15. + (soft(vec3(vOwn*.13,seed+3.))-.5)*6., d = (pow(pow(abs(o.x),3.)+pow(abs(o.y),3.),.3333)-1.)*min(half2.x,half2.y) + rag;
      float round1 = floor((half2.x+half2.y)*2.*.62*3.1416/15.)*an/6.2832, st = 0., id = floor(round1), lean1 = (h1(vec2(id,seed))-.5)*5.; st = abs((fract(round1)-.5)*15. + lean1*d*.05); float thread = smoothstep(1.25,.55,st)*smoothstep(13.,12.,d)*smoothstep(-9.,-8.,d); float hole1 = smoothstep(2.1,1.2, length(vec2(st, min(abs(d-13.),abs(d+9.)))));
      thread = max(thread, hole1); if (d > 9. && thread < .3) discard;
      if (d > -2.) { float lip = sat((d+2.)/11.); k = 9; n = normalize(vec3(o*(lip-.45)*2.4*vec2(1.,-1.), .7)); L = 0.; w.crease = smoothstep(2.4,.6,abs(d+1.)); w.t = round1*15./dots; w.s = d/dots; press = 0.; if (d > 9. - 4.*soft(vec3(vOwn*.2,2.))) k = 1; }
      else { k = 5; L = -.34 + .46*min(1.7,deep) + (rel-1.)*.55 - .30*smoothstep(-8.,-1.,d); w.crease = inked > .5 ? 0. : smoothstep(.50,.30,rel); press = 0.; }
      w.crease = max(w.crease, thread);
    }
  }
  float kl = dot(n, LAMP); if (sort == 1) L = 0.; L += .24 + .74*sat(kl*1.15+.06) - (sort == 5 || sort == 4 ? 0. : sort == 1 ? .22*pow(1.-sat(n.z),2.2) : .05*pow(1.-sat(n.z),2.)); if (sort == 1) L -= .08 + .20*smoothstep(.22,.0,vOwn.x/far1);
  vec4 m = mark(k, tint, sat(L), ao, w); if (sort == 5 && has < .5) { float ink1 = smoothstep(1.28,1.42, dot(texture(skin,q).rgb,vec3(.33))/(dot(textureLod(skin,q,4.5).rgb,vec3(.33))+.05)); m.rgb = mix(m.rgb, H(.93,.89,.80), ink1*.8); }
  if (sort == 4 && inked > .5 && k == 5) m.rgb = min(texture(skin,q).rgb, m.rgb + 1. - w.crease);
  g1 = m; if (sort == 0 || sort == 3) g1.a *= .55; g1.a = press < .02 ? 0. : max(.04, sat(g1.a*(.25+1.5*soft2(vec3(vOwn*.05, seed + drawing*.21*alive)))))*press; g0 = vec4(before, 20. + float(sort) + fract(seed*.37)*.5, 0., 0.);
}`;

export type Made = { mesh: THREE.Mesh; behind: boolean; dispose(): void };
const pictures = new Map<string, Promise<THREE.Texture>>();
/** Colours are taken as they are written in the file; the picture's top is at 0. */
export const picture = (url: string): Promise<THREE.Texture> => { let p = pictures.get(url); if (!p) { p = new THREE.TextureLoader().loadAsync(url).then((t) => { t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t; }); pictures.set(url, p); } return p; };

const SORT = { ship: 0, arm: 1, hand: 2, pale: 3, graft: 4, box: 5 } as const;
/** The shape of one of them on the page. */
function shape(c: Cut): THREE.BufferGeometry {
  const pos: number[] = [], tex: number[] = [], own: number[] = [], way: number[] = [], round: number[] = [], idx: number[] = [];
  if (c.is === 'arm') {
    const [a, e, b] = c.line, N = 72, P: P2[] = [];
    // two bones with a bent joint between them: straight runs, and a short turn at the elbow
    const on = (p: P2, q: P2, t: number): P2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], A = on(a, e, 0.62), B = on(e, b, 0.34);
    const L1 = Math.hypot(A[0] - a[0], A[1] - a[1]), L2 = Math.hypot(e[0] - A[0], e[1] - A[1]) + Math.hypot(B[0] - e[0], B[1] - e[1]), L3 = Math.hypot(b[0] - B[0], b[1] - B[1]), all = L1 + L2 * 0.9 + L3;
    for (let i = 0; i <= N; i++) { const s = (i / N) * all; if (s < L1) P.push(on(a, A, s / L1)); else if (s < L1 + L2 * 0.9) { const t = (s - L1) / (L2 * 0.9); P.push(on(on(A, e, t), on(e, B, t), t)); } else P.push(on(B, b, (s - L1 - L2 * 0.9) / L3)); }
    let along = 0; const k = (x: number, m: number, w: number) => Math.exp(-(((x - m) / w) ** 2));
    P.forEach((p, i) => {
      const f = P[Math.max(0, i - 1)]!, g = P[Math.min(N, i + 1)]!, l = Math.hypot(g[0] - f[0], g[1] - f[1]) || 1, d: P2 = [(g[0] - f[0]) / l, (g[1] - f[1]) / l], q = i / N; if (i > 0) along += Math.hypot(p[0] - P[i - 1]![0], p[1] - P[i - 1]![1]);
      // shoulder, upper arm, the narrow place above the joint, the thick of the forearm, the wrist
      const w = c.thick * (0.36 + 0.44 * k(q, 0.0, 0.20) + 0.32 * k(q, 0.24, 0.14) + 0.16 * k(q, 0.47, 0.05) + 0.30 * k(q, 0.62, 0.12)) * Math.sqrt(Math.max(0, 1 - Math.max(0, 1 - along / (c.thick * 0.95)) ** 2));
      for (const v of [-1, -0.5, 0, 0.5, 1]) { pos.push(p[0] - d[1] * w * v, p[1] + d[0] * w * v, 0); own.push(along, w * v); round.push(v); tex.push(q, v * 0.5 + 0.5); way.push(d[0], -d[1]); }
      if (i < N) for (let j = 0; j < 4; j++) { const o = i * 5 + j; idx.push(o, o + 1, o + 5, o + 1, o + 6, o + 5); }
    });
  } else {
    const t = c.turn ?? 0, co = Math.cos(t), si = Math.sin(t), flip = c.is === 'picture' && c.flip ? -1 : 1, pin = c.is === 'picture' && c.pin ? c.pin : [0.5, 0.5], big = c.is === 'graft' ? 1.35 : 1;
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]] as const) {
      const x = (u - pin[0]!) * c.wide * big * flip, y = (v - pin[1]!) * c.tall * big; pos.push(c.at[0] + x * co - y * si, c.at[1] + x * si + y * co, 0); own.push((u - pin[0]!) * c.wide * big, (v - pin[1]!) * c.tall * big); round.push(0); way.push(co * flip, -si * flip);
      if (c.is === 'graft') tex.push(c.from[0] + (u - 0.5) * big * c.from[2], c.from[1] + (v - 0.5) * big * c.from[3]); else tex.push(u, v);
    }
    idx.push(0, 1, 2, 0, 2, 3);
  }
  const g = new THREE.BufferGeometry(); const put = (n: string, a: number[], k: number) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
  put('position', pos, 3); put('tex', tex, 2); put('own', own, 2); put('way', way, 2); put('round', round, 1); g.setIndex(idx); return g;
}
/** `material`: makes one with the uniforms given beside those all marks share. */
export async function made(c: Cut, material: (own: Record<string, THREE.IUniform>) => THREE.ShaderMaterial, page: THREE.Vector2): Promise<Made> {
  const g = shape(c), behind = c.is === 'picture' && c.behind === true, sort = c.is === 'picture' ? SORT[c.what] : SORT[c.is], long = c.is === 'arm' ? Math.max(...(g.getAttribute('own').array as Float32Array)) : 1;
  const [skin, relief] = c.is === 'arm' ? [null, null] : [await picture(c.url), c.relief === undefined ? null : await picture(c.relief)];
  const m = material({ skin: { value: skin }, relief: { value: relief }, has: { value: relief ? 1 : 0 }, inked: { value: c.is !== 'arm' && c.inked ? 1 : 0 }, turned: { value: c.is === 'picture' && c.flip ? -1 : 1 }, before: { value: behind ? 90 - c.layer * 0.5 : 9 - Math.floor(c.layer) * 0.4 }, z0: { value: behind ? 0.995 - c.layer * 0.0005 : -0.5 - c.layer * 0.01 }, seed: { value: c.seed }, axis: { value: c.is === 'picture' ? c.way ?? 0 : 0 },
    foot: { value: c.is === 'picture' ? c.foot ?? 0 : 0 }, far1: { value: long }, thick: { value: c.is === 'arm' ? c.thick : 1 }, sort: { value: sort }, half2: { value: c.is === 'graft' ? new THREE.Vector2(c.wide / 2, c.tall / 2) : new THREE.Vector2(1, 1) }, page: { value: page } });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = c.layer; return { mesh, behind, dispose() { g.dispose(); m.dispose(); } };
}
