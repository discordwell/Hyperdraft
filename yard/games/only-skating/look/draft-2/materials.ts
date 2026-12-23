import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { P, random } from './palette.ts';

export type Pt = [number, number, number];
export type XY = [number, number];
export type Paint = number | T.Material;
export const both = [-1, 1];
export const v = (p: Pt) => new T.Vector3(...p);
export const rgb = (hex: number) => new T.Color(hex).convertLinearToSRGB();
export function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c.getContext('2d')!;
}

// Seamless octaves of soot, scattered pits, and two families of scratches.
// Kept in a single lookup so the same patina works even on little fasteners.
let grain: T.CanvasTexture;
export function soot() {
  if (grain) return grain;
  const r = random(1817), ctx = canvas(512, 512);
  ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, 512, 512);
  for (let k = 4; k <= 512; k *= 2) {
    const a = canvas(k, k), d = a.createImageData(k, k);
    for (let i = 0; i<d.data.length; i += 4) {
      d.data.set([r()*255, r()*255, r()*255, 255], i);
    }
    a.putImageData(d, 0, 0);
    ctx.globalAlpha = .26;
    ctx.drawImage(a.canvas, 0, 0, 512, 512);
  }
  ctx.globalAlpha = .65;
  for (let i = 0; i<1150; i++) {
    const x = r()*512, y = r()*512, l = r()**6*65;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x+l, y+(i%3 === 0 ? -.6 : 1.7)*l*r());
    ctx.strokeStyle = i%2 ? '#d0ded2' : '#282646'; ctx.lineWidth = r()*1.4; ctx.stroke();
  }
  grain = new T.CanvasTexture(ctx.canvas);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  return grain;
}

// Stain in rest space so a muddy hem keeps the same tide mark in flight.
// Model-space coordinates also carry across all the little armour pieces.
export function weather(root: T.Object3D, height = 100) {
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert(), v = new T.Vector3();
  root.traverse(o => {
    if (!(o instanceof T.Mesh)) return;
    const geo = o.geometry as T.BufferGeometry;
    const pos = geo.getAttribute('position');
    const mat = inv.clone().multiply(o.matrixWorld);
    const coords = new Float32Array(pos.count*3);
    for (let i = 0; i<pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(mat).multiplyScalar(100/height);
      v.toArray(coords, 3*i);
    }
    geo.setAttribute('color', new T.BufferAttribute(coords, 3));
  });
}

