import * as THREE from 'three';
import type { Build, Piece, Point } from './kit.ts';
import { coat, cream, ink, navy, sides, steel, white } from './kit.ts';
import { room } from './fodder/coats.ts';
import { DESK_ROOM, RUTH_AT, type RuthPose, ruthAt, ruthWorks } from './room-acts.ts';
import { mouthOf } from './saying.ts';
import { hatchIs, thereNow } from './whole-now.ts';

// Ruth, in the room of SCP-3125: she comes in through the hatch in its side wall, stops, looks up, asks, and sits down at the old
// computer (computer.ts), which has stood there all the time. What she does at any moment is room-acts.ts (`ruthAt`, `ruthWorks`);
// here is only the body that does it, so another body goes in here and nothing else changes.
const { sin, cos, PI } = Math;

function span(part: Piece, a: THREE.Vector3, b: THREE.Vector3) {
  const v = new THREE.Vector3();
  return () => {
    part.position.copy(a);
    v.subVectors(b, a);
    part.scale.y = v.length() / 20;
    part.rotation.set(Math.atan2(v.z, Math.hypot(v.x, v.y)), 0, Math.atan2(-v.x, v.y), 'ZXY');
  };
}

// A curved taper for the trouser legs and the locks gathered into her hair tie.
function taper(p: Piece, color: number, radii: number[], ...points: Point[]) {
  const curve = new THREE.CatmullRomCurve3(points.map(q => new THREE.Vector3(...q)));
  const tube = new THREE.TubeGeometry(curve, (points.length-1)*4, 1, 10);
  const pos = tube.getAttribute('position');
  const v = new THREE.Vector3();
  for (let i = 0; i <= (points.length-1)*4; i++) {
    const at = curve.getPointAt(i/((points.length-1)*4));
    const j = Math.floor(i/4), r = THREE.MathUtils.lerp(radii[j]!, radii[j+1] ?? 0, i%4/4);
    for (let k = 0; k <= 10; k++) {
      const index = i*11+k;
      v.fromBufferAttribute(pos,index).sub(at).multiplyScalar(r).add(at);
      pos.setXYZ(index,v.x,v.y,v.z);
    }
  }
  tube.computeVertexNormals();
  p.shape(color,tube,0,0,0);
}

function turned(p: Piece, color: number, profile: [number, number][], x = 0, y = 0, z = 0, thick = 1) {
  const lathe = new THREE.LatheGeometry(profile.map(([r,h]) => new THREE.Vector2(r,h)), 16);
  p.shape(color, lathe.scale(1,1,thick), x,y,z);
}

/** How the two are seen: a little from above, and turned. */
export const SEEN = [.28, .345, 0] as const;

/** Her stool, which stands at the computer before she does. */
export function stool(seat: Piece): void {
  turned(seat,navy,[[0,-15],[13,-15],[13,-13.2],[6,-11.5],[3,-9],[3,-3],[8,-2],[0,-1]]);
  seat.ring(steel,0,-13.5,0,12.5,.65,PI/2);
  turned(seat,0xbc6949,[[0,-3],[12,-3],[14,-2],[14.5,.5],[13.5,2],[0,2]]);
  seat.ring(0xf4ab73,0,.6,0,14.1,.58,PI/2);
}

