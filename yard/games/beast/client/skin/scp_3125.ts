import * as THREE from 'three';
import { paintedTexture } from '../../../../packages/shell/src/cinema/painted-texture.ts';
import { keepPainted } from '../../../../packages/shell/src/stage/graphics.ts';
import type { Build, Piece, Point } from './kit.ts';
import { coat, cream, ink, navy, pool, sides, slate, steel, white } from './kit.ts';
import { enterKey } from './enter_key.ts';
import { lidNow, type Lid } from './lid.ts';
import { ruthAt, unfoldsAt } from './room-acts.ts';
import { mouthOf } from './saying.ts';
import { ROOM_OPENS, UNFOLDS } from '../room-door.ts';
import type { Stance } from './foe-acts.ts';

const { sin, cos, PI } = Math;
const fifth = 2 * PI / 5;
const bone = coat(0xfff6ea, .06, .65), lilac = coat(0xb799ff, .1, .42);
const voidInk = 0x1c0e37, violet = coat(0x8733e5, .18, .51), flare = coat(0xff459b, .08, .9);

function pentagon(p: Piece, color: number, r: number, z: number, tilt = 0) {
  p.shape(color, new THREE.CylinderGeometry(r, r, 1, 5).rotateX(-PI / 2), 0, 0, z, tilt);
}

function span(part: Piece, a: THREE.Vector3, b: THREE.Vector3) {
  const v = new THREE.Vector3();
  return () => {
    part.position.copy(a);
    v.subVectors(b, a);
    part.scale.y = v.length() / 20;
    part.rotation.set(Math.atan2(v.z, Math.hypot(v.x, v.y)), 0, Math.atan2(-v.x, v.y), 'ZXY');
  };
}

// Unlit porcelain. Roll the colour from milk white through violet and back to a sliver of acid light at grazing angles.
function porcelain(gone = { value: 0 }, beat = { value: 0 }) {
  const material = new THREE.MeshBasicMaterial({ vertexColors: true });
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, { gone, beat });
    shader.vertexShader = 'varying vec3 facing;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nfacing = normalMatrix * normal;');
    // How much of it is `gone`, 0 to 1: the room shows through it in flecks, which change with `beat`.
    shader.fragmentShader = 'varying vec3 facing;\nuniform float gone, beat;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
      if (gone > 0. && fract(sin(dot(floor(gl_FragCoord.xy / 3.) + beat, vec2(12.9898,78.233))) * 43758.5453) < gone) discard;
      vec3 n = normalize(facing);
      float d = 1.0 - abs(n.z);
      float rim = smoothstep(.035, .67, d);
      outgoingLight *= mix(vec3(.97,1.,.88), vec3(.24,.045,.99), rim);
      outgoingLight += diffuse * (smoothstep(.64,.89,d) * vec3(.61,.95,.68) + .25 * pow(max(0., dot(n,normalize(vec3(-.4,.5,1.)))),18.));
      #include <opaque_fragment>`);
  };
  return material;
}

function shard(p: Piece, color: number, z: number, outline: [number, number][]) {
  const shape = new THREE.Shape(outline.map(([x,y]) => new THREE.Vector2(x,y)));
  p.shape(color, new THREE.ShapeGeometry(shape), 0, 0, z);
}

function digit(p: Piece, r: number, tip: boolean) {
  const profile = tip
    ? [[0,-4],[.68,-3],[.97,-1],[1,1],[.95,5],[.68,11],[.31,17],[0,20]]
    : [[0,-5],[.66,-4],[.94,-2],[1.03,1],[1,4],[.79,10],[.74,14],[.84,18],[.83,20],[.72,22],[.52,23],[0,24]];
  const boneShape = new THREE.LatheGeometry(profile.map(([w, y]) => new THREE.Vector2(r * w!, y)), 20);
  const pos = boneShape.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 20;
    pos.setX(i, pos.getX(i) + (tip ? -2.75 : .65) * sin(PI * Math.max(0, Math.min(1, y))));
  }
  boneShape.computeVertexNormals();
  p.shape(bone, boneShape, 0, 0, 0);
}

// “3125 is a vast spider-like extradimensional being, one you put part of it in a cage that's not the whole thing”
// and “scp 3125 has a '5' theme going so we should try to continue that!” (2026-12-21). Five knuckled fingers
// walk round a five-sided wound, then clutch at the Beast together.
/** How far open a figure is at `t`, 0 to 1: shut while it stands `shut`, then open over `ms`; open from the start where it never did. */
const opens = (stands: Parameters<Build>[0]['stands'], shut: Stance, ms: number) => {
  let since: number | null = null, wasShut = false;
  return (t: number): number => {
    if (stands(shut, t) === 1) { wasShut = true; since = null; return 0; }
    if (!wasShut || t === 0) return 1;
    since ??= t;
    const k = Math.min(1, (t - since) * 1000 / ms);
    return k * k * (3 - 2 * k);
  };
};

/** Where on him each of its arms lands, right of his middle and up from his feet, in his heights, and how high it is bent over its way. */
const SPOTS = [{ right: -.14, up: .7, over: .24 }, { right: .02, up: .48, over: .17 }, { right: -.18, up: .82, over: .26 }, { right: .04, up: .36, over: .2 }, { right: -.08, up: .58, over: .23 }] as const;
/** An arm at full stretch, joint by joint: how far along its way, how far over it, and how far before it. */
const LEG = { along: [0, .24, .52, .8, 1], over: [0, .8, 1, .62, 0], near: [0, .4, .8, 1, 1] } as const;

