import * as T from 'three';
import { sculpt } from '../sculpt.ts';
import type { Pt } from '../materials.ts';
import { ballOf, block, ease, eyeSkin, flesh, inOpen, lerp, lidOf, lidSkin, once, reach, skinned, type Figure } from './kit.ts';
import { foot, foreArm, holding, pointing, shin, SKINS, sleeve, upperArm } from './people.ts';

/**
 * Bedtime: the clock in the hall, come down in its nightcap with a candle to see who is still up. Its face is a mouth,
 * with a tooth at every hour; its pendulum is an eye; and it goes about on four bare feet. It dies by going to bed.
 */

const TALL = 134;
/** Its three boxes, from the floor: the foot, the waist with the pendulum in it, the hood with the face on it. */
const BASE = { y: 19, h: 17, w: 35, d: 22 }, WAIST = { y: 36, h: 41, w: 26, d: 17 }, HOOD = { y: 77, h: 32, w: 35, d: 22 };
const FACE: Pt = [0, 93, HOOD.d/2+.4], RIM = 14.6, HOLE = 10.2;

/** Old varnish: a dark red wood with the grain up it, lighter where hands have been, bloomed with damp at the foot. */
const wood = once(() => flesh({ dye: 0xa9572c, deep: 0x200a0d, wet: .85, mark: `
  float side=abs(N.x)>.8?Q.z:Q.x;
  float wave=texture2D(grit,vec2(side*.045,Q.y*.006)).r,line=texture2D(grit,vec2(side*.21+wave*.4,Q.y*.012)).g;
  dye*=.5+.95*line; dye=mix(dye,dye*vec3(1.5,1.35,1.1),smoothstep(.52,.62,wave)*.6);
  dye=mix(dye,vec3(.3,.42,.33),smoothstep(.55,.68,texture2D(grit,Q.xy*.02+Q.z*.01).b)*.4*(1.-smoothstep(20.,60.,high)));` }));
const brass = once(() => flesh({ dye: 0xd6a044, deep: 0x3f1f16, wet: .9, mark: `dye*=.62+.65*texture2D(grit,Q.xy*.05+Q.z*.03).r;` }));
const iron = once(() => flesh({ dye: 0x17141b, deep: 0x050408, wet: .9 }));
const dark = once(() => flesh({ dye: 0x230910, deep: 0x040103, wet: .3, mark: `dye*=.15+1.*smoothstep(.3,1.,length(Q.xy));` }));
const gumSkin = once(() => flesh({ dye: 0xb8324c, deep: 0x3a0716, wet: 1, mark: `dye*=.65+.7*texture2D(grit,Q.xy*.05+Q.z*.03).r;` }));
const bone = once(() => flesh({ dye: 0xf3e8c6, deep: 0x8a5a34, wet: .8, mark: `dye=mix(vec3(.55,.36,.16),dye,smoothstep(-.5,3.,Q.y));` }));
/** White enamel, crazed, with the hours on it in black. */
const enamel = once(() => flesh({ dye: 0xf3ecd6, deep: 0x7d6a58, wet: .75, mark: `
  float turn=atan(Q.x,Q.y)/6.2831853*12.,hour=floor(turn+.5),from=(turn-hour)*length(Q.xy)*.5236,r=length(Q.xy);
  float many=1.+mod(hour+11.,3.),bars=0.;
  for(int i=0;i<3;i++){ float k=float(i); if(k<many) bars=max(bars,1.-smoothstep(.3,.42,abs(from-(k-(many-1.)*.5)*1.15))); }
  bars*=smoothstep(10.9,11.1,r)*(1.-smoothstep(13.4,13.6,r));
  float crack=smoothstep(.035,.0,abs(texture2D(grit,Q.xy*.028).r-.5));
  dye=mix(dye,vec3(.36,.24,.16),crack*.55); dye*=.8+.35*texture2D(grit,Q.xy*.02+.4).g;
  dye=mix(dye,vec3(.03,.02,.03),bars); lamp=dye*.1;` }));