export const ruth: Build = ({ body, joint, face, move, turn, mood, wears }) => {
  turn(0);
  room(joint(body), DESK_ROOM.low, DESK_ROOM.high);
  // Where she is in the room, all of her; how she is turned there, about her own middle; and she, as she sits on the stool.
  const way = joint(body), tilt = joint(way), about = joint(tilt, 37, 0, 36), self = joint(about, -37, 0, -36), seat = joint(self, 37, -12, 36);
  tilt.rotation.set(...SEEN);
  const trousers = 0x293951;
  const sitting = joint(self);
  for (const s of sides) {
    const z = 37+s*5.6, knee = 13+s*1.5;
    taper(sitting,trousers,[5.7,5.6,5.3,4.8,4.4,4.3],[36,-5,z],[23,-5,z-1],[knee,-7,z-2],
      [knee-2,-12,z-2],[knee-3+s*2,-17,z-3],[knee-3+s*3,-21,z-3]);
    sitting.ball(trousers,36,-5,z,6.9,5.5,5.7);
    const foot = joint(sitting,knee-3+s*3,-24.7,z-3);
    foot.rotation.y = s*.17;
    foot.ball(cream,0,3.2,0,3.45,3.5,3.55);
    foot.ball(ink,-3.7,-1.6,0,9.8,1.48,4.95);
    foot.ball(0x273653,-3.7,-.1,0,9.6,2.86,5.1);
    foot.ball(0x293452,0,1.1,0,4.7,1.55,4.74);
  }
  // Her legs as she goes, hung from the hip.
  const running = joint(self);
  const legs = sides.map(s => {
    const hip = joint(running,0,0,s*5.6);
    hip.ball(trousers,0,0,0,6.9,6.2,5.7);
    taper(hip,trousers,[5.7,5.5,4.9],[0,0,0],[0,-10,0],[0,-19,0]);
    const knee = joint(hip,0,-19);
    knee.ball(trousers,0,0,0,4.9);
    taper(knee,trousers,[4.8,4.5,4.3],[0,0,0],[0,-8,0],[0,-15,0]);
    knee.ball(cream,0,-15.5,0,3.45,3.5,3.55);
    knee.ball(ink,-3.7,-19.6,0,9.8,1.48,4.95);
    knee.ball(0x273653,-3.7,-18.1,0,9.6,2.86,5.1);
    knee.ball(0x293452,0,-16.9,0,4.7,1.55,4.74);
    return (stride: number, sits: number, walks: number) => {
      const p = stride + (s === 1 ? 0 : PI);
      hip.rotation.z = THREE.MathUtils.lerp(-.03*s-walks*(.12+.55*sin(p)),-1.5,sits);
      knee.rotation.z = THREE.MathUtils.lerp(.04+walks*(.1+.8*Math.max(0,cos(p))),1.5,sits);
    };
  });
  const enamel = coat(0xff7755, .15, .34), light = new THREE.MeshBasicMaterial({ color: white, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const knit = 0x566ab6, hair = 0x171f51, sheen = 0x273575;
  const skin = coat(0xffad7e, .06, .35), blush = coat(0xff8874, .08, .3);
  const back = joint(seat, 0, 7, 0);
  turned(back,knit,[[0,-2],[9,-2],[11,-.6],[11,2],[9,10],[9.8,18],[9.3,21],[7,24],[0,25]],1,0,0,1.18);
  turned(back,0x374982,[[10.8,-1],[11.3,0],[11.3,1.6],[10.5,2]],1,0,0,1.18);
  back.ball(skin,-1,27,0,4.5,7.7,4.4);
  back.ball(cream,-6.5,15,0,5,11,7,.08);
  turned(back,cream,[[5,21],[6.8,23],[6,26],[4.3,26]],-1);
  back.cord(0x849adc,1.25,[-5,25,4],[-8,20,7],[-9,13,6],[-9.5,7,4],[-9.5,2,3]);
  back.cord(0x1b888a,.65,[.5,26,5.5],[-7,24,6.8],[-11,18,6],[-13.5,10.1,9.5],[-12,13,1],[-9,22,-3]);
  const pass = joint(back,-13,6.6,9.5);
  pass.rotation.y = -.45;
  pass.box(ink,0,0,0,6.2,8.5,1,.15);
  pass.box(cream,0,0,.5,5.5,7.3,.7,.15);
  pass.box(steel,-.59,3.56,1,2,1.5,.6,.15);
  const head = joint(back, 0, 44, 0);
  face(head, 1.2);
  head.ball(skin,-1,-1,0,15,16,15);
  // Only the screen-facing cheek catches the changes in the warm light on the keys.
  const wash = new THREE.SphereGeometry(1,24,13);
  const cheek = wash.getAttribute('position'), spill = [];
  for (let i = 0; i < cheek.count; i++) {
    const f = Math.max(0,-cheek.getX(i)) ** 2;
    spill.push(.71*f,.44*f,.3*f);
  }
  wash.setAttribute('color', new THREE.Float32BufferAttribute(spill,3));
  wash.scale(15.05,16.05,15.05).translate(-1,-1,0);
  head.add(new THREE.Mesh(wash, light));

  head.ball(skin,-15.7,-4,0,2.84,2.16,2.9,.27);
  head.ball(blush,-9.9,-5,10.8,2.1,1.16,.78);
  const lids = joint(head,-13,-1.8,8.6);
  lids.rotation.y = -.75;
  lids.ball(ink,0,0,0,1.85,2.99,1.2);
  lids.ball(cream,-.57,.95,.97,.72);
  lids.cord(hair,.61,[-2,1.8,-.1],[.1,2.4,.6],[2,2.4,0],[3.2,3,-.3]);
  head.cord(hair,.64,[-14,3,6.5],[-12.6,4.2,8],[-9.5,4.3,10.8]);
  head.cord(0x91434b,.41,[-14.1,-8.2,1.1],[-13.8,-8.3,3.6],[-13,-7.9,5.2]);
  // The hairline runs from the high brow, over the ear and down to the nape.
  const cap = new THREE.SphereGeometry(1, 32, 16);
  const scalp = cap.getAttribute('position');
  for (let i = 0; i < scalp.count; i++) {
    const a = i%33*PI/16, u = Math.floor(i/33)/16;
    const edge = 1.08 + .3*(1-cos(a)) + .98*THREE.MathUtils.smoothstep(-cos(a),-.72,.19);
    const theta = Math.min(1,u/.92)*edge;
    const r = u === 1 ? .7 : 1;
    scalp.setXYZ(i, -17*r*cos(a)*sin(theta), 19*r*cos(theta), 17*r*sin(a)*sin(theta));
  }
  cap.computeVertexNormals();
  head.shape(hair,cap,0,1.5,0);
  taper(head,hair,[0,4.2,4,2.8,0],[-8,16,4],[-13,12,2],[-14,9,-5],[-13,4,-8],[-11,3,-12]);
  taper(head,hair,[.1,4.3,4.5,3.8,.1],[-10,16,2],[-12,11,6],[-7,7.6,12],[.8,3,14],[12,-4,8]);
  taper(head,sheen,[.1,.8,1.3,.7,.1],[-14,13,6],[-11,11,10],[-6,8,16],[1,4,17.7],[9,-1,13.8]);
  head.ball(skin,-1,-4.5,15,3.6,4.7,2.55,-.35);
  head.ball(blush,-1,-4.2,16.94,1.98,2.86,.86,-.35);
  head.ball(cream,-1,-7.7,16.7,1.1);
  const mouth = joint(head,-13.6,-8.4,3.7);
  mouth.rotation.y = -.95;
  mouth.ball(0x7b2736,0,0,0,3.3,3.6,1.3);
  mouth.ball(0xff8f86,0,-1.9,.55,1.9,1.2,.9);
  const strand = joint(head,-11,11,10);
  taper(strand,hair,[2,2.2,1.5,.9,0],[0,0,0],[-1,-5,2],[1,-11,3],[3,-16,3],[1.5,-21,1]);
  const tail = joint(head, 15, -6, -1);
  tail.ball(enamel,1,0,0,4.5,6.6,6.1);
  taper(tail,hair,[4.5,7.6,7.1,4,0],[3,0,0],[7,-5,0],[8,-14,0],[6,-24,1],[10,-30,2]);
  taper(tail,sheen,[.1,1.7,1.5,.2],[5,-1,5],[9,-8,7],[8,-16,6],[6,-23,4]);
  taper(tail,hair,[3.8,4,2,0],[9,-7,0],[13,-14,-1],[12,-20,-1],[15,-24,0]);
  const limbs = joint(self);
  const arms = sides.map(s => {
    const near = s === 1;
    const upper = joint(limbs), sleeve = joint(limbs), palm = joint(limbs);
    turned(upper,knit,[[0,-6.4],[3.2,-5.6],[5.2,-3.7],[5.94,-1.3],[5.9,2.8],[4.89,9],[4.63,19],[3.7,22],[0,23]]);
    upper.ball(knit,0,19.6,0,4.86,5.3,4.86);
    turned(sleeve,knit,[[0,-2.6],[3,-2.1],[4.6,-1.1],[5,1],[4.5,9],[4.4,14],[5,15],[4.6,16.7],[3.4,17],[0,17]]);
    turned(sleeve,0x829ade,[[4.8,14.6],[5.1,15],[5,16.2],[4.2,16.6]]);
    turned(sleeve,0x384981,[[4.5,16.6],[4.7,17],[4.4,19],[3.3,19.2],[0,19.2]]);
    turned(sleeve,skin,[[0,18],[3,18],[2.6,20.6],[0,21]]);
    palm.ball(skin,0,0,0,5,2.35,4.4);
    palm.ball(skin,-.4,-.7,-4*s,3.4,1.54,1.45,-.16);
    const fingers = [-1,0,1].map(k => {
      const finger = joint(palm,-2,0,k*2.44*s);
      finger.ball(skin,-2.7,0,0,k ? 3.15 : 3.85,1.17,1.29,.23);
      finger.ball(skin,k ? -5 : -5.6,-.94,0,1.27,1.35,1.19);
      return finger;
    });
    const shoulder = new THREE.Vector3(), elbow = new THREE.Vector3(), wrist = new THREE.Vector3();
    const aim = span(upper,shoulder,elbow), reach = span(sleeve,elbow,wrist);
    const touch = new THREE.Vector3();
    function seated(v: THREE.Vector3) {
      return v.applyQuaternion(back.quaternion).add(back.position).add(seat.position);
    }
    const hangs = new THREE.Vector3();
    return (t: number, typing: number, rhythm: number, lift: number, tuck: number, p: RuthPose) => {
      const raised = near ? lift : 0, beat = rhythm + s*1.6;
      const strike = typing*(.5+.5*sin(beat));
      seated(shoulder.set(near ? -2 : 2,20,s*9.3));
      elbow.set(near ? 20 : 34, near ? 7.9 : 10, near ? 42 : 23);
      elbow.x += 3*raised;
      elbow.y += 6*raised;
      elbow.z += 13*raised;
      palm.position.set(near ? 4 : 20,10.57+2.18*strike,near ? 8 : 1);
      palm.position.x += 2.1*typing*sin(t*6+s);
      if (raised) {
        touch.set(-12+9*tuck,-6+3*tuck,15+5.5*tuck).applyQuaternion(head.quaternion).add(head.position);
        palm.position.lerp(seated(touch),raised);
        palm.position.x -= 9*sin(PI*raised);
        palm.position.y += 8*sin(PI*raised);
        palm.position.z += 9*sin(PI*raised);
      }
      palm.rotation.set(0,-.77*(1-raised)+1.2*raised,.06-raised*1.68);
      fingers.forEach((finger,k) => {
        finger.rotation.z = -.07+typing*.22*sin(beat+k*1.85)-raised*.09;
      });
      if (p.up > 0) {
        // On her feet they hang and go against her steps; as she asks, the near one is held open before her.
        const swings = p.walks*Math.sin(p.stride + (near ? 0 : PI)), asks = near ? p.asks : .35*p.asks;
        elbow.lerp(hangs.set(4+6*swings-5*asks,-17+2*asks,s*2.4).add(shoulder),p.up);
        palm.position.lerp(hangs.set(1+17*swings-21*asks,-34+18*asks+4*Math.abs(swings),s*(1.6+3*asks)).add(shoulder),p.up);
        palm.rotation.z = THREE.MathUtils.lerp(palm.rotation.z,1.45-1.5*asks,p.up);
        palm.rotation.x = -.9*asks*p.up*s;
        palm.rotation.y *= 1-.6*p.up;
      }
      wrist.set(3,0,0).applyQuaternion(palm.quaternion).add(palm.position);
      aim();
      reach();
    };
  });
  let since: number | null = null, sits = true;
  move((t, _attack, hit) => {
    // On her way in, on her feet while they talk, on her way to the stool, or at work.
    const stands = wears('talks', t) > .5;
    if (stands && sits) since = t;
    sits = !stands;
    const p = mood.comes !== null ? ruthAt(mood.comes) : stands ? ruthAt('talks', (t - (since ?? t)) * 1000) : ruthWorks(t, thereNow().nth);
    hatchIs(p.hatch);
    // From where the stool has her feet.
    way.position.set(p.x - RUTH_AT.stool.x*p.size, p.y - RUTH_AT.stool.y*p.size, 0);
    // On her feet she goes about before the trolley, and not through it.
    way.position.z = 50*Math.min(1, p.up*4);
    way.scale.setScalar(p.size);
    way.visible = p.here;
    about.rotation.y = p.turn;
    const { up } = p;
    sitting.visible = up < .5;
    running.visible = !sitting.visible;
    const says = mouthOf('her', t);
    mouth.visible = says > .08;
    mouth.scale.y = says;
    const sec = t%7;
    const ease = (a: number, b: number) => THREE.MathUtils.smoothstep(sec,a,b), works = p.types*(1-p.looks);
    // At work she types, tucks her hair away now and then, bends closer and types faster.
    const lift = works*(ease(2.35,2.93)-ease(3.54,4.15)), tuck = ease(2.96,3.5), lean = works*(ease(3.73,4.75)-ease(6.25,6.98));
    const typing = works*(1-ease(1.65,1.91)+ease(4.13,4.43)-ease(5.98,6.45)+ease(6.78,7) - (ease(.61,.74)-ease(1,1.13)));
    // Two typing speeds, with a whole number of keystrokes over the loop.
    const rhythm = 2*PI*(2.5*sec + 1.5*Math.max(0,sec-4));
    back.rotation.z = .12*(1-up) + .015*sin(t*3) - .09*lift + .08*lean - .16*p.looks + .09*p.walks + .1*hit;
    back.rotation.x = -.08-.085*lean;
    head.rotation.y = -.20+.06*lift - .3*p.toHim;
    head.rotation.z = -.1 + .022*sin(t*3) + .018*lean + .038*lift - .5*p.looks;
    head.rotation.x = .13 + .06*lift;
    tail.rotation.z = .055*sin(t*2)+lean*.13-.15*lift - .35*p.looks + .3*p.walks*sin(p.stride*2);
    strand.rotation.z = .05*sin(t*1.8)+.54*(tuck-ease(5.5,6.95))*works;
    pass.rotation.z = .06*sin(t*3)-.15*lean;
    lids.scale.y = (.93+.25*p.looks)-.78*(Math.max(0,cos((sec-2.2)*PI*2/3.5))**135);
    // The screen's light on her cheek.
    light.opacity = .26*p.types;
    const bob = up*(17+2.4*p.walks*Math.abs(sin(p.stride)))+9*p.hop;
    back.position.set(0,7+bob,0);
    running.position.set(37,-5+bob,36);
    for (const leg of legs) leg(p.stride,1-up,p.walks);
    for (const arm of arms) arm(t,typing,rhythm,lift,tuck,p);
    body.rotation.set(0,0,0);
  });
};
