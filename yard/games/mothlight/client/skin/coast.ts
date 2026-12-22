import * as THREE from "three";

const nights = [
  { zenith: '#080e25', sky: '#193958', haze: '#7bc2bf', moon: '#fff8d7', rim: '#b2f8ee', deep: '#050d1d' },
  { zenith: '#070923', sky: '#252c67', haze: '#7396dd', moon: '#d5ffff', rim: '#89eaff', deep: '#090a21' },
  { zenith: '#140920', sky: '#502456', haze: '#e27d8d', moon: '#ffcf9c', rim: '#ffa3ce', deep: '#10091e' },
];

function canvas(width: number, height: number) {
  const image = document.createElement('canvas');
  image.width = width;
  image.height = height;
  return image.getContext('2d')!;
}

function texture(ctx: CanvasRenderingContext2D) {
  const map = new THREE.CanvasTexture(ctx.canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

function glow(ctx: CanvasRenderingContext2D, left: number, top: number, radius: number, color: string) {
  const light = ctx.createRadialGradient(left, top, 0, left, top, radius);
  light.addColorStop(0, color);
  light.addColorStop(1, color.slice(0, 7) + '00');
  ctx.fillStyle = light;
  ctx.fillRect(left - radius, top - radius, radius * 2, radius * 2);
}

function shape(ctx: CanvasRenderingContext2D, fill: string | CanvasGradient, path: string) {
  ctx.fillStyle = fill;
  ctx.fill(new Path2D(path));
}

function lighthouse(ctx: CanvasRenderingContext2D, random: () => number, rim: string) {
  const iron = '#0a1020';
  function metal(left: number, top: number, width: number, height: number, color = iron) {
    ctx.fillStyle = color;
    ctx.fillRect(left, top, width, height);
  }
  function curved(radius: number, colors: string[]) {
    const gradient = ctx.createLinearGradient(-radius, 0, radius, 0);
    colors.forEach((color, index) => gradient.addColorStop(index / (colors.length - 1), color));
    return gradient;
  }
  ctx.save();
  const shaft = new Path2D('M-34 268H34L57 553H-57Z');
  ctx.clip(shaft);
  ctx.fillStyle = curved(47, [rim, '#9caeb5', '#536079', '#283148', '#14192e', '#323049']);
  ctx.fillRect(-60, 260, 120, 300);
  ctx.fillStyle = curved(42, ['#e69176', '#9a4646', '#61293a', '#321b30', '#171126']);
  ctx.fillRect(-60, 317, 120, 54);
  ctx.fillRect(-60, 443, 120, 56);
  for (let row = 0; row < 42; row++) {
    for (let left = -69 + row % 2 * 9; left < 60; left += 18) {
      ctx.globalAlpha = random() * .16;
      metal(left, 270 + row * 7, 17, 6, random() < .65 ? iron : rim);
    }
  }
  for (let mark = 0; mark < 1800; mark++) {
    ctx.globalAlpha = random() * .24;
    metal(random() * 110 - 55, 270 + random() * 280, 1 + random() * 2, 1 + random() ** 5 * 23, iron);
  }
  ctx.globalAlpha = 1;
  shape(ctx, '#08102799', 'M-42 270H45V323L-40 285Z');
  ctx.restore();
  for (const [left, top] of [[-9, 302], [11, 346], [-10, 405], [14, 469], [1, 533]] as const) {
    glow(ctx, left, top, 30, '#ff792f62');
    metal(left - 7, top - 11, 14, 23);
    metal(left - 4, top - 9, 8, 18, '#ffbc57');
    metal(left - 3, top - 8, 5, 13, '#fff6bd');
    metal(left - 5, top - 3, 10, 2);
    metal(left - 9, top + 10, 18, 3, '#171b2d');
  }
  shape(ctx, curved(54, [rim, '#384359', iron, iron]), 'M-56 259H56L34 284H-34Z');
  metal(-57, 255, 114, 8);
  metal(-56, 255, 111, 2, '#b76f44');
  metal(-38, 190, 76, 62);
  ctx.fillStyle = curved(35, ['#dc551e', '#ffbc46', '#fffad0', '#ffbf46', '#d85221']);
  ctx.fillRect(-35, 194, 70, 50);
  for (const left of [-26, -13, 11, 24]) metal(left, 191, 3, 55);
  for (let left = -54; left <= 54; left += 12) metal(left, 235, 2, 23);
  metal(-56, 235, 114, 3);
  metal(-56, 246, 114, 2);
  metal(-44, 186, 88, 7);
  shape(ctx, curved(40, [rim, '#487078', '#1f3543', iron, '#2d1a30']), 'M-46 186Q-36 164 0 151Q36 164 46 186Z');
  metal(-2, 118, 4, 42);
  metal(-11, 144, 22, 10);
  shape(ctx, '#bb543d', 'M2 121L21 118L40 123L22 125L2 132Z');
  glow(ctx, 0, 220, 66, '#ff9029aa');
  glow(ctx, 0, 220, 23, '#fffddc');
}

export function makeCoast(act: number): { root: THREE.Group; animate: (time: number) => void } {
  const night = nights[act - 1] ?? nights[0]!;
  const root = new THREE.Group();
  let seed = 719;
  const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  const field = Float32Array.from({ length: 65536 }, random);
  const sample = (left: number, top: number) => field[(left & 255) + ((top & 255) << 8)]!;
  const smooth = (value: number) => value * value * (3 - 2 * value);
  function noise(left: number, top: number) {
    const column = Math.floor(left), row = Math.floor(top);
    const across = smooth(left - column), down = smooth(top - row);
    return (1 - down) * ((1 - across) * sample(column, row) + across * sample(column + 1, row))
      + down * ((1 - across) * sample(column, row + 1) + across * sample(column + 1, row + 1));
  }
  function turbulence(left: number, top: number) {
    return .49 * noise(left, top) + .25 * noise(left * 2, top * 2) + .14 * noise(left * 4, top * 4)
      + .08 * noise(left * 8, top * 8) + .04 * noise(left * 16, top * 16);
  }

  function layer(map: THREE.Texture, depth: number, width: number, height: number, top: number, additive = false) {
    const scale = (5 + depth) / 1000;
    const material = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width * scale, height * scale), material);
    mesh.position.set(0, (500 - top - height / 2) * scale, -depth);
    mesh.renderOrder = -100 - depth;
    root.add(mesh);
    return mesh;
  }

  const sky = canvas(3400, 620);
  sky.translate(1700, 0);
  const gradient = sky.createLinearGradient(0, 0, 0, 620);
  gradient.addColorStop(0, night.zenith);
  gradient.addColorStop(.63, night.sky);
  gradient.addColorStop(1, night.haze);
  sky.fillStyle = gradient;
  sky.fillRect(-1700, 0, 3400, 620);
  for (let star = 0; star < 2350; star++) {
    const left = random() * 3400 - 1700, top = random() * 540;
    const size = .7 + random() ** 7 * 2;
    sky.globalAlpha = (.3 + random() * .7) * (1 - top / 620);
    if (size > 2.4) {
      glow(sky, left, top, 10, night.rim + '99');
      sky.fillRect(left - .5, top - 6, 1, 12);
    }
    sky.fillStyle = night.moon;
    sky.fillRect(left, top, size, size);
  }
  sky.globalAlpha = 1;
  glow(sky, -318, 265, 645, night.rim + '83');
  glow(sky, -318, 265, 278, night.moon);
  const moon = canvas(380, 380);
  const pixels = moon.createImageData(380, 380);
  const tint = new THREE.Color(night.moon).convertLinearToSRGB();
  for (let index = 0; index < 380 * 380; index++) {
    const left = index % 380, top = Math.floor(index / 380);
    const radius = Math.hypot(left - 190, top - 190) / 188;
    if (radius > 1) continue;
    const maria = turbulence(left / 68, top / 70);
    const value = 1.07 - Math.max(0, maria - .44) * .97 - .12 * radius ** 4 + random() * .055;
    pixels.data.set([255 * tint.r * value, 255 * tint.g * value, 255 * tint.b * value, 255], index * 4);
  }
  moon.putImageData(pixels, 0, 0);
  for (let crater = 0; crater < 460; crater++) {
    const left = random() * 380, top = random() * 380;
    if (Math.hypot(left - 190, top - 190) < 172) glow(moon, left, top, 1 + random() ** 4 * 15, '#64445839');
  }
  sky.drawImage(moon.canvas, -508, 75);
  const skyMap = texture(sky);
  layer(skyMap, 10, 3400, 620, 0);

  const vapor = canvas(1800, 300);
  const veil = vapor.createImageData(1800, 300);
  for (let index = 0; index < 1800 * 300; index++) {
    const left = index % 1800, top = Math.floor(index / 1800);
    const density = turbulence(left / 98, top / 29 + 40 + Math.sin(left / 146));
    const light = 240 - density * 265;
    veil.data.set([light, light * 1.2, light * 1.5, (density - .42) * 730 * Math.sin(Math.PI * top / 300)], index * 4);
  }
  vapor.putImageData(veil, 0, 0);
  const clouds = layer(texture(vapor), 9, 3600, 600, 0);
  clouds.material.color.set(night.rim);
  clouds.material.opacity = .56;
  const mist = layer(clouds.material.map!, 4, 3600, 200, 508, true);
  mist.material.color.set(night.rim);

  function cliffs(depth: number, shore: number, base: number, rise: number, opacity: number) {
    const ridge = canvas(3400, shore + 64);
    ridge.translate(1700, shore);
    const path = new Path2D();
    path.moveTo(-1700, 0);
    for (let left = -1700; left <= 1700; left += 4) {
      const elevation = turbulence(left / 180, depth * 14);
      const height = Math.max(0, (Math.abs(left) - base) / (1700 - base)) ** .72 * rise;
      path.lineTo(left, -height * (.2 + elevation * 1.5) - random() * 6);
    }
    path.lineTo(1700, 0);
    ridge.fillStyle = night.deep;
    ridge.fill(path);
    for (let line = 0; line < 64; line++) {
      ridge.globalAlpha = (1 - line / 64) ** 2;
      const edge = base + line * 2 + random() * (24 + line * 2);
      ridge.fillRect(-1700, line, 1700 - edge, 1);
      ridge.fillRect(edge, line, 1700 - edge, 1);
    }
    layer(texture(ridge), depth, 3400, ridge.canvas.height, 0).material.opacity = opacity;
  }
  cliffs(8, 620, 60, 296, .41);
  cliffs(7, 634, 364, 360, .66);
  cliffs(6, 658, 660, 463, .93);

  const island = canvas(880, 700);
  island.translate(440, 0);
  lighthouse(island, random, night.rim);
  for (let rock = 0; rock < 165; rock++) {
    const left = random() * 780 - 390;
    const floor = 599 + rock * .48;
    const height = (1 - rock / 190) * Math.max(0, 1 - Math.abs(left) / 335) * (60 + random() * 73) + random() * 16;
    const width = 14 + random() * 61;
    island.save();
    island.translate(left, floor);
    island.scale(width / 100, height / 100);
    const peak = random() * 65 - 36;
    shape(island, night.deep, `M-92 12L-61 -54L${peak} -100L53 -84L97 10Z`);
    island.globalAlpha = (.1 + random() * .38) * (1 - rock / 180);
    shape(island, night.rim, `M-92 12L-61 -54L${peak} -100L-26 -32Z`);
    shape(island, night.haze, `M${peak} -100L53 -84L16 -70Z`);
    island.restore();
  }
  layer(texture(island), 5, 880, 700, 0);

  const ripples = new THREE.DataTexture(Uint8Array.from(field, value => value * 255), 256, 256, THREE.RedFormat);
  ripples.wrapS = ripples.wrapT = THREE.RepeatWrapping;
  ripples.magFilter = ripples.minFilter = THREE.LinearFilter;
  ripples.needsUpdate = true;
  const clock = { value: 0 };
  const water = new THREE.Mesh(new THREE.PlaneGeometry(51, 5.7), new THREE.ShaderMaterial({
    uniforms: { clock, waves: { value: ripples }, sky: { value: skyMap }, deep: { value: new THREE.Color(night.deep) } },
    vertexShader: `varying vec2 point;
      void main() {
        point = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `varying vec2 point;
      uniform sampler2D sky, waves;
      uniform vec3 deep;
      uniform float clock;
      void main() {
        float distanceDown = 1.0 - point.y;
        float across = point.x - 0.5;
        vec2 flow = vec2(across * .65, log(.14 + distanceDown) * .45);
        float wave = texture2D(waves, flow + vec2(clock * .013, clock * .026)).r
                   + texture2D(waves, flow * 1.91 - vec2(clock * .009, clock * .032)).r - 1.0;
        float drift = wave * (.045 + distanceDown * .19);
        vec3 reflection = texture2D(sky, vec2(point.x + drift, clamp(distanceDown + wave * .24, .01, .99))).rgb;
        float glint = smoothstep(.24, .75, wave);
        float beacon = max(0., 1. - abs(across + drift * .52) * 44.);
        vec3 color = reflection * (.23 + glint * .78) + vec3(1., .48, .13) * beacon * (.1 + glint * 1.9);
        gl_FragColor = vec4(mix(color, deep, .28 + .64 * distanceDown), 1.);
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false,
  }));
  water.position.set(0, -4.65, -10);
  water.renderOrder = -109.5;
  root.add(water);

  const ray = canvas(1024, 256);
  const shaft = ray.createImageData(1024, 256);
  for (let index = 0; index < 1024 * 256; index++) {
    const along = (index % 1024) / 1024;
    const spread = Math.abs(Math.floor(index / 1024) - 127.5) / (9 + along * 119);
    const edge = 1 - smooth(Math.min(1, Math.max(0, (spread - .35) / .65)));
    const intensity = edge * (1 - along) ** 2.3 * (.87 + .13 * noise(spread * 27, 1));
    shaft.data.set([255, 228, 159, 255 * intensity], index * 4);
  }
  ray.putImageData(shaft, 0, 0);
  const beam = layer(texture(ray), 3, 1900, 475, -17.5, true);
  beam.geometry.translate(7.6, 0, 0);
  const halo = canvas(400, 400);
  glow(halo, 200, 200, 200, '#ff92204d');
  glow(halo, 200, 200, 79, '#ffb13a99');
  glow(halo, 200, 200, 23, '#fffcd4');
  const flare = layer(texture(halo), 2, 400, 400, 20, true);
  function animate(time: number) {
    clock.value = time;
    clouds.position.x = 2.9 * Math.sin(time * .036);
    mist.position.x = -2.3 * Math.sin(time * .098);
    mist.material.opacity = .53 + .13 * Math.sin(time * .47);
    const sweep = time * .53 + .45;
    const facing = Math.sin(sweep);
    beam.scale.set(Math.cos(sweep), 1 + facing * .54, 1);
    beam.rotation.z = -.052 - .13 * facing;
    beam.material.opacity = .72 + .26 * facing;
    const flash = Math.max(0, facing) ** 32;
    flare.scale.set(1 + flash * 1.5, 1 + flash * .4, 1);
    flare.material.opacity = .75 + .25 * flash;
  }
  animate(0);
  return { root, animate };
}
