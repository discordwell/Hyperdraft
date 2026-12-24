// The undercity (the owner, 2026-12-22: "the most gnarly cosmic horror shit from the 80s"): a storm drain under the
// square, big enough to skate, that something has grown into. Ribbed concrete with flesh coming through it, black water
// down the middle, the city's cold light falling through one grating, a red work lamp, and at the far end a sick green
// glow with something very large in front of it that keeps its eyes on her. NO SKATING signs hang all the way down.
//
// The tube is one surface shaded by where a point is on it (its angle round, its depth in), so the concrete, the ribs and
// the flesh are sharp at any size and cost a few lookups. The water asks the same function what it reflects.

import * as T from 'three';
import { canvas, group, mesh, rod, box, soot, type Pt } from './materials.ts';
import { P, random } from './palette.ts';

/** The tube in world units: its half width and half height, its middle's height, the water's, and where it ends. */
const TUBE = { a: 5.7, b: 3.35, y: .74, water: -1.02, near: 4.4, far: -13.5 } as const;

const TUNNEL = `
  uniform sampler2D grit;
  uniform float time;
  varying vec3 at;
  float grain(vec2 p){ return texture2D(grit,p).g-.5; }
  float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  // Smooth swellings: what grows has no scratches in it.
  float soft(vec2 p){
    vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y)*2.-1.;
  }
  // How far the flesh has come through here: more of it deeper in, and overhead on the right. w is the angle from the
  // crown, so its seam is under the water.
  float grown(float w,float z){
    float n=soft(vec2(w*1.5,z*.34))+.5*soft(vec2(w*3.4+5.,z*.8));
    float where=-.62+.085*(-z)+.75*smoothstep(1.5,.2,abs(w-.55))+.35*smoothstep(.9,.0,abs(w+1.25));
    return smoothstep(-.05,.34,n+where);
  }
  float ridge(float n){ return 1.-abs(n); }
  float height(float w,float z){
    float rib=abs(fract(z*.42)-.5)*2.;
    float h=.17*smoothstep(.66,.86,rib)+.02*grain(vec2(w*.5,z*.17));
    h-=.05*smoothstep(.985,1.,abs(fract(w*2.1+.5*floor(z*.42))-.5)*2.);
    float f=grown(w,z);
    float bend=w+.16*sin(z*.7)+.1*soft(vec2(w*2.,z*.6));
    // Cords as thick as she is, running to the far end, and smaller ones across them; they beat.
    float beat=.5+.5*sin(time*1.7+z*.8);
    float cords=pow(ridge(soft(vec2(bend*2.6,z*.13))),5.)*(1.+.22*beat);
    float veins=pow(ridge(soft(vec2(bend*4.1+z*.5,z*.9))),9.);
    float meat=.12+.42*cords+.09*veins+.13*soft(vec2(w*4.2,z*1.3))+.035*soft(vec2(w*13.,z*4.1));
    return mix(h,meat,f);
  }
  // The end of the drain as a light: what a wet thing facing it sees.
  const vec3 GREEN=vec3(.46,1.,.27);
  vec3 wall(vec3 p,vec3 eye){
    float w=atan(p.x/${TUBE.a.toFixed(3)},(p.y-${TUBE.y.toFixed(3)})/${TUBE.b.toFixed(3)}), z=p.z;
    vec3 out_=normalize(vec3(sin(w)/${TUBE.a.toFixed(3)},cos(w)/${TUBE.b.toFixed(3)},0.));
    vec3 round_=normalize(vec3(out_.y,-out_.x,0.));
    float e=.02, h=height(w,z);
    float hw=(height(w+e,z)-h)/(e*4.2), hz=(height(w,z+e*2.)-h)/(e*2.);
    vec3 n=normalize(-out_+round_*hw*.9+vec3(0.,0.,1.)*hz*.9);
    float f=grown(w,z);
    float g=grain(vec2(w*.6,z*.21)), k=grain(vec2(w*1.7+.3,z*.6));
    // Concrete with a tide mark and rust run down from the joints; under it, meat.
    vec3 stone=vec3(.215,.235,.24)*(1.+g*1.3+k*.8);
    float tide=smoothstep(.55,-.1,p.y+.45*g);
    stone=mix(stone,vec3(.075,.12,.085)*(1.+k),tide*.85);
    float run=smoothstep(.02,.2,grain(vec2(w*1.9,z*.021)))*smoothstep(-.3,.8,cos(w));
    stone=mix(stone,vec3(.27,.13,.07)*(1.+g),run*.55);
    vec3 meat=mix(vec3(.13,.025,.06),vec3(.58,.2,.23),smoothstep(-.02,.42,h));
    meat=mix(meat,vec3(.64,.5,.33),smoothstep(.36,.62,h)*.55)*(1.+k*.35);
    vec3 dye=mix(stone,meat,f);
    float dark=mix(1.,.35,(1.-smoothstep(.0,.12,h))*.8);
    vec3 V=normalize(eye-p);
    vec3 end=normalize(vec3(0.,${(TUBE.y+.3).toFixed(2)},${(TUBE.far-3).toFixed(1)})-p);
    float deep=smoothstep(2.,${(-TUBE.far).toFixed(1)},-z);
    float wet=mix(.35,1.,f);
    vec3 col=dye*vec3(.05,.065,.085)*dark;
    // From the end: along the walls, so every rib and every swelling has a lit side and a black one.
    float far=max(0.,dot(n,end));
    col+=dye*GREEN*far*(.22+1.75*deep)*dark;
    float hot=pow(max(0.,dot(n,normalize(V+end))),mix(18.,34.,f));
    col+=mix(GREEN,vec3(1.),.35)*hot*wet*(.12+.75*deep);
    // The grating overhead on the left lets the city's cold light in, in bars.
    vec3 hole=vec3(-3.1,3.7,-1.6)-p; float hd=length(hole);
    float bars=.55+.45*smoothstep(-.3,.3,sin(p.x*9.+p.z*1.5));
    float cold=max(0.,dot(n,hole/hd))*7./(1.+hd*hd)*bars;
    col+=dye*vec3(.62,.86,1.)*cold*dark*1.5;
    col+=vec3(.7,.9,1.)*pow(max(0.,dot(n,normalize(V+hole/hd))),30.)*wet*3./(1.+hd*hd);
    // The work lamp on the right, red, and not well.
    float lamp=.82+.18*sin(time*7.3)*sin(time*2.1);
    vec3 bulb=vec3(4.6,1.75,-1.2)-p; float bd=length(bulb);
    col+=dye*vec3(1.,.13,.2)*max(0.,dot(n,bulb/bd)*.8+.2)*lamp*6.5/(.7+bd*bd)*dark;
    col+=vec3(1.,.22,.3)*pow(max(0.,dot(n,normalize(V+bulb/bd))),26.)*wet*lamp*4./(1.+bd*bd);
    // The air down here is lit too.
    float fog=1.-exp(-max(0.,-z-1.)*.052);
    col=mix(col,vec3(.045,.115,.05)*(1.+.3*g),fog*.72);
    return col;
  }`;