const metals = new Set([P.iron, P.steel, P.nickel, P.bronze, P.brass, P.scrap, P.edge, P.pewter, P.silver]);
const fire = new Set([P.fissure, P.violet, P.arc, P.ice, P.ion, P.flare, P.wick, P.vigil, P.blush]);
const library = new Map<number, T.ShaderMaterial>();
export function paint(c: Paint) {
  if (typeof c !== 'number') return c;
  if (!library.has(c)) library.set(c, new T.ShaderMaterial({
    uniforms: {
      porcelain: { value: +(c === P.alabaster || c === P.aged) },
      olive: { value: +[P.drab, P.fern, P.green, P.darkGreen, P.lightGreen].includes(c) },
      uniformCoat: { value: +[P.drab, P.fern, P.blue, P.dusk].includes(c) },
      distant: { value: 0 }, dye: { value: rgb(c) }, grit: { value: soot() },
      hard: { value: metals.has(c) ? 1 : c === P.silk ? .46 : .018 },
      ply: { value: +(c === P.maple || c === P.wood) }, lit: { value: +fire.has(c) }, skin: { value: +(c === P.green || c === P.face || c === P.skin) }
    },
    vertexColors: true, side: T.DoubleSide,
    vertexShader: `
    varying vec3 N,Q;
    varying float height;
    void main(){
      N=normalMatrix*normal;
      bool stained=any(notEqual(color,vec3(1.)));
      height=stained?color.y:93.;
      Q=stained?color:position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `
    uniform vec3 dye;
    uniform float hard,lit,distant,skin,ply,uniformCoat,olive,porcelain;
    uniform sampler2D grit;
    varying vec3 N,Q;
    varying float height;
    void main(){
      if(lit>.5){gl_FragColor=vec4(dye,1.);return;}
      vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
      vec2 uv=Q.xy+Q.z*vec2(-.49,.42);
      vec3 g=texture2D(grit,uv*.011).rgb-.5;
      vec3 h=texture2D(grit,uv*.064+vec2(.46,.29)).rgb-.5;
      vec3 coarse=texture2D(grit,uv*.0039).rgb-.5;
      float scar=texture2D(grit,uv*vec2(.035,.006)).g-.5;
      float rust=smoothstep(.025,.19,scar-g.b*.45+coarse.b*.67);
      float pits=smoothstep(.107,.21,h.r-g.g*.78);
      float gouge=smoothstep(.081,.188,-g.r-h.g*.69);
      float salt=smoothstep(.109,.241,h.b+g.g*.61);
      float mud=(1.-smoothstep(12.,36.,height+47.*g.g+61.*coarse.b+22.*h.b));
      mud*=1.-ply*.62;
      float edge=clamp(length(fwidth(n))*1.35,.0,.73);
      vec3 b=normalize(n+(.255+.41*hard+.62*mud)*(g+h*.7+coarse*.36));
      float key=max(0.,dot(b,normalize(vec3(-.74,1.,.36))));
      float scuff=clamp(.85+coarse.g*1.37+g.r*.84+h.b*.55-.32*gouge-.21*pits, .24,1.21);
      vec3 base=dye*scuff;
      base=mix(base,vec3(.32,.24,.18)*scuff,hard*.82*rust);
      base=mix(base,vec3(.31,.298,.273)*(.89+h.b*1.6+g.g*1.9),mud*.59);
      vec3 sky=vec3(.69,.865,1.);
      // Pale urethane, wool and gloves take fine dust but retain highlights.
      if(dye.r>.91 && dye.b>.76 && dye.g>.88) base+=.31*vec3(.93,.86,.71)*(.54+mud*.39);

      vec3 col=base*(vec3(.293,.303,.33)+sky*key*.834)+vec3(.068,.076,.084);
      // Diffuse reflection off wool keeps its pigment even in deep shadow.
      col=mix(col,base*(vec3(.53,.56,.541)+sky*key*.615)+.022,uniformCoat);
      col+=sky*max(0.,b.y)*.052;
      col+=ply*vec3(.27,.224,.165)*scuff;
      // Deep copper greens survive in the creases of the waxed parka.
      if(dye.g>dye.r*2. && dye.b>dye.r*2.) col+=vec3(-.022,.023,.01)*scuff;
      if(dye.r>.6 && dye.b<.31) col+=vec3(.031,.023,-.04)*scuff;
      col+=.064*salt+skin*vec3(.06,.036,.014);
      col=mix(col,dye*(vec3(.415,.462,.511)+sky*key*.46)+.069,skin*.38);
      col*=1.-.17*skin*pits;
      // Slit reflections on convex metal, chalk on broken edges, rust below.
      float d=max(0.,dot(b,normalize(vec3(-.46,.64,.71))));
      float spec=pow(d,36.)*.44+pow(d,8.)*.12+.21*salt+.19*edge;
      spec+=.18*smoothstep(.94,.992,dot(b,normalize(vec3(.32,.53,.84))));
      col+=sky*spec*hard*(1.-.78*mud)*(1.-rust*.6);
      col*=1.-.16*gouge-.19*pits;
      // Low backlight, gated by the undisturbed normal. Texture noise
      // cannot turn the front of a coat or the cloth lining into a reflector.
      float incident=max(0.,dot(n,normalize(vec3(.83,.13,-.54))))*smoothstep(-.17,.006,n.z);
      float grazing=pow(1.-clamp(n.z,0.,1.),1.85);
      float rim=grazing*incident*(1.+.36*hard);
      // Reflected gunfire in pits in the iron and the glossy nap of velvet.
      // Its specular lobe stays off the rough dyed cloth.
      float spark=pow(max(0.,dot(b,normalize(vec3(.874,.165,.464)))),12.);
      float burnish=(hard+.13)*(1.-.6*mud)*(1.-.7*rust);
      col+=vec3(.571,.035,.221)*spark*burnish*(1.-distant);
      col+=vec3(.014,.035,.053)*hard*smoothstep(.16,.6,key)*(1.-distant);
      vec3 rose=vec3(1.,.19,.545);
      col=mix(col,col*.56+rose*1.05,clamp(rim*1.35,0.,1.)*(1.-.98*distant)*(1.-.89*uniformCoat));
      col+=vec3(.166,.321,.526)*pow(max(0.,dot(n,normalize(vec3(-.82,.54,-.22)))),3.5)*(1.-distant);
      // Preserve chroma in the halftone, with the shadow toe left deep.
      float luma=dot(col,vec3(.2126,.7152,.0722));
      col=mix(vec3(luma),col,1.+(.176+.036*hard+.065*uniformCoat+.071*olive)*(1.-distant));
      // Keep the creases dark and separate the midtones of the cloth.
      float nap=smoothstep(.083,.236,luma)*(1.-smoothstep(.29,.53,luma));
      col+=(.004+.017*nap+.004*olive)*(1.-distant);
      col+=vec3(.002,.006,-.004)*olive*nap;
      col+=vec3(-.066,.014,.118)*porcelain*smoothstep(.47,.92,key);
      col+=vec3(.014,.024,.051)*(1.-hard)*smoothstep(.34,.72,key)*step(dye.r,.18);
      col=mix(col,vec3(.027,.035,.041)+col*vec3(.61,.66,.701),distant);
      gl_FragColor=vec4(col,1.);
    }`
  }));
  return library.get(c)!;
}

export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group(); parent.add(g); g.position.set(x, y, z); return g;
}
export function mesh(parent: T.Object3D, c: Paint, geo: T.BufferGeometry, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, paint(c)); m.position.set(x, y, z); parent.add(m); return m;
}
export function box(p: T.Object3D, c: Paint, x: number, y: number, z: number, w: number, h: number, d: number, r = 0, tilt = 0) {
  const m = mesh(p, c, r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d), x, y, z);
  m.rotation.z = tilt; return m;
}
export function egg(p: T.Object3D, c: Paint, x: number, y: number, z: number, a: number, b = a, d = a, tilt = 0) {
  const m = mesh(p, c, new T.SphereGeometry(1, 18, 12).scale(a, b, d), x, y, z);
  m.rotation.z = tilt; return m;
}
export function rod(p: T.Object3D, c: Paint, a: Pt, b: Pt, r: number, r2 = r, sides = 12) {
  const line = v(b).sub(v(a)), mid = v(a).lerp(v(b), .5);
  const m = mesh(p, c, new T.CylinderGeometry(r2, r, line.length(), sides), ...mid.toArray());
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), line.normalize()); return m;
}
export function ring(p: T.Object3D, c: Paint, x: number, y: number, z: number, r: number, t: number, flat = false) {
  const m = mesh(p, c, new T.TorusGeometry(r, t, 7, 32), x, y, z);
  if (flat) m.rotation.x = Math.PI/2; return m;
}
export function cord(p: T.Object3D, c: Paint, pts: Pt[], r: number, smooth = true) {
  if (!smooth) {
    for (let i = 1; i<pts.length; i++) rod(p, c, pts[i-1]!, pts[i]!, r);
    return;
  }
  mesh(p, c, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v)), pts.length*4, r, 7));
}
export function plate(p: T.Object3D, c: Paint, points: XY[], z: number, thickness = 1, bevel = .16) {
  const sh = new T.Shape(points.map(a => new T.Vector2(...a)));
  sh.closePath();
  return mesh(p, c, new T.ExtrudeGeometry(sh, { depth: thickness, bevelThickness: bevel, bevelSize: bevel,
    bevelSegments: 1, bevelEnabled: !!bevel }), 0, 0, z);
}

// A tailor's form. Horizontal sections run bottom to top, with optional
// centre offset, squared cross section, fluting and a ragged bottom edge.
type Section = [y: number, rx: number, rz: number, cx?: number, cz?: number];
export function loft(p: T.Object3D, c: Paint, rows: Section[], power = 1, fold = 0, rag = 0, count = 32) {
  const pos: number[] = [], idx: number[] = [];
  const sp = (x: number) => Math.sign(x)*Math.pow(Math.abs(x), power);
  rows.forEach(([y, a, b, x = 0, z = 0], i) => {
    for (let j = 0; j<count; j++) {
      const t = 2*Math.PI*j/count;
      const f = 1+fold*(Math.sin(t*7+y*.14)+.52*Math.sin(11*t-y*.08));
      pos.push(x+a*sp(Math.sin(t))*f, y+(i ? 0 : rag*(Math.sin(3*t)+.43*Math.cos(11*t))), z+b*sp(Math.cos(t))*f);
      if (i) {
        const A = (i-1)*count+j, B = (i-1)*count+(j+1)%count;
        idx.push(A, B, A+count, B, B+count, A+count);
      }
    }
  });
  const top = (rows.length-1)*count;
  for (let i = 1; i<count-1; i++) idx.push(0, i+1, i, top, top+i, top+i+1);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  return mesh(p, c, geo);
}
export function crack(p: T.Object3D, pts: Pt[], w = 1) {
  for (const [x, y, z] of pts.slice(1, -1)) {
    egg(p, P.violet, x, y, z, w); egg(p, P.arc, x, y, z+w*.55, w*.63); egg(p, P.fissure, x, y, z+w*.96, w*.42);
  }
  cord(p, P.violet, pts, w, false);
  cord(p, P.arc, pts.map(([x, y, z]) => [x, y, z+w*.55]), w*.63, false);
  cord(p, P.fissure, pts.map(([x, y, z]) => [x, y, z+w*.96]), w*.42, false);
}
