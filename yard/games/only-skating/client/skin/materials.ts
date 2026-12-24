import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { P, random, type Step } from './palette.ts';

// Geometry construction is synchronous. Reserve the fine tessellation for
// close-ups. The stage and the distant set build lighter primitives directly.
type Detail = 'close' | 'stage' | 'set';
let detail: Detail = 'close';
export function buildAt<T>(quality: Detail, build: () => T): T {
  const previous = detail;
  detail = quality;
  try { return build(); } finally { detail = previous; }
}
export function fineCloth() { return detail === 'close'; }

/** The light a thing is painted for: that of the pictures (cards, stories, the title), or the fight's one lamp (lamp.ts), under which a figure has its own shadows on it. */
type Light = 'picture' | 'lamp';
let light: Light = 'picture';
export function paintedFor<T>(whose: Light, build: () => T): T {
  const previous = light;
  light = whose;
  try { return build(); } finally { light = previous; }
}

export type Pt = [number, number, number];
export type XY = [number, number];
export type Paint = number | T.Material;
export const both = [-1, 1];
export const v = (p: Pt) => new T.Vector3(...p);
export const rgb = (hex: number) => new T.Color(hex).convertLinearToSRGB();
/** `read`: its pixels are read back, so it is painted where they are at hand: off the graphics card they come only once the card has done all it was given. */
export function canvas(w: number, h: number, read = false) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c.getContext('2d', { willReadFrequently: read })!;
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
export function weather(root: T.Object3D, height = 100, tide = 0) {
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
      v.y -= tide;
      v.toArray(coords, 3*i);
    }
    geo.setAttribute('color', new T.BufferAttribute(coords, 3));
  });
}

// The optical path through low smoke grows with the distance behind the
// skater. Turbulence is sampled in the set, so it travels across surfaces
// without sticking to the camera. Distant stone disappears first at its foot.
export const atmosphere = `
  vec3 throughSmoke(vec3 pigment, vec3 pos, sampler2D field, float push) {
    if(isOrthographic) return pigment;
    float depth=max(0.,-pos.z+.5);
    vec2 uv=pos.xy*vec2(.054,.086)+pos.z*vec2(.015,-.022);
    vec3 dust=texture2D(field,uv).rgb-.5;
    float ceiling=1.-smoothstep(.13,1.79+depth*.15,pos.y+.8*dust.b);
    float shaft=.82+.16*sin(pos.x*.79-pos.z*.27)+.13*dust.g;
    float bank=1.-exp(-depth*(.011+.096*ceiling)*shaft);
    vec3 colour=mix(vec3(.288,.339,.40),vec3(.178,.225,.292),1.-ceiling);
    #ifdef NOON
      colour+=dust.r*.093+vec3(.022,.046,.071)*smoothstep(.27,1.2,pos.y);
    #else
      colour+=dust.r*.093+vec3(.08,.018,.053)*smoothstep(.27,1.2,pos.y);
    #endif
    vec3 air=mix(pigment,colour*(1.-.23*push),min(.69,bank));
    // Cold backscatter along the view ray through the drifting bank near
    // the landing. No dependence on render resolution, viewport or actor IDs.
    vec3 ray=pos-cameraPosition;

    vec3 sampleAt=cameraPosition+ray*min(1.,5.3/max(.05,-ray.z));
    float damp=texture2D(field,sampleAt.xy*.19).g-.5;
    float beam=1.-smoothstep(.19,1.37,abs(sampleAt.y+.39)+damp*.39);
    float focus=.61+.16*cos(sampleAt.x*1.6+.35)+.19*damp;
    float mist=smoothstep(2.69,5.4,5.-pos.z)*beam*focus;
    return mix(air,vec3(.38,.455,.542)*(1.-.26*push)+dust.b*.078,mist*.60);
  }
`;
/** Sets how far off everything under `root` is painted. `look`: how much of its light it keeps, and the light that edges it from behind, where they are not the act's own. */
export function finish(root: T.Object3D, distance: number, step: Step, noon = false, look: { readonly light?: number; readonly rim?: readonly [number, number, number] } = {}) {
  const surfaces = new Map<T.ShaderMaterial, T.ShaderMaterial>();
  root.traverse(o => {
    if (!(o instanceof T.Mesh)) return;
    const m = o.material;
    if (!(m instanceof T.ShaderMaterial) || !m.uniforms['distant']) return;
    if (!surfaces.has(m)) {
      const d = m.clone();
      d.uniforms['grit']!.value = soot();
      d.uniforms['distant']!.value = distance;
      d.uniforms['push']!.value = +(step === 'beyond');
      const { NOON: _, ...paint } = m.defines as Record<string, unknown>;
      d.defines = noon && look.rim === undefined ? { ...paint, NOON: 1 } : paint;
      if (look.light !== undefined) d.uniforms['light']!.value = look.light;
      if (look.rim !== undefined) d.uniforms['horizon']!.value = new T.Vector3(...look.rim);
      surfaces.set(m, d);
    }
    o.material = surfaces.get(m)!;
  });
}