const part: Build = ({ body, joint, move, turn, stands, mood }) => {
  turn(.11);
  // Not there at all while it is folded, then as far out as its move has it (room-acts.ts `unfolds`), and still so till it stands.
  let out = 0;
  const unfolds = (t: number) => {
    if (mood.comes !== null) out = Math.min(1, mood.comes / UNFOLDS);
    return unfoldsAt(mood.comes !== null || stands('folded', t) === 1 ? out : 1);
  };
  const rifts: Piece[] = [];
  const skin = porcelain();
  const echo = joint(body, 0, 0, -11);
  for (let i = 0; i < 5; i++) {
    const rift = joint(body, 0, 0, -5);
    rifts.push(rift);
    rift.rotation.z = i * fifth + PI;
    shard(rift, violet, 0, [[-32,11],[0,37],[12,26],[16,32],[15,23],[32,11],[0,0]]);
    shard(rift, lilac, .2, [[-30,10],[0,35],[4,28],[8,28],[30,10],[0,0]]);
    shard(rift, voidInk, .4, [[-30,9],[-8,26],[-5,24],[1,34],[2,27],[6,28],[30,9],[0,0]]);
    shard(rift, white, 1, [[2,32],[9,40],[6,33]]);
    // A second bend continues the wrong way behind the rent, growing thicker as it recedes.
    const outline = [[-8, 12], [-14, 46], [-6, 55], [20, 64], [44, 48], [50, 35], [41, 42],
      [21, 52], [6, 42], [9, 14]];
    const a = i * fifth + .26;
    shard(echo, lilac, -i, outline.map(([x, y]) => [x! * cos(a) + y! * sin(a), y! * cos(a) - x! * sin(a)]));
  }
  const ghost = new THREE.MeshBasicMaterial({ color: 0xdab6ff, transparent: true, opacity: .14, depthWrite: false });
  echo.finish(ghost);
  const mouth = joint(body, 0, 0, 9);
  pentagon(mouth, violet, 22, 0);
  pentagon(mouth, voidInk, 20, 1);
  for (let i = 0; i < 5; i++) {
    const a = i * fifth;
    mouth.tuft(bone, 14*sin(a), 14*cos(a), 6, 3.8, 11, PI-a+.16);
  }
  mouth.ball(0x951052, 0, 0, 2, 12, 12, 4);
  mouth.ball(flare, 0, 0, 3, 9.7, 9.7, 4);
  mouth.ring(0xffbb65, 0, 0, 6, 6.4, .73);
  const gaze = joint(mouth, -1, 0, 6);
  gaze.ball(voidInk, 0, 0, 0, 3.5, 8, 2);
  gaze.ball(white, -1.8, 4, 2, 1.8);
  gaze.ball(white, 1.2, 2, 2, .7);
  // An arm out for him (foe-acts.ts `GRASPS`): bent over the cage as a leg is, its end on him, each on a spot of its own.
  const arms: (() => void)[] = [], put = new THREE.Vector3(), tip = new THREE.Vector3(), base = new THREE.Vector3(), over = new THREE.Vector3(), from = new THREE.Matrix4();
  for (let i = 0; i < 5; i++) {
    const finger = joint(body);
    const pts = Array.from({length: 5}, () => new THREE.Vector3());
    const phalanges: Piece[] = [];
    const fit = [8, 7.3, 6.1, 5.2].map((r, k) => {
      const phalanx = joint(finger);
      phalanges.push(phalanx);
      digit(phalanx, r, k === 3);
      if (k === 3) {
        phalanx.ball(0xdbc4ff, -2.4, 6, 3.45, 3, 5.4, 1.54, .14);
        phalanx.ball(white, -3, 5, 4.8, .8, 2.2, .48);
      }
      phalanx.finish(skin);
      return span(phalanx, pts[k]!, pts[k+1]!);
    });
    move((time, attack, hit) => {
      const there = unfolds(time).finger(i);
      finger.visible = hit < .32 && there > 0;
      finger.scale.setScalar(.2 + .8 * there);
      const beat = time * 2.4 - fifth * i, lift = Math.max(0, cos(beat)) ** 8;
      // The reach move sweeps from the spot. Close by contact even on the tallest rig's short lunge.
      const grasp = Math.max(Math.min(1, attack / .57), 1 - there);
      const curl = grasp ** 2.25, step = lift * (1 - grasp), reach = sin(grasp * PI);
      const open = 1 - curl;
      finger.rotation.z = -fifth * i + .15 * sin(i * 4) + .06 * sin(beat) + .24 * curl;
      pts[0]!.set(0, 13, 1);
      pts[1]!.set(-6 + 4 * sin(2 * i), 31 + 3 * reach, 7 + 11 * grasp);
      pts[2]!.set(-6 + 5 * step, 39 + (13 + 4 * sin(i)) * open, 11 + 9 * step + 24 * grasp);
      pts[3]!.set(12 - 9 * step, 26 + (33 + 5 * cos(i)) * open + 3 * reach, 18 + 32 * grasp);
      pts[4]!.set(3 + (25 + 6 * cos(i)) * open - 10 * step, 5 + (36 + 11 * sin(i)) * open + 8 * step, 25 + 33 * grasp);
      fit.forEach(f => f());
    });
    arms.push(() => {
      const out = mood.grasps?.arms[i] ?? 0, wide = 1 + .7 * Math.max(0, out);
      for (const phalanx of phalanges) phalanx.scale.x = phalanx.scale.z = wide;
      if (mood.grasps === null || out === 0) return;
      const { across, up, tall } = mood.grasps.to, spot = SPOTS[i]!, rig = body.parent!;
      // From the room into its body, as that is turned just now, and from there into the arm.
      tip.set(across + spot.right * tall, up + spot.up * tall - .5, .3).sub(rig.position).divideScalar(rig.scale.x);
      body.updateMatrix();
      tip.applyMatrix4(from.copy(body.matrix).invert());
      finger.updateMatrix();
      base.copy(pts[0]!).applyMatrix4(finger.matrix);
      put.copy(pts[4]!).applyMatrix4(finger.matrix);
      if (out > 0) tip.lerpVectors(put, tip, out); else tip.copy(put).addScaledVector(over.subVectors(put, tip).normalize(), -70 * out);
      from.copy(finger.matrix).invert();
      const long = tip.distanceTo(base), bent = Math.min(1, Math.abs(out) * 2.4);
      over.set(-(tip.y - base.y), tip.x - base.x, 0).normalize();
      if (over.y < 0) over.negate();
      for (let k = 1; k < 5; k++) {
        put.lerpVectors(base, tip, LEG.along[k]!).addScaledVector(over, LEG.over[k]! * spot.over * long);
        put.z += LEG.near[k]! * 30;
        pts[k]!.lerp(put.applyMatrix4(from), bent);
      }
      fit.forEach(f => f());
    });
  }
  move((t,a,h) => {
    const { core, echo: behind } = unfolds(t);
    body.visible = h < .48 && core > 0;
    mouth.visible = h < .32;
    for (const rift of rifts) rift.scale.setScalar(Math.max(.01, core));
    echo.scale.setScalar(Math.max(.01, behind));
    gaze.position.x = -1.7 + 1.3 * Math.tanh(sin(t * 1.8) * 5) - .8 * a;
    gaze.scale.x = 1 + .17 * sin(4*t) + .6 * a;
    echo.rotation.z = .15 * sin(t) - .1;
    ghost.opacity = .16 + .035 * sin(2*t) + .09*a;
    body.scale.x = 1.08;
    body.rotation.y -= a * .16;
    body.rotation.z += .05 * sin(t * 1.4) + .25 * a;
    mouth.rotation.z = .12 * sin(t);
    mouth.scale.setScalar(Math.max(.01, core) * (1.09 + .09 * sin(a * PI) - .15 * a));
    for (const reach of arms) reach();
  });
};

