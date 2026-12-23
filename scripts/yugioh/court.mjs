// Paints the floor of the Yu-Gi-Oh! board once: paving on both sides and the channel between them, in one low sun, and
// the grain of its stone. The page only shows the pictures; everything that stands on them is drawn there.
//   node scripts/yugioh/court.mjs <folder with playwright in it>     (writes court.webp, court-phone.webp, stone.webp)
import { createRequire } from 'node:module'
import { writeFileSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const { chromium } = createRequire(path.resolve(process.argv[2] ?? '.', 'x.js'))('playwright')
const own = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../frontend/src/table/games/yugioh')
const eye = JSON.parse(readFileSync(path.join(own, 'eye.json'), 'utf8'))

const FS = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uNoise; uniform vec2 uOrigin; uniform float uK, uTilt, uD, uMid, uHalf; uniform vec3 uL, uSun, uAmb;
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
float N(vec2 p){ return texture(uNoise,p).r; }
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
vec2 pave(vec2 p){ float r=floor((p.y+62.)/124.), off=mod(r,2.)*124.; float x=(p.x+124.+off)/248.; float j=min(fract(x),1.-fract(x))*248.; float fy=fract((p.y+62.)/124.); float k=min(fy,1.-fy)*124.;
  float wob=(N(p*.004)-.5)*5.; return vec2(min(j,k)+wob*.35, hash(vec2(floor(x),r))); }
float relief(vec2 p){ float g=pave(p).x; return (N(p*.0021)*3.+texture(uNoise,p*.011).g*1.2) - 3.6*(1.-smoothstep(.6,4.4,g)); }
void main(){
  vec2 s=(vec2(gl_FragCoord.x,-gl_FragCoord.y)-uOrigin)/uK; float si=sin(uTilt), co=cos(uTilt); // down is +
  float z=s.y*uD/(uD*si+s.y*co), x=s.x*(uD-z*co)/uD; vec2 p=vec2(x,z); vec3 col, extra=vec3(0.), n;
  float cut=1., d=abs(z-uMid)-uHalf;
  if(d>0.){
    float g; vec2 pv=pave(p); float north=step(z,uMid);
    float e=1.3; n=normalize(vec3(relief(p-vec2(e,0))-relief(p+vec2(e,0)),2.6*e,relief(p-vec2(0,e))-relief(p+vec2(0,e))));
    float big=N(p*.0009+.3), mid=N(p*.0043), fine=texture(uNoise,p*.021).g, speck=texture(uNoise,p*.013).b;
    vec3 bone=mix(vec3(.80,.745,.65),vec3(.93,.885,.80),big*.6+mid*.5); bone*=.93+.12*pv.y; bone=mix(bone,vec3(.74,.66,.56),smoothstep(.62,.8,mid)*.35);
    vec3 green=mix(vec3(.36,.47,.42),vec3(.55,.65,.57),big*.6+mid*.5); green*=.90+.17*pv.y; green=mix(green,vec3(.78,.84,.74),speck*.40); green=mix(green,vec3(.15,.25,.24),smoothstep(.58,.78,fine)*.30);
    col=mix(bone,green,north)*(.94+.12*fine); col*=1.-.42*(1.-smoothstep(0.,2.6,pv.x)); col=lin(col);
    cut=mix(.55,1.,smoothstep(0.,5.,d)); // the lip of the channel
  } else {
    float w1=N(vec2(p.x*.0032,p.y*.016)), w2=N(vec2(p.x*.0058,p.y*.021+.4)), w=w1+w2-1.; col=lin(mix(vec3(.03,.27,.36),vec3(.12,.50,.55),clamp(.5+w*.9,0.,1.)));
    n=normalize(vec3(w*.35,1.,(w1-w2)*.35)); extra=smoothstep(.56,.86,w1*.6+w2*.5)*uSun*vec3(.08,.13,.13);
    float in1=uHalf-abs(z-uMid); cut=mix(.35,1.,smoothstep(0.,7.,in1)); cut*=mix(.45,1.,smoothstep(3.,13.,uMid+uHalf-z)); // the near bank keeps the sun off it
  }
  float lit=clamp(dot(n,uL)/uL.y,0.,2.1); lit=mix(lit,1.,.25); vec3 L=uAmb*(n.y*.30+.78)+uSun*lit*cut; col=col*L+extra;
  col=col/(1.+max(vec3(0.),col-.72)*.62); o=vec4(pow(max(col,0.),vec3(1./2.2)),1.);
}`

const page = `<canvas id=c></canvas><script>
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
function noise(n = 512) { // R slow clouds, G grain, B specks; it tiles
  const oct = (cells) => { const g = Float32Array.from({ length: cells * cells }, rnd); return (x, y) => { x = x / n * cells; y = y / n * cells; const i = Math.floor(x), j = Math.floor(y), f = (t) => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j), G = (a, b) => g[(a % cells) + (b % cells) * cells]
    return (G(i, j) * (1 - u) + G(i + 1, j) * u) * (1 - v) + (G(i, j + 1) * (1 - u) + G(i + 1, j + 1) * u) * v } }
  const A = [4, 8, 16, 32, 64].map(oct), B = [64, 128, 256].map(oct), d = new Uint8Array(n * n * 4)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 0, w = 0, k = 1; for (const o of A) { a += o(x, y) * k; w += k; k *= .55 } a = (a / w - .5) * 1.9 + .5; const b = (B[0](x, y) + B[1](x, y) + B[2](x, y)) / 3, s = B[1](x, y), i = (y * n + x) * 4
    d[i] = Math.max(0, Math.min(255, a * 255)); d[i + 1] = Math.max(0, Math.min(255, ((b - .5) * 1.7 + .5) * 255)); d[i + 2] = s > .8 ? 255 * (s - .8) * 5 : 0; d[i + 3] = 255 }
  return d }
