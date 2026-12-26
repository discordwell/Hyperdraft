import * as THREE from 'three';
import type { Shot, Shots } from '../../../../packages/shell/src/cinema/scene.tsx';
import { bigFire, firesFor, heldFire } from './fire-now.ts';

// The fire SCP-457 throws out of the Doorman's furnace (2026-12-24, as asked: "it leaves the hand, reaches him at the hit,
// its size goes with the number"). It stands in his palm as he leans out (scp_457.ts), goes over in a low arc with its
// tongues behind it, and breaks open on the Beast on the blow's own frame. One sheet, drawn over everybody.

const { sin, cos, PI, min, max, hypot, atan2 } = Math;
/** How big the biggest of them is, half across, and how high its arc is for its way, in the stage's own measure (five high). */
const BIGGEST = .95, ARC = .16;
/** The sheet, in the fire's own size: so far behind it, before it and to each side. */
const SHEET = { behind: 5, before: 2.6, side: 2.6 } as const;

const vertex = `
varying vec2 at;
void main(){
  at=vec2(mix(-${SHEET.behind.toFixed(1)},${SHEET.before.toFixed(1)},uv.x),(uv.y*2.-1.)*${SHEET.side.toFixed(1)});
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const fragment = `
uniform float time,open,tail,seed,fine;
varying vec2 at;
float hash(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float grain(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float lick(vec2 p){return grain(p)*.62+grain(p*2.3+9.)*.38;}
void main(){
  float heat, halo;
  if(open<=0.){
    // Round before, and drawn out behind into tongues that run back along it.
    float back=max(0.,-at.x)/tail, n=lick(vec2(at.x*1.15+time*9.,at.y*1.7+seed)*fine);
    float y=at.y+.22*sin(at.x*1.7+time*13.)*back;
    float wide=mix(1.,.16,pow(min(1.,back),.8));
    float d=length(vec2(max(0.,at.x),y))/wide;
    heat=1.-d-back*.62+(n-.5)*(.5+1.7*min(1.,back));
    halo=length(vec2(at.x*(at.x<0.?1./tail:1.),at.y));
  } else {
    // On him: it opens from its middle, tongues all round it, and goes up and out.
    vec2 p=at-vec2(0.,.5*open); float a=atan(p.y,p.x), r=length(p), k=1.-(1.-open)*(1.-open);
    float n=lick(vec2(a*2.2+seed,r*1.3-time*5.)), m=lick(vec2(a*4.+4.,seed+time*2.));
    float reach=mix(.9,2.05,k)*(.62+.62*m+.18*sin(a));
    heat=1.-r/reach+(n-.5)*.9-1.15*open*open;
    heat-=1.3*smoothstep(.35,1.,open)*(1.-smoothstep(0.,reach*.8,r));
    halo=r+2.5*open;
  }
  // Gone before the sheet ends.
  halo=pow(max(0.,1.-halo/2.3),3.4)*smoothstep(-${SHEET.behind.toFixed(1)},-${(SHEET.behind * .4).toFixed(1)},at.x);
  // The same fire as burns behind him (big/scp_457.ts): threads of gold in it, its edge soft, and no line round it.
  float threads=1.-abs(2.*lick(vec2(at.x*1.6+time*7.+seed,at.y*3.2+.6*sin(at.x*2.4+time*8.))*fine)-1.);
  float body=smoothstep(0.,.20,heat), hot=clamp(heat*1.15+.75*pow(threads,4.)-.30,0.,1.);
  vec3 c=mix(mix(vec3(.75,.045,.002),vec3(1.7,.34,.012),smoothstep(0.,.42,hot)),vec3(2.2,1.45,.55),smoothstep(.48,1.,hot));
  // Its middle covers what is behind it, and its light is added round it.
  gl_FragColor=vec4(c*body+vec3(.90,.16,.012)*halo*.42*(1.-body),body*(.35+.6*smoothstep(.1,.6,heat)));
  #include <colorspace_fragment>
}`;

/** Where a fire on its way is with `u` of it gone, 0 to 1: a low arc, quicker toward its end. */
export function onItsWay(from: readonly [number, number], to: readonly [number, number], u: number): readonly [x: number, y: number] {
  const k = u * (.6 + .4 * u), way = hypot(to[0] - from[0], to[1] - from[1]);
  return [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k + ARC * way * 4 * k * (1 - k)];
}

export function makeFireThrown(): Shots {
  const root = new THREE.Group();
  const u = { time: { value: 0 }, open: { value: 0 }, tail: { value: 1 }, seed: { value: 0 }, fine: { value: 1 } };
  const box = new THREE.PlaneGeometry(SHEET.behind + SHEET.before, 2 * SHEET.side).translate((SHEET.before - SHEET.behind) / 2, 0, 0);
  const sheet = new THREE.Mesh(box, new THREE.ShaderMaterial({ uniforms: u, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
  sheet.name = 'fire';
  sheet.frustumCulled = false;
  sheet.renderOrder = 30;
  sheet.position.z = 3.2;
  root.add(sheet);
  root.visible = false;
  // Where it left, and that it has: his hand is empty from then until he strikes again.
  let from: readonly [number, number] | null = null, was = 0;
  const put = (x: number, y: number, size: number, turn: number): void => {
    root.visible = size > 0;
    // The bigger it is, the more tongues it has, and not only bigger ones.
    u.fine.value = .8 + .7 * min(1, size / BIGGEST);
    sheet.position.x = x;
    sheet.position.y = y;
    sheet.rotation.z = turn;
    sheet.scale.setScalar(max(.001, size));
  };
  return {
    root,
    draw(all: readonly Shot[]) {
      const shot = all.find((x) => firesFor(x.sent?.what) !== null), hand = heldFire();
      if (shot !== undefined) {
        if (from === null || shot.ms < was) from = hand === null ? shot.from : [hand.x, hand.y];
        was = shot.ms;
        const n = firesFor(shot.sent?.what)!, size = BIGGEST * bigFire(n), to = shot.to ?? from, on = min(1, shot.ms / max(1, shot.flight));
        u.time.value = shot.ms / 1000;
        u.seed.value = n % 17;
        u.open.value = on < 1 ? 0 : min(1, (shot.ms - shot.flight) / max(1, shot.lasts - shot.flight)) + .001;
        const [x, y] = onItsWay(from, to, on);
        if (on >= 1) return put(x, y, size, 0);
        const [ax, ay] = onItsWay(from, to, min(1, on + .02));
        // Its tongues are drawn out as it gets under way.
        u.tail.value = 1.1 + 2.6 * min(1, on * 3);
        return put(x, y, size, atan2(ay - y, ax - x));
      }
      if (hand === null) from = null;
      if (hand === null || from !== null) { root.visible = false; return; }
      // In his palm it stands up, as a fire does.
      u.time.value = hand.time;
      u.seed.value = hand.n % 17;
      u.open.value = 0;
      u.tail.value = 1.5;
      const size = BIGGEST * bigFire(hand.n) * hand.lit;
      put(hand.x, hand.y + .7 * size, size, -PI / 2 + .08 * sin(hand.time * 9) * cos(hand.time * 5));
    },
  };
}
