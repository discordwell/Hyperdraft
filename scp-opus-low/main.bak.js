
const Q = new URLSearchParams(location.search), PHONE = innerWidth / innerHeight < .8
const B = PHONE ? LAYOUTS.boardPhone : LAYOUTS.boardDesk, H = PHONE ? LAYOUTS.hallPhone : LAYOUTS.hallDesk
const P = 'pics/frontend/public/scp-art/', art = (f) => P + f + '.png'
const el = (tag, cls, parent, css, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (css) Object.assign(e.style, css); if (html != null) e.innerHTML = html; parent && parent.appendChild(e); return e }
const px = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? v + 'px' : v]))
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const D = (a, b) => PHONE ? b : a // desk value, phone value

/* ---------- the cards of this match ---------- */
const DOOR = {
  blast: { n: 'Blast Door', k: 'wall', s: 4, c: 4, art: 'szb/szb-aftercare-vault-wing' },
  grid: { n: 'Surveillance Grid', k: 'eye', s: 2, c: 2, art: 'core/red-room-static' },
  team: { n: 'MTF Response Team', k: 'gun', s: 3, c: 3, art: 'core/mtf-doorbreaker' },
  bulk: { n: 'Reinforced Bulkhead', k: 'wall', s: 6, c: 6, art: 'core/last-door-protocol' },
}
const THING = {
  saint: { n: 'The Concrete Saint', v: 2, need: 4, art: 'core/the-concrete-saint' },
  ocean: { n: 'The Basement Ocean', v: 3, need: 5, art: 'core/basement-ocean' },
  moth: { n: 'The Moth in the Camera', v: 2, need: 4, art: 'core/moth-in-the-camera' },
  whale: { n: 'The Lucid Whale', v: 2, need: 4, art: 'oar/oar-lucid-whale-anomaly' },
  budget: { n: 'Containment Budget', v: 0, need: 0, art: 'mnr/mnr-junior-coordination-office' },
  moon: { n: 'The Borrowed Moon', v: 2, need: 4, art: 'core/borrowed-moon' },
}
const CREW = {
  crow: { n: 'Field Infiltrator', k: 'wall', p: 2, b: 1, art: 'goi/goi-hero-captain-crowbar-venn', poly: '40,10 44,8.5 50,9.5 54,12.5 55.5,16 54,20 56,22 60,25 61,30 61.5,35 62.5,40 62.5,46 60,50.5 59,53.5 70,52 79.5,50.3 81.8,49.8 80.3,47.4 83,46.6 85.6,50 87,54 86.2,57.6 82.5,59.2 79.6,58.4 82.3,56.4 82.7,54.5 70,55.6 57.5,57 60,62 62.5,68 62,71 65,77 66,84 66.5,92 66.5,100 62.5,100 60.5,90 56,83 53,77 49,71 45,66.5 41,65 38,66 35,70 32,74 29,80 26,87 23.5,94 21.5,100 13,100 14,92 15,82 18,77 19.5,71 20,66 21.5,63 18,62.7 14,62.2 12.3,60.6 15,58.3 18,56 19,50 20,44 22,38 24,33 25,26 27,22 32,19.5 37,18.5 38.5,14' },
  ghost: { n: 'Ghost', k: 'eye', p: 1, b: 1, art: 'core/rain-inside-the-elevator', poly: '70,20.3 74,19 79,20.8 82.7,25 83.2,29 81.2,31.5 82.2,36 81.2,38.5 83.2,41.5 85.5,47.3 89,44.6 91,42.3 94,41.2 94.8,42.8 92.3,45.5 92.8,48 89,51 87,55 83.7,58 82.7,60 83.2,66 84.2,70 83.7,78 82.7,82 81.7,90 81,100 59.8,100 59.8,90 60.8,80 60.8,70 60.3,62.5 59.2,64 59,59 56.8,58 56,54 57.2,48 57.8,42 59.8,38 62.3,34 66,31.3 67,27' },
  hex: { n: 'Saboteur', k: 'gun', p: 2, b: 2, art: 'goi/goi-hero-quartermaster-hex', poly: '46,23 50,21.5 54,24 56,29 61,33 66,41 67.5,51 66,58 60,60 61,69 59.5,85 27,87 25,68 28,64 30.5,61 30,52 33,42 41,34 43,28' },
  cash: { n: 'Black Budget', tool: 1, art: 'core/black-budget-requisition', poly: '10,33.6 20,32.2 40,29.8 62,28.8 64.3,31 63.2,38 61.6,47 60.8,51.4 67.3,54 65.6,61 70,62 74.2,66 76,70 78.5,74.5 73,80 64.2,82.5 64.2,87 50,93.3 46,94.2 27,98.4 24,97.6 11.6,74 12.6,70 9.6,64 9.2,50 8.7,40' },
}
const CARD = {
  hex: { n: 'Saboteur', c: 1, art: CREW.hex.art, at: '46% 50%', fx: [['gun', '2']], crew: 'hex', tip: 'Joins your crew. Breaks guard posts: strength 2, one more for every 2 coins.' },
  extract: { n: 'Extraction', c: 1, art: 'goi/goi-hero-the-defector-in-blue', at: '40% 50%', fx: [['card', '+2']], hand: 2, tip: 'Draw 2 cards.' },
  heist: { n: 'Data Heist', c: 1, art: 'core/archive-sprint', at: '55% 50%', fx: [['burn', '2'], ['card', '+1']], mill: 2, hand: 1, tip: 'The top 2 cards of their deck are lost. Draw a card.' },
  sabo: { n: 'Sabotage', c: 1, art: 'core/paperwork-bonfire', at: '62% 50%', fx: [['burn', '3']], mill: 3, tip: 'The top 3 cards of their deck are lost.' },
  market: { n: 'Black Market', c: 0, art: 'goi/goi-black-market-reliquary-anomaly', at: '50% 50%', fx: [['coin', '+2']], gain: 2, tip: 'Gain 2 coins.' },
}
const KIND = { wall: 'Barrier', gun: 'Guard post', eye: 'Sensor' }

/* ---------- the match, in the middle ---------- */
const START = () => ({
  turn: 6, purse: 7, foe: 6, matches: 4, burnt: [], score: 3, locked: 2, breach: 5, foeHand: 4, foeDeck: 21, foeTrash: 6, deck: 18, vault: ['moth'], step: 0, was: {},
  crew: ['crow', 'ghost', 'cash'], hand: ['hex', 'extract', 'heist', 'sabo', 'market'],
  cells: [
    { id: 'saint', known: 1, heat: 3, doors: ['blast', 'grid'], shut: [1, 1] },
    { id: 'ocean', heat: 3, doors: ['bulk', 'team'], shut: [0, 0] },
    { id: 'whale', heat: 1, doors: ['team'], shut: [1] },
    { id: null, empty: 1, heat: 0, doors: [], shut: [] },
  ],
})
let S = START(), past = [], sealed = '', moment = 0

/* ---------- numbers and signs, drawn ---------- */
const N = {
  0: 'M30 9C14 9 9 24 9 50S14 91 30 91 51 76 51 50 46 9 30 9Z', 1: 'M12 25L32 10V92', 2: 'M10 31C10 16 18 9 30 9S51 17 51 30C51 48 12 66 10 91H52',
  3: 'M11 22C15 13 22 9 30 9 42 9 49 17 49 28S41 47 27 47C42 47 51 56 51 69S42 91 30 91C20 91 13 86 9 77', 4: 'M41 92V9L8 67H55', 5: 'M48 9H16L12 46C17 41 23 39 30 39 43 39 51 49 51 65S42 91 29 91C20 91 13 87 9 79',
  6: 'M47 18C43 12 37 9 31 9 15 9 9 26 9 56 9 80 17 91 30 91S51 81 51 66 43 42 30 42 11 52 9 64', 7: 'M8 9H52C40 30 27 55 24 92', 8: 'M30 46C19 46 12 39 12 28S19 9 30 9 48 17 48 28 41 46 30 46C17 46 9 55 9 69S17 91 30 91 51 82 51 69 43 46 30 46Z',
  9: 'M13 82C17 88 23 91 29 91 45 91 51 74 51 44 51 20 43 9 30 9S9 19 9 34 17 58 30 58 49 48 51 36', '+': 'M30 32V74M9 53H51', '-': 'M10 53H48', '/': 'M46 5L12 97', '?': 'M11 28C12 15 20 9 30 9S50 17 50 29C50 44 30 46 30 66M30 84V91', '>': 'M8 53H56M40 36L57 53 40 70', x: 'M12 36L48 72M48 36L12 72',
}
const ADV = { 1: 46, '+': 62, '-': 60, '/': 58, '>': 78 }
function num(s, h, cls = '', w = 13) {
  let x = 0, d = ''
  for (const c of String(s)) { d += `<path transform="translate(${x} 0)" d="${N[c]}"/>`; x += ADV[c] || 66 }
  return `<svg class="n ${cls}" width="${h * (x + 4) / 100}" height="${h}" viewBox="0 0 ${x} 100"><g fill="none" stroke-width="${w}" stroke-linecap="${/cut|lit/.test(cls) ? 'butt' : 'round'}" stroke-linejoin="${/cut|lit/.test(cls) ? 'miter' : 'round'}">${d}</g></svg>`
}
const IC = {
  coin: '<circle cx="12" cy="12" r="9.3"/><rect x="8.6" y="8.6" width="6.8" height="6.8"/>', wall: '<path d="M3 4H21V20H3ZM3 9.4H21M3 14.7H21M9 4V9.4M15 4V9.4M12 9.4V14.7M9 14.7V20M15 14.7V20"/>',
  gun: '<circle cx="12" cy="12" r="6.6"/><path d="M12 1.5V8.5M12 15.5V22.5M1.5 12H8.5M15.5 12H22.5"/>', eye: '<path d="M1.5 12C6 4.6 18 4.6 22.5 12 18 19.4 6 19.4 1.5 12Z"/><circle cx="12" cy="12" r="3.1"/>',
  heat: '<path d="M12.2 2C13.4 7.6 19 10 19 15.6A7 6.6 0 0 1 5 15.6C5 11.8 7.6 10.4 8.4 6.8 10.4 8.2 11.4 9.8 11.5 11.7 13 9.6 13.2 5.6 12.2 2Z"/>', card: '<path d="M6 3H18V21H6Z"/>', burn: '<path d="M7 3H17V21H7Z M2.5 19L21.5 5"/>',
  lock: '<path d="M4.5 11H19.5V21.5H4.5ZM7.6 11V7.4A4.4 4.4 0 0 1 16.4 7.4V11M12 14.5V18"/>', open: '<path d="M4.5 11H19.5V21.5H4.5ZM7.6 11V6.4A4.4 4.4 0 0 1 16 4.6M12 14.5V18"/>', crack: '<path d="M15 1L8 9.5 14.5 12.5 7 23"/>',
  back: '<path d="M10 4L3.5 10.5 10 17M3.5 10.5H15A5.2 5.2 0 0 1 15 21H10"/>', out: '<path d="M4 21.5L13 10.5M12 8.6C14 7 11.4 5 13.6 2.6M17 10C19 8 16 6.4 18.4 3.6"/>', deck: '<path d="M4 7.5H14.5V21.5H4ZM8.5 7.5V3H19.5V17H14.5"/>', menu: '<path d="M3 6H21M3 12H21M3 18H21"/>', man: '<circle cx="12" cy="6.5" r="4"/><path d="M4 22C4 14.5 8 12.6 12 12.6S20 14.5 20 22"/>',
}
const ic = (k, s, cls = '', w = 2.3) => `<svg class="n ${cls}" width="${s}" height="${s}" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">${IC[k]}</g></svg>`
// a number that is about to change: the old one small and faint, the new one in its place
const val = (now, next, h, cls) => next == null || next === now ? num(now, h, cls) : `<span class="was">${num(now, h * .62, cls)}</span>${num(next, h, cls + ' will')}`
const coin = (n, s, bg = '#ffe873') => `<span class="coin" style="width:${s}px;height:${s}px"><svg width="${s}" height="${s}" viewBox="0 0 40 40"><circle cx="20" cy="21" r="18" fill="#6d5a12"/><circle cx="20" cy="19.4" r="18" fill="${bg}"/><circle cx="20" cy="19.4" r="14.6" fill="none" stroke="#8b7419" stroke-width="1.3"/></svg><span style="position:absolute;left:0;right:0;top:${s * .2}px;display:flex;justify-content:center">${n == null ? '' : num(n, s * .56, 'ink', 15)}</span></span>`

