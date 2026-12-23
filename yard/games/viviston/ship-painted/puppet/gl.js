// What the bench of the painted puppet draws with: programs, pictures, targets, and the passes that turn an old painting into a stand-in of one manner.
export const canvas = document.createElement('canvas');
export const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
if (!gl.getExtension('EXT_color_buffer_float')) throw new Error('no float targets');
gl.getExtension('OES_texture_float_linear'); gl.getExtension('EXT_float_blend');
const HEAD = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n';
export const NOISE = `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float grain(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return grain(p)*.55+grain(p*2.13+7.1)*.28+grain(p*4.31+3.7)*.17;}
`;
export function program(vs, fs) {
  const p = gl.createProgram();
  for (const [kind, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(kind); gl.shaderSource(s, HEAD + src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + src.split('\n').map((l, i) => `${i + 4} ${l}`).join('\n').slice(0, 6000)); gl.attachShader(p, s); }
  ['a0', 'a1', 'a2', 'a3', 'a4'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const at = new Map(); return { it: p, at: (n) => { if (!at.has(n)) at.set(n, gl.getUniformLocation(p, n)); return at.get(n); } };
}
const tex = (w, h, inner, format, type, data = null, mips = false) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, format, type, data); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
export function target(w, h, floats = [false], mips = false) {
  const f = gl.createFramebuffer(), ts = floats.map((fl) => (fl ? tex(w, h, gl.RGBA32F, gl.RGBA, gl.FLOAT, null, mips) : tex(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, mips)));
  gl.bindFramebuffer(gl.FRAMEBUFFER, f); ts.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); gl.drawBuffers(ts.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('target'); return { f, ts, w, h };
}
export const drop = (t) => { t.ts.forEach((x) => gl.deleteTexture(x)); gl.deleteFramebuffer(t.f); };
export const onto = (t, w = t?.w, h = t?.h) => { gl.bindFramebuffer(gl.FRAMEBUFFER, t?.f ?? null); gl.viewport(0, 0, w, h); };
export const bind = (p, unit, name, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(p.at(name), unit); };
export const FULL = `void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}`;
export const full = () => { gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLES, 0, 3); };

// ---- a picture: its painting with the small detail taken out (as shapes of a brush), the lines somebody would draw in it, and its relief
const SMOOTH = program(FULL, `uniform sampler2D s;uniform vec2 size;uniform float r;out vec4 o;
void main(){vec2 uv=gl_FragCoord.xy/size;vec4 best=vec4(0);float low=1e9;float a=texture(s,uv).a;
 for(int k=0;k<8;k++){float t=float(k)*.7854;vec2 d=vec2(cos(t),sin(t)),e=vec2(-d.y,d.x);vec3 m=vec3(0),v=vec3(0);float n=0.;
  for(int i=0;i<5;i++)for(int j=-2;j<=2;j++){vec2 q=d*(float(i)+.0)*r*.25+e*float(j)*r*.11*float(i);vec4 c=texture(s,uv+q/size);float w=c.a+.001;m+=c.rgb*w;v+=c.rgb*c.rgb*w;n+=w;}
  m/=n;v=abs(v/n-m*m);float q=v.r+v.g+v.b;if(q<low){low=q;best=vec4(m,1);}}
 o=vec4(best.rgb,a);}`);
