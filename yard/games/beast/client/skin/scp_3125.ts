import * as THREE from 'three';
import type { Build, Piece } from './kit.ts';
import { coat, white } from './kit.ts';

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
function porcelain() {
  const material = new THREE.MeshBasicMaterial({ vertexColors: true });
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 facing;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nfacing = normalMatrix * normal;');
    shader.fragmentShader = 'varying vec3 facing;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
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
const part: Build = ({ body, joint, move, turn }) => {
  turn(.11);
  const skin = porcelain();
  const echo = joint(body, 0, 0, -11);
  for (let i = 0; i < 5; i++) {
    const rift = joint(body, 0, 0, -5);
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
  for (let i = 0; i < 5; i++) {
    const finger = joint(body);
    const pts = Array.from({length: 5}, () => new THREE.Vector3());
    const fit = [8, 7.3, 6.1, 5.2].map((r, k) => {
      const phalanx = joint(finger);
      digit(phalanx, r, k === 3);
      if (k === 3) {
        phalanx.ball(0xdbc4ff, -2.4, 6, 3.45, 3, 5.4, 1.54, .14);
        phalanx.ball(white, -3, 5, 4.8, .8, 2.2, .48);
      }
      phalanx.finish(skin);
      return span(phalanx, pts[k]!, pts[k+1]!);
    });
    move((time, attack, hit) => {
      finger.visible = hit < .32;
      const beat = time * 2.4 - fifth * i, lift = Math.max(0, cos(beat)) ** 8;
      const curl = attack ** 1.7, step = lift * (1 - attack), reach = sin(attack * PI);
      const open = 1 - curl;
      finger.rotation.z = -fifth * i + .15 * sin(i * 4) + .06 * sin(beat) + .24 * curl;
      pts[0]!.set(0, 13, 1);
      pts[1]!.set(-6 + 4 * sin(2 * i), 31 + 3 * reach, 7 + 11 * attack);
      pts[2]!.set(-6 + 5 * step, 39 + (13 + 4 * sin(i)) * open, 11 + 9 * step + 24 * attack);
      pts[3]!.set(12 - 9 * step, 26 + (33 + 5 * cos(i)) * open + 3 * reach, 18 + 32 * attack);
      pts[4]!.set(3 + (25 + 6 * cos(i)) * open - 10 * step, 5 + (36 + 11 * sin(i)) * open + 8 * step, 25 + 33 * attack);
      fit.forEach(f => f());
    });
  }
  move((t,a,h) => {
    body.visible = h < .48;
    mouth.visible = h < .32;
    gaze.position.x = -1.7 + 1.3 * Math.tanh(sin(t * 1.8) * 5) - .8 * a;
    gaze.scale.x = 1 + .17 * sin(4*t) + .6 * a;
    echo.rotation.z = .15 * sin(t) - .1;
    ghost.opacity = .16 + .035 * sin(2*t) + .09*a;
    body.scale.x = 1.08;
    body.rotation.y -= a * .16;
    body.rotation.z += .05 * sin(t * 1.4) + .25 * a;
    mouth.rotation.z = .12 * sin(t);
    mouth.scale.setScalar(1.09 + .09 * sin(a * PI) - .15 * a);
  });
};

export const SCP_3125_FIGURES: Readonly<Record<string, Build>> = {
  scp_3125: part,
};