// “It shows a portal; the tooltip says that 'something will rip through the fabric of reality next turn'”
// (2026-12-21). A tall star tears through the wall, breathing in and out over something stirring in its depths.
const portal: Build = ({ body, joint, move, turn }) => {
  turn(.07);
  const corners: [number, number][] = [[5,57], [9,18], [34,24], [14,-2], [25,-48], [-2,-23], [-23,-38], [-15,-4], [-34,12], [-11,14]];
  const border: [number, number][] = [];
  for (let i = 0; i < corners.length; i++) {
    const [x,y] = corners[i]!, [u,v] = corners[(i + 1) % 10]!;
    const dx = u - x, dy = v - y;
    for (let j = 0; j < 9; j++) {
      const cut = j ? (sin(51 * i + j * 2.7) + .42 * cos(j * 4.8)) * .044 : 0;
      border.push([x + dx * j / 9 - dy * cut, y + dy * j / 9 + dx * cut]);
    }
  }
  const filmLight = new THREE.MeshBasicMaterial({ vertexColors: true });
  const films = [0x8e38ff, 0xffaeeb, bone, 0xb3fdff, 0x8468ff, 0x5130ac, 0x321667, 0x140c31];
  films.forEach((color, k) => {
    const layer = joint(body, 0, 0, k - 6);
    shard(layer, color, 0, border);
    layer.finish(filmLight);
    move(t => {
      const scale = [1, .96, .92, .84, .79, .73, .66, .6][k]!;
      layer.scale.set(scale * (1 + .05 * sin(t * 2 - .32*k)), scale, 1);
      layer.rotation.z = sin(t * 1.7 + k * .4) * .027;
      layer.position.x = sin(t * 2 + k * .46) * k * .34;
    });
  });
  const radiance = joint(body, 0, 0, -7);
  for (let i = 0; i < 5; i++) {
    const spill = 1 + (i + 1) * .022;
    shard(radiance, lilac, i * .05, border.map(([x,y]) => [x * spill, y * spill]));
  }
  radiance.finish(new THREE.MeshBasicMaterial({ color: 0xcb85ff, opacity: .055, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  move(t => { radiance.scale.x = 1 + .05 * sin(t * 2); });
  const shadow = joint(body, 0, 0, 3);

  for (let i = 0; i < 5; i++) {
    const leg = joint(shadow);
    leg.rotation.z = i * fifth;
    leg.cord(0xad7ce3, 1.7, [0,2,0], [-2,10,0], [0,15,0], [6,16,0]);
    leg.tuft(bone, 7, 14, 0, 1.1, 7, PI - .4);
  }
  pentagon(shadow, violet, 7.4, 1);
  pentagon(shadow, voidInk, 6.4, 2);
  shadow.ball(flare, -1, 0, 3, 2.3, 3.7, 1);
  move(t => {
    shadow.rotation.z = sin(t * 1.6) * .21;
    shadow.scale.setScalar(.73 + .18 * cos(t*2));
    shadow.position.x = sin(t * 2) * 2;
    shadow.position.y = cos(t * 2) * 3;
  });
  // Peel alternate lips of the tear back toward the viewer, curling them round their long axes.
  const rolled = new THREE.MeshStandardMaterial({ color: 0x8155bf, side: THREE.DoubleSide, roughness: .27 });
  for (let i = 0; i < 5; i++) {
    const [x, y] = corners[2*i]!, [u, v] = corners[2*i+1]!;
    const dx = x - u, dy = y - v;
    const strip = joint(body, u, v, -2);
    strip.rotation.z = Math.atan2(-dx, dy);
    const length = Math.hypot(dx, dy);
    const film = new THREE.PlaneGeometry(1, 1, 16, 16);
    const p = film.getAttribute('position');
    for (let k = 0; k < p.count; k++) {
      const t = p.getY(k) + .5, a = (p.getX(k) + .5) * (4.7 - t * 1.9);
      const radius = 2.8 * sin(PI * t) ** .65;
      p.setXYZ(k, (sin(a) - .16) * radius, t * length, (1 - cos(a)) * radius);
    }
    film.computeVertexNormals();
    strip.shape(0x8545d9, film, 0, 0, 0);
    const lip = joint(strip);
    shard(lip, lilac, .2, [[-1,length*.43],[6,length*.72],[2,length*.63],[2,length*.82]]);
    shard(lip, bone, .4, [[0,length*.14],[7,length*.4],[1,length*.34]]);
    const cinders = joint(body, 0, 0, 5);
    for (let j = 0; j < 5; j++) {
      const a = (i + j/5) * fifth, r = 10 + 6 * sin(j * 7 + i);
      cinders.ball(j ? lilac : white, sin(a) * r, cos(a) * r * 1.55, 0, .21 + .14 * (j%3));
    }
    move(t => {
      const drift = (t * .36 + i/5) % 1;
      cinders.scale.setScalar(.18 + .85 * drift);
      cinders.rotation.z = .4 * drift;
      cinders.visible = drift > .2;
    });
    strip.finish(rolled);
    move(t => { strip.rotation.y = .16 + .38 * sin(t * 2 + i); });
  }

};

// “a spider entity appearing at the beginning of each turn” (2026-12-21). Five legs on a small humped body.
// It drums one foot, then jumps with the front pair raised.
const spider: Build = ({ body, joint, face, move, turn, wears, mood }) => {
  turn(.13);
  const gone = { value: 0 }, beat = { value: 0 };
  const skin = porcelain(gone, beat);
  const thorax = joint(body);
  const abdomen = joint(thorax, 3, 3, -11);
  abdomen.ball(bone, 0, 0, -3, 14, 15, 19, -.28);
  abdomen.finish(skin);
  for (let i = -2; i <= 2; i++) {
    const a = .85 + i * .45;
    abdomen.ball(violet, 11.4 * sin(a), 12.3 * cos(a), 7, 1.8, 2.6, 2.3, -a);
  }
  const head = joint(thorax, -2, -1, 7);
  face(head);
  head.ball(bone, 0, 0, 0, 14, 11, 11);
  head.finish(skin);
  const mask = joint(head, 0, 0, 10.8);
  pentagon(mask, violet, 13, 0, PI);
  pentagon(mask, voidInk, 11.8, 1, PI);
  for (let i = -2; i <= 2; i++) {
    const main = Math.abs(i) === 1;
    const x = (main ? 3.82 : 3.05) * i, y = main ? -.75 : i ? 3.3 : 5.6;
    const r = main ? 3.42 : 1.65;
    mask.ball(0xa50a53, x, y, 2, r);
    mask.ball(flare, x, y+.25, 2.5, r*.89);
    if (main) mask.ball(voidInk, x-.9, y, 4.6, r*.54, r*.75, 1.2);
    mask.ball(white, x - r*.4, y + r*.4, 2 + r, r*.25);
  }
  for (const s of [-1,1]) {
    mask.tuft(bone, s*5, -7, 3, 2.15, 10, PI-s*.25);
  }
  for (let i = -2; i <= 2; i++) {
    const side = Math.sign(i), front = Math.abs(i) === 1;
    const hip = new THREE.Vector3(side ? 6 * side : -10, 1, front ? 9 : -9);
    const knee = new THREE.Vector3(), toe = new THREE.Vector3();
    const thigh = joint(thorax), shin = joint(thorax);
    thigh.shape(bone, new THREE.CylinderGeometry(2.45, 3.6, 20, 14), 0, 10, 0);
    thigh.finish(skin);
    const blade = new THREE.LatheGeometry([[0,-1.5],[2.2,-1],[3.1,0],[3.35,2],[2.9,5],[2,10],[1.7,14],[1.4,17],[.6,19.5],[0,20]]
      .map(([r,y]) => new THREE.Vector2(r!, y!)), 16);
    const pos = blade.getAttribute('position');
    for (let j = 0; j < pos.count; j++) {
      pos.setX(j, pos.getX(j) - (side || 1) * 2.2 * sin(pos.getY(j) * PI / 20));
    }
    blade.computeVertexNormals();
    shin.shape(bone, blade, 0, 0, 0);
    shin.finish(skin);
    shin.ball(violet, 0, .42, 2.5, 2, .94, 1);
    const upper = span(thigh, hip, knee), lower = span(shin, knee, toe);
    const off = new THREE.Vector3(side ? side*(front ? 20 : 34) : -6, front ? -13 : side ? 9 : 26, front ? 24 : -14);
    move((time, attack) => {
      const a = Math.min(1, attack / .68);
      const leap = front ? a : 0, tap = i === -1 ? Math.max(0, sin(6 * time)) ** 4 : 0;
      knee.set(side * (front ? 14 : 22) + leap * (side * 3 + 2) + (side ? 0 : 4), (front ? 12 : side ? 25 : 32) + tap*4, hip.z * 1.6);
      toe.set(side * (front ? 17 : 30) + (side ? 0 : -3) + side*10*leap + 8*leap, -25 + tap*10 + (60 + side*2)*leap, hip.z*2.4 + 16*leap);
      if (!front) {
        knee.y -= 6 * a;
        toe.x *= 1 - .32 * a;
        toe.y += a * (i === 0 ? 4 : 11);
      }
      upper(); lower();
      // Letting go: the shin comes off the knee and the thigh off the hip, each its own way.
      if (mood.flees) {
        thigh.position.addScaledVector(off, .5*mood.flees);
        shin.position.addScaledVector(off, 1.15*mood.flees);
        shin.rotation.z += (side || .6)*1.1*mood.flees;
      }
    });
  }
  move((t,a,h) => {
    // On the script's last turn it is only half there, by fits (foe-acts.ts `thins`); as it goes, less and less of it (room-acts.ts `goesOut`).
    const thin = wears('thins', t), fits = Math.max(0, sin(t*7.3)*sin(t*2.9)) ** 2;
    gone.value = Math.min(1, Math.max(thin*(.4+.32*fits), mood.flees*1.04));
    beat.value = Math.floor(t*14)%97;
    mask.visible = mood.flees < .5 && !(thin > .5 && fits > .45);
    mask.scale.setScalar(1-.9*mood.flees);
    abdomen.position.set(3+9*mood.flees, 3+13*mood.flees, -11);
    head.position.y = -1+7*mood.flees;
    abdomen.scale.y = .95 + .045 * sin(4*t);
    abdomen.rotation.z = .13 * cos(t * 5);
    head.rotation.z = .16 * sin(t * 4) - a * .31;
    thorax.position.y = a * 9;
    thorax.rotation.z = a * .11;
    thorax.rotation.y = -.06 * a;
    thorax.scale.set(.97 - .1 * h - a * .08, 1 - .24 * h - .14*a, 1);
    thorax.position.x = Math.sign(sin(h * 47)) * h * 8;
    head.position.x = -2 - 5 * sin(h * 43) * h;
    mask.rotation.z = .12 * a;
    mask.position.x = 3 * Math.sign(sin(75 * h)) * h;
  });
};

// A painted face keeps the same place and size in the headless cast.
function lettering(p: Piece, w: number, h: number, z: number, paint: (c: CanvasRenderingContext2D) => void) {
  const screen = new THREE.MeshBasicMaterial({ color: white });
  if (typeof document !== 'undefined') {
    screen.map = paintedTexture(512, 320, paint);
    screen.map.colorSpace = THREE.SRGBColorSpace;
  }
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(w, h), screen);
  panel.position.z = z;
  p.add(panel);
}

// The laptop's screen: the logo, and under it what the last line left there (lid.ts). It is painted again as that changes.
const FILLS = .9;
function screenOf(p: Piece) {
  const screen = new THREE.MeshBasicMaterial({ color: white });
  const canvas = typeof document === 'undefined' ? null : document.createElement('canvas');
  if (canvas) {
    canvas.width = 512;
    canvas.height = 320;
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    screen.map = map;
  }
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(63, 40), screen);
  panel.position.z = 1.6;
  p.add(panel);
  let shown: Lid | null = null, was = 0, share = 0, since = 0;
  // Painted as it changes, so an empty one is only marked for the next drawing.
  if (canvas) keepPainted(canvas, () => { share = -1; });
  return (t: number) => {
    const c = canvas?.getContext('2d');
    if (!c) return;
    const lid = lidNow();
    if (lid !== shown) {
      was = shown?.share ?? 0;
      since = t;
      shown = lid;
      share = -1;
    }
    // The bar fills from where the last line left it; on a held clock it stands filled.
    const k = t === 0 ? 1 : Math.min(1, Math.max(0, (t - since) / FILLS));
    const filled = lid.share === null ? 0 : was + (lid.share - was) * (1 - (1 - k) ** 3);
    if (filled === share) return;
    share = filled;
    paintLid(c, lid, filled);
    screen.map!.needsUpdate = true;
  };
}

function paintLid(c: CanvasRenderingContext2D, lid: Lid, filled: number) {
  c.fillStyle = '#171426';
  c.fillRect(0, 0, 512, 320);
  c.fillStyle = '#ff9068';
  c.save();
  c.translate(48, 56);
  for (let i = 0; i < 10; i++) {
    c.rotate(PI/5);
    c.beginPath();
    c.moveTo(-7, 0);
    c.lineTo(0, i%2 ? 30 : 41);
    c.lineTo(7, 0);
    c.fill();
  }
  c.restore();
  c.fillStyle = '#fff3d2';
  c.font = 'bold 64px sans-serif';
  c.fillText('Claude Code', 96, 78, 403);
  const round = (x: number, y: number, w: number, h: number, r: number, ink: string) => {
    c.fillStyle = ink;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  };
  if (lid.asks) {
    // The dialog, too small here to read: its paper, its lines and its one lit key.
    round(66, 112, 380, 186, 18, '#fff3d2');
    for (const [y, w] of [[142, 316], [172, 316], [202, 210]] as const) round(98, y, w, 14, 7, '#8d84a8');
    round(330, 236, 90, 42, 10, '#ff7f52');
    return;
  }
  c.font = 'bold 41px monospace';
  if (lid.share !== null) {
    round(22, 132, 468, 62, 14, '#3a3357');
    if (filled > .03) round(30, 140, 452 * filled, 46, 9, '#ff9068');
    c.fillStyle = '#fff3d2';
    c.fillText(lid.said, 24, 262, 464);
    return;
  }
  c.fillStyle = lid.hers ? '#fa9568' : '#fff3d2';
  c.fillText(lid.hers ? `> ${lid.said}` : lid.said, 24, 196, 464);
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

// Ruth at the terminal. She types, pauses to tuck her hair away, then bends closer and types faster.
const terminal: Build = ({ body, joint, face, move, turn, wears, mood }) => {
  turn(0);
  const warm = coat(0xff996d, .16, .61), enamel = coat(0xff7755, .15, .34);
  body.box(navy, 0, -2, 0, 86, 7, 45);
  body.box(steel, 0, .5, 0, 89, 4, 48);
  body.box(0xf0b48b, 0, 2.5, 0, 86, .7, 46);
  for (const s of sides) {
    body.box(navy, 36*s, -14, 0, 7, 27, 36);
    body.box(slate, 36*s, -14, 18, 8, 26, 4);
    body.box(steel, 36*s, -25, 0, 10, 5, 40);
  }
  body.box(slate, 0, -11, -12, 70, 15, 4);
  body.box(slate, 0, -7, 5, 62, 9, 29);
  body.box(navy, 0, -7, 19, 58, 7, 3);
  body.box(steel, 0, -7, 21, 18, 2, 3);
  body.box(warm, 0, -.9, 23, 73, .85, 1.7);
  body.cord(ink, 1.3, [-39,6,-12], [-46,4,-11], [-48,-14,-11], [-40,-21,-11], [-35,-16,-11]);
  const laptop = joint(body, 0, 3);
  laptop.box(ink, 0, 1.7, 1, 68, 3.5, 38);
  laptop.box(steel, 0, 3, 1, 68, 2.4, 38);
  laptop.box(slate, 0, 4.2, 11, 24, .45, 10);
  for (let j = 0; j < 5; j++) for (let i = -6; i <= 6; i++) {
    if (j === 4 && Math.abs(i) <= 2) continue;
    laptop.shape(i === 6 && j === 3 ? warm : ink, new THREE.BoxGeometry(4.16, 1, 3.25), i * 4.68, 4.6, j * 4 - 12);
  }
  laptop.box(ink, 0, 4.6, 4, 23, 1, 3.25);
  laptop.box(pool, 29, 2, 20.3, 4, .7, .4);
  const lid = joint(laptop, 0, 26, -22.5);
  lid.box(steel, 0, 0, -1, 68, 46, 3.4);
  lid.box(ink, 0, 0, 0, 67, 45, 3);
  const repaint = screenOf(lid);
  const keys = joint(laptop, 0, 5.2, -5);
  const lit = new THREE.PlaneGeometry(62, 25, 12, 5).rotateX(-PI/2);
  const glow = [], pos = lit.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const intensity = Math.max(0, 1 - (pos.getZ(i)+12.5)/25 - .4 * (pos.getX(i)/31)**2);
    glow.push(intensity, intensity*.21, intensity*.05);
  }
  lit.setAttribute('color', new THREE.Float32BufferAttribute(glow, 3));
  const light = new THREE.MeshBasicMaterial({ color: white, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  keys.add(new THREE.Mesh(lit, light));
  const cursor = joint(lid, -24, -14, 2);
  cursor.box(warm, 0, 0, 0, 2.6, 4, .4);
  const mug = joint(body, -40, 3, 9);
  mug.shape(enamel, new THREE.CylinderGeometry(5.6, 5, 12, 24), 0, 6, 0);
  mug.ring(cream, 0, 12, 0, 5.25, .55, PI/2);
  mug.ring(enamel, 5.6, 7, 0, 3.7, 1.28);
  mug.ball(0x6d322a, 0, 12.1, 0, 4.93, .24, 4.93);
  mug.cord(cream, .2, [-.4,12.5,4], [1.4,12.8,5], [2.5,7,5.6]);
  mug.box(cream, 2.5, 6, 5.5, 3, 3.5, .42, -.2);
  body.box(steel,-23,1,29,42,3,18);
  body.box(0xf0b48b,-23,2.5,29,40,.7,17);
  const book = joint(body,-22,3,30);
  book.rotation.y = -.05;
  book.box(0xdfad67, 0, .5, 0, 36, 1, 19);
  book.box(cream, 0, 1.3, 0, 36, 1, 19);
  for (const side of sides) {
    book.box(0xe4c485, 9*side, 3, 0, 15.8, 3, 17, -side*.09);
    book.box(0xffedc1, 9*side, 4, 0, 15.8, 2, 17, -side*.13);
    for (let j = 0; j < 5; j++) book.box(0x927859,9*side,5.07,j*2.3-5,j===4 ? 6 : 11,.2,.48,-side*.13);
  }
  for (const z of [-6,0,6]) book.ring(0x6c8495,0,5,z,2.7,.66);
  for (const j of [-1,0,1]) book.box([0xff7856,0x739ec9,0xe8b529][j+1]!,16.6,3,5*j,5,.57,3.7);
  const seat = joint(body, 37, -12, 36);
  turned(seat,navy,[[0,-15],[13,-15],[13,-13.2],[6,-11.5],[3,-9],[3,-3],[8,-2],[0,-1]]);
  seat.ring(steel,0,-13.5,0,12.5,.65,PI/2);
  turned(seat,0xbc6949,[[0,-3],[12,-3],[14,-2],[14.5,.5],[13.5,2],[0,2]]);
  seat.ring(0xf4ab73,0,.6,0,14.1,.58,PI/2);
  const trousers = 0x293951;
  const sitting = joint(body);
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
  // Her legs as she runs in, hung from the hip. Small inside her while she sits, so she is measured as she sits.
  const running = joint(body);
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
    return (stride: number, sits: number) => {
      const p = stride + (s === 1 ? 0 : PI);
      hip.rotation.z = THREE.MathUtils.lerp(-.25-.85*sin(p),-1.5,sits);
      knee.rotation.z = THREE.MathUtils.lerp(.3+1.05*Math.max(0,cos(p)),1.5,sits);
    };
  });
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
  const limbs = joint(body);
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
    const grip = new THREE.Vector3();
    return (t: number, typing: number, rhythm: number, lift: number, tuck: number, holds: number) => {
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
      if (holds) {
        // Round the laptop: one hand under its near corner, one over its far one.
        grip.set(near ? 22 : -26,near ? 8 : 3,near ? 21 : -17).applyQuaternion(laptop.quaternion).add(laptop.position);
        palm.position.lerp(grip,holds);
        elbow.lerp(grip.set(near ? 6 : -2,-13,near ? 13 : -9).add(shoulder),holds);
        palm.rotation.z -= .9*holds;
      }
      wrist.set(3,0,0).applyQuaternion(palm.quaternion).add(palm.position);
      aim();
      reach();
    };
  });
  const carried = new THREE.Vector3();
  move(t => {
    repaint(t);
    // 2026-12-23: her desk stands in the room before she does, and she runs in to it (room-acts.ts `runsIn`).
    const runs = mood.comes !== null, here = runs || wears('empty', t) < .5;
    const { far, up, stride, hop, holds, open } = ruthAt(mood.comes);
    for (const part of [back,limbs,laptop]) part.visible = here;
    sitting.visible = here && up === 0;
    running.visible = here && up > 0;
    const says = mouthOf('her', t);
    mouth.visible = says > .08;
    mouth.scale.y = says;
    const sec = t%7;
    const ease = (a: number, b: number) => THREE.MathUtils.smoothstep(sec,a,b);
    const lift = runs ? 0 : ease(2.35,2.93)-ease(3.54,4.15);
    const tuck = ease(2.96,3.5);
    const lean = ease(3.73,4.75)-ease(6.25,6.98);
    const typing = runs ? 0 : 1-ease(1.65,1.91)+ease(4.13,4.43)-ease(5.98,6.45)+ease(6.78,7)
      - (ease(.61,.74)-ease(1,1.13));
    // Two typing speeds, with a whole number of keystrokes over the loop.
    const rhythm = 2*PI*(2.5*sec + 1.5*Math.max(0,sec-4));
    back.rotation.z = .12 + .015*sin(t*3) - .09*lift + .08*lean;
    back.rotation.x = -.08-.085*lean;
    head.rotation.y = -.20+.06*lift;
    head.rotation.z = -.1 + .022*sin(t*3) + .018*lean + .038*lift + .07*open;
    head.rotation.x = .13 + .06*lift;
    tail.rotation.z = .055*sin(t*2)+lean*.13-.15*lift;
    strand.rotation.z = .05*sin(t*1.8)+.54*(tuck-ease(5.5,6.95));
    pass.rotation.z = .06*sin(t*3)-.15*lean;
    lids.scale.y = .93-.78*(Math.max(0,cos((sec-2.2)*PI*2/3.5))**135);
    const across = 112*far, bob = up*(17+2.4*Math.abs(sin(stride)))+9*hop;
    back.position.set(across,7+bob,0);
    back.rotation.z += .2*up;
    tail.rotation.z += up*(.75+.2*sin(stride*2));
    running.position.set(37+across,-5+bob,36);
    running.scale.setScalar(up > 0 ? 1 : .05);
    for (const leg of legs) leg(stride,1-up);
    // In her arms it is shut, its lid to the camera; then it is laid flat on the desk, and the lid goes up.
    laptop.position.set(0,3,0).lerp(carried.set(24+across,6+bob,57),holds);
    laptop.position.y += 12*sin(PI*holds);
    laptop.rotation.set(1.3*holds,0,.16*holds);
    for (const arm of arms) arm(t,typing,rhythm,lift,tuck,holds);
    // The desk stays still while the people in the fight sway.
    body.rotation.set(.28,.345,0);
    const leans = THREE.MathUtils.lerp(PI/2,-.20,open);
    lid.rotation.x = leans;
    lid.position.set(0,3.46+22.54*cos(leans)/cos(.2)+4*(1-open),-17.93+(23-3.6*(1-open))*sin(leans));
    lid.scale.y = 1-.16*(1-open);
    cursor.visible = open === 1 && t % .8 < .47 && lidNow().share === null && !lidNow().asks;
    light.opacity = .22 + .075*lean + .096*typing*(.5+.5*sin(rhythm*2)) + (cursor.visible ? .05 : 0);
    light.opacity *= open;
  });
};