const metals = new Set([P.tomb, P.rubbed, P.iron, P.steel, P.nickel, P.bronze, P.brass, P.scrap, P.edge, P.pewter, P.silver]);
const fire = new Set([P.fissure, P.violet, P.arc, P.ice, P.ion, P.flare, P.wick, P.vigil, P.blush]);
const libraries: Readonly<Record<Light, Map<number, T.ShaderMaterial>>> = { picture: new Map(), lamp: new Map() };
export function paint(c: Paint) {
  if (typeof c !== 'number') return c;
  const lamp = light === 'lamp', library = libraries[light];
  if (!library.has(c)) library.set(c, new T.ShaderMaterial({
    ...(lamp ? { defines: { LAMP: 1 }, lights: true } : {}),
    uniforms: {
      ...(lamp ? T.UniformsUtils.clone(T.UniformsLib.lights) : {}),
      porcelain: { value: +(c === P.alabaster || c === P.aged) },
      olive: { value: +[ P.green, P.darkGreen, P.lightGreen].includes(c) },
      uniformCoat: { value: +[P.drab, P.fern, P.blue, P.dusk].includes(c) },
      // How much of the light a figure stands in (the shell's `Cast`): a batch of its own takes it, never the shared paint.
      light: { value: 1 }, push: { value: 0 }, relicMetal: { value: +(c === P.tomb || c === P.rubbed) },
      distant: { value: 0 }, horizon: { value: new T.Vector3(1, .187, .534) }, dye: { value: rgb(c) }, grit: { value: soot() },
      hard: { value: metals.has(c) ? 1 : c === P.silk ? .46 : c === P.velvet ? .36 : .018 },
      ply: { value: +(c === P.maple || c === P.wood) }, lit: { value: +fire.has(c) }, skin: { value: +(c === P.green || c === P.face || c === P.skin) }
    },
    vertexColors: true, side: T.DoubleSide,
    vertexShader: `
    #ifdef RIGID
      attribute vec4 pigment;
      attribute vec4 surface;
      attribute vec4 fabric;
      varying vec4 tone,properties;
      varying vec4 weave;
    #endif
    varying vec3 N,Q,site;
    varying float height;
    #ifdef LAMP
      #include <common>
      #include <shadowmap_pars_vertex>
    #endif
    void main(){
      #ifdef LAMP
        #include <beginnormal_vertex>
        #include <defaultnormal_vertex>
        #include <begin_vertex>
        #include <worldpos_vertex>
        #include <shadowmap_vertex>
      #endif
      #ifdef RIGID
        tone=pigment; properties=surface; weave=fabric;
      #endif
      N=normalMatrix*normal;
      site=(modelMatrix*vec4(position,1.)).xyz;
      bool stained=any(notEqual(color,vec3(1.)));
      height=stained?color.y:93.;
      Q=stained?color:site*22.;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `
    #ifdef LAMP
      #include <common>
      #include <packing>
      #include <lights_pars_begin>
      #include <shadowmap_pars_fragment>
      #include <shadowmask_pars_fragment>
    #endif
    ${atmosphere}
    uniform float push,distant,light;
    uniform vec3 horizon;
    #ifdef RIGID
      varying vec4 tone,properties;
      varying vec4 weave;
    #else
      uniform vec3 dye;
      uniform float hard,lit,skin,ply,uniformCoat,olive,porcelain,relicMetal;
    #endif
    uniform sampler2D grit;
    varying vec3 N,Q,site;
    varying float height;
    void main(){
      #ifdef RIGID
        vec3 dye=tone.rgb;
        float hard=tone.a,lit=properties.r,skin=properties.g,ply=properties.b,relicMetal=properties.a;
        float uniformCoat=weave.y,olive=weave.z,porcelain=weave.w;
      #endif
      if(lit>.5){gl_FragColor=vec4(dye*(1.-.15*distant)*light,1.);return;}
      vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
      vec2 uv=Q.xy+Q.z*vec2(-.49,.42);
      vec3 g=texture2D(grit,uv*.011).rgb-.5;
      vec3 h=texture2D(grit,uv*.064+vec2(.46,.29)).rgb-.5;
      vec3 coarse=texture2D(grit,uv*.0039).rgb-.5;
      #ifdef LAMP
        // One strong lamp shows a figure by its shape: what is scratched into it is kept under half. The place keeps most of its dirt.
        float place=min(1.,distant*2.2);
        g*=mix(.42,.85,place); h*=mix(.3,.8,place); coarse*=mix(.71,.95,place);
      #endif
      float scar=texture2D(grit,uv*vec2(.035,.006)).g-.5;
      #ifdef LAMP
        scar*=mix(.62,1.,place);
      #endif
      float rust=smoothstep(.025,.19,scar-g.b*.45+coarse.b*.67+.055*push);
      float runoff=smoothstep(.052,.168,scar+coarse.r*.5);
      float pits=smoothstep(.107,.21,h.r-g.g*.78);
      float gouge=smoothstep(.081,.188,-g.r-h.g*.69);
      float salt=smoothstep(.109,.241,h.b+g.g*.61);
      float mud=(1.-smoothstep(12.,36.,height+47.*g.g+61.*coarse.b+22.*h.b));
      mud*=1.-ply*.62;
      float edge=clamp(length(fwidth(n))*1.35,.0,.73);
      vec3 b=normalize(n+(.255+.41*hard+.62*mud)*(g+h*.7+coarse*.36));
      #ifdef LAMP
        float reach=getShadowMask();
        // On the place it falls more from above: its fronts stay dark behind the figures.
        float key=max(0.,dot(b,normalize(vec3(-3.6,4.6,mix(4.4,1.3,place)))))*mix(.12,mix(1.1,.96,place),reach);
      #else
        float key=max(0.,dot(b,normalize(vec3(-.74,1.,.36))));
      #endif
      float scuff=clamp(.85+coarse.g*1.37+g.r*.84+h.b*.55-.32*gouge-.21*pits, .24,1.21);
      // Average micro-scratches as their footprint drops below a pixel.
      float fine=1.-smoothstep(.23,1.54,length(fwidth(Q)));
      scuff=mix(.84,scuff,.57+.43*fine);
      vec3 base=dye*scuff;
      base=mix(base,vec3(.295,.212,.165)*scuff,hard*.82*rust*(1.-.68*relicMetal));
      base=mix(base,vec3(.31,.298,.273)*(.89+h.b*1.6+g.g*1.9),mud*.59*(1.-.91*relicMetal));
      #ifdef LAMP
        // Warm where it falls on skin and cloth, less so on the place behind; metal keeps the cold of the sky.
        vec3 sky=mix(mix(vec3(.96,.915,.85),vec3(.74,.88,.985),smoothstep(.2,.6,hard)),vec3(.77,.875,.93),place);
      #else
        vec3 sky=vec3(.712,.882,.991);
      #endif
      // Pale urethane, wool and gloves take fine dust but retain highlights.
      if(dye.r>.91 && dye.b>.76 && dye.g>.88) base+=.31*vec3(.93,.86,.71)*(.54+mud*.39);

      vec3 col=base*(vec3(.23,.242,.27)+sky*key*.97)+vec3(.039,.048,.058);
      // Diffuse reflection off wool keeps its pigment even in deep shadow.
      col=mix(col,base*(vec3(.38,.4,.401)+sky*key*.88)+.019,uniformCoat);
      col+=sky*max(0.,b.y)*.052;
      col+=ply*vec3(.27,.224,.165)*scuff;
      // Deep copper greens survive in the creases of the waxed parka.
      if(dye.g>dye.r*1.76 && dye.b>dye.r*1.62) {
        float dirt=(1.-smoothstep(33.,50.,height+g.r*39.+coarse.r*24.));
        col=mix(col,vec3(.175,.164,.139)*(.63+g.g+h.b),.63*dirt);
      }
      if(dye.r>.6 && dye.b<.31) col+=vec3(.031,.023,-.04)*scuff;
      col+=.064*salt+skin*vec3(.06,.036,.014);
      col=mix(col,dye*(vec3(.415,.462,.511)+sky*key*.46)+.069,skin*.38);
      col*=1.-.17*skin*pits;
      // Slit reflections on convex metal, chalk on broken edges, rust below.
      float d=max(0.,dot(b,normalize(vec3(-.46,.64,.71))));
      #ifdef LAMP
        d*=mix(.45,1.,reach);
      #endif
      float spec=pow(d,36.)*.44+pow(d,8.)*.12+(.21*salt+.19*edge)*(.33+.67*fine);
      spec+=.18*smoothstep(.94,.992,dot(b,normalize(vec3(.32,.53,.84))));
      col+=(sky+vec3(.004,.028,-.009))*spec*hard*(1.-.78*mud)*(1.-rust*.6);
      col*=1.-.16*gouge-.19*pits;
      col*=mix(.65,1.04,smoothstep(.005,.39,key));
      col*=1.-(.075+.26*push+.15*distant)*runoff;
      col*=1.-push*(.08+.19*distant);
      col+=skin*vec3(.036,.03,.024);
      if(skin>.5 && dye.r>.56)col+=vec3(.05,.042,.039);
      col*=1.-.33*relicMetal;
      // Low backlight, gated by the undisturbed normal. Texture noise
      // cannot turn the front of a coat or the cloth lining into a reflector.
      // Use the actual view ray for the perspective procession, including
      // mirrored marchers. Side faces on the far side of the picture must
      // never receive a whole face of fire from a camera-space normal.
      vec3 view=isOrthographic ? vec3(0.,0.,1.) : normalize((viewMatrix*vec4(cameraPosition-site,0.)).xyz);
      float facing=abs(dot(n,view));
      float wool=max(porcelain,uniformCoat);
      float grazing=1.-smoothstep(.08,.508+.03*hard-.116*wool,facing);
      float incident=smoothstep(.0,.74,dot(n,normalize(vec3(.83,.16,-.58))));
      // Thin specular returns on chipped ridges catch the same light.
      float spark=pow(max(0.,dot(b,normalize(vec3(.88,.31,-.36)))),4.);
      float rim=incident*grazing+hard*.58*spark*(1.-smoothstep(.32,.65,facing));
      // Broken reflection of the flash in the bevels, separate from the
      // diffuse rim. Only rough glancing metal picks up the hot pinpoints.
      float flash=pow(max(0.,dot(b,normalize(vec3(.847,.47,.33)))),16.);
      rim+=hard*1.15*flash*(1.-smoothstep(.39,.68,facing))*(.61+edge*.4+salt*.26);
      // A turned-under hem and the lining inside a fold see very little sky.
      float back=gl_FrontFacing ? 0. : 1.;
      rim*=1.-(1.-hard)*max(back*.84,.75*(1.-smoothstep(12.,22.,height)));
      float velvet=step(.31,hard)*(1.-step(.52,hard));
      if(velvet>.5) {
        float shine=.064+.155*step(.41,hard);
        col=vec3(.047,.043,.051)+vec3(.092,.08,.082)*key*scuff
          +vec3(1.,.98,.96)*shine*pow(d,5.)*(.64+.68*g.r);
      }
      // Polished brass fasteners retain a warm glint against the slate.
      if(hard>.9 && dye.r>dye.b*1.52 && dye.r>.54)
        col+=vec3(.117,.076,-.03)*(.35+.65*scuff);
      col+=vec3(.016,.023,.024)*hard*smoothstep(.16,.6,key)*(1.-distant);
      #ifdef RIGID
        // Dull salvage takes the cold key but has no mirror finish.
        rim*=1.-weave.x;
      #endif
      #ifdef UNDER
        vec3 backlight=vec3(.706,.463,1.);
      #elif defined(NOON)
        vec3 backlight=vec3(.46,.72,.96);
      #else
        vec3 backlight=horizon;
      #endif
      float edgePower=mix(.76,1.,hard)*(1.-.32*wool)*(1.-.68*distant);
      #ifdef LAMP
        // A thin edge: a side that is only turned away from the eye keeps its own colour.
        edgePower*=.8*smoothstep(.55,.98,1.-facing);
      #endif
      // A planar side (gauntlet, gun barrel housing, bevel) may lie
      // almost parallel to the eye. It cannot reflect the whole horizon.
      float curved=smoothstep(.00008,.0014,edge);
      float frost=clamp(.81+g.r*1.23+.68*h.g+.23*salt-.37*pits,.23,1.);
      float peak=mix(.16,.96,curved)*frost;
      col=mix(col,backlight*1.06,min(peak,edgePower*rim*1.46));
      float cold=pow(max(0.,dot(n,normalize(vec3(-.82,.54,-.22)))),3.7);
      col+=vec3(.249,.41,.495)*cold*(1.-distant)*(1.-.71*velvet);
      // Preserve chroma in the halftone, with the shadow toe left deep.
      float luma=dot(col,vec3(.2126,.7152,.0722));
      col=mix(vec3(luma),col,1.+(.245+.01*hard+.096*uniformCoat+.222*olive)*(1.-distant));
      // Keep the creases dark and separate the midtones of the cloth.
      float nap=smoothstep(.083,.236,luma)*(1.-smoothstep(.29,.53,luma));
      col+=(.015+.041*nap+.004*olive)*(1.-distant);
      col+=vec3(.004,.015,-.008)*olive*nap;
      if(dye.g>dye.r*1.76 && dye.b>dye.r*1.62) col+=vec3(-.036,.042,.008)*nap;
      col+=vec3(.022,.019,.016)*nap*(1.-velvet)*(1.-distant);
      col+=vec3(-.066,.014,.118)*porcelain*smoothstep(.47,.92,key);
      col+=vec3(.012,.016,.024)*(1.-hard)*(1.-velvet)*smoothstep(.34,.72,key)*step(dye.r,.18);
      col=mix(col,vec3(.018,.023,.031)+col*vec3(.52,.57,.62),distant);
      if(distant>0.) col=mix(col,throughSmoke(col,site,grit,push),distant);
      #ifdef UNDER
        col*=vec3(.82,.84,.9);
      #endif
      gl_FragColor=vec4(col*light,1.);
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
  const m = mesh(p, c, (r && (detail === 'close' || (detail === 'stage' && r>=.85) || (detail === 'set' && r>=9))) ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d), x, y, z);
  m.rotation.z = tilt; return m;
}
export function egg(p: T.Object3D, c: Paint, x: number, y: number, z: number, a: number, b = a, d = a, tilt = 0) {
  const m = mesh(p, c, new T.SphereGeometry(1, detail==='close'?18:detail==='stage'&&a>2?11:6, detail==='close'?12:detail==='stage'&&a>2?7:3).scale(a, b, d), x, y, z);
  m.rotation.z = tilt; return m;
}
export function rod(p: T.Object3D, c: Paint, a: Pt, b: Pt, r: number, r2 = r, sides = 12) {
  const line = v(b).sub(v(a)), mid = v(a).lerp(v(b), .5);
  const m = mesh(p, c, new T.CylinderGeometry(r2, r, line.length(), detail==='close'?sides:Math.min(sides,detail==='stage' && r>2?10:detail==='set'&&r>10?8:5)), ...mid.toArray());
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), line.normalize()); return m;
}
export function ring(p: T.Object3D, c: Paint, x: number, y: number, z: number, r: number, t: number, flat = false) {
  const m = mesh(p, c, new T.TorusGeometry(r, t, detail==='close'?7:4, detail==='close'?32:detail==='stage'&&r>=2?14:9), x, y, z);
  if (flat) m.rotation.x = Math.PI/2; return m;
}
export function cord(p: T.Object3D, c: Paint, pts: Pt[], r: number, smooth = true) {
  if (!smooth) {
    for (let i = 1; i<pts.length; i++) rod(p, c, pts[i-1]!, pts[i]!, r);
    return;
  }
  mesh(p, c, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v)), detail==='close'?pts.length*4:pts.length+1, r, detail==='close'?7:4));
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
  if(detail !== 'close') {
    const radius = Math.max(...rows.map(row => row[1]));
    count = Math.min(count, detail==='set'?10:radius>6?16:radius>3?12:8);
  }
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
