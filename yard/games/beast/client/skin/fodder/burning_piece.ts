import * as THREE from 'three';
import type { Build, Piece } from '../kit.ts';
import { Bend } from '../big/bend.ts';
import { V, mix, step } from '../big/forge.ts';
import { type Heat, JOINTS as J, Ribbon, flames, ribbons, sheet, smokes, splitOff } from '../big/scp_457.ts';
import { Steps } from './gate_steps.ts';
import { onHim } from './throws.ts';

const { sin, cos, max, min, abs, PI } = Math;

/** How long the flame he throws is on its way, in seconds: it leaves his palm as the stage has him set out for the blow, and that lands so long after (`ACT_LEAD`, less what a frame may miss of it). */
const FLIES = .08;

// The same man, standing clear of the furnace. The fire is all on him.
export const burningPiece: Build = kit => {
  const { body, mood, who } = kit;
  kit.turn(.48 + .1 * who);
  const heat: Heat = { fire: { value: new THREE.Vector4() }, clock_: { value: 0 } };
  const { hips, chest, neck, head, lids, arms, legs, hair, tie, tails } = splitOff(kit, heat);
  kit.face(head as unknown as Piece);
  kit.reaches(-94);
  const shoulders = J.shoulder.map(p => p.clone().sub(J.chest)), sockets = J.hip.map(p => p.clone().sub(J.hips));
  const sleeves = arms.map((bones, n) => new Bend(bones, { hip: J.shoulder[n]!, knee: J.elbow[n]!, ankle: J.wrist[n]! }));
  const strides = legs.map((bones, n) => new Bend(bones, { hip: J.hip[n]!, knee: J.knee[n]!, ankle: J.ankle[n]! }));
  const from = V(), to = V(), out = V(), p = V(), matrix = new THREE.Matrix4();
  const move = new Steps();
  const tongues = flames(heat), threads = ribbons(heat);
  tongues.forceSinglePass = threads.forceSinglePass = true;
  const flame = (w: number, h: number, id: number, white: number) => {
    const mesh = new THREE.Mesh(sheet(w, h, id, white, 1.55 + .25 * sin(id), .6), tongues);
    mesh.renderOrder = 2;
    body.add(mesh);
    return mesh;
  };
  const crown = flame(38, 45, 1, .2), forelock = flame(24, 37, 2, .38);
  const fire = flame(49, 59, 9, .15), core = flame(28, 34, 11, .55);
  const streamers = [new Ribbon(threads, 22, 1, 1.05), new Ribbon(threads, 24, 2, 1.2)];
  body.add(streamers[0]!.mesh, streamers[1]!.mesh);
  const smoke = new THREE.Mesh(new THREE.PlaneGeometry(36, 99).translate(0, 49.5, 0), smokes(heat));
  smoke.renderOrder = 3;
  body.add(smoke);
  const sparks = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1), new THREE.MeshBasicMaterial({ color: 0xff842c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 16);
  sparks.frustumCulled = false;
  body.add(sparks);

  // The flame he throws goes its own way through the room, and not with him, who leans after it.
  const leaves = V(), lands = V(), at = V(), size = V(), turned = new THREE.Quaternion(), onward = V(0, 0, 1);
  let sent = false, unit = 1;
  for (const mesh of [fire, core]) {
    const withHim = mesh.updateMatrixWorld;
    mesh.updateMatrixWorld = function (force) {
      if (sent) this.matrixWorld.compose(at, turned, size.copy(this.scale).multiplyScalar(unit));
      else withHim.call(this, force);
    };
  }

  // The stage turns him once more after the stride when he runs off.
  const update = body.updateMatrix;
  body.updateMatrix = function () {
    update.call(this);
    const face = -this.rotation.y - (this.parent?.parent?.rotation.y ?? 0);
    crown.rotation.y = forelock.rotation.y = smoke.rotation.y = face;
    fire.rotation.y = core.rotation.y = face;
    streamers[0]!.mesh.rotation.y = streamers[1]!.mesh.rotation.y = face;
  };

  kit.move((time, attack, hit) => {
    const t = move.at(kit, time, attack, hit) + who * 1.83;
    const { cage, sleep, run, walk, phase, hurt, stroke } = move;
    const away = max(0, -mood.flees), free = (1 - cage) * (1 - sleep) * (1 - hurt) * (1 - run);
    const pitch = move.cast * free, ready = move.ready * free * (1 - pitch);
    const flare = max(pitch, away), low = max(.73 * cage, hurt), live = (1 - .76 * low) * (1 - sleep);
    const breath = sin(t * 1.7), drift = sin(t * .84), flicker = .08 * sin(t * 9.7) + .07 * sin(t * 13.3 + 2);
    heat.fire.value.set(.08 + .87 * flare + .16 * ready, 0, .13 + .87 * live, 0);
    heat.clock_.value = t % 600;
    threads.color.setRGB(.78 + .17 * flare, .16 + .21 * flare, .022 + .12 * flare);
    tongues.color.setRGB(1, .54 + .32 * flare, .26 + .41 * flare);

    // The hand behind his back comes free as he breaks into a run.
    const speed = max(run, walk * .7), swing = sin(phase) * speed, bend = .39 * run + .47 * hurt + .24 * pitch;
    hips.position.set(.9 * drift - 8 * pitch + 4 * ready, mix(97.6 - 18 * hurt - 5 * pitch - 2 * ready - 6 * speed + 5 * speed * abs(cos(phase)), 15, sleep), 5 * pitch - 4 * hurt - 10 * sleep);
    hips.rotation.set(.1 * run - .11 * sleep, .18 * swing - .14 * ready + .18 * pitch, .035 * pitch);
    chest.rotation.set(bend + .012 * breath + .52 * sleep, -.06 - .32 * swing - .27 * ready + .48 * pitch, -.12 * hurt - .11 * ready + .23 * pitch + .016 * drift);
    neck.rotation.set(.17 * hurt + .23 * sleep - .24 * bend, .15 * ready - .26 * pitch, .05 * ready - .12 * pitch);
    head.rotation.set(.045 + .03 * sin(t * .92) + .24 * ready - .16 * pitch + .35 * sleep, -.34 + .09 * sin(t * .63) + .19 * run - .24 * pitch + .18 * ready, -.04 * drift - .1 * pitch);
    lids.rotation.x = -.82 + .95 * max(0, sin(t * .71 + 1)) ** 240 + .45 * hurt + 1.15 * sleep;
    hips.updateMatrix(); chest.updateMatrix();
    matrix.multiplyMatrices(hips.matrix, chest.matrix);
    for (let n = 0; n < 2; n++) {
      const side = n ? 1 : -1, ahead = -side * swing, up = max(0, -side * cos(phase)) * speed;
      from.copy(sockets[n]!).applyMatrix4(hips.matrix);
      const toe = .91 * max(0, -ahead) + .28 * up;
      to.set(side * (9.6 + 3 * who + 4 * ready + 4 * pitch - 2 * cage), 8 * cos(toe) + 11 * sin(toe) + 24 * up, -side * (6 + 9 * pitch + 6 * ready) + 39 * ahead);
      to.lerp(p.set(side * 14, 8, 38 - n * 6), sleep);
      strides[n]!.lay(from, to, 0, out.set(side * (.16 + .46 * sleep + .35 * hurt), .9 * sleep, .85));
      legs[n]![2].rotation.x = toe;
    }
    from.copy(shoulders[1]!).applyMatrix4(matrix);
    to.set(7, -19, -16).applyMatrix4(matrix);
    to.lerp(p.copy(from).add(out.set(9, -26 + 15 * swing, 31 * swing + 15)), run);
    to.lerp(p.set(11, 41, 43), sleep);
    sleeves[1]!.lay(from, to, 1, out.set(1.2 - .49 * run, -.4, -.83 + sleep - 1.4 * run));
    from.copy(shoulders[0]!).applyMatrix4(matrix);
    to.set(-30 - 6 * who, 117 + 2 * breath - 6 * who, 32 + 2 * drift);
    to.lerp(p.set(-38 - 7 * who, 151 + 2 * breath - 10 * who, 22), ready);
    to.lerp(p.set(-71, 130, 44), pitch);
    to.lerp(p.set(-21, 93, 39), hurt);
    to.lerp(p.set(-23, 93 + 2 * breath, 17), cage);
    to.lerp(p.copy(from).add(out.set(-8, -26 - 15 * swing, 15 - 31 * swing)), run);
    to.lerp(p.set(-12, 42, 45), sleep);
    sleeves[0]!.lay(from, to, 1, out.set(-.55, -1.65 + .85 * run, -.84 - 1.17 * run));
    const palm = arms[0]![2];
    palm.rotation.set(-1.42 - .23 * ready - .13 * pitch + .82 * cage + .85 * sleep, -.35 - .42 * pitch, .08, 'YXZ');
    palm.quaternion.slerp(arms[0]![1].quaternion, run);

    // The tips follow the draught after the roots. The tie falls back to his shirt in sleep.
    hair.scale.set(1, .18 + (.56 + .38 * flare + flicker) * live, 1);
    hair.rotation.set(-.96 * run - .7 * sleep, 0, .08 * sin(t * 3.8) - .38 * hurt);
    for (let n = 0; n < tails.length; n++) {
      const chain = tails[n]!;
      for (let k = 0; k < chain.length; k++) {
        const lag = t * (3.5 + .4 * n) - k * .85 + n * 1.7;
        chain[k]!.rotation.set((k === 0 ? -1.12 * run - 1.67 * sleep - .39 * hurt : .05 * k * sin(lag * .8) * live), 0,
          (.05 + .04 * k) * sin(lag) * live - .12 * pitch + (k === 0 ? (n < 2 ? 1 : -1) * .13 - .31 * hurt : 0));
      }
      chain[0]!.scale.set(.96, .27 + live * (.6 + .24 * flare), 1);
    }
    for (let k = 0; k < tie.length; k++) tie[k]!.rotation.set((k === 0 ? 2.49 * sleep : 0) - .4 * run + .06 * sin(t * 3.9 - k), 0, (.08 + .07 * k) * sin(t * 3.3 - k * .9) * live);
    tie[1]!.scale.y = .72 + .28 * flare + .11 * sleep;
    const wind = mood.across === 0 ? mood.flees : -run;
    neck.updateMatrix(); head.updateMatrix();
    p.set(0, 18, -1).applyMatrix4(head.matrix).applyMatrix4(neck.matrix).applyMatrix4(matrix);
    smoke.position.copy(p);
    smoke.visible = sleep > .54;
    smoke.scale.setScalar(step(.54, 1, sleep));
    crown.position.copy(p); forelock.position.copy(p);
    forelock.position.z += 4;
    crown.rotation.set(0, 0, sin(t * 3.5) * .08 - wind * 1.12 - .86 * hurt, 'YXZ');
    forelock.rotation.copy(crown.rotation);
    crown.scale.set(.87 + .24 * flare, (.85 + .51 * flare + flicker + .18 * run) * live, 1);
    forelock.scale.copy(crown.scale);
    crown.visible = forelock.visible = live > .03;

    // Two ribbons use the furnace's shader, with the width across the view even in profile.
    for (let n = 0; n < 2; n++) {
      const mesh = streamers[n]!.mesh, points = mesh.geometry.getAttribute('position'), rows = points.count / 2 - 1;
      mesh.visible = live > .02;
      p.set(n ? 10 : -11, 6, -9).applyMatrix4(hips.matrix);
      mesh.position.copy(p);
      for (let k = 0; k <= rows; k++) {
        const v = 1 - k / rows, wave = t * (2.8 + .33 * n) - v * 5.1 + 2 * n;
        const out = (n ? 1 : -1) * (16 + 5 * flare) * sin(v * 2.21);
        const x = out + v * (6 * sin(wave) + 2.7 * sin(wave * 2.2)) + (76 * wind + 25 * hurt) * v * v;
        const y = (87 + 32 * flare + 6 * sin(t * 4 + n) - 33 * run) * v * (.23 + .77 * live);
        const w = (6 + 7 * sin(v * PI) + 4 * flare) * live;
        const dx = w * (1 - .46 * v * run), dy = w * v * wind;
        points.setXYZ(k * 2, x - dx, y + dy, -5); points.setXYZ(k * 2 + 1, x + dx, y - dy, -5);
      }
      points.needsUpdate = true;
    }

    // A coal grows on the open palm. Thrown, it is on the Beast as the blow lands, its wake pointing back at the hand, and breaks open
    // on him. The palm is empty until there is another. (Filmed, 2026-12-26: it left the hand after the hit, and never got there.)
    p.set(0, -11, 4).applyQuaternion(palm.quaternion).add(to);
    if (stroke === 0 && onHim(body, lands)) {
      leaves.copy(body.localToWorld(at.copy(p)));
      unit = size.setFromMatrixScale(body.matrixWorld).y;
      sent = true;
    }
    if (stroke > FLIES + .24 || t === 0) sent = false;
    const over = sent ? min(1, stroke / FLIES) : 0, opens = sent ? step(FLIES, FLIES + .05, stroke) : 0;
    const flying = sent ? 1 - opens : step(.55, .98, pitch);
    const lit = sent ? 1 - step(FLIES + .11, FLIES + .23, stroke) : max(ready, step(0, .56, pitch)) * step(.4, .55, stroke);
    at.lerpVectors(leaves, lands, over).y += .3 * leaves.distanceTo(lands) * over * (1 - over) - 22 * unit * opens;
    turned.setFromAxisAngle(onward, -1.34 * flying);
    p.x -= 31 * flying; p.z += 17 * flying;
    fire.position.copy(p); core.position.copy(p);
    fire.rotation.set(0, 0, -1.34 * flying + .1 * drift, 'YXZ');
    core.rotation.copy(fire.rotation);
    fire.scale.setScalar(lit * (.92 + flicker + .26 * pitch) * (1 + opens));
    fire.scale.y *= 1 + 5.6 * over * (1 - over);
    core.scale.copy(fire.scale);
    fire.visible = core.visible = lit > .01;
    sparks.visible = live > .25;
    for (let k = 0; k < sparks.count; k++) {
      const age = (t * (.48 + .26 * sin(5 * k)) + k * .618) % 1, cast = k < 5;
      const r = (cast ? sent ? 0 : lit : live) * (.74 + .64 * flare) * sin(PI * age);
      matrix.makeScale(r, r * 1.86, r);
      if (cast) matrix.setPosition(p.x + 11 * sin(k * 2) + flying * age * 24, p.y + age * 34 - 6, p.z + 8);
      else {
        const side = sin(k * 5), trailing = age * (76 + 18 * side);
        matrix.setPosition(31 * side + 5 * sin(7 * age + k),
          hips.position.y + 15 + (91 - 33 * run + 22 * flare) * age * live,
          -10 - run * trailing);
      }
      sparks.setMatrixAt(k, matrix);
    }
    sparks.instanceMatrix.needsUpdate = true;
  });
};