const grain = noise()
function paint({ w, h, k, origin, tilt, D, mid, half, sun }) {
  const c = document.getElementById('c'); c.width = w; c.height = h
  const gl = c.getContext('webgl2', { preserveDrawingBuffer: true, alpha: false }), sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x }
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, '#version 300 es\\nvoid main(){ vec2 v=vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.; gl_Position=vec4(v,0.,1.); }')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, ${JSON.stringify(FS)})); gl.linkProgram(p); gl.useProgram(p)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 512, 512, 0, gl.RGBA, gl.UNSIGNED_BYTE, grain); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  const U = (n) => gl.getUniformLocation(p, n), [az, el] = sun.at, L = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)]
  gl.uniform2f(U('uOrigin'), origin[0], -(h - origin[1])); gl.uniform1f(U('uK'), k); gl.uniform1f(U('uTilt'), tilt); gl.uniform1f(U('uD'), D); gl.uniform1f(U('uMid'), mid); gl.uniform1f(U('uHalf'), half); gl.uniform3fv(U('uL'), L); gl.uniform3fv(U('uSun'), sun.color); gl.uniform3fv(U('uAmb'), sun.amb)
  gl.viewport(0, 0, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3); return c.toDataURL('image/webp', sun.q) }
function stone() { const c = document.getElementById('c'); c.remove(); const e = document.createElement('canvas'); e.width = e.height = 256; const g = e.getContext('2d'), im = g.createImageData(256, 256)
  for (let i = 0; i < 65536; i++) { const j = ((i >> 8) * 2 * 512 + (i & 255) * 2) * 4, v = 128 + (grain[j] - 128) * .55 + (grain[j + 1] - 128) * .3; im.data.set([v, v, v, 255], i * 4) } g.putImageData(im, 0, 0); return e.toDataURL('image/webp', .6) }
</script>`

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const tab = await browser.newPage()
await tab.setContent(page)
const save = (name, url) => { const bytes = Buffer.from(url.split(',')[1], 'base64'); writeFileSync(path.join(own, name), bytes); console.log(name, Math.round(bytes.length / 1024), 'KB') }
const { tilt, far: D, channel } = eye
for (const [name, shot] of Object.entries(eye.floors)) {
  const k = shot.k
  save(`${name}.webp`, await tab.evaluate((a) => paint(a), { w: Math.round(shot.w * k), h: Math.round(shot.h * k), k, origin: [shot.w * k / 2, shot.above * k], tilt: tilt * Math.PI / 180, D, mid: channel.z, half: channel.d / 2, sun: { at: eye.sun.noon, color: [1.16, 1.03, .83], amb: [.20, .27, .50], q: shot.q } }))
}
save('stone.webp', await tab.evaluate(() => stone()))
await browser.close()