const PLACED = 'varying vec3 at; void main(){ at=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';

/** The tube, its water, and what is at the end of it. `clock` is the world's. */
function tube(root: T.Group, clock: T.IUniform<number>) {
  const shared = { grit: { value: soot() }, time: clock, wide: { value: 1 } };
  const wall = new T.ShaderMaterial({ uniforms: shared, side: T.DoubleSide, vertexShader: PLACED, fragmentShader: `${TUNNEL}
    uniform float wide;
    void main(){ gl_FragColor=vec4(wall(at,vec3(cameraPosition.x/wide,cameraPosition.yz)),1.); }` });
  const { a, b, y, near, far } = TUBE, long = near-far;
  const skin = new T.CylinderGeometry(1, 1, long, 96, 24, true).rotateX(Math.PI/2).scale(a, b, 1).translate(0, y, (near+far)/2);
  mesh(root, wall, skin);

  const water = new T.ShaderMaterial({ uniforms: shared, vertexShader: PLACED, fragmentShader: `${TUNNEL}
    uniform float wide;
    void main(){
      vec3 eye=vec3(cameraPosition.x/wide,cameraPosition.yz), d=normalize(at-eye);
      vec2 q=at.xz*vec2(.12,.05);
      float r=grain(q+vec2(time*.004,time*.011))+.6*grain(q*3.1-vec2(time*.01,-time*.014));
      r+=.5*soft(at.xz*vec2(1.1,.7)+vec2(time*.21,time*.13))*.5;
      vec3 n=normalize(vec3(r*.2,1.,r*.34));
      vec3 up=reflect(d,n);
      // Where the reflection meets the tube, if it does before the end.
      vec2 o=vec2(at.x/${a.toFixed(2)},(at.y-${y.toFixed(2)})/${b.toFixed(2)}), v=vec2(up.x/${a.toFixed(2)},up.y/${b.toFixed(2)});
      float A=dot(v,v), B=dot(o,v), C=dot(o,o)-1.;
      float s=(-B+sqrt(max(0.,B*B-A*C)))/max(1e-4,A);
      vec3 hit=at+up*s;
      vec3 col=hit.z<${far.toFixed(1)} ? GREEN*(.2+.62*smoothstep(1.7,.0,abs(at.x+.4+r*4.))) : wall(hit,at);
      float look=.12+.8*pow(1.-max(0.,-d.y),4.);
      col=col*look*vec3(.8,.95,.85)+vec3(.012,.02,.016);
      // Scum in rafts, and rings where something under it breathes.
      float scum=smoothstep(.12,.5,soft(at.xz*vec2(.62,.34)+vec2(2.,time*.02))+.35*soft(at.xz*vec2(2.1,1.2)));
      col=mix(col,vec3(.05,.07,.04)*(1.+r),scum*.6);
      float ring=sin(length((at.xz-vec2(1.6,-4.2))*vec2(1.,.6))*7.-time*2.2);
      col+=GREEN*.05*smoothstep(.93,1.,ring)*smoothstep(4.,.5,length(at.xz-vec2(1.6,-4.2)));
      gl_FragColor=vec4(col,1.);
    }` });
  mesh(root, water, new T.PlaneGeometry(a*2, long).rotateX(-Math.PI/2).translate(0, TUBE.water, (near+far)/2));

  // Beyond the mouth of the drain: a chamber of green light, and what fills it, lit only from behind. It has hold of the
  // rim. Its eyes open and shut, a few at a time, and all of them are on her; once in a while so does its mouth.
  const thing = new T.ShaderMaterial({ uniforms: shared, vertexShader: 'varying vec2 st; void main(){ st=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `${TUNNEL.replace('varying vec3 at;', 'varying vec2 st;')}
    float many(vec2 d,float k){ return -log(exp(-k*d.x)+exp(-k*d.y))/k; }
    // Lumps run together: heads, shoulders, or neither.
    float lumps(vec2 p){
      float breath=.02*sin(time*.8);
      float d=length((p-vec2(.2,-.3))*vec2(.8,1.))-.78-breath;
      d=many(vec2(d,length((p-vec2(-.34,.17))*vec2(1.,.86))-.3-breath),7.);
      d=many(vec2(d,length((p-vec2(.42,.42))*vec2(1.1,1.))-.25+breath),8.);
      d=many(vec2(d,length((p-vec2(.92,.02))*vec2(1.,.8))-.27),7.);
      d=many(vec2(d,length((p-vec2(-.86,-.28))*vec2(.9,.8))-.29),7.);
      return d+.045*soft(p*7.)+.02*soft(p*19.);
    }
    void main(){
      vec2 p=st*vec2(1.7,1.);
      float haze=soft(p*1.7+vec2(time*.05,0.))+.5*soft(p*4.-vec2(0.,time*.09));
      vec3 col=vec3(.25,.62,.13)*(1.12-.55*length(p-vec2(-.05,.5))+haze*.13);
      col+=vec3(.8,1.,.5)*.7*smoothstep(1.,.0,length((p-vec2(-.1,.66))*vec2(.9,1.35)));
      float d=lumps(p);
      float shape=smoothstep(.012,-.012,d);
      // Light wraps the edge of it, as it does round wet skin.
      vec3 hide=vec3(.012,.026,.018)*(1.3+soft(p*9.)*.8)+vec3(.3,.62,.16)*pow(smoothstep(-.17,.0,d),3.);
      hide+=vec3(.1,.02,.05)*smoothstep(.2,.8,ridge(soft(p*4.3)))*.4;
      col=mix(col,hide,shape);
      // Arms with too many joints, up over the rim and down again.
      for(int i=0;i<9;i++){
        float k=float(i), side=i<5?-1.:1., from=side*(1.24-.24*mod(k,5.)*(.6+.5*hash(vec2(k,1.))));
        float sway=.05*sin(time*(.4+.3*hash(vec2(k,3.)))+k*2.);
        float x=from+sway*(1.-p.y)+.16*sin(p.y*3.1+k*1.9)*(1.-.4*p.y)+.03*soft(vec2(p.y*7.,k));
        float knuckle=.012*smoothstep(.6,1.,sin(p.y*17.+k*3.));
        float thick=.03+.035*hash(vec2(k,7.))+knuckle+.02*smoothstep(.2,1.,p.y);
        float reach=mix(-.62,.2,hash(vec2(k,11.)));
        float arm=abs(p.x-x)-thick*smoothstep(reach-.02,reach+.3,p.y);
        float on=smoothstep(.012,-.008,arm)*smoothstep(reach,reach+.03,p.y);
        col=mix(col,vec3(.02,.035,.025)+vec3(.34,.62,.2)*pow(smoothstep(-.035,.0,arm),2.)*.8,on);
      }
      // The mouth: a slot of teeth low in the middle that opens a little as it breathes in.
      float gape=.035+.055*smoothstep(.55,1.,sin(time*.31+2.));
      vec2 m=p-vec2(.2,-.44+.05*cos(p.x*3.));
      float lips=abs(m.y)-gape*sqrt(max(0.,1.-pow(m.x/.52,2.)));
      float inside=smoothstep(.006,-.006,lips)*step(abs(m.x),.52);
      float tooth=1.-abs(fract(m.x*17.+.3*soft(m*9.))-.5)*2.;
      vec3 throat=mix(vec3(.02,.0,.01),vec3(.78,.74,.52),smoothstep(.2,.9,tooth)*smoothstep(gape*.05,gape*.8,abs(m.y)));
      col=mix(col,throat,inside);
      for(int i=0;i<24;i++){
        float k=float(i);
        vec2 c=vec2(-.95+1.98*hash(vec2(k,.3)),-.3+.92*hash(vec2(k,5.1)));
        float size=mix(.022,.105,pow(hash(vec2(k,2.7)),3.));
        if(lumps(c)>-size*1.15) continue;
        float beat=time*mix(.07,.23,hash(vec2(k,8.)))+hash(vec2(k,4.))*7.;
        float lid=smoothstep(.0,.05,abs(fract(beat)-.5)-.03)*smoothstep(.0,.2,sin(time*.13+k*1.7)+.7);
        float tilt=(hash(vec2(k,9.))-.5)*1.1;
        vec2 q=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*(p-c)/size;
        float open=1.-smoothstep(.84,1.,length(vec2(q.x*.7,q.y/max(.02,.8*lid))));
        vec2 to=vec2(-.3,-.12);
        float r=length(q-to), iris=1.-smoothstep(.5,.58,r);
        vec3 eye=mix(vec3(.8,.73,.46)*(1.-.45*smoothstep(.3,1.3,length(q))),vec3(1.,.3,.05)*(.6+.8*smoothstep(.5,.15,r)),iris);
        eye=mix(eye,vec3(.01),1.-smoothstep(.1,.17,length((q-to)*vec2(1.,.24))));
        eye+=vec3(1.)*.9*smoothstep(.17,.08,length(q-to-vec2(-.17,.22)));
        // A wet socket round it.
        col*=1.-.5*smoothstep(1.6,.9,length(q*vec2(.7,1.1)))*(1.-open)*shape;
        col=mix(col,eye,open);
        col+=vec3(.42,.15,.02)*.1*smoothstep(2.6,.8,length(q))*lid;
      }
      gl_FragColor=vec4(col,1.);
    }` });
  mesh(root, thing, new T.PlaneGeometry(a*2.5, b*2.5), 0, y, far-1.2);
  return shared.wide;
}

/** The Management's signs: what each forbids. */
type Ban = 'board' | 'NO SKATING' | 'NO RUNNING' | 'NO LAUGHING' | 'NO FUN' | 'NO' | 'SHH' | 'NO WHEELS';
const signs = new Map<Ban, T.CanvasTexture>();
/** One sign's face: enamel, a red ring and bar over what is forbidden, rust from its bolts. */
function face(ban: Ban): T.CanvasTexture {
  const made = signs.get(ban); if (made) return made;
  const c = canvas(256, 320), r = random(ban.length*77+ban.charCodeAt(ban.length-1));
  const picture = ban === 'board' || ban === 'NO WHEELS' || ban === 'NO RUNNING';
  c.fillStyle = '#d9d3b8'; c.beginPath(); c.roundRect(4, 4, 248, 312, 14); c.fill();
  c.strokeStyle = '#b3201f'; c.lineWidth = 9; c.beginPath(); c.roundRect(14, 14, 228, 292, 8); c.stroke();
  const words = ban === 'board' ? [] : ban.split(' ');
  c.fillStyle = '#191715'; c.textAlign = 'center'; c.textBaseline = 'middle';
  if (picture || ban === 'NO SKATING') {
    // A deck on two wheels.
    c.save(); c.translate(128, 118); c.rotate(-.12); c.lineCap = 'round';
    c.strokeStyle = '#191715'; c.lineWidth = 17; c.beginPath(); c.moveTo(-68, -14); c.lineTo(-46, 4); c.lineTo(46, 4); c.lineTo(68, -14); c.stroke();
    for (const x of [-34, 34]) { c.beginPath(); c.arc(x, 27, 13, 0, 7); c.fill(); }
    c.restore();
    c.strokeStyle = '#c4201d'; c.lineWidth = 21; c.beginPath(); c.arc(128, 118, 84, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(69, 59); c.lineTo(187, 177); c.stroke();
    c.font = 'bold 40px "Arial Narrow", Arial, sans-serif';
    words.forEach((w, i) => c.fillText(w, 128, 238+i*42, 210));
  } else {
    const size = words.length === 1 ? 128 : 74;
    c.font = `bold ${size}px "Arial Narrow", Arial, sans-serif`;
    words.forEach((w, i) => c.fillText(w, 128, 160+(i-(words.length-1)/2)*size*1.05, 212));
  }
  for (const [x, y] of [[128, 26], [128, 294], [30, 30], [226, 290]] as const) {
    c.fillStyle = '#4a2b18'; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill();
    const run = c.createLinearGradient(0, y, 0, y+90); run.addColorStop(0, 'rgba(110,52,20,.75)'); run.addColorStop(1, 'rgba(110,52,20,0)');
    c.fillStyle = run; c.fillRect(x-5-r()*4, y, 9+r()*7, 40+r()*60);
  }
  for (let i = 0; i<26; i++) { c.fillStyle = i%3 ? 'rgba(74,44,26,.8)' : 'rgba(30,30,28,.7)'; c.beginPath(); c.ellipse(r()*256, r()<.6 ? r()*30 : 290+r()*30, 3+r()*17, 2+r()*10, r()*3, 0, 7); c.fill(); }
  const t = new T.CanvasTexture(c.canvas); t.colorSpace = T.NoColorSpace; signs.set(ban, t); return t;
}
/** A sign nailed up in the drain, lit as the wall behind it is. */
function sign(root: T.Object3D, ban: Ban, at: Pt, size: number, turn: number, lean: number) {
  const paint = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { face: { value: face(ban) }, grit: { value: soot() }, z: { value: at[2] }, x: { value: at[0] } }, transparent: true,
    vertexShader: 'varying vec2 st; void main(){ st=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D face,grit; uniform float x,z; varying vec2 st;
      void main(){
        vec4 c=texture2D(face,st); if(c.a<.5) discard;
        vec3 g=texture2D(grit,st*.5+x).rgb-.5;
        float deep=smoothstep(1.,-13.,z);
        vec3 light=mix(vec3(.5,.62,.74),vec3(.3,.62,.26),deep)*(.8-.45*deep)+vec3(1.,.16,.22)*smoothstep(4.5,.4,length(vec2(x-4.6,z+1.2)))*.8;
        vec3 col=c.rgb*light*(1.+g.g*1.2)*(.62+.5*st.y);
        col+=vec3(.7,.9,.8)*.16*smoothstep(.08,.0,abs(st.x+st.y*.5-.8+g.r*.1));
        col=mix(col,vec3(.045,.115,.05),(1.-exp(-max(0.,-z-1.)*.052))*.8);
        gl_FragColor=vec4(col,1.);
      }` });
  const m = mesh(root, paint, new T.PlaneGeometry(size*.8, size), ...at);
  m.rotation.set(0, turn, lean, 'YXZ');
}

