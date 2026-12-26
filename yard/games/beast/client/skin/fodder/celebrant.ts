import * as THREE from 'three';
import type { Build, Piece } from '../kit.ts';
import { Bend } from '../big/bend.ts';
import { TAU, V, mix, step } from '../big/forge.ts';
import { BAIL, REACH } from './celebrant_metal.ts';
import { Steps } from './gate_steps.ts';
import { robed } from './vestment.ts';

const { abs, max, min, sin, cos, PI } = Math;

// The leader at the seventh door. He never interrupts the rite, even in the cage.
export const celebrant: Build = kit => {
  const { who, body, mood } = kit, move = new Steps();
  kit.turn(.48 + .08 * who);
  kit.reaches(-62);
  const { hips, chest, head, waist, knees, hem, arms, legs, can, bow } = robed(kit);
  kit.face(head as unknown as Piece);
  const bend = (bones: readonly [THREE.Bone, THREE.Bone, THREE.Bone]) => new Bend(bones, { hip: bones[0].position, knee: bones[1].position, ankle: bones[2].position });
  const sleeves = arms.map(bend), trousers = legs.map(bend), right = arms[0]![2], left = arms[1]![2];
  const from = V(), to = V(), pole = V(), at = V(), ball = V(), hand = V(), matrix = new THREE.Matrix4();
  const water = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: 0x9ae7f7, roughness: .12, emissive: 0x32648a }), 23);
  water.frustumCulled = false;
  body.add(water);
  const drop = (x: number, y: number, z: number, r: number, dx: number, dy: number) => {
    if (r < .04 || y < 0) return;
    matrix.makeRotationZ(Math.atan2(-dx, dy)).scale(at.set(r, r * (1.2 + Math.hypot(dx, dy)), r)).setPosition(x, y, z);
    water.setMatrixAt(water.count++, matrix);
  };

  kit.move((time, attack, hit) => {
    const t = move.at(kit, time, attack, hit) + 2.45 * who;
    const { run, walk, phase, sleep, cage, hurt, since } = move;
    const free = (1 - sleep) * (1 - run) * (1 - hurt), still = free * (1 - cage);
    const blow = step(.12, .87, attack) * still, ready = move.ready * still * (1 - blow);
    const incage = cage * free, beat = (t + .8) % 2.16;
    const flick = step(.36, .46, beat) * (1 - step(.58, .95, beat));
    const breath = sin(1.72 * t), sway = sin(.85 * t + .22), shift = sin(.64 * t);
    const lap = t % 7.8, idle = still * (1 - move.ready) * (1 - step(0, .2, attack));
    const gather = idle * step(1.69, 2.84, lap) * (1 - step(4.08, 5.3, lap));
    const dip = idle * step(2.86, 3.26, lap) * (1 - step(3.6, 4.01, lap));
    const speed = max(run, .67 * walk), swing = sin(phase) * speed;
    const rise = 2.9 * abs(cos(phase)) * speed;
    hips.position.set(1.1 * shift + 2 * ready - 3.4 * blow, mix(51 - 3.5 * hurt - 1.7 * blow - 3 * speed + rise, 9, sleep), 2 * blow - 8 * sleep);
    hips.rotation.set(.075 * run, .16 * swing - .09 * ready + .11 * blow, .012 * sway);
    chest.rotation.set(.023 + .013 * breath + .12 * gather + .26 * run + .25 * blow - .17 * hurt + .24 * sleep,
      -.18 * ready + .35 * blow - .32 * swing, -.08 * ready + .14 * blow - .11 * hurt);
    head.rotation.set(.047 + .018 * breath + .34 * gather + .24 * hurt + .39 * sleep - .16 * blow - .13 * run,
      -.22 + .13 * sin(t * .73) + .57 * gather + .17 * ready - .32 * blow + .11 * incage, .027 * sway + .08 * hurt + .09 * sleep, 'YXZ');

    hips.updateMatrix(); chest.updateMatrix();
    matrix.multiplyMatrices(hips.matrix, chest.matrix);
    for (let n = 0; n < 2; n++) {
      const s = n ? 1 : -1, ahead = -s * swing, up = max(0, -s * cos(phase)) * speed, foot = legs[n]![2];
      from.set(5.8 * s, -2, 0).applyMatrix4(hips.matrix);
      const toe = .9 * max(0, -ahead);
      to.set(s * (7.3 + .86 * who + 1.5 * ready + 1.6 * blow - 2 * run), 5.2 * cos(toe) + 11.7 * sin(toe) + 14 * up, -s * (3.7 + 3 * ready + 6 * blow) + 20 * ahead);
      to.lerp(at.set(9.7 * s, 5.2, 28 - 2 * n), sleep);
      trousers[n]!.lay(from, to, 0, pole.set(.14 * s + .09 * s * sleep, 1.7 * sleep, 1));
      foot.rotation.set(toe, s * (.29 + .16 * sleep - .18 * run), 0, 'YXZ');
    }

    // The front of the skirt rides on the leading knee. The back drags,
    // and the handful on his right lifts higher than the rest.
    for (let k = 0; k < hem.length; k++) {
      const a = TAU * k / hem.length, s = sin(a), c = cos(a), front = step(-.36, .84, c), back = step(.1, -.8, c);
      const leading = max(0, -.78 * s * swing + .31 * speed);
      const fold = run * max(0, -.56 * s + .83 * c) ** 5;
      const belt = waist[k]!, knee = knees[k]!, edge = hem[k]!;
      const draw = speed * 12 + 8 * leading + 6 * blow + 6 * hurt;
      belt.position.copy(hips.position).lerp(at.set(0, 10 + 15 * front, -6), sleep);
      belt.position.z += front * speed * 5;
      belt.scale.set(1 + .33 * sleep, 1 - sleep * .6, 1 + sleep * .38);
      knee.position.set(.55 * shift - 1.4 * blow, mix(30 + 10 * fold + 4 * front * speed - 2 * hurt, 5 + 17 * front, sleep), mix(front * draw - back * speed * 5, 1 + 6 * front, sleep));
      knee.scale.set(1 + .31 * sleep + .11 * speed, 1 - .78 * sleep - .4 * fold, 1 + .21 * sleep);
      edge.position.set(.5 * sin(.84 * t - .5 + s) - 1.7 * fold, mix(7 + 14 * fold + 9 * speed * front + 3 * leading + 6 * speed, 3 + 4 * front, sleep),
        mix(front * (draw + 1) - back * (11 * speed + 4 * blow) - speed * 3 + .53 * sway, 6 + 8 * c, sleep));
      edge.scale.set(1 + .13 * run + .29 * sleep - .21 * fold, 1 - .59 * sleep - .42 * fold, 1);
    }

    // The bail pivots on the two ears. He tips it away to clear the ball.
    can.position.set(21 + who + .59 * sway + 3 * ready + 3 * blow, 43 + who * 2 + .52 * breath + 2 * ready, 14 + .58 * shift - 4 * ready);
    can.position.lerp(at.set(4.7, 50, 21.8), gather);
    can.position.lerp(at.set(15, 45, 17), incage);
    can.position.lerp(at.set(0, 56, 20), hurt);
    can.position.lerp(at.set(23, 46 + 2 * cos(phase), 4 - 8 * swing), run);
    can.position.lerp(at.set(0, 32, 25), sleep);
    can.rotation.set(.18 + .047 * shift + .13 * hurt + .18 * swing, .32 - .33 * gather, .043 * sway + .14 * blow + .32 * hurt + .15 * swing, 'YXZ');
    bow.rotation.x = .58 * gather - .11 * swing - .09 * hurt + 1.01 * sleep;
    hand.set(2.83 * hurt + 4.56 * sleep, BAIL - .24 - .84 * sleep, 0).applyQuaternion(bow.quaternion).applyQuaternion(can.quaternion).add(can.position);
    left.quaternion.copy(can.quaternion).multiply(bow.quaternion);
    left.rotateZ(-PI / 2);
    from.set(12.4, 15, 0).applyMatrix4(matrix);
    to.set(0, -1, -3.78).applyQuaternion(left.quaternion).add(hand);
    sleeves[1]!.lay(from, to, 0, pole.set(2.25, -2, -.76));
    left.position.copy(hand);
    left.quaternion.copy(can.quaternion).multiply(bow.quaternion);
    left.rotateZ(-PI / 2);

    hand.set(-17.5 + 1.05 * shift, 61 + 1.2 * breath + 2 * who, 21 + sway);
    hand.lerp(at.set(-7, 76 - 12 * dip, 16.6), gather);
    hand.lerp(at.set(-22, 85 + breath, 11), ready);
    hand.lerp(at.set(-33, 73, 29), blow);
    hand.lerp(at.set(-16.3, 64 - 3 * flick, 22 + 4 * flick), incage);
    hand.lerp(at.set(-3.1, BAIL - .5, 0).applyQuaternion(bow.quaternion).applyQuaternion(can.quaternion).add(can.position), hurt);
    hand.lerp(at.set(-9.5, 41 + rise, 23 + 3 * swing), run);
    hand.lerp(at.set(-9.4, 30, 22), sleep);
    let pitch = .27 + .044 * sway, tilt = .39 + .05 * breath + who * .16;
    pitch = mix(pitch, 2.84, gather); tilt = mix(tilt, -.59, gather);
    pitch = mix(pitch, -1, ready); tilt = mix(tilt, .22, ready);
    pitch = mix(pitch, 1.82, blow); tilt = mix(tilt, .87, blow);
    pitch = mix(pitch, .83 + .74 * flick, incage); tilt = mix(tilt, .65 + .42 * flick, incage);
    pitch = mix(pitch, -.17, hurt); tilt = mix(tilt, .98, hurt);
    pitch = mix(pitch, 1.19, run); tilt = mix(tilt, .44, run);
    pitch = mix(pitch, .31, sleep); tilt = mix(tilt, 1.65, sleep);
    right.rotation.set(pitch, 0, tilt);
    from.set(-12.4, 15, 0).applyMatrix4(matrix);
    to.set(0, -.87, -3.76).applyQuaternion(right.quaternion).add(hand);
    sleeves[0]!.lay(from, to, 0, pole.set(-1.64, -.95 + ready, -.55 + 1.43 * gather));
    right.position.copy(hand);
    right.rotation.set(pitch, 0, tilt);
    ball.set(0, REACH, 0).applyQuaternion(right.quaternion).add(hand);

    water.count = 0;
    // Separate the drops in time as well as in space.
    const cast = max(blow, flick * incage);
    if (cast > .15) {
      const reach = blow + .54 * incage;
      for (let k = 0; k < 12; k++) {
        const u = k / 12, age = max(0, cast - .33 + min(.5, since) * blow + .31 * sin(k * 5.2));
        const dist = 4 + age * (10 + u * 26) * reach, arc = (8 * sin(k * 3.91) + 4) * age - 8 * age * age;
        drop(ball.x - .88 * dist, ball.y + arc, ball.z + .48 * dist + sin(k) * 3, (.52 + .34 * sin(k * 7.7)) * cast, -1.1, arc / 12);
      }
    }
    for (let k = 0; k < 3; k++) {
      const u = (lap - 3.98 - .16 * k) / .64;
      if (u >= 0 && u < 1) drop(ball.x + .87 * k, ball.y - 3.7 - 48 * u * u, ball.z, (.78 - .13 * k) * idle * (1 - u * u), 0, u * 1.9);
    }
    if (hurt > 0) for (let k = 0; k < 8; k++) {
      const w = sin(k * 5);
      from.set(-7.2 * cos(k * .28), 0, 7.3 * sin(k * .28)).applyQuaternion(can.quaternion).add(can.position);
      drop(from.x - hurt * (4 + k), from.y + (5 + 4 * w) * hurt - 15 * (1 - hurt), from.z + hurt * (6 + 2 * w), (.7 + .4 * w) * hurt, -.45, w);
    }
    water.visible = water.count > 0;
    water.instanceMatrix.needsUpdate = true;
  });
};