const lit = new THREE.Color(0xe9ffff);
// “The final boss is SCP 3125; he's optional (you can choose whether or not to enter the containment area).”
// (2026-12-21). The door to the room swings loose, with a warning stuck to the steel. It stands shut in the yard till then
// (../room-door.ts), so it is a place there: a steel head and posts round it, and a lamp that comes on as it opens.
const door: Build = ({ body, joint, move, turn, stands }) => {
  turn(.18);
  const frost = coat(0xb7f0ff, .12, .52);
  for (const s of sides) body.box(slate, s*35, 1, -3, 12, 102, 15);
  body.box(navy, 0, 56, -2, 88, 11, 22);
  body.box(steel, 0, 50.4, 9.6, 84, 1.4, 1.4);
  const lamp = joint(body, 0, 56.5, 10);
  lamp.box(ink, 0, 0, 0, 20, 5.5, 3);
  const bulb = new THREE.MeshBasicMaterial({ color: 0x32506b });
  const glass = new THREE.Mesh(new THREE.BoxGeometry(17, 3, 2), bulb);
  glass.position.z = 1.4;
  lamp.add(glass);
  body.box(navy, 0, 0, 0, 59, 100, 9);
  body.box(steel, 0, 0, 3.7, 55, 97, 3);
  body.box(0x8bd2f6, 0, -1, 5, 51, 95, 2);
  body.box(frost, 0, -2, 6, 48, 93, 1);
  body.box(navy, 0, -49, 3, 60, 3, 16);
  body.box(steel, 0, -47, 6, 57, 1, 11);
  for (const s of sides) {
    body.box(slate, s*27, 0, 4.5, 5.5, 98, 4);
    for (const y of [-44, 0, 44]) body.ball(steel, s*27, y, 6, .88);
  }
  // Soft penumbra on the frame and a widening trapezoid of light out along the floor.
  const radiance = new THREE.MeshBasicMaterial({ color: 0xcffffa, transparent: true, depthWrite: false,
    vertexColors: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  for (const floor of [false, true]) {
    const beam = new THREE.PlaneGeometry(1, 1, 32, 32);
    const p = beam.getAttribute('position'), colors = [];
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k)*2, y = p.getY(k)*2, d = (1-y)/2;
      if (floor) p.setXYZ(k, x * (25 + d*19) - d*13, -46, 8 + d*57);
      else p.setXYZ(k, x * 38, y * 55, 7);
      const falloff = floor ? (1-d)**2 * Math.min(1, (1-Math.abs(x))*10)
        : .65 * Math.max(0, 1 - x*x - y**6) ** 2;
      colors.push(falloff, falloff, falloff);
    }
    beam.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    body.add(new THREE.Mesh(beam, radiance));
  }
  // Its light lies far out over the yard's floor, down the picture and toward him, as in the ending's painting of it, and is
  // all there is there once he has walked away (2026-12-23, asked for so). The yard is seen from higher up than a figure is,
  // so it is drawn as it lies in the picture; and small in the first pose, which the cast measures the door by.
  const spill = new THREE.PlaneGeometry(2, 1, 24, 24), at = spill.getAttribute('position'), glows: number[] = [];
  for (let k = 0; k < at.count; k++) {
    const x = at.getX(k), d = .5 - at.getY(k), glow = .6 * (1-d)**1.3 * Math.min(1, (1-Math.abs(x)) * (2 + 6*(1-d)));
    at.setXYZ(k, x * (24 + d*34) - d*46, -d*46, 0);
    glows.push(glow, glow, glow);
  }
  spill.setAttribute('color', new THREE.Float32BufferAttribute(glows, 3));
  const pool = joint(body, 0, -46, 13);
  pool.add(new THREE.Mesh(spill, radiance));
  let measured = false;
  const openAt = opens(stands, 'closed', ROOM_OPENS);
  const leaf = joint(body, 25, -1.7, 8);
  for (let i = 0; i < 5; i++) {
    const mote = joint(body, 0, 0, 10);
    mote.ball(frost, 0, 0, 0, .52);
    move(t => {
      const progress = (i/5 + .19*t) % 1;
      mote.position.set(-23 - 7 * sin(PI * progress) - 4 * sin(i), -39 + 78 * progress, 10);
      mote.scale.setScalar(1.8 * sin(PI * progress) * openAt(t));
    });
  }
  leaf.box(navy, -24, 0, 0, 48, 92, 6);
  leaf.box(steel, -24, 0, -2.6, 46, 90, 1.5);
  leaf.box(slate, -24, 0, -3.6, 44, 88, 1.5);
  for (const y of [-34, 0, 34]) {
    leaf.shape(steel, new THREE.CylinderGeometry(1.9, 1.9, 11, 16), 0, y, 0);
    leaf.ring(navy, 0, y, 0, 1.91, .48, PI/2);
  }
  const handle = joint(leaf, -40, -7, -5);
  handle.box(navy, 0, -3, 0, 7, 16, 2);
  handle.ball(steel, 0, 0, -2, 3.2);
  handle.cord(steel, 1.5, [0,0,-2], [0,0,-6], [3,0,-7], [12,0,-7]);
  handle.ball(steel, 12, 0, -7, 1.5);
  // The same warning on both its faces: on the one he sees while it is shut, and on the one it shows as it stands open.
  for (const shows of [true, false]) {
  const sign = joint(leaf, -24, 16, shows ? 4.2 : -4.6);
  sign.rotation.set(0, shows ? 0 : PI, -.12);
  sign.box(cream, 0, 0, 0, 34, 22, .6);
  lettering(sign, 33, 21, .45, c => {
    c.fillStyle = '#fff1bd';
    c.fillRect(0,0,512,320);
    const letters: Record<string, number[][]> = {
      D: [[0,1,0,10,3,10,5,8,5,3,3,1,0,1]], O: [[2,1,0,3,0,8,2,10,4,10,5,8,5,3,4,1,2,1]],
      N: [[0,10,0,1,5,10,5,1]], T: [[0,1,6,1],[3,1,2,10]], R: [[0,10,0,1,4,1,5,3,4,5,0,6,5,10]],
      E: [[5,1,0,1,0,10,5,10],[0,5,4,5]], M: [[0,10,0,1,3,6,6,1,6,10]],
      B: [[0,10,0,1,4,1,5,3,3,5,0,5,4,5,5,7,4,10,0,10]],
    };
    c.strokeStyle = '#2b2038';
    c.lineWidth = 1.38;
    c.lineCap = c.lineJoin = 'round';
    for (const [row, words] of ['DO NOT','REMEMBER'].entries()) {
      [...words].forEach((letter, i) => {
        c.save();
        c.translate((row ? 13 : 41) + i * (row ? 61 : 73), (row ? 160 : 37) + 4 * sin(i*4));
        c.scale(row ? 7 : 8, 11);
        c.rotate(.055 * sin(i*2));
        c.transform(1, 0, -.06, 1, 0, 0);
        for (const stroke of letters[letter] ?? []) {
          c.beginPath();
          for (let j = 0; j < stroke.length; j += 2) c.lineTo(stroke[j]!, stroke[j+1]!);
          c.stroke();
        }
        c.restore();
      });
    }
    c.strokeStyle = '#db3950';
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(112, 153); c.lineTo(469, 146); c.stroke();
  });
  sign.box(0xd89952, 0, 11, 1, 15, 4, .65, .14);
  }
  const front = joint(leaf, -41, -7, 3.6);
  front.box(navy, 0, -3, 0, 7, 16, 2);
  front.cord(steel, 1.5, [0,0,1], [0,0,5], [3,0,6], [12,0,6]);
  move(t => {
    const open = openAt(t);
    pool.scale.setScalar(measured ? 1 : .01);
    measured = true;
    body.rotation.x = .21;
    radiance.opacity = (.85 + .13 * cos(t*3)) * open;
    leaf.rotation.y = (2.49 + .15*cos(t*1.34)) * open;
    bulb.color.set(0x32506b).lerp(lit, open);
  });
};

export const SCP_3125_FIGURES: Readonly<Record<string, Build>> = {
  scp_3125: part, a3_portal: portal, a3_spider: spider, a3_terminal: terminal, a3_door: door,
  a3_enter: enterKey,
};