const LINES = program(FULL, `uniform sampler2D s;uniform vec2 size;uniform float wide;out vec4 o;
float l(vec2 q){vec4 c=texture(s,q);return dot(c.rgb,vec3(.3,.55,.15));}
float g(vec2 uv,float r){float a=0.,n=0.;for(int i=0;i<24;i++){float f=(float(i)+.5)/24.,t=float(i)*2.39996;vec2 q=vec2(cos(t),sin(t))*sqrt(f)*r*2.;float w=exp(-f*2.);a+=l(uv+q/size)*w;n+=w;}return a/n;}
void main(){vec2 uv=gl_FragCoord.xy/size;float a=g(uv,wide),b=g(uv,wide*2.1),d=(b-a)/(b+.12);o=vec4(smoothstep(.015,.075,d),g(uv,wide*3.),l(uv)*texture(s,uv).a,texture(s,uv).a);}`);
const image = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });
const pics = new Map();
/** How large a picture is, before anything is done with it. */
export const sizeOf = async (name) => { const i = await image(`src/${name}.webp`); return { w: i.width, h: i.height }; };
/** `r`: how coarse the brush; `wide`: how thick the drawn lines, both in the picture's own pixels. */
export async function picture(name, r = 12, wide = 2.2) {
    const key = `${name} ${r} ${wide}`; if (pics.has(key)) return pics.get(key);
  const [a, b] = await Promise.all([image(`src/${name}.webp`), image(`src/${name}.relief.webp`).catch(() => null)]), w = a.width, h = a.height;
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const up = (i) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const raw = up(a), relief = b === null ? null : up(b); gl.disable(gl.BLEND);
  const smooth = target(w, h, [false], true); onto(smooth); gl.useProgram(SMOOTH.it); bind(SMOOTH, 0, 's', raw); gl.uniform2f(SMOOTH.at('size'), w, h); gl.uniform1f(SMOOTH.at('r'), r); full(); gl.bindTexture(gl.TEXTURE_2D, smooth.ts[0]); gl.generateMipmap(gl.TEXTURE_2D);
  const lines = target(w, h, [false], true); onto(lines); gl.useProgram(LINES.it); bind(LINES, 0, 's', smooth.ts[0]); gl.uniform2f(LINES.at('size'), w, h); gl.uniform1f(LINES.at('wide'), wide); full(); gl.bindTexture(gl.TEXTURE_2D, lines.ts[0]); gl.generateMipmap(gl.TEXTURE_2D);
  // how dark and how light it is painted, and where its wrist is cut off
  const c = document.createElement('canvas'); c.width = w >> 2; c.height = h >> 2; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(a, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height).data, all = [];
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) all.push((d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15) / 255); all.sort((p, q) => p - q);
  let x0 = c.width, x1 = 0; const row = c.height - 4; for (let i = 0; i < c.width; i++) if (d[(row * c.width + i) * 4 + 3] > 128) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); }
  // where it stands in its frame, which way its long side lies (y down), and where a standing person's face is
  let n = 0, mx = 0, my = 0, top = c.height, low = 0; const A = (X, Y) => d[(Y * c.width + X) * 4 + 3] > 128; for (let Y = 0; Y < c.height; Y++) for (let X = 0; X < c.width; X++) if (A(X, Y)) { n++; mx += X; my += Y; top = Math.min(top, Y); low = Math.max(low, Y); } mx /= n; my /= n;
  let xx = 0, yy = 0, xy = 0, hx = 0, hn = 0, dark = 0; const head = (low - top) / 7.6; for (let Y = 0; Y < c.height; Y++) for (let X = 0; X < c.width; X++) if (A(X, Y)) { xx += (X - mx) ** 2; yy += (Y - my) ** 2; xy += (X - mx) * (Y - my); if (Y < top + head) { hx += X; hn++; } } hx /= hn || 1;
  { let k = 0; for (let Y = Math.round(top + head * 0.35); Y < top + head * 0.9; Y++) for (let X = Math.round(hx - head * 0.25); X < hx + head * 0.25; X++) if (A(X, Y)) { const o = (Y * c.width + X) * 4; dark += (d[o] * 0.3 + d[o + 1] * 0.55 + d[o + 2] * 0.15) / 255; k++; } dark /= k || 1; }
  const turn = 0.5 * Math.atan2(2 * xy, xx - yy), spread = Math.sqrt((xx - yy) ** 2 + 4 * xy * xy), long = Math.sqrt((xx + yy + spread) / Math.max(1, xx + yy - spread));
  const p = { form: { axis: [Math.cos(turn), Math.sin(turn)], long, face: [hx / c.width, (top + head * 0.55) / c.height, (head * 0.46) / c.width, (head * 0.62) / c.height], faceLight: dark }, name, w, h, skin: smooth.ts[0], lines: lines.ts[0], relief, lo: all[Math.floor(all.length * 0.06)], hi: all[Math.floor(all.length * 0.94)], wrist: { x: (x0 + x1 + 1) * 2, half: (x1 - x0 + 1) * 2 } }; pics.set(key, p); return p;
}