const capSkin = once(() => flesh({ dye: 0xe9e2d0, deep: 0x4a3c4c, wet: .12, mark: `
  float round_=Q.x*.34+Q.y*.94;
  dye=mix(dye,vec3(.25,.37,.68),smoothstep(-.12,.12,sin(round_*.98)));
  dye*=.74+.45*texture2D(grit,Q.xy*.03+Q.z*.02).r;` }));
const wool = once(() => flesh({ dye: 0xe8443a, deep: 0x55101a, wet: .05, mark: `dye*=.6+.75*texture2D(grit,Q.xy*.16+Q.z*.1).g;` }));
const wax = once(() => flesh({ dye: 0xf4e6bd, deep: 0xb07a44, wet: .8 }));
const shirt = once(() => flesh({ dye: 0xe9e2d0, deep: 0x4a3c4c, wet: .1, mark: `dye=mix(dye,vec3(.25,.37,.68),smoothstep(.2,.4,sin(atan(Q.x,Q.z)*7.)));dye*=.74+.45*texture2D(grit,Q.xy*.03).r;` }));

const box = (b: typeof BASE) => block(b.w, b.h, b.d, 1.2);
const base = box(BASE), waist = box(WAIST), hood = box(HOOD);
const ledge = block(39, 3, 26, 1.1), step = block(31, 3, 21, 1.1);
/** The round top of the hood. */
const arch = once(() => inOpen(new T.CylinderGeometry(15.2, 15.2, 21, 30, 1, false, -Math.PI/2, Math.PI).rotateX(-Math.PI/2)));
const archRim = once(() => inOpen(new T.TorusGeometry(15.6, 1.5, 9, 30, Math.PI)));
const post = once(() => inOpen(new T.CylinderGeometry(1.5, 1.7, 27, 12))), knob = once(() => inOpen(new T.SphereGeometry(2.6, 14, 10)));
const ring = once(() => inOpen(new T.RingGeometry(HOLE-.6, RIM, 60))), hoop = once(() => inOpen(new T.TorusGeometry(RIM+.3, 1.25, 10, 48)));
const gum = once(() => sculpt({ k: 2.6, of: Array.from({ length: 12 }, (_, i) => {
  const a = i/12*Math.PI*2, b = (i+1)/12*Math.PI*2, r = HOLE;
  return { a: [Math.sin(a)*r, Math.cos(a)*r, 0] as Pt, b: [Math.sin(b)*r, Math.cos(b)*r, 0] as Pt, ra: 2.1, rb: 1.6 };
}) }, { cell: .95, shade: 4 }));
/** A tooth for an hour, its root at the origin and its point up along y. */
const fang = once(() => sculpt({ k: 2, of: [{ a: [0, 0, 0], b: [0, 7.6, .9], ra: 2, rb: .45 }, { at: [0, .4, 0], r: [2.2, 1.9, 1.8] }] }, { cell: .62, shade: 3 }));
/** A hand of the clock: a stem and a leaf, black, up along y. */
const pointer = (long: number, wide: number) => once(() => {
  const s = new T.Shape();
  s.moveTo(-.55, -3); s.lineTo(.55, -3); s.lineTo(.5, long*.52); s.quadraticCurveTo(wide, long*.62, wide*.9, long*.74); s.quadraticCurveTo(wide*.5, long*.86, 0, long);
  s.quadraticCurveTo(-wide*.5, long*.86, -wide*.9, long*.74); s.quadraticCurveTo(-wide, long*.62, -.5, long*.52);
  return inOpen(new T.ExtrudeGeometry(s, { depth: .7, bevelEnabled: true, bevelSize: .2, bevelThickness: .2, bevelSegments: 1, curveSegments: 8 }));
});
const hourHand = pointer(8.4, 2.4), minuteHand = pointer(12.6, 1.9);
const cap = once(() => sculpt({ k: 6, of: [
  { at: [0, 0, 0], r: [16, 5.6, 11.4] }, { a: [-1, 4, 0], b: [8, 15, 0], ra: 11.5, rb: 7.6 }, { a: [8, 15, 0], b: [21, 14, 2], ra: 7.6, rb: 4.8 }, { a: [21, 14, 2], b: [28, 1, 4], ra: 4.8, rb: 2.4 },
] }, { cell: 1.4, shade: 8, carve: (x, y, z) => Math.sin(x*.55+y*.4)*.45+Math.sin(z*.6+y*.7)*.3 }));
const brim = once(() => sculpt({ k: 4, of: Array.from({ length: 14 }, (_, i) => {
  const at = (k: number): Pt => [Math.sin(k/14*Math.PI*2)*16.4, Math.sin(k*2.1)*.5, Math.cos(k/14*Math.PI*2)*11.6];
  return { a: at(i), b: at(i+1), ra: 2.7, rb: 2.7 };
}) }, { cell: 1.2, shade: 5 }));
const dish = once(() => inOpen(new T.CylinderGeometry(6, 4.4, 1.6, 20))), stick = once(() => inOpen(new T.CylinderGeometry(1.7, 1.9, 15, 12)));
const drip = once(() => sculpt({ k: 1.4, of: [{ a: [1.5, 0, .6], b: [1.8, -6, .8], ra: .8, rb: .9 }, { a: [-1.2, 0, 1.2], b: [-1.5, -4, 1.4], ra: .7, rb: .8 }, { at: [0, 0, 0], r: [2, 1, 2] }] }, { cell: .55, shade: 2 }));
const tongueOfFire = once(() => new T.SphereGeometry(1, 14, 12).translate(0, .8, 0));
const flameSkin = once(() => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: `varying vec3 Q,N; void main(){ Q=position; N=normalMatrix*normal; vec3 p=position; float up=max(0.,p.y); p.xz*=1.-smoothstep(.4,1.9,up)*.85; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
  fragmentShader: `varying vec3 Q,N; void main(){ float in_=pow(abs(normalize(N).z),1.4); gl_FragColor=vec4(mix(vec3(1.,.32,.06),vec3(1.,.93,.62),in_)*(.55+.9*in_),in_); }` }));
/** The light it gives: a soft round of it, on nothing. */
const glowSkin = once(() => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { much: { value: 1 } },
  vertexShader: `varying vec2 q; void main(){ q=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform float much; varying vec2 q; void main(){ float d=max(0.,1.-length(q)); gl_FragColor=vec4(1.,.52,.16,d*d*.55*much); }` }));
const glow = once(() => new T.PlaneGeometry(1, 1)), coil = once(() => {
  const at = Array.from({ length: 90 }, (_, i) => new T.Vector3(Math.cos(i*.62)*2.6, i*.17, Math.sin(i*.62)*2.6));
  return inOpen(new T.TubeGeometry(new T.CatmullRomCurve3(at), 180, .42, 6));
});
const LOOK = once(() => eyeSkin(0xc98a1e));

/** Its four feet, where each stands. */
const FEET: readonly Pt[] = [[-14, 0, 9], [-4.5, 0, 12], [7, 0, 11], [15, 0, 5]];

export const bedtime = { tall: TALL, make(rank: number): Figure {
  const root = new T.Group(), fall = new T.Group(), turned = new T.Group(), body = new T.Group(), legs = new T.Group();
  // It goes over the way it was facing, about the corner of its own foot.
  const HINGE = -20;
  root.add(fall); fall.position.x = HINGE; fall.add(turned); turned.position.x = -HINGE; turned.rotation.y = -.5; turned.add(body, legs);

  for (const [b, g] of [[BASE, base], [WAIST, waist], [HOOD, hood]] as const) skinned(body, g(), wood(), 0, b.y+b.h/2, 0);
  skinned(body, ledge(), wood(), 0, BASE.y+BASE.h, 0); skinned(body, step(), wood(), 0, WAIST.y+3.6, 0);
  skinned(body, step(), wood(), 0, HOOD.y-3.4, 0); skinned(body, ledge(), wood(), 0, HOOD.y, 0); skinned(body, ledge(), wood(), 0, HOOD.y+HOOD.h, 0);
  skinned(body, arch(), wood(), 0, HOOD.y+HOOD.h, 0); skinned(body, archRim(), brass(), 0, HOOD.y+HOOD.h+.6, HOOD.d/2-.4);
  for (const x of [-15.6, 15.6]) { skinned(body, post(), brass(), x, HOOD.y+HOOD.h/2, HOOD.d/2+1.4); skinned(body, knob(), brass(), x*1.08, HOOD.y+HOOD.h+4, HOOD.d/2-1); }

  // The window in its waist, and what swings there.
  const well = skinned(body, ballOf(), dark(), 0, WAIST.y+21, WAIST.d/2-1.2); well.scale.set(9.4, 16.4, 2.4);
  const frame = skinned(body, once(() => inOpen(new T.TorusGeometry(10, 1.1, 9, 40)))(), brass(), 0, WAIST.y+21, WAIST.d/2+.6); frame.scale.y = 1.68;
  const swing = new T.Group(); swing.position.set(0, WAIST.y+37, WAIST.d/2+1.4); body.add(swing);
  skinned(swing, once(() => inOpen(new T.CylinderGeometry(.55, .55, 19, 7)))(), brass(), 0, -9.5, 0);
  const bob = new T.Group(); bob.position.y = -23; swing.add(bob); bob.scale.setScalar(5.7);
  const ball = skinned(bob, ballOf(), LOOK()), upper = skinned(bob, lidOf(), lidSkin()), lower = skinned(bob, lidOf(), lidSkin());

  // The face.
  const face = new T.Group(); face.position.set(...FACE); body.add(face);
  const throat = skinned(face, ballOf(), dark(), 0, 0, -.6); throat.scale.set(HOLE+.6, HOLE+.6, 1.6);
  skinned(face, ring(), enamel(), 0, 0, 1.2); skinned(face, hoop(), brass(), 0, 0, .9);
  const lips = skinned(face, gum(), gumSkin(), 0, 0, 1.1);
  const teeth = Array.from({ length: 12 }, (_, i) => {
    const a = i/12*Math.PI*2, set = new T.Group(), hinge = new T.Group();
    // Turned to point at the middle; the hinge opens it out of the face.
    set.rotation.z = Math.PI-a; set.position.set(Math.sin(a)*(HOLE+.4), Math.cos(a)*(HOLE+.4), 1.6); set.add(hinge); face.add(set);
    const m = skinned(hinge, fang(), bone()); m.scale.setScalar(i%3 === 0 ? 1.12 : .86);
    return hinge;
  });
  const hands = new T.Group(); hands.position.z = 3.6; face.add(hands);
  const hour = skinned(hands, hourHand(), iron()), minute = skinned(hands, minuteHand(), iron(), 0, 0, .9); skinned(hands, knob(), brass(), 0, 0, .8).scale.setScalar(.62);

  const night = new T.Group(); body.add(night);
  skinned(night, cap(), capSkin()); skinned(night, brim(), wool(), 0, -3, 0);
  const pom = skinned(night, ballOf(), wool(), 28.5, -3, 4); pom.scale.setScalar(4.6);

  const limb = (who: number) => {
    const a = new T.Group(), b = new T.Group(), h = new T.Group();
    body.add(a, b, h);
    skinned(a, upperArm(), SKINS[who]!()); skinned(a, sleeve(), shirt()); skinned(b, foreArm(), SKINS[who]!());
    return { a, b, h };
  };
  const near = limb(0), far = limb(0);
  skinned(near.h, pointing(), SKINS[0]!()); skinned(far.h, holding(), SKINS[0]!());
  const candle = new T.Group(); body.add(candle);
  skinned(candle, stick(), brass(), 0, 0, 0).scale.set(.72, .7, .72); skinned(candle, dish(), brass(), 0, 7, 0);
  skinned(candle, stick(), wax(), 0, 14, 0); skinned(candle, drip(), wax(), 0, 21, 0);
  const flame = new T.Mesh(tongueOfFire(), flameSkin()); flame.position.y = 23; candle.add(flame);
  const light = new T.Mesh(glow(), glowSkin().clone()); light.position.set(0, 26, 3); light.scale.setScalar(74); candle.add(light);

  const feet = FEET.map((at, i) => {
    const leg = new T.Group(), sole = new T.Group();
    legs.add(leg, sole); skinned(leg, shin(), SKINS[i%2 === 0 ? 0 : 2]!()); skinned(sole, foot(), SKINS[i%2 === 0 ? 0 : 2]!());
    sole.rotation.y = -.35+i*.22; if (i > 1) sole.scale.x = -1;
    return { leg, sole, at };
  });
  const springs = [0, 1, 2].map((i) => { const m = skinned(body, coil(), brass()); m.visible = false; return { m, i }; });

  const sway = rank*2.17;
  return { root, pose({ time, attack: k, hit, dying: dead }) {
    // It strikes, and shakes at each stroke; it blows its candle out; its knees go; it goes over, and is asleep.
    const strikes = dead > 0 && dead < .34 ? Math.abs(Math.sin(dead/.34*Math.PI*4)) : 0, out = ease(.33, .37, dead);
    const over = Math.min(1, Math.max(0, (dead-.46)/.24)), down = over*over, bump = Math.sin(Math.PI*Math.min(1, Math.max(0, (dead-.7)/.09)))*.06;
    const asleep = ease(.7, .84, dead), up = 1-ease(0, .06, dead), t = time*1.9+sway, tick = Math.sign(Math.sin(time*3.1+sway))*Math.min(1, Math.abs(Math.sin(time*3.1+sway))*3);
    const lunge = k*k;

    fall.rotation.z = (Math.PI/2)*down-bump;
    fall.position.y = 1.5*Math.sin(Math.PI*over);
    // It rocks from foot to foot with the tick.
    const rock = .022*tick*up;
    body.position.set(-9*lunge+6*hit+strikes*(Math.sin(time*60)*.9), .7*Math.abs(tick)*up-4*lunge-2*hit-5*ease(.36, .48, dead), 5*lunge-4*hit);
    body.rotation.set(.3*lunge-.17*hit, 0, rock+.1*lunge*.6-.1*hit+strikes*.02*Math.sin(time*47));

    // The mouth: nearly shut on its teeth while it waits, wide and out of its frame to bite.
    const gape = Math.max(lunge, .5*strikes, .12+.07*Math.sin(t*.8)*up)*(1-asleep)+.05*asleep;
    face.scale.setScalar(1+.34*lunge+.05*strikes); face.position.z = FACE[2]+6*lunge; face.rotation.z = .12*lunge*Math.sin(time*30);
    throat.position.z = -.6-1*lunge; lips.scale.setScalar(1+.05*gape);
    teeth.forEach((h, i) => { h.rotation.x = lerp(.12, 1.25, gape)+.1*Math.sin(time*5+i*1.9)*(1-asleep)*(.3+gape); });
    // Ten past ten; round and round when it bites; back when it is hit; at the end, midnight.
    const race = lunge*5+strikes*2-hit*4;
    hour.rotation.z = lerp(1.05-race*.4+.02*tick, 0, ease(0, .3, dead)); minute.rotation.z = lerp(-1.05-race+.05*tick, Math.PI*-6, ease(0, .3, dead));

    swing.rotation.z = (.3*Math.sin(time*3.1+sway)*(1-hit)*up+.5*hit*Math.sin(time*26)+strikes*.4*Math.sin(time*21))*(1-asleep)-Math.PI*.12*down;
    const nap = (.55+.12*Math.sin(t*.5))*(1-lunge)*(1-strikes), shut = Math.max(hit, asleep, Math.sin(t*.41)**24);
    ball.rotation.set(.06, -.35-.15*lunge, 0);
    upper.rotation.x = lerp(-1.05+nap, 0, shut); lower.rotation.x = Math.PI+lerp(.85, 0, shut);

    // The cap jumps at each stroke, and comes down over its face when it is in bed.
    night.position.set(-1+2*lunge, HOOD.y+HOOD.h+15.4+5*strikes+4*hit-7*asleep, -.5+4*asleep);
    night.rotation.set(-.05+.16*lunge-.2*hit+.3*asleep, 0, -.1+.04*Math.sin(t*.7)-.12*lunge+.12*hit);
    pom.position.set(28.5+1.2*Math.sin(t*1.3), -3-1.4*Math.abs(Math.sin(t*1.3)), 4);

    // One hand sends her to bed. The other has the candle.
    const bed = ease(.5, .7, dead);
    const point: Pt = [lerp(-39-14*lunge+9*hit, 1, bed), lerp(74+4*Math.sin(t)+8*lunge+16*hit, 58, bed), lerp(18+7*lunge, 20, bed)];
    const start: Pt = [-15, 71, 4], elbow: Pt = [lerp((start[0]+point[0])/2-3, -13, bed), (start[1]+point[1])/2-lerp(9, 1, lunge), lerp(9, 21, bed)];
    reach(near.a, start, elbow, 27); reach(near.b, elbow, point, 27); near.h.position.set(...point); near.h.quaternion.copy(near.b.quaternion); near.h.rotateX(.2+.25*Math.max(0, Math.sin(t*2.2))*up); near.h.scale.setScalar(1.05);
    const held: Pt = [34+3*hit-4*lunge, 82+1.6*Math.sin(t+1)-6*hit-14*ease(.36, .5, dead), 13], arm: Pt = [15, 71, 3], crook: Pt = [29, 62, 5];
    reach(far.a, arm, crook, 27); reach(far.b, crook, [held[0], held[1]-1, held[2]-7], 27); far.h.position.set(...held);
    const level = -body.rotation.z;
    candle.position.set(...held); candle.rotation.set(-.25*lunge, 0, level+.16*hit*Math.sin(time*18)); far.h.rotation.copy(candle.rotation);
    const flick = (1+.1*Math.sin(time*13.7+sway)+.07*Math.sin(time*29))*(1-out);
    flame.visible = light.visible = out < 1;
    flame.scale.set(2.5*flick, 4.6*flick*(1+.12*Math.sin(time*8)), 2.5*flick); flame.rotation.z = .2*lunge+.12*Math.sin(time*7);
    (light.material as T.ShaderMaterial).uniforms['much']!.value = flick;

    feet.forEach(({ leg, sole, at }, i) => {
      const lift = Math.max(0, tick*(i%2 ? 1 : -1))*2.4*up*(1-k)*(1-hit), kick = asleep*Math.max(0, Math.sin(time*2.3+i*2))**10;
      const heel: Pt = [at[0]-2*lunge, at[1]+lift, at[2]+(i < 2 ? 2 : 0)*lunge];
      sole.position.set(...heel); sole.rotation.x = -.12*lift-.5*asleep-.5*kick;
      // The toes tap.
      const hip: Pt = [at[0]*.78+body.position.x*.7, BASE.y+3+body.position.y, at[2]*.45];
      reach(leg, [heel[0], heel[1]+7, heel[2]-1], hip, 20);
    });
    for (const { m, i } of springs) {
      const go = ease(.06+i*.09, .16+i*.09, dead), wob = Math.sin(time*(17+i*3))*(1-ease(.4, .8, dead));
      m.visible = go > 0; m.position.set([18, 14, 6][i]!, [94, 50, 112][i]!, [4, 5, 9][i]!);
      m.rotation.set(.4*wob, 0, [-1.05, -1.3, -.5][i]!+.35*wob); m.scale.set(1, .2+1.1*go+.2*wob*go, 1);
    }
  } };
} };
