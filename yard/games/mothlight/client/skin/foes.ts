import * as THREE from "three";

type Finish = [color: string, metal: number, roughness: number, glow: number];
type Knot = [x: number, y: number, z: number, radius: number];
type Motion = (time: number, attack: number, hit: number) => void;
const { sin, cos, PI } = Math;
const sides = [-1, 1];
const ink: Finish = ['#0b0a21', .18, .34, 0];
const gold: Finish = ['#ffbd60', .67, .28, .16];
const bronze: Finish = ['#a15133', .55, .4, .06];
const ivory: Finish = ['#fff3d4', .12, .35, .14];
const fire: Finish = ['#fff4ac', .08, .2, 1.35];
const pearl: Finish = ['#392659', .58, .15, .04];

function enamel() {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true });
  const pulse = { value: 1 }, flash = { value: 0 };
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, { pulse, flash });
    shader.vertexShader = `attribute vec3 finish; varying vec3 coating;\n${shader.vertexShader}`
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ncoating = finish;');
    shader.fragmentShader = `varying vec3 coating; uniform float pulse, flash;\n${shader.fragmentShader}`
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = coating.y;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = coating.x;')
      .replace('#include <opaque_fragment>', `
        float rim = pow(1.0 - saturate(dot(normal, geometryViewDir)), 3.0);
        outgoingLight += vColor.rgb * (0.08 + coating.z * pulse);
        outgoingLight += rim * vec3(0.18, 0.49, 0.85) * (0.56 + 0.44 * normal.y);
        outgoingLight = mix(outgoingLight, vec3(1.9, 0.63, 0.45) + 0.32 * outgoingLight, flash);
        #include <opaque_fragment>`);
  };
  return { material, pulse, flash };
}

class Part extends THREE.Group {
  private positions: number[] = [];
  private normals: number[] = [];
  private colors: number[] = [];
  private finishes: number[] = [];
  private indices: number[] = [];

  private addShape(shape: THREE.BufferGeometry, [hex, metal, rough, glow]: Finish) {
    const position = shape.getAttribute('position'), normal = shape.getAttribute('normal');
    const color = new THREE.Color(hex);
    const offset = this.positions.length / 3;
    for (let vertex = 0; vertex < position.count; vertex++) {
      this.positions.push(position.getX(vertex), position.getY(vertex), position.getZ(vertex));
      this.normals.push(normal.getX(vertex), normal.getY(vertex), normal.getZ(vertex));
      this.colors.push(color.r, color.g, color.b);
      this.finishes.push(metal, rough, glow);
    }
    for (const index of shape.index!.array) this.indices.push(offset + index);
    shape.dispose();
  }

  bake(material: THREE.Material) {
    const geometry = new THREE.BufferGeometry();
    geometry.setIndex(this.indices);
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.setAttribute('finish', new THREE.Float32BufferAttribute(this.finishes, 3));
    this.add(new THREE.Mesh(geometry, material));
    this.indices = []; this.positions = []; this.normals = []; this.colors = []; this.finishes = [];
  }

  oval(paint: Finish, left: number, up: number, depth: number, width: number, height = width, thick = width, tilt = 0) {
    const steps = width > 12 ? 32 : width > 3 ? 18 : 10;
    this.addShape(new THREE.SphereGeometry(1, steps, steps / 2 + 1)
      .scale(width, height, thick).rotateZ(tilt).translate(left, up, depth), paint);
  }

  ring(paint: Finish, left: number, up: number, depth: number, radius: number, wire: number, flat = false) {
    this.addShape(new THREE.TorusGeometry(radius, wire, 8, radius > 12 ? 56 : 24)
      .rotateX(flat ? PI / 2 : 0).translate(left, up, depth), paint);
  }

  vessel(paint: Finish, left: number, up: number, depth: number, profile: [number, number][]) {
    this.addShape(new THREE.LatheGeometry(profile.map(point => new THREE.Vector2(...point)), 40)
      .translate(left, up, depth), paint);
  }