/* ---------- light: the baked lamps, each on its own knob, and one live flame ---------- */
const VS = `#version 300 es
in vec2 a;out vec2 uv;void main(){uv=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}`
const FS = `#version 300 es
precision highp float;in vec2 uv;out vec4 o;
uniform sampler2D L0,L1,L2,L3,L4,L5,L6,L7,A,G;uniform vec3 T[8];uniform float M[8];uniform vec2 S;uniform vec3 C;uniform float DM,t,WY;uniform vec4 V[18];uniform int NV;uniform vec3 F,FC;uniform vec4 BR[3];uniform vec3 BC[3];
float g(sampler2D s,vec2 u){float v=texture(s,u).r;return pow(v,2.2);}
float inside(vec2 q,vec4 r,float s){vec2 a=smoothstep(r.xy-s,r.xy+s,q)*(1.-smoothstep(r.zw-s,r.zw+s,q));return a.x*a.y;}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 p=uv*S;vec2 u=uv;vec3 ge=texture(G,uv).rgb;float d=ge.b*DM;if(d<7.)d=0.;vec2 W=C.xy+(p-C.xy)*(C.z+d)/C.z;
 float wn=WY>0.?smoothstep(WY-7.,WY-1.,W.y)*smoothstep(4.,12.,d):0.;bool wet=wn>.02;
 if(wet){float k=(p.y-C.y)/(S.y-C.y);u.x+=(sin(W.y*.9-d*.21+t*1.7)+.7*sin(d*.11+t*1.1+p.x*.015))*2.2/S.x;u.y+=sin(d*.13+p.x*.03+t*1.4)*.8/S.y;}
 vec3 s=T[0]*g(L0,u)*M[0]*(1.16-.42*smoothstep(.05,1.25,uv.x*.62+uv.y*.62))+T[1]*g(L1,u)*M[1]+T[2]*g(L2,u)*M[2]+T[3]*g(L3,u)*M[3]+T[4]*g(L4,u)*M[4]+T[5]*g(L5,u)*M[5]+T[6]*g(L6,u)*M[6]+T[7]*g(L7,u)*M[7];
 s*=1.+1.1*wn;
 vec3 al=pow(texture(A,uv).rgb,vec3(2.2));
 if(FC.r>0.){vec3 X=vec3(W,-d);vec3 L=F-X;float r2=dot(L,L);vec2 xy=ge.rg*2.-1.;vec3 n=vec3(xy,sqrt(max(0.,1.-dot(xy,xy))));if(d<3.)n=normalize(mix(n,vec3(0.,0.,1.),.85));float nl=max(dot(n,L)/sqrt(r2),0.);
  float sh=1.;if(d>2.&&NV>0){vec2 q=X.xy+L.xy*(d/(d+F.z));sh=0.;for(int i=0;i<NV;i++)sh=max(sh,inside(q,V[i],1.5+d*.04));}
  float R=S.y>S.x?90.:150.;float fall=1./(1.+r2/(R*R)*1.6);fall*=fall;
  s+=FC*sh*(nl*.92+.08)*fall*4.6;
  if(wet){float w=9.+d*.05;float x=(p.x-F.x)+sin(d*.2+t*2.)*5.;s+=FC*exp(-x*x/(w*w))*.55*exp(-abs(F.y-C.y)*.0004);}
  float h=length(p-F.xy);s+=FC*exp(-h/(R*.35))*.10/max(al,vec3(.2));}
 vec3 c=al*s;
 for(int i=0;i<3;i++){vec4 r=BR[i];if(r.z>0.){vec2 q=max(max(r.xy-p,p-r.zw),0.);float k=length(q)/(S.x>S.y?70.:26.);c+=BC[i]*exp(-k*1.25)*(.35+.65*al);}}
 vec2 e=uv-.5;c*=1.-.42*dot(e,e)*(S.x>S.y?1.6:1.1);
 c=c*(1.+c/9.)/(1.+c)*1.25;c=pow(clamp(c,0.,1.),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.42);c+=(hash(p+t)-.5)*.012;o=vec4(c,1);}`
class Light {
  constructor(cv, L, name, rects, water) {
    this.L = L; this.water = water || 0; this.meta = BAKED[name].meta; this.src = BAKED[name].img; this.rects = rects
    this.T = Array.from({ length: 8 }, () => [0, 0, 0]); this.goal = null; this.flame = null; this.blooms = []
    const dpr = clamp(devicePixelRatio || 1, 1, 2); cv.width = L.W * dpr; cv.height = L.H * dpr; this.cv = cv
    this.gl = cv.getContext('webgl2', { antialias: false, alpha: false })
  }
  async load() {
    const im = await Promise.all(this.src.map(async (s) => { const i = new Image(); i.src = s; await i.decode(); return i }))
    const g = this.gl; if (!g) { const c = this.cv.getContext('2d'); c.drawImage(im[im.length - 2], 0, 0, this.cv.width, this.cv.height); c.globalCompositeOperation = 'multiply'; c.drawImage(im[0], 0, 0, this.cv.width, this.cv.height); return }
    const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(x)); return x }
    const p = this.p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p); g.useProgram(p)
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0)
    const n = im.length - 2, name = (i) => i < n ? 'L' + i : i === n ? 'A' : 'G'; this.u = {}
    const u = (k) => this.u[k] ||= g.getUniformLocation(p, k); this.U = u
    for (let i = 0; i < 10; i++) { const k = i < 8 ? i : i - 8 + n, src = i < 8 && i >= n ? null : im[k]
      g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture())
      if (src) g.texImage2D(g.TEXTURE_2D, 0, i < 8 ? g.R8 : g.RGB8, i < 8 ? g.RED : g.RGB, g.UNSIGNED_BYTE, src); else g.texImage2D(g.TEXTURE_2D, 0, g.R8, 1, 1, 0, g.RED, g.UNSIGNED_BYTE, new Uint8Array([0]))
      for (const [q, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, q, v)
      g.uniform1i(u(i < 8 ? 'L' + i : i === 8 ? 'A' : 'G'), i) }
    g.uniform1fv(u('M'), [...this.meta.max, 0, 0, 0].slice(0, 8)); g.uniform2f(u('S'), this.L.W, this.L.H); g.uniform3fv(u('C'), this.L.cam); g.uniform1f(u('DM'), this.meta.depth); g.uniform1f(u('WY'), this.water)
    g.uniform1i(u('NV'), this.rects.length); if (this.rects.length) g.uniform4fv(u('V'), this.rects.flatMap((r) => [r.x0, r.y0, r.x1, r.y1]))
    this.ready = true
  }
  set(goal, now) { this.goal = goal; if (now) this.T = goal.map((x) => [...x]) }
  draw(t) {
    const g = this.gl; if (!this.ready) return
    if (this.goal) this.T.forEach((a, i) => a.forEach((v, k) => { a[k] += ((this.goal[i] || [0, 0, 0])[k] - v) * .14 }))
    g.viewport(0, 0, this.cv.width, this.cv.height); g.uniform3fv(this.U('T'), this.T.flat()); g.uniform1f(this.U('t'), t)
    const f = this.flame, fl = f ? f.i * (1 + .07 * Math.sin(t * 21) + .05 * Math.sin(t * 37 + 1)) : 0
    g.uniform3f(this.U('F'), f ? f.x : 0, f ? f.y : 0, D(64, 34)); g.uniform3f(this.U('FC'), 1.0 * fl, .70 * fl, .34 * fl)
    const br = [], bc = []; for (let i = 0; i < 3; i++) { const b = this.blooms[i]; br.push(...(b ? b.r : [0, 0, 0, 0])); bc.push(...(b ? b.c : [0, 0, 0])) }
    g.uniform4fv(this.U('BR'), br); g.uniform3fv(this.U('BC'), bc); g.drawArrays(g.TRIANGLES, 0, 3)
  }
}