/** The whole place. Returns what drives it: the clock's animation, and the width it is stretched to for a wide stage. */
export function undercity(root: T.Group): { readonly drain: T.Group; readonly clock: T.IUniform<number>; readonly wide: T.IUniform<number> } {
  const clock = { value: 0 }, drain = group(root);
  const wide = tube(drain, clock);
  // Down both walls and across the roof, closer together the deeper it goes, as if somebody had gone on and on.
  const r = random(2207), bans: readonly Ban[] = ['NO SKATING', 'board', 'NO', 'NO RUNNING', 'NO SKATING', 'NO LAUGHING', 'board', 'NO', 'SHH', 'NO WHEELS', 'NO SKATING', 'NO FUN'];
  for (let i = 0; i<34; i++) {
    const deep = i/33, z = .1-12.6*Math.pow(deep, .8), left = i%2 === 0, w = (left ? Math.PI-.62 : .5)+(r()-.35)*(left ? -.62 : .62);
    const x = Math.cos(w)*(TUBE.a-.34), y = TUBE.y+Math.sin(w)*(TUBE.b-.3);
    sign(drain, bans[i%bans.length]!, [x, y, z], .74+r()*.42, (left ? 1 : -1)*(.62+r()*.3), (r()-.5)*.42);
  }
  // The lamp in its cage, and its cable.
  const lamp = group(drain, 4.62, 1.86, -1.2); lamp.scale.setScalar(.011);
  rod(lamp, P.iron, [0, 16, 0], [0, 32, 0], 9, 7);
  rod(lamp, P.vigil, [0, -13, 0], [0, 15, 0], 7, 7);
  for (let i = 0; i<6; i++) { const a = i*Math.PI/3; rod(lamp, P.iron, [10*Math.cos(a), 15, 10*Math.sin(a)], [10*Math.cos(a), -18, 10*Math.sin(a)], 1.2); }
  box(lamp, P.iron, 0, -19, 0, 23, 3, 23);
  return { drain, clock, wide };
}