  plume(paint: Finish, thickness: number, ...knots: Knot[]) {
    const path = new THREE.CatmullRomCurve3(knots.map(([left, up, depth]) => new THREE.Vector3(left, up, depth)));
    const points: THREE.Vector3[] = [], indices: number[] = [];
    const steps = (knots.length - 1) * 5, facets = 10;
    for (let row = 0; row <= steps; row++) {
      const fraction = row / steps;
      const center = path.getPoint(fraction), tangent = path.getTangent(fraction);
      const across = new THREE.Vector3(-tangent.y, tangent.x, 0).normalize();
      const front = tangent.cross(across);
      const span = Math.min(knots.length - 2, Math.floor(row / 5));
      const radius = Math.max(.035, THREE.MathUtils.lerp(knots[span]![3], knots[span + 1]![3], row / 5 - span));
      for (let step = 0; step < facets; step++) {
        const angle = step * PI * 2 / facets;
        const current = points.length, next = step === facets - 1 ? current - step : current + 1;
        points.push(center.clone().addScaledVector(across, radius * cos(angle))
          .addScaledVector(front, thickness * radius * sin(angle)));
        if (row) indices.push(current - facets, next - facets, current, current, next - facets, next);
      }
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    this.addShape(geometry, paint);
  }

  star(left: number, up: number, depth: number, size: number, paint = fire) {
    this.oval(paint, left, up, depth, size * .28);
    for (const side of sides) {
      this.plume(paint, .5, [left, up, depth, size * .24], [left, up + size * side, depth, 0]);
      this.plume(paint, .5, [left, up, depth, size * .2], [left + size * .72 * side, up, depth, 0]);
    }
  }
}

export function makeFoe(key: string): { root: THREE.Group; animate: Motion } {
  const match = /moth_([123])_(crab|jelly|gull|ray|boss)$/.exec(key);
  const act = Number(match?.[1] ?? 1), kind = match?.[2] ?? 'crab';
  const shell: Finish = [act === 1 ? '#de5441' : act === 2 ? '#338ec4' : '#6a3ba6', .28, .29, .08];
  const dark: Finish = [act === 1 ? '#15364a' : act === 2 ? '#192d64' : '#211639', .32, .37, .05];
  const light: Finish = [act === 1 ? '#4affdf' : act === 2 ? '#78eeff' : '#ff75bc', .08, .23, 1.05];
  const silk: Finish = [act === 1 ? '#6ccdbf' : act === 2 ? '#9bbdff' : '#c291ef', .22, .32, .12];
  const root = new THREE.Group(), rig = new THREE.Group(), body = new Part();
  root.name = key;
  root.add(rig); rig.add(body);
  const { material, pulse, flash } = enamel();
  const motions: Motion[] = [];
  const parts = [body];
  function joint(parent: Part, left: number, up: number, depth: number) {
    const part = new Part();
    parts.push(part);
    part.position.set(left, up, depth);
    parent.add(part);
    return part;
  }
  function gaze(parent: Part, up: number, depth: number, gap: number, size: number) {
    const eyes = joint(parent, 0, up, depth);
    for (const side of sides) {
      const left = side * gap;
      parent.oval(ink, left, up, depth, size * 1.48, size * .93, 2.4, side * .32);
      eyes.oval(light, left, 0, 2, size, size * .56, 1.5, side * .32);
      eyes.oval(ink, left - size * .22, 0, 3.45, size * .19, size * .49, .65);
      eyes.oval(fire, left - size * .32, size * .23, 4.1, .76);
      parent.oval(gold, left, up + size * .74, depth + 2, size * 1.44, .85, 1, side * .36);
    }
    motions.push((time, attack, hit) => {
      eyes.scale.y = (1 - .89 * Math.max(0, sin(time * 1.48 + gap)) ** 180 * (1 - attack)) * (1 - .92 * hit) + .22 * attack;
    });
  }
  function chime(parent: Part, left: number, up: number, depth: number, size: number) {
    parent.vessel(gold, left, up, depth, [[0, -.45], [1, -.45], [.98, -.26], [.74, -.06], [.6, .68], [.4, .92], [0, 1]]
      .map(([radius, height]) => [radius! * size, height! * size]));
    parent.oval(light, left, up - size * .63, depth, size * .34);
    parent.ring(bronze, left, up - size * .18, depth, size * .86, size * .08, true);
    parent.oval(ink, left, up + size * .2, depth + size * .69, size * .11, size * .31, .25);
  }
  function halo(parent: Part, up: number, depth: number, radius: number, count: number) {
    const dial = joint(parent, 0, up, depth);
    dial.ring(gold, 0, 0, 0, radius, .94);
    dial.ring(light, 0, 0, 0, radius - 2, .38);
    for (let index = 0; index < count; index++) {
      const angle = index * 2 * PI / count;
      const length = index % 2 ? 3 : 6;
      dial.oval(index % 2 ? gold : fire, sin(angle) * radius, cos(angle) * radius, .3, 1, length, 1, -angle);
    }
    motions.push((time, attack) => { dial.rotation.z = time * .11 + attack * .35; });
  }

  if (kind === 'crab') {
    body.oval(dark, 0, -12, 0, 34, 23, 22);
    body.oval(shell, 0, -4, 0, 37, 22, 24);
    body.oval(ink, 0, -8, 14, 29, 14, 11);
    gaze(body, -6, 24, 11, 8);
    for (const side of sides) {
      body.plume(gold, .7, [0, -17, 24, .4], [side * 9, -21, 22, 1.4], [side * 24, -14, 18, 0]);
      body.plume(shell, .65, [side * 19, -1, 6, 11], [side * 31, 4, 6, 7], [side * 38, 14, 5, 0]);
      for (let index = 0; index < 3; index++) {
        const reach = 55 - index * 7, depth = index * 9 - 9;
        body.plume(dark, .86, [side * 22, -14, depth, 5], [side * reach, -21 - index * 3, depth, 4], [side * (reach + 8), -38 - index * 3, depth, 0]);
        body.oval(gold, side * reach, -21 - index * 3, depth, 4.3);
        body.plume(gold, .6, [side * (reach + 5), -27 - index * 3, depth + 1, 1.3], [side * (reach + 8), -38 - index * 3, depth, 0]);
        body.oval(light, side * (26 + index * 2), -12 + index * 4, 17 - index, 1.5 - index * .26);
      }
      const arm = joint(body, side * 29, -11, 10);
      arm.plume(dark, 1, [0, 0, 0, 6], [side * 17, -3, 1, 6], [side * 20, 12, 3, 7]);
      arm.oval(gold, side * 20, 8, 3, 9, 4, 9);
      arm.oval(shell, side * 20, 18, 4, 13, 12, 9);
      arm.plume(shell, .83, [side * 24, 16, 4, 9], [side * 30, 29, 4, 7], [side * 26, 43, 4, 0]);
      arm.plume(ivory, .7, [side * 34, 25, 8, 0], [side * 33, 32, 9, 1.1], [side * 26, 43, 4, 0]);
      arm.oval(gold, side * 20, 17, 13, 3.5);
      arm.oval(light, side * 20, 17, 15, 2);
      const thumb = joint(arm, side * 15, 21, 5);
      thumb.plume(shell, 1, [0, 0, 0, 6], [-side * 5, 8, 0, 5], [-side * 4, 18, 0, 0]);
      motions.push((time, attack, hit) => {
        arm.rotation.z = side * (.1 + .09 * sin(time * 2 + side) + .54 * attack - .3 * hit);
        arm.rotation.x = .48 * attack;
        thumb.rotation.z = -side * (.14 + .1 * sin(time * 3) + .61 * attack);
      });
    }
    if (act === 1) {
      const cap = joint(body, 0, 13, 0);
      cap.rotation.z = .17;
      cap.vessel(gold, 0, 0, 0, [[0, 0], [24, 0], [21, 9], [18, 12], [0, 12]]);
      for (let index = 0; index < 24; index++) {
        const angle = index * PI / 12;
        cap.oval(bronze, sin(angle) * 22, 4, cos(angle) * 22, 1.8, 5, 2);
      }
      cap.ring(ivory, 0, 11, 0, 19, 1, true);
      cap.star(0, 6, 24, 7);
    } else if (act === 2) {
      for (let index = -2; index <= 2; index++) {
        const coral = joint(body, index * 10, 10 - index * index, index % 2 * 6);
        coral.rotation.z = -index * .31; coral.rotation.x = .5;
        coral.vessel(ivory, 0, 0, 0, [[10, -4], [7, 14], [5, 17], [4, 17], [3, 10]]);
        coral.oval(ink, 0, 16, 0, 4.6, 1.6, 4.6);
        coral.ring(light, 0, 17, 0, 4.6, .68, true);
      }
    } else {
      body.oval(pearl, 0, 24, 0, 18);
      body.ring(gold, 0, 24, 0, 18, 1.5);
      body.star(-6, 31, 16, 7, light);
      body.oval(ivory, -11, 26, 15, 1.6);
    }
  } else if (kind === 'jelly') {
    const bell = joint(body, 0, 0, 0);
    bell.vessel(act === 1 ? silk : shell, 0, 0, 0, [[0, 0], [35, 0], [34, 6], [29, 21], [23, 29], [14, 35], [0, 38]]);
    bell.oval(dark, 0, 1, 0, 35, 12, 35);
    bell.ring(gold, 0, 6, 0, 34, 1.7, true);
    for (let index = 0; index < 10; index++) {
      const angle = index * PI / 5;
      bell.plume(index % 2 ? light : ivory, 1, [0, 38, 0, .5], [sin(angle) * 21, 32, cos(angle) * 21, 1.1],
        [sin(angle) * 30, 21, cos(angle) * 30, .7], [sin(angle) * 34, 6, cos(angle) * 34, .3]);
      bell.oval(shell, sin(angle) * 31, 5, cos(angle) * 31, 6, 4, 5);
    }
    bell.oval(ink, 0, 20, 30, 8, 8, 3);
    bell.ring(gold, 0, 20, 32, 8, 1.3);
    bell.star(0, 20, 33, 7);
    gaze(bell, -1, 34, 10, 6);
    if (act === 1) {
      for (const side of sides) bell.oval(light, side * 10, 39, 0, 3, 5, 3, -side * .5);
    } else if (act === 2) bell.ring(gold, 0, 42, 0, 7, 2.4);
    else {
      bell.oval(fire, 0, 44, 0, 13, 13, 3);
      bell.oval(dark, 5, 47, 3, 11, 11, 3);
      bell.star(5, 48, 7, 5, light);
    }
    for (let index = -3; index <= 3; index++) {
      const strand = joint(body, index * 8, -3, 10 * cos(index * 3));
      const end = -52 + Math.abs(index) * 6;
      strand.plume(index % 2 ? silk : shell, .86, [0, 0, 0, 4], [5, end * .3, 1, 2.8], [-3, end * .7, 2, 1.5], [2, end, 1, .8]);
      if (act === 2 && index % 2 === 0) chime(strand, 2, end, 1, 4);
      else strand.oval(light, 2, end, 1, 1.9, 3.2, 2);
      motions.push((time, attack, hit) => {
        strand.rotation.z = index * .1 + .18 * sin(time * 2 + index) - .72 * attack + index * hit * .13;
        strand.scale.y = .95 + .05 * sin(time * 3 + index) - .24 * hit;
      });
    }
    motions.push((time, attack, hit) => {
      const squeeze = sin(time * 3) * .056 + attack * .18 - hit * .18;
      bell.scale.set(1 - squeeze, 1 + squeeze, 1 - squeeze);
    });
  } else if (kind === 'gull') {
    const feathers = act === 3 ? dark : ivory;
    body.oval(feathers, 0, -12, 0, 29, 17, 15, -.28);
    for (let index = 0; index < 4; index++) {
      body.plume(index % 2 ? dark : shell, .48, [8, -15, 0, 7], [30, -21 - index * 2, 0, 6], [57 - index * 5, -19 - index * 8, 0, 0]);
    }
    for (const side of sides) {
      const wing = joint(body, side * 10, -9, side * 10);
      for (let index = 0; index < 8; index++) {
        const reach = 38 + 3 * index - .45 * index ** 2;
        const high = 64 - 7 * index;
        const layer = index * .75;
        wing.plume(index % 2 ? dark : shell, .46, [0, 0, layer, 3], [17, high * .36, layer, 8], [reach - 8, high * .72, layer, 5], [reach, high, layer, 0]);
        wing.plume(index % 2 ? gold : silk, .5, [17, high * .36, layer + 4, 0], [reach - 8, high * .72, layer + 2.4, 1.3], [reach, high, layer, 0]);
      }
      for (let index = 0; index < 5; index++) {
        wing.oval(index % 2 ? silk : feathers, 8 + index * 3, 16 - index * 5, 7 + index, 5, 16 - index, 4, -.52 - index * .24);
      }
      wing.star(12, 6, 15, 6, light);
      motions.push((time, attack, hit) => {
        wing.rotation.z = -side * .21 + .19 * sin(time * 3.3) - .68 * attack + .21 * hit;
        wing.rotation.y = side * (-.32 + .22 * sin(time * 3.3));
      });
    }
    const head = joint(body, -19, -7, 11);
    const rise = act === 3 ? 23 : 12;
    head.plume(feathers, 1, [6, -6, 0, 12], [0, 5, 0, 10], [-7, rise, 0, 9]);
    head.oval(feathers, -8, rise, 0, 16, 13, 13);
    for (let index = 0; index < 3; index++) {
      head.plume(index === 1 ? gold : shell, .64, [-8, rise + 5, 1, 6], [4, rise + 8 - index * 3, 3, 4], [20 + index * 4, rise + 21 - index * 8, 1, 0]);
    }
    head.oval(ink, -11, rise + 1, 11, 10, 5, 3, .33);
    head.oval(light, -13, rise + 1, 14, 4.2);
    head.oval(ink, -14, rise + 1, 17, 1.9, 2.8, 1.5);
    head.star(-15, rise + 3, 18, 2.2);
    head.plume(gold, .6, [-20, rise + 3, 13, .3], [-10, rise + 6, 14, 1.2], [4, rise + 11, 9, 0]);
    const bill = act === 3 ? 52 : 41;
    head.plume(gold, 1, [-19, rise - 2, 4, 5], [-30, rise - 3, 5, 4], [-bill, rise - 8, 6, 0]);
    const jaw = joint(head, -19, rise - 6, 4);
    jaw.plume(bronze, 1, [0, 0, 0, 3], [19 - bill, -2, 2, 0]);
    head.oval(shell, 0, 0, 0, 14, 4, 13, .36);
    if (act === 1) {
      const loaf = joint(head, -34, rise - 14, 6);
      loaf.rotation.z = .43;
      loaf.oval(bronze, 0, 0, 0, 14, 8, 7);
      loaf.oval(gold, 0, 1, 1, 13, 7, 7);
      for (const offset of [-6, 0, 6]) loaf.oval(ivory, offset, 3, 7, 1, 4, 1, -.42);
    } else if (act === 2) chime(head, -5, -7, 13, 7);
    else head.star(-3, -3, 14, 8);
    motions.push((time, attack, hit) => {
      head.rotation.z = .06 * sin(time * 2) + .43 * attack - .38 * hit;
      jaw.rotation.z = .56 * attack;
    });
  } else if (kind === 'ray') {
    const tail = joint(body, 0, -13, -8);
    tail.plume(shell, 1, [0, 0, 0, 6], [9, -20, 0, 3], [34, -25, 0, 1.6], [43, -38, 0, 1], [36, -48, 0, 0]);
    tail.star(40, -44, 0, 5, light);
    motions.push((time, attack, hit) => { tail.rotation.z = .14 * sin(time * 2.5) + .47 * attack + .24 * hit; });
    if (act === 3) {
      halo(body, 14, -15, 29, 24);
      body.oval(fire, 0, 14, -13, 26, 26, 2);
      body.oval(ink, 3, 10, -10, 25, 25, 2);
    }
    for (const side of sides) {
      const fin = joint(body, side * 12, 0, -4);
      fin.plume(dark, .37, [0, 0, 0, 15], [side * 25, 5, 0, 23], [side * 43, 20, 0, 13], [side * 55, 51, 0, 0]);
      for (let index = 0; index < 5; index++) {
        const spread = 53 - index * 5, high = 44 - index * 14;
        fin.plume(index % 2 ? dark : act === 1 ? silk : shell, .48, [0, 0, 4, 8],
          [side * 23, high * .28, 6, 8], [side * (spread - 4), high * .71, 4, 5], [side * spread, high, 1, 0]);
        fin.oval(light, side * (spread - 7), high * .66, 8, 1.25);
      }
      if (act === 2) {
        for (let index = 0; index < 4; index++) {
          const left = side * (18 + 7 * index), high = 12 + index * 6;
          fin.vessel(gold, left, 0, 11, [[0, -7], [2.6, -6], [2.6, high], [3.3, high + 1], [3.3, high + 3], [0, high + 3]]);
          fin.oval(ink, left, high - 1, 13.5, 1.5, 2, .5);
          fin.ring(light, left, -3, 11, 2.7, .6, true);
        }
      } else {
        fin.star(side * 30, 8, 11, 8);
        fin.star(side * 40, 18, 9, 3);
      }
      body.plume(gold, .65, [side * 12, -14, 11, 2], [side * 26, -6, 13, 4], [side * 33, 9, 14, 0]);
      motions.push((time, attack, hit) => {
        fin.rotation.z = side * (.14 * sin(time * 2.3) - .52 * attack - .16 * hit);
        fin.rotation.y = -side * (.26 + .22 * cos(time * 2.3) + .16 * attack);
      });
    }
    body.oval(dark, 0, 0, 0, 27, 20, 16);
    body.plume(shell, .45, [0, -21, 6, 0], [0, 1, 6, 24], [0, 24, 1, 0]);
    body.oval(ink, 0, -12, 15, 9, 4, 2);
    body.star(0, 9, 16, 6);
    gaze(body, -2, 16, 11, 7);
  } else if (act === 1) {
    body.vessel(dark, 0, 0, 0, [[0, -39], [19, -35], [31, -24], [36, -8], [34, 9], [26, 24], [0, 27]]);
    body.vessel(shell, 0, 0, 0, [[0, -40], [21, -36], [32, -25], [36, -13], [0, -13]]);
    body.vessel(ivory, 0, 0, 0, [[36, -13], [37, -10], [37, -4], [36, -2]]);
    for (const height of [-13, -2]) body.ring(gold, 0, height, 0, 36, 1.5, true);
    body.ring(gold, 0, -39, 0, 8, 2.4);
    body.ring(gold, 0, 22, 0, 28, 3, true);
    for (let index = 0; index < 12; index++) {
      const angle = index * PI / 6, left = sin(angle), depth = cos(angle);
      body.plume(gold, .9, [left * 25, 22, depth * 25, 8], [left * 29, 32, depth * 29, 5],
        [left * 33, index % 2 ? 41 : 48, depth * 33, 0]);
      body.oval(fire, left * 31, 31, depth * 31, 2);
    }
    for (let index = -4; index <= 4; index++) {
      const angle = index * .26;
      body.oval(ink, sin(angle) * 33, -23, cos(angle) * 33, 2, 6, 2);
      body.oval(gold, sin(angle) * 37, -7, cos(angle) * 37, 1.5);
    }
    body.oval(bronze, 0, 24, 31, 10, 12, 5);
    body.oval(light, 0, 24, 35, 7, 9, 4);
    body.star(0, 24, 40, 8);
    gaze(body, 6, 34, 13, 8);
    for (const side of sides) {
      const fist = joint(body, side * 29, 2, 0);
      fist.oval(shell, side * 8, -9, 0, 12, 17, 13, side * .6);
      fist.oval(dark, side * 18, -26, 3, 13, 14, 14);
      fist.ring(gold, side * 16, -19, 3, 13, 2.5, true);
      for (let index = -1; index <= 1; index++) {
        fist.plume(dark, 1, [side * (18 + index * 7), -26, 9, 5], [side * (20 + index * 8), -37, 10, 4], [side * (17 + index * 9), -44 + index * index * 3, 13, 0]);
        fist.oval(gold, side * (18 + index * 7), -29, 14, 2.6);
      }
      motions.push((time, attack, hit) => {
        fist.rotation.z = side * (.08 * cos(time * 2 + side) + .21 * attack - .26 * hit);
        fist.rotation.x = -1.32 * attack;
      });
    }
  } else if (act === 2) {
    halo(body, 4, -23, 41, 32);
    for (const side of sides) {
      for (let index = 0; index < 5; index++) {
        const angle = .24 + index * .32, reach = 53 - index * 1.8;
        const left = side * sin(angle), up = cos(angle);
        body.plume(index % 2 ? silk : shell, .7, [left * 16, up * 16, -15, 4], [left * 37, up * 37, -15, 6], [left * reach, up * reach, -15, 0]);
        body.star(left * 38, up * 38, -10, 4);
      }
      const sleeve = joint(body, side * 14, 12, -6);
      sleeve.plume(dark, .8, [0, 0, 0, 7], [side * 24, -10, 0, 9], [side * 35, -28, 0, 2]);
      for (let index = 0; index < 3; index++) {
        const left = side * (29 + index * 7), end = -43 + index * 6;
        sleeve.plume(gold, 1, [side * 32, -18, 0, .7], [left, end, 0, .7]);
        chime(sleeve, left, end, 0, 6 - index);
      }
      motions.push((time, attack, hit) => { sleeve.rotation.z = side * (.13 * sin(time * 2) + .65 * attack - .3 * hit); });
    }
    body.ring(gold, 0, 40, 0, 8, 3);
    body.vessel(shell, 0, 0, 0, [[0, -23], [36, -23], [26, -10], [19, 19], [15, 29], [9, 34], [0, 35]]);
    body.oval(dark, 0, 2, 19, 18, 26, 9);
    for (const side of sides) {
      body.plume(silk, .8, [0, 29, 14, 0], [side * 15, 12, 20, 3], [side * 21, -10, 21, 4], [side * 31, -23, 15, 0]);
    }
    body.vessel(gold, 0, 0, 0, [[0, -29], [39, -29], [40, -26], [36, -21], [0, -21]]);
    body.ring(light, 0, -22, 0, 36, 1, true);
    body.star(0, 15, 27, 7);
    body.oval(light, 0, -12, 27, 2.6, 5, 1);
    gaze(body, 0, 27, 8, 5);
    const clapper = joint(body, 0, -26, 0);
    clapper.oval(bronze, 0, -10, 0, 3, 11, 3);
    clapper.oval(gold, 0, -15, 0, 9);
    clapper.star(0, -15, 9, 6, light);
    motions.push((time, attack) => { clapper.rotation.z = .38 * sin(time * 3) - .96 * attack; });
  } else {
    halo(body, 0, -5, 43, 40);
    const corona = joint(body, 0, 0, -8);
    for (let index = 0; index < 24; index++) {
      const angle = index * PI / 12, length = index % 2 ? 50 : 60;
      corona.plume(index % 2 ? shell : gold, .6, [sin(angle) * 36, cos(angle) * 36, 0, 5],
        [sin(angle + .04) * 45, cos(angle + .04) * 45, 0, 3], [sin(angle + .14) * length, cos(angle + .14) * length, 0, 0]);
    }
    body.oval(fire, 0, 0, 0, 40, 40, 8);
    body.oval(ink, 3, -2, 5, 38, 38, 11);
    for (let index = 0; index < 12; index++) {
      const angle = index * PI / 6;
      body.star(sin(angle) * 32, cos(angle) * 30, 15, index % 2 ? 2 : 4, light);
    }
    for (const side of sides) {
      const veil = joint(body, side * 17, -19, 8);
      for (let index = 0; index < 4; index++) {
        const reach = 14 + index * 9;
        veil.plume(index % 2 ? pearl : shell, .63, [0, 0, -index, 6], [side * reach, 8 * index - 14, -index, 6],
          [side * (reach + 11), 14 * index - 20, -index, 3], [side * (reach + 6), 19 * index - 36, -index, 0]);
        veil.oval(light, side * reach, 8 * index - 14, 4 - index, 1.25);
      }
      motions.push((time, attack) => { veil.rotation.z = side * (.12 * sin(time * 1.8) - .55 * attack); });
      body.plume(gold, .4, [-30, 0, 19, 0], [0, side * 16, 19, 2], [30, 0, 19, 0]);
    }
    const eye = joint(body, 0, 0, 18);
    eye.plume(ivory, .66, [-29, 0, 0, 0], [-13, 0, 0, 11], [0, 0, 0, 15], [13, 0, 0, 11], [29, 0, 0, 0]);
    const pupil = joint(eye, -4, 0, 8);
    pupil.oval(shell, 0, 0, 0, 13, 13, 7);
    pupil.ring(light, 0, 0, 5, 10, 1.2);
    pupil.oval(ink, 0, 0, 7, 4, 12, 2);
    pupil.star(-4, 5, 9, 5);
    body.star(0, -30, 17, 12);
    motions.push((time, attack, hit) => {
      corona.rotation.z = -.09 * time - attack * .45;
      pupil.position.x = -4 + sin(time * 1.6) * 2 - attack * 3;
      pupil.scale.x = 1 - attack * .42;
      eye.scale.y = 1 - .93 * Math.max(0, sin(time * 1.16)) ** 160 * (1 - attack) - hit * .85 + attack * .25;
      eye.scale.y = Math.max(.05, eye.scale.y);
    });
  }

  for (const part of parts) part.bake(material);
  const animate: Motion = (time, attack, hit) => {
    pulse.value = 1 + .15 * sin(time * 3) + attack * 1.6;
    flash.value = hit * .86;
    body.rotation.set(.055 * sin(time * 1.7) - .16 * attack, -.31 + .045 * sin(time * 1.4) - .16 * attack, .025 * sin(time * 2) - hit * .16);
    for (const motion of motions) motion(time, attack, hit);
  };
  animate(0, 0, 0);
  const bounds = new THREE.Box3().setFromObject(body, true);
  const size = bounds.getSize(new THREE.Vector3());
  rig.scale.set(Math.min(1 / size.y, 1.34 / size.x), 1 / size.y, 1 / size.y);
  bounds.getCenter(rig.position).multiply(rig.scale).negate();
  return { root, animate };
}
