import * as THREE from 'three';
import type { Build, Piece } from './kit.ts';
import { coat, cream, ink, navy, pool, sides, slate, steel, white } from './kit.ts';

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
      // The reach move sweeps from the spot. Close by contact even on the tallest rig's short lunge.
      const grasp = Math.min(1, attack / .57);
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
const spider: Build = ({ body, joint, move, turn }) => {
  turn(.13);
  const skin = porcelain();
  const thorax = joint(body);
  const abdomen = joint(thorax, 3, 3, -11);
  abdomen.ball(bone, 0, 0, -3, 14, 15, 19, -.28);
  abdomen.finish(skin);
  for (let i = -2; i <= 2; i++) {
    const a = .85 + i * .45;
    abdomen.ball(violet, 11.4 * sin(a), 12.3 * cos(a), 7, 1.8, 2.6, 2.3, -a);
  }
  const head = joint(thorax, -2, -1, 7);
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
    });
  }
  move((t,a,h) => {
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
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 320;
    const c = canvas.getContext('2d');
    if (c) {
      paint(c);
      const map = new THREE.CanvasTexture(canvas);
      map.colorSpace = THREE.SRGBColorSpace;
      screen.map = map;
    }
  }
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(w, h), screen);
  panel.position.z = z;
  p.add(panel);
}

// “on the terminal you see the claude code logo” (2026-12-21). Ruth's laptop on a steel desk, with a warm
// coral starburst beside the name and a cursor waiting for her.
const terminal: Build = ({ body, joint, move, turn }) => {
  turn(.14);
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
  const laptop = joint(body, -6, 3);
  laptop.box(ink, 0, 1.7, 1, 68, 3.5, 38);
  laptop.box(steel, 0, 3, 1, 68, 2.4, 38);
  laptop.box(slate, 0, 4.2, 11, 24, .45, 10);
  for (let j = 0; j < 5; j++) for (let i = -6; i <= 6; i++) {
    if (j === 4 && Math.abs(i) <= 2) continue;
    laptop.box(i === 6 && j === 3 ? warm : ink, i * 4.68, 4.6, j * 4 - 12, 4.16, 1, 3.25);
  }
  laptop.box(ink, 0, 4.6, 4, 23, 1, 3.25);
  laptop.box(pool, 29, 2, 20.3, 4, .7, .4);
  const lid = joint(laptop, 0, 26, -17);
  lid.box(steel, 0, 0, -1, 68, 46, 3.4);
  lid.box(ink, 0, 0, 0, 67, 45, 3);
  lettering(lid, 63, 40, 1.6, c => {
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
    c.font = 'bold 26px monospace';
    c.fillStyle = '#fa9568';
    c.fillText('> containment', 22, 143);
    c.fillStyle = '#c1ece4';
    c.fillText('  inspecting SCP-3125', 22, 184);
    c.fillText('  tracing pattern', 22, 223);
    c.fillStyle = '#fff6de';
    c.fillText('>', 22, 284);
  });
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
  const mug = joint(body, 35, 3, 8);
  mug.shape(enamel, new THREE.CylinderGeometry(5.6, 5, 12, 24), 0, 6, 0);
  mug.ring(cream, 0, 12, 0, 5.25, .55, PI/2);
  mug.ring(enamel, 5.6, 7, 0, 3.7, 1.28);
  mug.ball(0x6d322a, 0, 12.1, 0, 4.93, .24, 4.93);
  mug.cord(cream, .2, [-.4,12.5,4], [1.4,12.8,5], [2.5,7,5.6]);
  mug.box(cream, 2.5, 6, 5.5, 3, 3.5, .42, -.2);
  move(t => {
    body.rotation.x = .34;
    lid.rotation.x = -.23;
    cursor.visible = t % .8 < .47;
    light.opacity = .28 + (cursor.visible ? .08 : 0);
  });
};

// “The final boss is SCP 3125; he's optional (you can choose whether or not to enter the containment area). He's
// significantly harder” (2026-12-21). The door to the room swings loose, with a warning stuck to the steel.
const door: Build = ({ body, joint, move, turn }) => {
  turn(.18);
  const frost = coat(0xb7f0ff, .12, .52);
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
  const leaf = joint(body, 25, -1.7, 8);
  for (let i = 0; i < 5; i++) {
    const mote = joint(body, 0, 0, 10);
    mote.ball(frost, 0, 0, 0, .52);
    move(t => {
      const progress = (i/5 + .19*t) % 1;
      mote.position.set(-23 - 7 * sin(PI * progress) - 4 * sin(i), -39 + 78 * progress, 10);
      mote.scale.setScalar(1.8 * sin(PI * progress));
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
  const sign = joint(leaf, -24, 16, -4.6);
  sign.rotation.set(0, PI, -.12);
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
  move(t => {
    body.rotation.x = .21;
    radiance.opacity = .85 + .13 * cos(t*3);
    leaf.rotation.y = 2.49 + .15*cos(t*1.34);
  });
};

export const SCP_3125_FIGURES: Readonly<Record<string, Build>> = {
  scp_3125: part, a3_portal: portal, a3_spider: spider, a3_terminal: terminal, a3_door: door,
};