/* ---------- a curtain with something hot behind it ---------- */
const RAMP = [[0, 13, 4, 8], [.12, 52, 7, 18], [.3, 128, 13, 36], [.52, 208, 36, 58], [.74, 247, 104, 100], [.95, 255, 190, 168], [1.25, 255, 244, 228]]
const ramp = (v) => { v = clamp(v, 0, 1.249); let i = 0; while (v > RAMP[i + 1][0]) i++; const a = RAMP[i], b = RAMP[i + 1], k = (v - a[0]) / (b[0] - a[0]); return [1, 2, 3].map((q) => a[q] + (b[q] - a[q]) * k) }
const LUT = Array.from({ length: 1024 }, (_, i) => ramp(i / 1023 * 1.249))
function curtain(w, h, power, { folds = 10, seed = 1, front = .06, k = 2, hem = 1 } = {}) {
  const c = document.createElement('canvas'), W = c.width = Math.round(w * k), Hh = c.height = Math.round(h * k), x = c.getContext('2d'), im = x.createImageData(W, Hh), d = im.data; c.style.width = w + 'px'; c.style.height = h + 'px'
  const s = Math.sin, tau = 6.2832; let r = 7
  for (let j = 0; j < Hh; j++) { const v = j / Hh, sag = .3 + .7 * v
    for (let i = 0; i < W; i++) { const u = i / W
      const a = tau * (folds * u + .24 * s(tau * (u * 1.3 + seed * .31)) + .13 * s(tau * (u * 3.1 + seed * .7)) * sag + .035 * v * s(tau * (v * 1.1 + u * 2.3 + seed)))
      const q = 2 * a + 1.1 + .9 * s(v * 2 + seed), hh = Math.cos(a) + .3 * Math.cos(q), dh = -s(a) - .6 * s(q), len = Math.sqrt(1 + 2.4 * dh * dh)
      const T = Math.exp(-.62 * (len - 1)) * (.8 + .2 * hh), lx = u - .5, ly = v - .80
      r = (r * 1103515245 + 12345) & 0x7fffffff; const weave = .965 + .07 * (r / 0x7fffffff) + .02 * s(j * 1.7)
      let E = 1 / (1 + 4.6 * lx * lx + 2.1 * ly * ly); E *= .42 + .58 * Math.min(1, v * 1.7)
      let val = E * T * weave * power; if (v > .955 && v < .967) val *= .55; if (hem && v > .985) val = power * .9
      const top = .45 + .55 * Math.min(1, v / .13), L = LUT[clamp((val * top / 1.249 * 1023) | 0, 0, 1023)], fr = front * (.62 - .38 * dh) * (.55 + .45 * hh) * weave * top * (1 - .35 * v), o = (j * W + i) * 4
      d[o] = L[0] + 235 * fr; d[o + 1] = L[1] + 52 * fr; d[o + 2] = L[2] + 74 * fr; d[o + 3] = 255 } }
  x.putImageData(im, 0, 0); return c
}
const POWER = [.0, .42, .8, 1.2, 1.5, 1.7]

/* ---------- the page ---------- */
const fit = document.getElementById('fit'), tipEl = document.getElementById('tip')
Object.assign(fit.style, px({ width: B.W, height: B.H }))
let scale = 1
const refit = () => { const w = document.documentElement.clientWidth, h = document.documentElement.clientHeight; scale = Math.min(w / B.W, h / B.H); fit.style.transform = `translate(${(w - B.W * scale) / 2}px,${(h - B.H * scale) / 2}px) scale(${scale})` }
refit(); addEventListener('resize', refit)
const board = el('div', 'scene', fit), hall = el('div', 'scene gone fade', fit)
const cvB = el('canvas', 'gl', board), cvH = el('canvas', 'gl', hall)
const voids = [...Object.values(B.rooms), ...B.vault, ...B.cells, ...B.shafts, ...(B.halls || []), B.drain]
const LB = new Light(cvB, B, B.name, voids, B.water), LH = new Light(cvH, H, H.name, [], 0)
const world = el('div', 'a', board, { inset: 0 }), marks = el('div', 'a', board, { inset: 0, pointerEvents: 'none', zIndex: 40 }), handEl = el('div', 'a', board, { inset: 0, pointerEvents: 'none', zIndex: 30 })

const back = (L, r, z) => { const k = L.cam[2] / (L.cam[2] + z), f = (x, c) => c + (x - c) * k; return { x: f(r.x0, L.cam[0]), y: f(r.y0, L.cam[1]), w: (r.x1 - r.x0) * k, h: (r.y1 - r.y0) * k } }
function room(r, z, a, crop, parent, cls = '') { // a painting on the back wall, seen through the opening
  const o = el('div', 'room ' + cls, parent, px({ left: r.x0, top: r.y0, width: r.x1 - r.x0, height: r.y1 - r.y0 }))
  if (a) { const b = back(B, r, z), sz = b.w / crop[2]; const pic = el('div', 'pic', o, px({ left: b.x - r.x0, top: b.y - r.y0, width: b.w, height: b.h })); pic.style.backgroundImage = `url(${art(a)})`; pic.style.backgroundSize = `${sz}px ${sz}px`; pic.style.backgroundPosition = `${-clamp(crop[0] * sz - b.w / 2, 0, Math.max(0, sz - b.w))}px ${-clamp(crop[1] * sz - b.h / 2, 0, Math.max(0, sz - b.h))}px`; if (crop[3]) pic.style.filter = `brightness(${crop[3]})` }
  return o
}
const tip = (e, title, text) => { e.dataset.t = title; e.dataset.d = text || ''; return e }
const mark = (x, y, html, parent = marks, o = {}) => el('div', 'mark', parent, { ...px({ left: x, top: y, gap: o.gap ?? D(7, 4) }), transform: `translate(${o.ax ?? 0}%,${o.ay ?? -50}%)` + (o.rot ? ` rotate(${o.rot}deg)` : '') }, html)

const GEO = PHONE ? {
  strip: 24, stripFont: 12, foe: { x: 8, y: 60, h: 34, ic: 20 }, roomNum: 17, roomY: 103, doorNum: 21, doorIc: 17, score: { x: 292, y: 566, h: 30, ic: 20 }, moon: { x: 346, y: 566, d: 58 },
  crew: [{ x: 46, h: 128, y: 662 }, { x: 160, h: 122, y: 662 }, { x: 206, h: 74, y: 660 }], hand: { x: 9, y: 727, w: 86, h: 113, step: 71.5, name: 10.5, coin: 25, fx: 14, foot: 32 },
  box: { x: 8, y: 671, w: 62, h: 52 }, purse: { x: 82, y: 696, h: 32, ic: 22 }, deck: { x: 164, y: 696 }, undo: { x: 214, y: 679, w: 70, h: 34 }, end: { x: 290, y: 679, w: 94, h: 34 }, tape: 14, crack: { x: 0, y: 0 },
} : {
  strip: 34, stripFont: 15, foe: { x: 40, y: 98, h: 64, ic: 40 }, roomNum: 32, roomY: 190, doorNum: 28, doorIc: 25, score: { x: 40, y: 832, h: 50, ic: 34 }, moon: { x: 92, y: 742, d: 116 },
  crew: [{ x: 172, h: 200, y: 888 }, { x: 362, h: 192, y: 890 }, { x: 464, h: 112, y: 888 }], hand: { x: 706, y: 682, w: 170, h: 238, step: 131, name: 16, coin: 44, fx: 23, foot: 54 },
  box: { x: 1424, y: 700, w: 112, h: 112 }, purse: { x: 1562, y: 738, h: 76, ic: 46 }, deck: { x: 1424, y: 862 }, undo: { x: 1500, y: 836, w: 88, h: 54 }, end: { x: 1598, y: 836, w: 112, h: 54 }, tape: 18,
}

function figure(c, h, cls = '') { // a painting cut out with scissors
  const pts = c.poly.split(' ').map((p) => p.split(',').map(Number)), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs) - 1.4, x1 = Math.max(...xs) + 1.4, y0 = Math.min(...ys) - 1.4, y1 = Math.max(...ys), id = 'c' + Math.random().toString(36).slice(2), w = h * (x1 - x0) / (y1 - y0)
  const mid = (a, b) => `${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2}`, n = pts.length, path = `M${mid(pts[n - 1], pts[0])}` + pts.map((q, i) => `Q${q[0]} ${q[1]} ${mid(q, pts[(i + 1) % n])}`).join('') + 'Z'
  return { w, html: `<svg class="fig ${cls}" width="${w}" height="${h}" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" style="overflow:hidden;position:relative"><defs><clipPath id="${id}"><path d="${path}"/></clipPath></defs><path d="${path}" fill="#f3efe2" stroke="#f3efe2" stroke-width="1.9" stroke-linejoin="round"/><image href="${art(c.art)}" width="100" height="100" clip-path="url(#${id})" style="filter:brightness(1.75) contrast(.96)"/></svg>` }
}
const stick = (w, h, lit) => `<svg width="${w}" height="${h}" viewBox="0 0 14 112" style="filter:drop-shadow(1px 3px 2px rgba(0,0,0,.45))"><path d="M4.4 12L9.4 12 9 112 5 112Z" fill="#e3c792"/><path d="M7.6 12L9.4 12 9 112 7.2 112Z" fill="#b8935a"/>${lit === 'burnt' ? '<path d="M4 40C5 28 2 18 6 4 11 12 9 28 9.6 42Z" fill="#1c1a19"/>' : `<ellipse cx="7" cy="9" rx="5.2" ry="8.4" fill="${lit ? '#4a2a1c' : '#2f6d63'}"/><ellipse cx="5.6" cy="6.4" rx="1.8" ry="3.2" fill="#fff" opacity=".4"/>`}</svg>`
const flame = (w) => `<svg width="${w}" height="${w * 1.9}" viewBox="0 0 40 76"><defs><radialGradient id="fg" cx=".5" cy=".62" r=".6"><stop offset="0" stop-color="#fffbe6"/><stop offset=".45" stop-color="#ffe27a"/><stop offset="1" stop-color="#ffab3d"/></radialGradient></defs><path d="M20 2C24 20 37 34 35 53A15 17 0 0 1 5 53C4 38 15 26 20 2Z" fill="url(#fg)" style="filter:drop-shadow(0 0 7px rgba(255,196,84,.95)) drop-shadow(0 0 22px rgba(255,170,60,.6))"/><path d="M20 34C22 44 28 50 27 58A7 9 0 0 1 13 58C12 50 18 44 20 34Z" fill="#fffef4"/><path d="M10 60A11 12 0 0 0 30 60 13 13 0 0 1 10 60Z" fill="#6fa8e8" opacity=".55"/></svg>`

