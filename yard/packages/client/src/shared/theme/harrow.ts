import * as THREE from 'three';

function paint(width: number, height: number) {
  const surface = document.createElement('canvas');
  surface.width = width;
  surface.height = height;
  return surface.getContext('2d')!;
}

function image(context: CanvasRenderingContext2D) {
  const map = new THREE.CanvasTexture(context.canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

function halo(context: CanvasRenderingContext2D, left: number, top: number, width: number, height: number, color: string) {
  context.save();
  context.translate(left, top);
  context.scale(width, height);
  const gradient = context.createRadialGradient(0, 0, 0, 0, 0, 1);
  gradient.addColorStop(0, color);
  gradient.addColorStop(.4, color + '72');
  gradient.addColorStop(1, color + '00');
  context.fillStyle = gradient;
  context.fillRect(-1, -1, 2, 2);
  context.restore();
}

export function makeWorld(backdrop: string, title: boolean): { root: THREE.Group; animate(time: number): void } {
  const root = new THREE.Group();
  const ground = -2.65;
  let seed = 1931;
  for (const letter of backdrop) seed = Math.imul(seed, 31) + letter.charCodeAt(0);
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const hill = /crown|ashworth|house|act.?3|hill|vault/i.test(backdrop);
  const row = /lantern|club|act.?2|bar|cellar|hale/i.test(backdrop);
  const mist = hill ? '#9388aa' : row ? '#947592' : '#6799a6';
  const neon = hill ? '#ffcb74' : row ? '#ff4975' : '#ff5039';
  const cream = '#ffdf9d', blue = '#8fe4ed', iron = '#080e18';
  const fog = new THREE.Color(mist);
  const key = new THREE.DirectionalLight('#accfff', 1.85);
  key.position.set(-6, 9, 4);
  root.add(key, new THREE.HemisphereLight('#c9e7ff', '#644453', 1.24));

  const solids: THREE.Matrix4[] = [], shades: THREE.Color[] = [];
  const luminous: THREE.Matrix4[] = [], colors: THREE.Color[] = [];
  const transform = new THREE.Object3D();
  function box(left: number, height: number, depth: number, width: number, tall: number, length: number,
    color: string | THREE.Color, lit = false, tilt = 0) {
    transform.position.set(left, ground + height + tall / 2, -depth);
    transform.scale.set(width, tall, length);
    transform.rotation.z = tilt;
    transform.updateMatrix();
    (lit ? luminous : solids).push(transform.matrix.clone());
    (lit ? colors : shades).push(new THREE.Color(color));
  }
  function batch(matrices: THREE.Matrix4[], tones: THREE.Color[], material: THREE.Material) {
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(), material, matrices.length);
    matrices.forEach((matrix, index) => {
      mesh.setMatrixAt(index, matrix);
      mesh.setColorAt(index, tones[index]!);
    });
    root.add(mesh);
  }
  function panel(map: THREE.Texture, left: number, height: number, depth: number, width: number, tall: number, glow = false) {
    const material = new THREE.MeshBasicMaterial({ map, toneMapped: false, transparent: glow, depthWrite: !glow,
      blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(width, tall), material);
    plane.position.set(left, ground + height, -depth);
    root.add(plane);
    return plane;
  }
  const bloom = paint(256, 256);
  halo(bloom, 128, 128, 128, 128, '#ffffff');
  const soft = image(bloom);
  function flare(left: number, height: number, depth: number, width: number, tall: number, color: string, opacity: number) {
    const light = panel(soft, left, height, depth, width, tall, true);
    light.material.color.set(color);
    light.material.opacity = opacity;
    return light;
  }

  const sky = paint(2048, 640);
  sky.fillStyle = '#091426';
  sky.fillRect(0, 0, 2048, 640);
  halo(sky, 999, 355, 655, 485, mist);
  for (let cloud = 0; cloud < 430; cloud++) {
    sky.globalAlpha = random() * .18;
    halo(sky, random() * 2048, random() * 355, 50 + random() * 185, 7 + random() * 60, random() < .7 ? '#0a1221' : mist);
  }
  panel(image(sky), 0, ground * -1, 85, 360, 112.5);

  const road = paint(3072, 512);
  road.fillStyle = '#0b1320';
  road.fillRect(0, 0, 3072, 512);
  halo(road, 1536, 0, 380, 485, mist);
  function reflect(left: number, height: number, depth: number, width: number, tall: number, color: string) {
    const scale = 768 / (5 + depth);
    const center = 1536 + left * scale, start = Math.min(410, (height - ground) * scale);
    road.globalCompositeOperation = 'screen';
    road.globalAlpha = .54;
    halo(road, center, start, width * scale * 1.8, tall * scale, color);
    road.globalAlpha = .92;
    halo(road, center, start, width * scale * .43, tall * scale * .84, color);
    halo(road, center, start, width * scale * .16, tall * scale * .55, color);
  }

  function tower(left: number, depth: number, width: number, tall: number, landmark = false) {
    const haze = Math.min(.82, (depth / 80) ** 1.9);
    const stone = new THREE.Color('#071123').lerp(fog, haze);
    const recess = stone.clone().multiplyScalar(.76);
    const floors = Math.floor(tall / 1.28);
    const bays = Math.floor(width / .8);
    box(left, 0, depth + 2, width, tall, 4, stone, true);
    for (let bay = 0; bay < bays; bay++) {
      const axis = left + width * ((bay + .5) / bays - .5);
      box(axis, 0, depth - .03, .55, tall - .23, .08, recess, true);
      for (let floor = 1; floor < floors; floor++) {
        if (random() > (landmark ? .47 : .25)) continue;
        const pane = new THREE.Color(random() > .18 ? cream : blue).multiplyScalar(.05 + random() ** 3 * .64).lerp(fog, haze);
        box(axis, floor * 1.28, depth - .09, .32, .63, .05, pane, true);
      }
    }
    for (let step = 0; step < (landmark ? 5 : 2); step++) {
      const span = width * (.81 - step * .145), base = tall + step * 1.38;
      box(left, base, depth + 2, span, 1.4, 3.8, stone, true);
      box(left, base, depth + 2, span + .2, .13, 4, landmark ? cream : recess, true);
      if (landmark) for (let fin = -3; fin <= 3; fin++) {
        box(left + fin * span / 8, base, depth, .096, 1.31, .2, '#ebbf7c', true);
      }
    }
    if (landmark) {
      box(left, tall + 6, depth + 1, .16, 3.5, .16, stone, true);
      box(left, tall + 9.5, depth + 1, .16, .21, .16, neon, true);
      flare(left, tall + 9.5, depth, 1.7, 1.7, neon, .56);
      flare(left, tall + 2, depth - .2, width * 1.65, 11, cream, .19);
    }
  }
  for (let index = -9; index <= 9; index++) tower(index * 6, 58 + random() * 14, 5 + random() * 5, 6 + random() * 22);
  tower(title ? -3.7 : -1.8, 39, 6.2, 13.3, true);
  tower(4.2, 35, 5, 10);
  tower(8.3, 31, 4.4, 15.4);
  tower(-8.5, 32, 5.8, 11.3);
  for (const side of [-1, 1]) {
    for (let block = 0; block < 4; block++) {
      const depth = 12 + block * 5;
      tower(side * (8.1 + random() * 1.1), depth, 6, 5 + random() * 7);
    }
  }
  flare(0, 3.2, 29, 36, 15, mist, .79);
  flare(0, 1.7, 12, 21, 4.4, '#9ecbd2', .42);

  function face(side: number) {
    const front = paint(1024, 1024);
    front.fillStyle = '#101420';
    front.fillRect(0, 0, 1024, 1024);
    for (let course = 0; course < 128; course++) {
      for (let brick = -1; brick < 43; brick++) {
        front.fillStyle = side < 0 ? '#39343a' : '#563436';
        front.globalAlpha = .22 + random() * .42;
        front.fillRect(brick * 24 + course % 2 * 12, course * 8, 23, 7);
      }
    }
    front.globalAlpha = 1;
    for (let column = 0; column < 8; column++) {
      for (let floor = 0; floor < 4; floor++) {
        const left = column * 128 + 26, top = 40 + floor * 176;
        const lit = random() > .69;
        front.fillStyle = '#080d16';
        front.fillRect(left - 5, top - 6, 86, 127);
        const glass = front.createLinearGradient(0, top, 0, top + 114);
        glass.addColorStop(0, lit ? '#edb66e' : '#324555');
        glass.addColorStop(1, lit ? '#734237' : '#101523');
        front.fillStyle = glass;
        front.fillRect(left, top, 76, 114);
        front.fillStyle = '#090e17';
        front.fillRect(left + 36, top, 5, 114);
        front.fillRect(left, top + 53, 76, 7);
        for (let slat = 0, count = random() * 14; slat < count; slat++) front.fillRect(left, top + slat * 6, 76, 3);
        front.fillStyle = '#43434c';
        front.fillRect(left - 9, top + 118, 94, 5);
        if (lit) {
          front.globalAlpha = .42;
          halo(front, left + 39, top + 38, 84, 100, '#ffbe60');
          front.globalAlpha = 1;
        }
      }
    }
    front.fillStyle = '#0a101a';
    front.fillRect(0, 748, 1024, 276);
    for (let bay = 0; bay < 12; bay++) {
      front.fillStyle = bay % 4 === 0 ? '#3e302c' : '#1c2933';
      front.fillRect(85 * bay + 8, 804, 71, 196);
      front.fillStyle = '#080e19';
      for (let slat = 0; slat < 22; slat++) front.fillRect(85 * bay + 8, 806 + slat * 8, 71, 5);
    }
    for (let stain = 0; stain < 6000; stain++) {
      front.globalAlpha = random() * .2;
      front.fillStyle = '#01030c';
      front.fillRect(random() * 1024, random() * 1024, 1 + random() * 5, random() ** 3 * 160);
    }
    const shadow = front.createLinearGradient(0, 0, 0, 1024);
    shadow.addColorStop(0, '#04102300');
    shadow.addColorStop(.53, '#04102300');
    shadow.addColorStop(.78, '#0309168a');
    shadow.addColorStop(1, '#030916ea');
    front.globalAlpha = 1;
    front.fillStyle = shadow;
    front.fillRect(0, 0, 1024, 1024);
    return image(front);
  }

  for (const side of [-1, 1]) {
    const depth = side < 0 ? 4.8 : 5.6;
    const wall = face(side);
    const axis = side * 11.4;
    box(axis, 0, depth + 5.2, 10.4, 10.4, 10.4, '#151a24');
    panel(wall, axis, 5.2, depth - .01, 10.4, 10.4);
    panel(wall, axis + side * 10.4, 5.2, depth - .01, 10.4, 10.4);
    panel(wall, side * 6.18, 5.2, depth + 5.2, 10.4, 10.4).rotation.y = -side * Math.PI / 2;
    for (const level of [2.78, 2.97, 6.87, 10.32]) {
      box(axis, level, depth + 5.2, 10.83, .104, 10.85, '#29303b');
    }
    for (let pillar = 0; pillar < 5; pillar++) {
      box(side * (6.26 + pillar * 2.59), 0, depth - .09, .21, 10.4, .25, '#262433');
    }
    box(side * 12.6, 0, depth + 3.4, 15.3, .15, 9.8, '#1d2531');
    for (let slab = 0; slab < 16; slab++) {
      box(side * (5.45 + slab), .046, depth - 1.5, .978, .11, .23, '#384150');
      box(side * (5.45 + slab), .158, depth - 1.5, .965, .008, .04, '#647481');
    }
    for (let column = 0; column < 6; column++) {
      const offset = depth + column * 1.78;
      box(side * 6.09, .14, offset, .26, 2.68, .23, '#1c2230');
      box(side * 6.09, .14, offset, .39, .45, .41, iron);
      box(side * 6.09, 2.5, offset, .38, .21, .36, '#39323a');
    }
    box(side * 5.56, 0, 19, 1.9, .12, 20, '#303441');
    for (let floor = 0; floor < 4; floor++) {
      const base = 3 + floor * 1.79, center = side * 9.8;
      box(center, base, depth - .54, 4, .08, 1.14, iron);
      for (const rail of [.38, .71]) box(center, base + rail, depth - 1.09, 4, .04, .05, iron);
      for (let bar = -10; bar <= 10; bar++) box(center + bar * .2, base, depth - 1.09, .026, .74, .03, iron);
      if (floor < 3) {
        const direction = floor % 2 ? 1 : -1;
        for (const rail of [0, .65]) box(center, base - .52 + rail, depth - .95, .07, 2.84, .06, iron, false, direction * .89);
        for (let step = -5; step <= 5; step++) box(center - direction * step * .2, base + .88 + step * .163, depth - .72, .21, .045, .6, iron);
      }
    }
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.14, 1.04, 2.28, 18), new THREE.MeshLambertMaterial({ color: '#25202a' }));
    tank.position.set(side * 6.9, ground + 10.45, -18);
    const lid = new THREE.Mesh(new THREE.ConeGeometry(1.32, .7, 18), tank.material);
    lid.position.copy(tank.position).y += 1.48;
    root.add(tank, lid);
    for (const offset of [-.75, .75]) box(side * 6.9 + offset, 7, 18, .1, 2.4, .1, iron);
  }

  function sign(word: string, left: number, height: number, depth: number, width: number, tall: number, ink: string, vertical = false) {
    const board = paint(vertical ? 160 : 768, vertical ? 832 : 144);
    const { width: wide, height: high } = board.canvas;
    board.fillStyle = '#180f1a';
    board.fillRect(0, 0, wide, high);
    board.shadowColor = ink;
    board.shadowBlur = 14;
    board.strokeStyle = ink;
    board.lineWidth = 4;
    board.strokeRect(10, 10, wide - 20, high - 20);
    board.lineWidth = 1;
    board.strokeRect(17, 17, wide - 34, high - 34);
    board.textAlign = 'center';
    board.textBaseline = 'middle';
    board.font = vertical ? 'bold 120px Georgia' : 'bold 86px Georgia';
    board.fillStyle = ink;
    const lines = vertical ? [...word] : [word];
    lines.forEach((line, index) => {
      const baseline = 24 + (index + .5) * (high - 40) / lines.length;
      board.fillText(line, wide / 2, baseline, wide - 54);
      board.strokeStyle = '#fff3cc';
      board.strokeText(line, wide / 2, baseline, wide - 54);
    });
    box(left, height - tall / 2 - .06, depth + .17, width + .12, tall + .12, .32, iron);
    panel(image(board), left, height, depth, width, tall);
    reflect(left, height, depth, width, tall + 2, ink);
    return flare(left, height, depth - .1, width + 2, tall + 1.6, ink, .28);
  }
  const hotel = sign(hill ? 'GRAND' : 'HOTEL', -5.67, 5.3, 5.65, 1.02, 4.38, neon, true);
  sign(row ? 'C L U B' : hill ? 'H A L E' : 'R I A L T O', 6.95, 3.35, 4.19, 4.5, .94, cream);
  sign('C A F É', -8.41, 2.72, 4.19, 3.4, .68, blue);
  sign(row ? 'JAZZ' : 'LOANS', 5.25, 5.84, 10.8, .88, 4.15, blue, true);
  box(7, 2.57, 5, 4.8, .29, 1.84, '#6a2924');
  for (let bulb = 0; bulb < 30; bulb++) box(4.72 + bulb * .157, 2.65, 4.05, .07, .07, .06, cream, true);
  flare(7, 2.53, 4, 6, 1.31, cream, .24);
  for (const [left, color] of [[-5.9, neon], [6.6, cream]] as const) {
    const spill = new THREE.PointLight(color, 5, 5.5);
    spill.position.set(left, .54, -3.7);
    root.add(spill);
    flare(left, 2.4, 4, 3.2, 4.4, color, .14);
  }

  const cone = paint(128, 256);
  for (let line = 0; line < 256; line++) {
    cone.globalAlpha = .67 * (1 - line / 256) ** 1.6;
    halo(cone, 64, line, 4 + line * .23, 1, '#ffffff');
  }
  const beam = image(cone);
  function lamp(left: number, depth: number) {
    const axis = left - Math.sign(left) * .76;
    box(left, .12, depth, .085, 3.78, .085, iron);
    box(left, .12, depth, .23, .44, .23, iron);
    box(left, .53, depth, .15, .64, .15, iron);
    box((axis + left) / 2, 3.77, depth, .79, .067, .09, iron);
    box((axis + left) / 2, 3.16, depth, .046, .77, .045, iron, false, Math.sign(left) * .85);
    box(axis, 3.57, depth, .32, .14, .32, iron);
    box(axis, 3.38, depth, .19, .2, .19, '#fffbe2', true);
    flare(axis, 3.47, depth - .16, 2.28, 2.28, cream, .51);
    flare(axis, 3.47, depth - .19, .7, .73, '#fff3bf', .96);
    const pool = panel(beam, axis, 1.73, depth - .03, 3.17, 3.46, true);
    pool.material.color.set(cream);
    pool.material.opacity = .55;
    reflect(axis, 3.42, depth, .81, 4.7, cream);
  }
  for (const side of [-1, 1]) {
    for (const depth of [4, 10, 17, 26]) lamp(side * 4.67, depth + (side < 0 ? .95 : .78));
    lamp(side * 12.4, 3.71);
    const hydrant = side * 6.1;
    box(hydrant, .15, 3.97, .32, .18, .32, iron);
    box(hydrant, .32, 3.97, .23, .49, .23, '#622429');
    box(hydrant, .58, 3.97, .42, .14, .14, '#4a2025');
    box(hydrant, .8, 3.97, .32, .06, .32, '#a24c35');
    box(hydrant, .86, 3.97, .17, .07, .17, '#7e3832');
  }
  const wire = new THREE.LineBasicMaterial({ color: iron });
  for (let cable = 0; cable < 4; cable++) {
    const points = [];
    for (let knot = -24; knot <= 24; knot++) {
      const phase = knot / 24;
      points.push(new THREE.Vector3(phase * 6.27, 2.3 + cable * .29 + phase * phase * 2.65 + phase * .58, -10.9 - cable * .53 - phase * 1.5));
    }
    root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), wire));
  }

  const sedan = title ? -2.32 : -2.64;
  const enamel = '#102233', chrome = '#73808a';
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 8), new THREE.MeshBasicMaterial({
    map: soft, color: '#010309', transparent: true, depthWrite: false,
  }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(sedan, ground + .012, -10.5);
  root.add(shadow);
  box(sedan, .29, 11.5, 1.88, .51, 4, iron);
  box(sedan, .67, 12.16, 1.73, .54, 2.66, enamel);
  box(sedan, 1.19, 12.16, 1.61, .65, 2.41, '#304554');
  box(sedan, 1.79, 12.16, 1.89, .14, 2.72, iron);
  box(sedan, 1.76, 10.78, 1.89, .045, .06, chrome);
  box(sedan, 1.2, 10.91, .045, .62, .08, iron);
  box(sedan, 1.43, 10.85, .024, .42, .036, iron, false, -.61);
  box(sedan + .35, 1.22, 10.85, .024, .42, .036, iron, false, -1.16);
  box(sedan, 1.2, 9.36, .042, .14, .042, chrome);
  box(sedan, 1.31, 9.36, .15, .032, .04, chrome);
  box(sedan, .63, 10.14, 1.08, .52, 1.65, enamel);
  box(sedan, .43, 9.29, .84, .78, .11, chrome);
  for (let slat = -6; slat <= 6; slat++) box(sedan + slat * .057, .45, 9.21, .046, .71, .08, iron);
  box(sedan, .32, 9.08, 2.17, .092, .19, chrome);
  box(sedan, .33, 8.98, .45, .14, .035, '#a78d65');
  for (const side of [-1, 1]) {
    const axis = sedan + side * .79;
    box(axis, .94, 10.92, .085, .86, .085, iron);
    box(axis, 0, 10, .32, .75, .85, '#070913');
    box(axis, .63, 9.89, .63, .18, 1.26, enamel);
    box(axis, .8, 9.28, .6, .027, .06, chrome);
    const lens = new THREE.Mesh(new THREE.SphereGeometry(.158, 12, 8), new THREE.MeshBasicMaterial({ color: '#fffde1' }));
    lens.position.set(axis, ground + 1, -9.35);
    root.add(lens);
    flare(axis, 1, 9.14, 1.41, 1.41, cream, .85);
    flare(axis, 1, 9.12, 3.41, .22, cream, .44);
    reflect(axis, 1.04, 9.3, .77, 3.87, cream);
  }

  const steam = paint(512, 256);
  for (let curl = 0; curl < 180; curl++) {
    const across = random() - .5;
    steam.globalAlpha = random() * .12 * (1 - 2 * Math.abs(across));
    halo(steam, 256 + across * 396, 135 + random() * 74 - across * 85, 34 + random() * 74, 11 + random() * 37, '#cee8ef');
  }
  const vapor = image(steam);
  const wisps = Array.from({ length: 7 }, (_, index) => panel(vapor, 0, 0, 2.4 + index * 1.74, 5.4, 2.5, true));
  batch(solids, shades, new THREE.MeshLambertMaterial());
  batch(luminous, colors, new THREE.MeshBasicMaterial({ toneMapped: false }));

  const clock = { value: 0 };
  const grain = new THREE.DataTexture(Uint8Array.from({ length: 256 * 256 }, () => random() * 256), 256, 256, THREE.RedFormat);
  grain.magFilter = grain.minFilter = THREE.LinearFilter;
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.needsUpdate = true;
  const asphalt = new THREE.Mesh(new THREE.PlaneGeometry(220, 80), new THREE.ShaderMaterial({
    uniforms: { clock, grain: { value: grain }, lights: { value: image(road) } },
    vertexShader: `varying vec3 street;
      void main(){
        street = (modelMatrix * vec4(position, 1.)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(street,1.);
      }`,
    fragmentShader: `varying vec3 street;
      uniform sampler2D grain, lights;
      uniform float clock;
      void main(){
        vec2 point = street.xz;
        float depth = 5. - street.z;
        vec2 uv = vec2(.5 + street.x / (depth * 4.), 1. + street.y * 1.5 / depth);
        float wet = texture2D(grain, point * .006).r;
        float grit = texture2D(grain, point * .31).r;
        float wave = texture2D(grain, point * vec2(.041,.192) + vec2(0.,clock*.013)).r - .5;
        vec2 cell = point * 2.3;
        float age = fract(clock * 1.54 + texture2D(grain, floor(cell) / 256.).r * 14.);
        float ring = (1. - smoothstep(.006,.055,abs(length(fract(cell)-.5)-age*.47))) * (1.-age);
        float ripple = (wave + (grit - .5) * .86 + ring) * (.45 + wet);
        vec3 light = texture2D(lights, uv + vec2(.011,.15)*ripple, -4.).rgb;
        float shine = (.11 + .68 * wet * wet) * (.46 + grit + ring);
        float track = 1. - smoothstep(.012,.052,abs(abs(point.x)-1.03 + ripple*.035));
        vec3 color = vec3(.003,.006,.012) * (.64 + grit) + (shine + track*.31) * light;
        gl_FragColor = vec4(color, 1.);
        #include <colorspace_fragment>
      }`,
  }));
  asphalt.rotation.x = -Math.PI / 2;
  asphalt.position.set(0, ground, -40);
  root.add(asphalt);

  const drops = new Float32Array(6 * (title ? 2600 : 3200));
  for (let index = 0; index < drops.length; index += 6) {
    const depth = 1 + random() * 17;
    const left = (random() - .5) * (5 + depth) * (title ? 2.1 : 3.9), top = random() * 16;
    drops.set([left, top, -depth, left, top, -depth], index);
  }
  const rain = new THREE.BufferGeometry();
  rain.setAttribute('position', new THREE.BufferAttribute(drops, 3));
  const shower = new THREE.LineSegments(rain, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { clock },
    vertexShader: `uniform float clock;
      varying float opacity;
      void main(){
        vec3 drop = position;
        float fall = clock * (6. + fract(drop.z * 42.) * 5.);
        float tail = float(gl_VertexID % 2) * (.08 + .36 * pow(fract(drop.z*19.),2.));
        drop.y = mod(drop.y - fall, 16.) - 3. - tail;
        drop.x += .18 * (drop.y - 5.);
        opacity = (.032 + .14 * fract(drop.z * 16.)) * smoothstep(-19.,-2.,drop.z);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(drop,1.);
      }`,
    fragmentShader: `varying float opacity;
      void main(){gl_FragColor = vec4(.68,.82,1.,opacity);}`,
  }));
  shower.frustumCulled = false;
  root.add(shower);
  function animate(time: number) {
    clock.value = time;
    wisps.forEach((wisp, index) => {
      const phase = (index * .37 + time * .14) % 1;
      wisp.position.x = (index % 2 ? -4.7 : 4.7) + phase * 2.1 - 1;
      wisp.position.y = ground + .32 + phase * 1.2;
      wisp.material.opacity = .39 * Math.sin(phase * Math.PI);
    });
    hotel.material.opacity = .28 + .034 * Math.sin(time * 15) - (Math.sin(time * 2.8) > .98 ? .13 : 0);
  }
  animate(0);
  return { root, animate };
}