let targets = []
/* ---------- the strip ---------- */
const strip = el('div', '', fit, { ...px({ height: GEO.strip, fontSize: GEO.stripFont, padding: D('0 40px', '0 10px') }), gap: D('18px', '10px') }); strip.id = 'strip'
strip.innerHTML = `<span>Subvert</span><span id="turn" style="opacity:.6">Turn ${S.turn}</span>`; const mn = el('button', '', strip, null, ic('menu', D(20, 15), '', 2.4)); tip(mn, 'Menu', '')

/* ---------- the site and the drain ---------- */
function render() {
  world.innerHTML = handEl.innerHTML = ''; targets = []
  const foe = moment === 3, z = B.zRoom, g = GEO
  // guards' floor
  tip(room(B.rooms.hq, z, 'core/red-team-the-veil', [.52, D(.44, .44), D(.8, .74), 2.3], world), 'Command', 'Break in here and they lose a card from their hand.')
  tip(room(B.rooms.lab, z, 'core/amnestic-pharmacy', [.5, .37, D(.98, .8), 1.25], world), 'Research', 'Break in here and the top 2 cards of their deck are lost.')
  tip(room(B.rooms.arc, z, 'core/deepwell-archive', [.62, .5, D(.8, .7), 1.9], world), 'Archives', 'Break in here and you draw a card.')
  B.vault.forEach((r, i) => { const t = THING[PHONE ? S.vault[S.vault.length - 1] : S.vault[i]], o = room(r, z, t && t.art, [.5, t === THING.saint ? .34 : .5, D(1, .8), 1.75], world); if (!t) o.style.background = 'linear-gradient(#0c1514aa,#0c151466)'; else tip(o, t.n, `Locked away: ${t.v} for the guards.`) })
  world.querySelectorAll('.room').forEach((r) => el('div', 'glass', r))
  for (const k of ['hq', 'lab', 'arc']) targets.push({ id: k, r: B.rooms[k] })
  // cells
  S.cells.forEach((c, i) => {
    const r = B.cells[i], t = c.known && c.id ? THING[c.id] : null
    if (t) { const o = tip(room(r, B.zCell, t.art, D([.5, .5, 1, 1.5], [.52, .34, .98, 1.5]), world), t.n, `Worth ${t.v}. The guards lock it at heat ${t.need}.`); el('div', 'glass', o) }
    else if (!c.empty && !c.gone) {
      const o = el('div', 'room hot', world, px({ left: r.x0, top: r.y0, width: r.x1 - r.x0, height: r.y1 - r.y0 })); o.appendChild(curtain(r.x1 - r.x0, r.y1 - r.y0, POWER[c.heat], { folds: D(11, 9), seed: i + 1, k: D(2, 3), front: c.heat ? .06 : .3 }))
      const st = el('div', 'stir', o); st.style.animationDelay = -i * 4.6 + 's'; el('div', 'a', o, { inset: 0, boxShadow: 'inset 0 14px 20px -8px rgba(20,0,5,.75), inset 0 0 12px rgba(30,0,8,.45)' }); tip(o, 'Something is in there', 'The guards heat it to lock it away. The hotter, the sooner, and the more it is worth.')
    }
    if (c.empty && !(foe && S.step === 2) || c.gone) { const o = el('div', 'a', world, { ...px({ left: r.x0, top: r.y0, width: r.x1 - r.x0, height: r.y1 - r.y0 }), background: 'linear-gradient(170deg,rgba(48,66,70,.92),rgba(92,112,112,.62))', mixBlendMode: 'multiply' }); tip(o, 'An empty cell', '') }
    if (foe && i === 3 && S.step === 2) lowering(r)
    if (!c.empty && !c.gone && !(PHONE && !c.heat)) { // heat: cut through the plaster into the hot room
      const hc = c.heat ? D('lit', 'hotlit') : 'cut', h = `${ic('heat', D(42, 22), hc, 2.6)}${num(c.known ? `${c.heat}/${t.need}` : c.heat, D(60, 28), hc, 13)}`
      if (PHONE) mark(r.x1 - 8, r.y1 - 20, h, world, { ax: -100, gap: 2 }); else mark(B.shafts[i].x1 + 20, r.y1 + 54, h, world, { gap: 4 })
    }
    c.doors.forEach((d, k) => { const s = B.vertical ? { x: B.shafts[i].x0, y: B.slots[k], w: B.shafts[i].x1 - B.shafts[i].x0, h: B.slab } : { x: B.slots[k], y: B.halls[i].y0, w: B.slab, h: B.halls[i].y1 - B.halls[i].y0 }
      const o = el('div', 'a', world, { ...px({ left: s.x, top: s.y, width: s.w, height: s.h }), display: 'flex', flexDirection: PHONE ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: D('14px', '3px'), color: '#26302f' })
      if (c.shut[k]) { o.innerHTML = ic(DOOR[d].k, GEO.doorIc, 'enam', 2.3) + num(DOOR[d].s, GEO.doorNum, 'enam', 14); tip(o, DOOR[d].n, `${KIND[DOOR[d].k]}, strength ${DOOR[d].s}. It is shut for good.`) }
      else tip(o, 'An open door', 'The guards may pay to shut it when you come through.') })
    targets.push({ id: i, r: { x0: r.x0 - D(6, 0), x1: r.x1 + D(6, 0), y0: r.y0, y1: PHONE ? r.y1 : B.shafts[i].y1 + 26 }, cell: i })
    if (PHONE) targets.push({ id: i, r: { x0: 46, x1: 154, y0: r.y1 - 58, y1: r.y1 + 4 }, cell: i })
  })
  { const y = B.water, L = el('div', 'a', world, { ...px({ left: 0, top: y - 1.5, width: B.W, height: 3 }), background: 'linear-gradient(90deg,rgba(150,215,215,.35),rgba(255,170,205,.75) 38%,rgba(190,215,225,.4) 60%,rgba(150,215,215,.35))', pointerEvents: 'none' }); if (PHONE) L.style.background = 'rgba(160,220,220,.4)' }
  // crew
  let cx = 0
  S.crew.forEach((k, i) => { const c = CREW[k], p = g.crew[i] || { x: g.crew[2].x + D(120, 40), h: g.crew[2].h * 1.2, y: g.crew[2].y }, f = figure(c, p.h), e = el('div', 'stand', world, px({ left: p.x, top: p.y - p.h, width: f.w, height: p.h })); e.dataset.k = k
    el('div', 'mirror', e, null, f.html.replace(/id="c/g, 'id="m').replace(/#c/g, '#m')); el('div', '', e, { position: 'relative' }, f.html)
    const t = el('div', 'tag', e, { left: '50%', bottom: D('-6px', '-4px'), transform: `translateX(-50%) rotate(${[-1.5, 1.2, -1][i % 3]}deg)`, padding: D('4px 9px 4px 7px', '2px 5px 2px 4px') })
    t.innerHTML = c.tool ? `${ic('coin', D(22, 14))}${num('+3', D(24, 15), '', 14)}` : `${ic(c.k, D(24, 15))}${num(c.p, D(27, 17), '', 14)}`
    tip(e, c.n, c.tool ? 'Carry a match to it: 3 coins.' : `Breaks every ${KIND[c.k].toLowerCase()}. Strength ${c.p}, and 1 more for ${c.b === 1 ? 'every coin' : c.b + ' coins'} you pay.`)
    if (c.tool) targets.push({ id: 'cash', r: { x0: p.x, x1: p.x + f.w, y0: p.y - p.h - 20, y1: p.y + 20 } }) })
  // what you have set free hangs over your heads
  const m = g.moon; const mo = el('div', 'a', world, px({ left: m.x - m.d / 2, top: m.y - m.d / 2, width: m.d, height: m.d }))
  el('div', 'a', mo, { left: '50%', bottom: '98%', width: '2px', height: D('26px', '24px'), background: '#d9d4c2' }); const disc = el('div', 'a', mo, { inset: 0, borderRadius: '50%', border: D('3px', '2px') + ' solid #f3efe2', backgroundImage: `url(${art(THING.moon.art)})`, backgroundSize: '390%', backgroundPosition: '66.4% 27.6%', filter: 'brightness(1.15)', boxShadow: '0 0 34px rgba(214,232,240,.42),0 5px 10px rgba(0,0,0,.4)' }); tip(mo, THING.moon.n, 'You set it free: 3.')
  // hand
  if (!foe) S.hand.forEach((k, i) => { const e = cardEl(k), n = S.hand.length, st = Math.min(g.hand.step, D(660, 360) / n); Object.assign(e.style, px({ left: g.hand.x + i * st, top: g.hand.y + Math.abs(i - (n - 1) / 2) * D(4, 1.5) })); e.style.transform = e.dataset.rest = `rotate(${(i - (n - 1) / 2) * D(1.5, .8)}deg)`; e.style.zIndex = i; e.style.pointerEvents = 'auto'; e.dataset.i = i; handEl.appendChild(e); holdable(e, { card: k, i }) })
  else S.hand.forEach((k, i) => { const e = cardEl(k), st = Math.min(g.hand.step, D(660, 360) / S.hand.length); Object.assign(e.style, px({ left: g.hand.x + i * st, top: g.hand.y + D(34, 12) })); e.style.filter = 'brightness(.52)'; handEl.appendChild(e) })
  // matches: one for each thing you may still do
  const bx = g.box, mbox = tip(el('div', 'a', handEl, { ...px({ left: bx.x, top: bx.y, width: bx.w, height: bx.h }), pointerEvents: 'auto' }), 'Matches', 'One for each thing you do. Carry one to a cell to break in, to your coins for 2 more, to your deck for a card.')
  const mh = D(106, 50), mw = D(mh / 8, 8)
  for (let i = 0; i < 4; i++) { const spent = i >= S.matches || foe, e = el('div', 'match', mbox, { ...px({ left: bx.w * (.12 + i * .205), top: spent ? bx.h * .1 : -bx.h * .04, width: mw, height: mh }), transform: `rotate(${[-7, -2, 3, 8][i]}deg)` }, stick(mw, mh, spent ? 'burnt' : 0)); if (!spent) holdable(e, { match: 1 }) }
  el('div', 'a', mbox, { left: 0, right: 0, bottom: 0, height: '52%', pointerEvents: 'none' }, `<svg width="100%" height="100%" viewBox="0 0 112 58" preserveAspectRatio="none" style="filter:drop-shadow(0 5px 6px rgba(0,0,0,.5))"><path d="M1 3L111 0V54L1 58Z" fill="#efe8d2"/><path d="M1 40L111 37V54L1 58Z" fill="#6b4a3c"/><path d="M1 3L111 0V4L1 7Z" fill="#b9b096"/><circle cx="56" cy="21" r="12" fill="none" stroke="#2f6d63" stroke-width="3"/><path d="M56 13C57 19 62 20 62 25A6 5 0 0 1 50 25C50 21 55 19 56 13Z" fill="#2f6d63"/></svg>`)
  // your deck
  const dk = tip(el('div', 'a', handEl, { ...px({ left: g.deck.x, top: g.deck.y }), transform: 'translateY(-50%)', pointerEvents: 'auto', display: 'flex', alignItems: 'center', gap: D('6px', '3px'), color: 'var(--chalk)' }), 'Your deck', 'Carry a match here to draw a card.'); dk.id = 'deck'
  targets.push({ id: 'deck', r: D({ x0: 1400, x1: 1492, y0: 820, y1: 920 }, { x0: 152, x1: 208, y0: 676, y1: 716 }) }, { id: 'purse', r: D({ x0: 1546, x1: 1728, y0: 680, y1: 812 }, { x0: 76, x1: 150, y0: 676, y1: 716 }) })
  // undo and end turn, on tape
  const un = el('button', 'tape' + (past.length && !foe ? '' : ' off'), handEl, { ...px({ left: g.undo.x, top: g.undo.y, width: g.undo.w, height: g.undo.h, fontSize: g.tape }), pointerEvents: 'auto', transform: 'rotate(-1.4deg)' }, `<span>${ic('back', D(20, 14), '', 2.8)}</span><span>Undo</span>`); un.onclick = undo; tip(un, 'Undo', past.length ? 'Take back the last thing you did.' : sealed || 'You have done nothing yet this turn.')
  const en = el('button', 'tape' + (foe ? ' off' : ''), handEl, { ...px({ left: g.end.x, top: g.end.y, width: g.end.w, height: g.end.h, fontSize: g.tape }), pointerEvents: 'auto', transform: 'rotate(1deg)' }, `<span style="line-height:.95;text-align:left">End turn</span>`); en.onclick = () => !foe && endTurn(); tip(en, 'End turn', 'The guards move next.')
  hud(); lights()
}
function cardEl(k) {
  const c = CARD[k], g = GEO.hand, e = el('div', 'card', null, px({ width: g.w, height: g.h })); e.dataset.card = k
  el('div', 'art', e, { bottom: g.foot + 'px', backgroundImage: `url(${art(c.art)})`, backgroundPosition: c.at })
  el('div', 'nm', e, px({ bottom: g.foot - g.name * 1.55, fontSize: g.name }), c.n)
  el('div', 'fx', e, px({ bottom: D(5, 3) }), c.fx.map(([i, n]) => `<span>${ic(i, g.fx)}${num(n, g.fx * 1.05, '', 14)}</span>`).join(''))
  el('div', 'a', e, px({ left: -g.coin * .22, top: -g.coin * .22 }), coin(c.c, g.coin)); tip(e, c.n, c.tip); return e
}
/* ---------- the numbers, and what would become of them ---------- */
function hud(p = {}) {
  let h = document.getElementById('hud'); h && h.remove(); h = el('div', 'a', board, { inset: 0, pointerEvents: 'none', zIndex: 35 }); h.id = 'hud'
  const g = GEO, foe = moment === 3, add = (v, d) => d == null ? null : v + d
  const F = g.foe; mark(F.x, F.y, ic('coin', F.ic, 'cut', 2.3) + (foe ? val(S.was.foe ?? S.foe, S.foe, F.h, 'cut') : val(S.foe, add(S.foe, p.foe), F.h, 'cut')), h, { gap: D(6, 2) })
  const under = (r, icon, now, next) => mark((r.x0 + r.x1) / 2, g.roomY, ic(icon, g.roomNum * .86, 'cut') + val(now, next, g.roomNum, 'cut'), h, { ax: -50, gap: D(8, 3) })
  under(B.rooms.hq, 'card', foe ? S.was.foeHand ?? S.foeHand : S.foeHand, foe ? S.foeHand : add(S.foeHand, p.foeHand)); under(B.rooms.lab, 'deck', S.foeDeck, add(S.foeDeck, p.foeDeck)); under(B.rooms.arc, 'burn', S.foeTrash, add(S.foeTrash, p.foeTrash))
  const va = { x0: B.vault[0].x0, x1: B.vault[B.vault.length - 1].x1 }; mark((va.x0 + va.x1) / 2, g.roomY, ic('lock', g.roomNum * .95, 'cut') + (foe && S.was.locked != null ? val(S.was.locked, S.locked, g.roomNum, 'cut') + num('/6', g.roomNum, 'cut') : num(`${S.locked}/6`, g.roomNum, 'cut')), h, { ax: -50, gap: D(8, 2) })
  const sc = g.score; mark(PHONE ? sc.x + 24 : 92, sc.y, ic('open', sc.ic, 'chalk') + (p.score ? `${num(S.score + p.score, sc.h, 'chalk will')}${num('/7', sc.h, 'chalk')}` : num(`${S.score}/7`, sc.h, 'chalk')), h, { ax: PHONE ? -100 : -50, gap: D(6, 3) })
  const u = g.purse; mark(u.x, u.y, ic('coin', u.ic, 'chalk', 2.4) + val(foe ? S.purse : S.purse, foe ? null : add(S.purse, p.purse), u.h, 'chalk'), h, { gap: D(8, 3) })
  document.getElementById('deck').innerHTML = ic('deck', D(30, 19), 'chalk', 2.3) + val(S.deck, add(S.deck, p.deck), D(30, 19), 'chalk')
  crack(h, S.breach, p.breach); bulbs(h, foe)
}
function crack(h, n, d) { // how far the site has broken open: the crack climbs from the drain
  const q = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x) }
  const pts = Array.from({ length: 40 }, (_, i) => [58 + (i % 2 ? 1 : -1) * (2 + 7 * q(i, 1)) + 9 * Math.sin(i * .37), 666 - i * 11.6 - 5 * q(i, 2)])
  if (PHONE) { mark(26, 109, ic('crack', 13, 'cut') + num(n + (d || 0), 14, 'cut' + (d ? ' will' : '')), h, { ax: -50, gap: 1 }); return }
  const at = (k) => { const f = 3 + k / 24 * (pts.length - 4), i = Math.floor(f), w = f - i, a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)]; return [...pts.slice(0, i + 1), [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w]] }
  const wedge = (p, c, g = 0) => p.slice(1).map((b, i) => { const a = p[i], k = 1 - i / (p.length - .5); return `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="${c}" stroke-width="${(1.3 + 7.5 * k * (.6 + .7 * q(i, 4)) + g).toFixed(1)}"/>` }).join('')
  const hair = (p) => p.map(([x, y], i) => i % 3 === 1 && i < p.length - 1 ? `M${x} ${y}l${(i % 2 ? 1 : -1) * (7 + 13 * q(i, 5))} ${-3 - 9 * q(i, 6)} ${(i % 2 ? 1 : -1) * 6 * q(i, 7)} ${-5 - 8 * q(i, 8)}` : '').join('')
  const a = at(n), b = d ? at(n + d) : a, e = b[b.length - 1]
  el('div', 'a', h, { inset: 0 }, `<svg width="180" height="934"><g fill="none" stroke-linecap="round"><g transform="translate(1.6 1.5)">${wedge(b, '#fffdf0')}<path d="${hair(b)}" stroke="#fffdf0" stroke-width="1.2"/></g>${d ? `${wedge(b, '#c4122f', 1)}<path d="${hair(b)}" stroke="#c4122f" stroke-width="1.8"/>` : ''}${wedge(a, '#1b1f1c')}<path d="${hair(a)}" stroke="#1b1f1c" stroke-width="1.2"/></g></svg>`)
  mark(e[0], e[1] - 24, val(n, d ? n + d : null, 34, 'cut'), h, { ax: -50 })
}
function bulbs(h, foe) { // the guards' four actions: lamps that go out as they are used
  const n = 4, r = D(9, 4.5), step = D(27, 11.5), x = D(42, 8), y = D(152, 84); let s = ''
  for (let i = 0; i < n; i++) { const on = foe && i >= S.step, now = foe && i === S.step - 1; s += `<g transform="translate(${r + 3 + i * step} ${r + 3})"><circle r="${r + 2}" fill="#5b584d"/><circle r="${r}" fill="${on ? '#fff3bd' : now ? '#ff5a6b' : '#8d897b'}" ${on || now ? `style="filter:drop-shadow(0 0 6px ${now ? '#ff4a5e' : '#ffe9a0'})"` : ''}/><circle cx="${-r * .3}" cy="${-r * .35}" r="${r * .28}" fill="#fff" opacity=".6"/></g>` }
  el('div', 'a', h, px({ left: x, top: y }), `<svg width="${step * 4 + 10}" height="${r * 2 + 8}">${s}</svg>`)
}
function lights(now) {
  const foe = moment === 3, h = S.cells.map((c) => c.empty || c.gone ? 0 : POWER[c.heat]), day = foe ? .66 : held && held.match ? .5 : 1, hot = (p) => [6.6 * p * p, .72 * p * p * p, 1.6 * p * p]
  LB.set([[1.86 * day, 1.68 * day, 1.36 * day], [.36, .46, .58], foe ? [4.4, 4.4, 3.5] : [3.2, 3.3, 2.7], S.cells[0].gone ? [0, 0, 0] : [2.3, 2.6, 2.6], hot(h[1]), hot(h[2]), foe && S.step >= 2 && S.step < 3 ? [5.2, 5.0, 4.1] : [.0, .0, .0], foe ? [.4, .7, .8] : held && held.match ? [.8, 1.4, 1.5] : [1.5, 2.6, 2.75]], now)
  LB.blooms = [1, 2].filter((i) => h[i]).map((i) => { const r = B.cells[i]; return { r: [r.x0, r.y0, r.x1, r.y1], c: [.34 * h[i] ** 2, .035 * h[i] ** 2, .075 * h[i] ** 2] } })
}
/* ---------- what a move would do ---------- */
function look(held, id) {
  const p = { ok: 0, up: [], notes: [] }
  if (held.card) { const c = CARD[held.card]; if (id !== 'play') return p; if (S.purse < c.c) return p
    p.ok = 1; p.purse = -c.c + (c.gain || 0); if (!p.purse) delete p.purse; if (c.mill) { p.foeDeck = -c.mill; p.foeTrash = c.mill } if (c.hand) p.deck = -c.hand; return p }
  if (id === 'purse') return { ...p, ok: 1, purse: 2 }
  if (id === 'cash') return { ...p, ok: 1, purse: 3 }
  if (id === 'deck') return { ...p, ok: 1, deck: -1, hidden: 1 }
  if (id === 'hq') return { ...p, ok: 1, foeHand: -1, foeTrash: 1, hidden: 1 }
  if (id === 'lab') return { ...p, ok: 1, foeDeck: -2, foeTrash: 2, hidden: 1 }
  if (id === 'arc') return { ...p, ok: 1, deck: -1, hidden: 1 }
  const c = S.cells[id]; if (!c || c.empty || c.gone) return p
  p.ok = 1; p.run = id; let left = S.purse, sure = 1
  c.doors.forEach((d, k) => { if (!c.shut[k]) { p.notes.push({ k, q: 1 }); sure = 0; return }
    const w = cost(d, left); if (w == null) { p.notes.push({ k, x: DOOR[d].k }); if (DOOR[d].k === 'wall') sure = 0; return } left -= w.n; p.up.push(w.by); p.notes.push({ k, n: w.n }) })
  if (left !== S.purse) p.purse = left - S.purse
  if (c.known && sure) { p.score = THING[c.id].v + 1; p.breach = THING[c.id].v } else if (!c.known) p.what = 1
  return p
}
const cost = (d, purse) => { const o = DOOR[d], by = S.crew.find((k) => CREW[k].k === o.k); if (!by) return null; const n = Math.max(0, o.s - CREW[by].p) * CREW[by].b; return n <= purse ? { n, by } : null }
let shown = ''
function show(p, id) {
  const key = p && p.ok ? id + JSON.stringify(p) : ''; if (key === shown) return; shown = key; marks.innerHTML = ''; hud(p && p.ok ? p : {})
  world.querySelectorAll('.stand').forEach((e) => e.classList.toggle('up', !!(p && p.up && p.up.includes(e.dataset.k))))
  if (!p || p.run == null) return
  const i = p.run, r = B.cells[i], c = S.cells[i]
  for (const n of p.notes) { const h = n.q ? num('?', D(38, 22), 'char', 14) : n.x ? ic(n.x === 'wall' ? 'back' : 'man', D(34, 18), 'char', 2.8) + (n.x === 'wall' ? '' : num('-1', D(34, 19), 'char', 14)) : num('-' + n.n, D(38, 21), 'char', 14) + (PHONE ? '' : ic('coin', 30, 'char', 2.6))
    if (B.vertical) mark(B.shafts[i].x0 - 12, B.slots[n.k] + B.slab / 2, h, marks, { ax: -100, rot: -2 }); else mark(B.slots[n.k] + B.slab / 2, B.halls[i].y0 - 15, h, marks, { ax: -50, gap: 1, rot: -2 }) }
  const big = p.score ? ic('open', D(54, 26), 'chalk', 2.5) + num('+' + p.score, D(78, 38), 'chalk will', 12) : p.what ? num('?', D(110, 58), 'chalk', 11) : ''
  if (big) mark((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2 + D(p.score ? 78 : 0, 0), big, marks, { ax: -50, rot: -3 })
}
/* ---------- holding things ---------- */
let held = null
function at(e) { const b = fit.getBoundingClientRect(); return [(e.clientX - b.left) / scale, (e.clientY - b.top) / scale] }
const over = (x, y, pad = 0) => targets.find((t) => x > t.r.x0 - pad && x < t.r.x1 + pad && y > t.r.y0 - pad && y < t.r.y1 + pad)
function holdable(e, what) {
  e.addEventListener('pointerdown', (ev) => { if (moment === 3 || held) return; ev.preventDefault(); hideTip(); const [x, y] = at(ev); pick(e, what, x, y) })
}
function pick(e, what, x, y) {
  const c = e.getBoundingClientRect(), b = fit.getBoundingClientRect(); held = { ...what, e, x, y, tx: x, ty: y, vx: 0, home: [e.style.left, e.style.top, e.style.transform, e.style.zIndex, e.parentNode], r: 0 }
  if (what.match) { const g = el('div', 'match held', board); const w = D(17, 12), h = w * 8; g.style.width = w + 'px'; g.innerHTML = stick(w, h, 1); const f = el('div', 'fl', g, px({ left: w / 2 - D(17, 11), top: -D(50, 32) }), flame(D(34, 22))); held.g = g; held.len = h; e.style.visibility = 'hidden'; held.fx = x; held.fy = y - h * .74 }
  else { e.classList.add('held'); held.ox = x - (c.left - b.left) / scale - c.width / scale / 2; held.oy = y - (c.top - b.top) / scale - c.height / scale / 2 }
  lights(); place()
}
function place() { // follows the hand with a little weight, and leans the way it is pulled
  const h = held; if (!h) return; const dx = h.tx - h.x; h.vx += (dx - h.vx) * .35; h.x += dx * .42; h.y += (h.ty - h.y) * .42; h.r += (clamp(h.vx * .5, -16, 16) - h.r) * .3
  if (h.match) { const a = h.r * Math.PI / 180, L = h.len * .74; h.fx = h.x + Math.sin(a) * L; h.fy = h.y - Math.cos(a) * L; h.g.style.transform = `translate(${h.x - D(8.5, 6)}px,${h.y - L}px) rotate(${h.r}deg)`; h.g.style.transformOrigin = `50% ${L}px`; h.g.querySelector('.fl').style.transform = `rotate(${-h.r * 1.5}deg)`; LB.flame = { x: h.fx, y: h.fy - D(24, 14), i: 1.8 } }
  else { h.e.style.left = h.x - GEO.hand.w / 2 - h.ox * .4 + 'px'; h.e.style.top = h.y - GEO.hand.h / 2 - h.oy * .4 + 'px'; h.e.style.transform = `rotate(${h.r * .6}deg) scale(1.1)` }
  const id = h.match ? (over(h.fx, h.fy - 8) || over(h.fx, h.fy - 8, D(16, 8)) || {}).id : h.ty < GEO.hand.y - D(26, 14) ? 'play' : null
  h.id = id; h.p = id == null ? null : look(h, id); show(h.p, id)
}
addEventListener('pointermove', (e) => { if (held) { [held.tx, held.ty] = at(e) } else hoverTip(e) })
addEventListener('pointerup', () => { if (!held || held.fixed) return; const h = held; h.x = h.tx; h.y = h.ty; place(); held = null; LB.flame = null; lights(); if (h.g) h.g.remove(); h.e.classList.remove('held'); h.e.style.visibility = ''; [h.e.style.left, h.e.style.top, h.e.style.transform, h.e.style.zIndex] = h.home; shown = '~'; show(null); if (h.p && h.p.ok) act(h) })
function act(h) {
  const p = h.p; if (p.run != null) { save(); S.matches--; return breakIn(p.run) }
  if (S.matches < 1) return
  save(); S.matches--
  for (const [k, v] of [['purse', p.purse], ['foeHand', p.foeHand], ['foeDeck', p.foeDeck], ['foeTrash', p.foeTrash]]) if (v) S[k] += v
  if (p.deck) for (let i = 0; i < -p.deck; i++) { S.deck--; S.hand.push(['market', 'sabo', 'extract', 'heist'][S.deck % 4]) }
  if (h.card) { S.hand.splice(h.i, 1); const c = CARD[h.card]; if (c.crew) S.crew.push(c.crew) }
  if (p.hidden || (h.card && p.deck)) { past = []; sealed = 'You have seen something new since: it cannot be taken back.' }
  moment = 1; render()
}
let timer = 0
const STEPS = [
  () => { S.was = { foe: S.foe }; S.foe += 2 },
  () => { S.was = { foeHand: S.foeHand }; S.foeHand-- },
  () => { const a = S.cells[0]; S.was = {}; S.cells[3] = { id: 'budget', heat: 0, doors: [], shut: [] }; if (!a.gone) a.heat++; else S.cells[3].heat++ },
  () => { const a = S.cells[0]; if (!a.gone) { S.was = { locked: S.locked }; a.gone = 1; S.locked += THING.saint.v; S.vault.push('saint') } else S.cells[3].heat++ },
]
function endTurn() { // a step at a time, slow enough to follow; a press moves it on
  past = []; sealed = 'The guards have moved since.'; moment = 3; S.step = 0; S.was = {}; render()
  const next = () => { clearTimeout(timer); if (moment !== 3) return; if (S.step >= STEPS.length) { S.step = 0; S.was = {}; S.turn++; S.matches = 4; document.getElementById('turn').textContent = 'Turn ' + S.turn; S.deck--; if (S.hand.length < 5) S.hand.push('extract'); moment = 1; return render() }
    STEPS[S.step++](); render(); timer = setTimeout(next, S.step === 2 ? 1900 : 1300) }
  timer = setTimeout(next, 600); fit.onpointerdown = () => moment === 3 && S.step && next()
}
const save = () => { past.push(JSON.stringify(S)) }
function undo() { if (!past.length || moment === 3) return; S = JSON.parse(past.pop()); render() }
/* ---------- hover ---------- */
let tt, tel
function hoverTip(e) { const t = e.target.closest && e.target.closest('[data-t]'); if (t === tel) return; tel = t; hideTip(); if (t) tt = setTimeout(() => { tipEl.innerHTML = `<b>${t.dataset.t}</b>${t.dataset.d}`; const r = t.getBoundingClientRect(), w = tipEl.offsetWidth, h = tipEl.offsetHeight; tipEl.style.left = clamp(r.left + r.width / 2 - w / 2, 8, innerWidth - w - 8) + 'px'; tipEl.style.top = (r.top - h - 10 > 6 ? r.top - h - 10 : Math.min(innerHeight - h - 8, r.bottom + 10)) + 'px'; tipEl.style.opacity = 1 }, 320)
  const hit = held || moment !== 1 ? null : over(...at(e)); if (moment === 1) show(hit && hit.cell != null ? look({ match: 1 }, hit.id) : null, hit && hit.id) }
function hideTip() { clearTimeout(tt); tipEl.style.opacity = 0 }
/* ---------- 3: the guards let something down into the empty cell ---------- */
function lowering(r) {
  const w = r.x1 - r.x0, h = r.y1 - r.y0, o = el('div', 'room', world, px({ left: r.x0, top: r.y0, width: w, height: h })), pw = D(176, 58), ph = D(218, 74)
  const c = el('div', 'a', o, { ...px({ left: w * D(.63, .66) - pw / 2, top: D(26, 6), width: pw, height: ph }), animation: 'let .8s cubic-bezier(.2,.8,.3,1) backwards, sway 3.4s ease-in-out .8s infinite alternate', transformOrigin: '50% -40px' })
  c.innerHTML = `<svg class="a" style="left:0;top:-120px" width="${pw}" height="130"><path d="M${pw / 2} 0V${104}M${pw * .2} 124L${pw / 2} ${D(98, 108)}L${pw * .8} 124" stroke="#2b2b28" stroke-width="${D(3, 2)}" fill="none"/></svg>` + plate(pw, ph)
  const cw = w * .33, cu = el('div', 'a', o, { left: 0, top: 0, animation: 'draw .8s cubic-bezier(.3,.7,.3,1) backwards', transformOrigin: '0 0', boxShadow: '8px 0 14px rgba(0,0,0,.45)' }); cu.appendChild(curtain(cw, h, .0, { folds: 5, seed: 3, front: .62, k: D(2, 3) }))
  el('div', 'a', o, { left: 0, right: 0, top: 0, height: D('5px', '3px'), background: '#4b4a44', boxShadow: '0 2px 3px rgba(0,0,0,.5)' })
}
const plate = (w, h) => `<svg width="${w}" height="${h}" viewBox="0 0 150 186" style="filter:drop-shadow(0 12px 12px rgba(0,0,0,.45))"><rect width="150" height="186" rx="7" fill="#1f6f60"/><path d="M0 7Q0 0 7 0H143Q150 0 150 7V60L0 130Z" fill="#fff" opacity=".10"/><rect x="8" y="8" width="134" height="170" rx="4" fill="none" stroke="#f2edda" stroke-width="4"/><g transform="translate(75 93)" fill="none" stroke="#f2edda" stroke-width="8.5"><circle r="36"/><circle r="17"/>${[0, 120, 240].map((a) => `<path d="M0 -50V-24" transform="rotate(${a})"/>`).join('')}</g><rect x="1.5" y="1.5" width="147" height="183" rx="6" fill="none" stroke="#fff" stroke-width="1.5" opacity=".35"/></svg>`
el('style', '', document.head, null, '@keyframes let{from{transform:translateY(-140%)}}@keyframes sway{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg)}}@keyframes draw{from{transform:scaleX(.3)}}')

/* ---------- 4: the break-in ---------- */
let run = null
function breakIn(i) { const c = S.cells[i]; run = { i, k: 0, foe: S.foe, queue: c.doors.map((d, k) => ({ d, shut: c.shut[k] })) }; dive(i); setTimeout(() => { moment = 4; enter() }, 330) }
function dive(i) { const s = B.vertical ? B.shafts[i] : B.halls[i]; board.style.transition = 'transform .5s cubic-bezier(.6,0,.9,.4),opacity .4s .1s'; board.style.transformOrigin = `${(s.x0 + s.x1) / 2}px ${(s.y0 + s.y1) / 2}px`; board.style.transform = 'scale(3.4)'; board.style.opacity = 0 }
const surface = () => { strip.style.color = ''; board.style.transition = 'none'; board.style.transform = board.style.opacity = '' }
function enter() { // the next door on the way, or the thing itself
  const q = run.queue; while (run.k < q.length) { const o = q[run.k]; if (o.shut) return door(o.d, 0); if (run.foe >= DOOR[o.d].c) { run.paid = run.foe; run.foe -= DOOR[o.d].c; o.shut = 1; S.cells[run.i].shut[run.k] = 1; return door(o.d, 1) } run.k++ }
  reveal()
}
function shell(open) {
  hall.classList.remove('gone'); board.classList.add('away'); cvH.style.transition = 'none'; cvH.style.transform = ''; hall.querySelectorAll('.ui').forEach((e) => e.remove()); const F = H.frame
  const u = el('div', 'a ui', hall, { inset: 0 }), f = el('div', 'a', u, { ...px({ left: F.x0, top: F.y0, width: F.x1 - F.x0, height: F.y1 - F.y0 }), overflow: 'hidden', background: '#0a0507' })
  const c = S.cells[run.i], n = run.queue.length - run.k; LH.set([[.10, .10, .10], [.17, .20, .22], open ? [1.9, 2.0, 1.7] : [3.3, 3.3, 2.7], open ? [1.0, 1.35, 1.75] : [0, 0, 0], open ? [0, 0, 0] : [3.2, .26, .62], open ? [0, 0, 0] : [3.0, .12, .16], [0, 0, 0], [0, 0, 0]], !LH.lit); LH.lit = 1
  strip.style.color = '#efe9d6'; return { u, f, F }
}
function purses(u, mine, next, theirs, before) {
  const y = D(196, 74); mark(D(330, 10), D(y, 796), ic('coin', D(58, 30), 'chalk', 2.3) + val(mine, next, D(96, 46), 'chalk'), u, { ax: D(-50, 0), gap: D(12, 5) })
  mark(D(1398, H.W - 14), D(y, 48), ic('coin', D(58, 30), 'cut', 2.3) + (before == null ? num(theirs, D(96, 46), 'cut') : val(before, theirs, D(96, 46), 'cut')), u, { ax: D(-50, -100), gap: D(12, 5) })
}
function door(k, slam) {
  const d = DOOR[k], { u, f, F } = shell(0), w = cost(k, S.purse), W = F.x1 - F.x0, Hh = F.y1 - F.y0
  f.className = 'a ' + (slam ? 'slam' : ''); f.appendChild(Object.assign(curtain(W, Hh, .9, { folds: 9, seed: 5, k: 1 }), { className: 'a' }))
  for (const s of ['l', 'r']) { const L = el('div', 'leaf ' + s, f), i = el('div', '', L); i.style.backgroundImage = `url(${art(d.art)})`; i.style.backgroundPosition = '50% 50%' }
  el('div', 'a', u, { ...px({ left: F.x0, top: F.y1 - 3, width: W, height: D(6, 5) }), background: 'linear-gradient(90deg,#ff7f96,#ffe9e4 30%,#fff4ee 50%,#ffe9e4 70%,#ff7f96)', boxShadow: '0 0 14px 3px rgba(255,84,118,.75),0 10px 34px 6px rgba(255,70,110,.35)' })
  tip(f, d.n, `${KIND[d.k]}, strength ${d.s}.`)
  purses(u, S.purse, w ? S.purse - w.n : null, run.foe, slam ? run.paid : null)
  // its strength, and what we bring against it: coins fill what the crowbar cannot
  mark(D(1398, H.W - 14), D(420, 90), ic(d.k, D(92, 26), 'cut', 2) + num(d.s, D(150, 34), 'cut', 13), u, { ax: D(-50, -100), gap: D(16, 5) })
  const fig = w && figure(CREW[w.by], D(560, 300)); if (fig) { const e = el('div', 'a', u, { ...px({ left: D(46, -26), top: D(352, 392), width: fig.w, height: D(560, 300) }), zIndex: 3, filter: 'drop-shadow(0 16px 18px rgba(0,0,0,.45))' }, `<div class="a" style="left:-4%;right:20%;bottom:-${D(16, 8)}px;height:${D(40, 20)}px;border-radius:50%;background:radial-gradient(closest-side,rgba(10,16,14,.75),rgba(10,16,14,0))"></div>` + fig.html)
    const t = el('div', 'tag', e, { ...px({ left: D(120, 62), bottom: D(10, 44) }), padding: D('8px 16px 8px 12px', '4px 8px'), gap: D('9px', '5px'), transform: 'rotate(-2deg)' }, ic(d.k, D(46, 24)) + num(CREW[w.by].p, D(52, 27), '', 13)); tip(e, CREW[w.by].n, '') }
  // what is still ahead
  const c = S.cells[run.i], rest = run.queue.slice(run.k + 1); let s = ''; rest.forEach((o) => { s += `<span style="display:inline-block;position:relative;width:${D(54, 20)}px;height:${D(74, 27)}px;border:${D(4, 2.5)}px solid #3a3933;border-bottom:0;border-radius:2px 2px 0 0">${o.shut ? `<span style="position:absolute;inset:14% 6%;">${ic(DOOR[o.d].k, D(38, 13), 'cut')}</span>` : `<span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center">${num('?', D(44, 16), 'cut', 14)}</span>`}</span>` })
  const ah = mark(D(1398, H.W - 14), D(650, 150), s, u, { ax: D(-50, -100), gap: D(16, 6) }); const sm = el('span', '', ah, { ...px({ width: D(100, 36), height: D(74, 27) }), overflow: 'hidden', borderRadius: '2px', boxShadow: '0 0 18px rgba(255,60,90,.6)' }); sm.appendChild(curtain(D(100, 36), D(74, 27), c.known ? .5 : POWER[c.heat], { folds: 5, seed: 2 })); mark(0, 0, '', ah)
  el('span', '', ah, { display: 'flex', alignItems: 'center' }, ic('heat', D(40, 15), 'hotlit') + num(c.heat, D(54, 20), 'hotlit'))
  // the question
  const by = D(842, 762), bh = D(76, 66)
  if (w) { const n = w.n; let coins = ''; for (let j = 0; j < n; j++) coins += `<span style="margin-left:${j ? D(-13, -15) : 0}px">${coin(null, D(44, 28), '#f7f3e6')}</span>`
    const b = el('button', 'tape', u, { ...px({ left: D(620, 112), top: by, width: D(330, 180), height: bh, gap: D(14, 5) }), transform: 'rotate(-1.2deg)', zIndex: 6 }, `<span>${crowbar(D(54, 32))}</span><span>${num('-' + n, D(44, 26), '', 14)}</span><span style="display:flex">${coins}</span>`); tip(b, 'Break it', `Costs you ${n}.`)
    b.onclick = () => { const db = f.getBoundingClientRect(); b.querySelectorAll('.coin').forEach((k, j) => { const q = k.getBoundingClientRect(), cl = k.cloneNode(true); Object.assign(cl.style, px({ position: 'absolute', left: (q.left - fit.getBoundingClientRect().left) / scale, top: (q.top - fit.getBoundingClientRect().top) / scale, zIndex: '9' })); u.appendChild(cl); cl.animate([{ transform: 'none' }, { transform: `translate(${((db.left + db.right) / 2 - q.left) / scale - 20}px,${((db.top + db.bottom) / 2 - q.top) / scale}px) scale(.5)`, opacity: .2 }], { duration: 380, delay: j * 55, easing: 'cubic-bezier(.5,-.2,.7,1)', fill: 'both' }) }); S.purse -= n; past = []; f.classList.add('open'); b.remove(); u.querySelectorAll('.tape').forEach((x) => x.remove()); LH.set([[.1, .1, .1], [.17, .2, .22], [2.2, 2.2, 1.8], [3.2, .4, .75], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]]); setTimeout(() => { run.k++; enter() }, 900) } }
  else if (d.k !== 'wall') { const lose = d.k === 'gun' ? 'man' : 'eye', b = el('button', 'tape', u, { ...px({ left: D(620, 112), top: by, width: D(330, 180), height: bh, gap: D(14, 7) }), transform: 'rotate(-1.2deg)', zIndex: 6 }, `<span>${ic(lose, D(48, 30), '', 2.6)}</span><span>${num(d.k === 'gun' ? '-1' : '+1', D(44, 26), '', 14)}</span>`)
    tip(b, 'Go past', d.k === 'gun' ? 'The guards take one of your crew.' : 'The guards know where you are.'); b.onclick = () => { if (d.k === 'gun') S.crew.splice(S.crew.findIndex((x) => !CREW[x].tool), 1); past = []; run.k++; f.classList.add('open'); setTimeout(enter, 900) } }
  const b2 = el('button', 'tape', u, { ...px({ left: D(976, 300), top: by, width: D(130, 80), height: bh }), transform: 'rotate(1.4deg)', zIndex: 6 }, `<span>${ic('back', D(46, 32), '', 2.6)}</span>`); tip(b2, 'Turn back', 'The match is spent. Nothing else is lost.'); b2.onclick = () => { S.foe = run.foe; past = []; sealed = 'You saw a door shut: it cannot be taken back.'; leave() }
}
const crowbar = (s) => `<svg width="${s}" height="${s}" viewBox="0 0 40 40"><path d="M5 36L27 12C30 8 35 9 35.5 14M27 12C24.5 9.5 24 7 26 4" fill="none" stroke="#26241c" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`
function reveal() {
  const c = S.cells[run.i], id = c.id || 'ocean', t = THING[id], { u, f, F } = shell(1), W = F.x1 - F.x0, Hh = F.y1 - F.y0, gain = t.v ? t.v + 1 : 0
  const p = el('div', 'a', f, { inset: 0, backgroundImage: `url(${art(t.art)})`, backgroundSize: 'cover', backgroundPosition: '50% 50%', filter: 'brightness(1.5)', transition: 'transform 2.6s cubic-bezier(.1,.6,.2,1)', transform: 'scale(1.12)' }); el('div', 'glass', f, { opacity: .5 })
  const cu = curtain(W, Hh, POWER[c.heat] * .95, { folds: 12, seed: run.i + 1, k: 1, hem: 0 })
  for (const s of ['l', 'r']) { const e = el('div', 'drape ' + s, f), k = document.createElement('canvas'); k.width = cu.width; k.height = cu.height; k.getContext('2d').drawImage(cu, 0, 0); e.appendChild(k) }
  setTimeout(() => { f.classList.add('parted'); p.style.transform = 'none'; step(1.12) }, 160)
  const step = (k) => { for (const e of [cvH, f]) { e.style.transition = 'transform 2.4s cubic-bezier(.3,0,.1,1)'; e.style.transformOrigin = e === f ? '50% 50%' : `${(F.x0 + F.x1) / 2}px ${(F.y0 + F.y1) / 2}px`; e.style.transform = `scale(${k})` } }
  purses(u, S.purse, null, run.foe, null)
  const nm = el('div', 'a', u, { left: '50%', top: D(852, 706) + 'px', zIndex: 4, transform: 'translateX(-50%)', background: '#eef0e6', border: D('4px', '3px') + ' solid #3f7d70', borderRadius: '5px', padding: D('10px 26px 11px', '7px 12px 8px'), display: 'flex', alignItems: 'center', gap: D('20px', '9px'), boxShadow: '0 8px 16px rgba(0,0,0,.45)', fontSize: D('34px', '17px'), letterSpacing: '-.03em', whiteSpace: 'nowrap' }, `${t.n}${gain ? `<span style="display:flex;gap:6px;align-items:center;color:#2f6d63">${ic('open', D(38, 21))}${num('+' + gain, D(42, 23), 'g', 13)}</span>` : ''}`); nm.querySelectorAll('.g path').forEach((x) => { x.style.stroke = '#2f6d63' })
  mark(D(268, H.W - 14), D(420, 796), ic('open', D(64, 26), 'chalk', 2.1) + num(`${Math.min(7, S.score + gain)}`, D(134, 44), gain ? 'chalk will' : 'chalk', 12) + num('/7', D(64, 30), 'chalk', 12), u, { ax: D(-50, -100), gap: D(9, 4) })
  if (moment !== 5) { S.score = Math.min(7, S.score + gain); S.breach += t.v; c.gone = 1; S.foe = run.foe; past = []; sealed = 'You saw what was inside: it cannot be taken back.' }
  u.style.cursor = 'pointer'; u.onclick = leave
}
function leave() { hall.classList.add('gone'); board.classList.remove('away'); surface(); moment = 1; render(); run = null }

/* ---------- moments ---------- */
function go(m) {
  S = START(); past = []; sealed = ''; clearTimeout(timer); fit.onpointerdown = null; hideTip();
  if (m === 3) { S.foe = 4; STEPS[0](); const w = S.was; STEPS[1](); S.was = { ...w, ...S.was }; S.step = 2; S.matches = 0 } if (held) { held.g && held.g.remove(); held = null } LB.flame = null; marks.innerHTML = ''; shown = ''; run = null; surface()
  moment = m === 2 ? 1 : m
  if (m === 4 || m === 5) { run = { i: 1, k: 0, foe: S.foe, queue: S.cells[1].doors.map((d, k) => ({ d, shut: 0 })) }; S.matches--; if (m === 5) { run.k = 2; run.foe = 0; S.purse = 3; moment = 5; render(); reveal() } else { render(); enter() } return }
  hall.classList.add('gone'); board.classList.remove('away'); render()
  if (m === 2) { const e = handEl.querySelectorAll('.match')[S.matches - 1], s = B.shafts[0]; const [x, y] = D([318, 652], [112, 268]); pick(e, { match: 1 }, x, y); for (let i = 0; i < 30; i++) place(); held.r = 7 }
}
addEventListener('keydown', (e) => { if (/^[1-5]$/.test(e.key)) go(+e.key); if ((e.ctrlKey || e.metaKey) && e.key === 'z') undo() })

/* ---------- run ---------- */
let last = 0, slow = 0, n = 0, still = 0
function frame(now) {
  requestAnimationFrame(frame); const t = now / 1000, dt = now - last; if (dt < 24) return; last = now
  if (dt > 140) slow++; else slow = Math.max(0, slow - .5); const lazy = slow > 4 && !held
  if (held) place(); n++
  if (lazy && n % 12) return
  (moment >= 4 ? LH : LB).draw(t)
}
go(clamp(+Q.get('m') || 1, 1, 5))
Promise.all([LB.load(), LH.load()]).then(() => { lights(true); LB.goal && LB.set(LB.goal, true); LH.goal && LH.set(LH.goal, true); LB.draw(0); LH.draw(0); requestAnimationFrame(frame) })
