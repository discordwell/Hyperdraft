import type { Shot, Shots } from '../../../../packages/shell/src/cinema/scene.tsx';
import * as T from 'three';
import { P } from './palette.ts';

const MAX_SHOTS = 3;

function paint(hex: number): T.Color {
  return new T.Color(hex).convertSRGBToLinear();
}

function seedFor(shot: Shot): number {
  const a = Math.floor(shot.from[0] * 1000);
  const b = Math.floor(shot.from[1] * 1000);
  let h = Math.imul(a ^ 0x6d2b79f5, 2246822519);
  h = Math.imul(h ^ b, 3266489917);
  h = Math.imul(h ^ Math.floor(shot.lasts), 668265263);
  return (h >>> 0) / 4294967296;
}

function makePlane(data: T.InstancedBufferAttribute): T.BufferGeometry {
  const geometry = new T.PlaneGeometry(2, 2);
  geometry.setAttribute('shotData', data);
  return geometry;
}

function orient(matrix: T.Matrix4, x: number, y: number, z: number, sx: number, sy: number, angle: number, scale: T.Vector3): void {
  matrix.makeRotationZ(angle);
  scale.set(sx, sy, 1);
  matrix.scale(scale);
  matrix.setPosition(x, y, z);
}

function hide(matrix: T.Matrix4): void {
  matrix.makeScale(0, 0, 1);
  matrix.setPosition(0, 0, 0);
}

const vertex = `
  attribute vec4 shotData;
  varying vec2 vUv;
  varying vec4 vShot;
  void main() {
    vUv = position.xy;
    vShot = shotData;
    vec4 world = instanceMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * modelViewMatrix * world;
  }
`;

const starFragment = `
  precision mediump float;
  varying vec2 vUv;
  varying vec4 vShot;
  uniform vec3 hot;
  uniform vec3 amber;
  uniform vec3 rose;
  void main() {
    vec2 p = vUv;
    float x = p.x;
    float side = abs(p.y);
    float taper = mix(.34, .035, smoothstep(-.28, 1.0, x));
    float tongue = 1.0 - smoothstep(taper, taper + .055, side);
    tongue *= smoothstep(-.84, -.44, x) * (1.0 - smoothstep(.93, 1.0, x));
    vec2 heart = (p - vec2(-.46, 0.0)) * vec2(1.12, 1.0);
    float core = 1.0 - smoothstep(.0, .42, length(heart));
    float wobble = sin((x * 8.0 + vShot.w * 31.0)) * .06 + sin((x * 15.0 - vShot.w * 17.0)) * .035;
    float spikes = 1.0 - smoothstep(.02, .09, abs(side - (.20 + wobble + .08 * sin(x * 22.0 + vShot.w * 9.0))));
    spikes *= smoothstep(-.42, .05, x) * (1.0 - smoothstep(.75, .98, x));
    float shape = max(tongue, max(core, spikes * .68));
    if (shape < .01) discard;
    float rim = smoothstep(.18, .92, side / max(.04, taper));
    vec3 colour = mix(hot, amber, rim * .72);
    colour = mix(colour, rose, rim * rim * .72);
    colour = mix(colour, hot, core * .82);
    gl_FragColor = vec4(colour, shape * vShot.z);
  }
`;

const glowFragment = `
  precision mediump float;
  varying vec2 vUv;
  varying vec4 vShot;
  uniform vec3 amber;
  uniform vec3 rose;
  uniform vec3 hot;
  void main() {
    float d = length(vUv);
    float a = pow(max(0.0, 1.0 - d), 2.45) * vShot.x;
    vec3 c = mix(amber, rose, vShot.y);
    c = mix(c, hot, .34 * (1.0 - d));
    if (a < .002) discard;
    gl_FragColor = vec4(c, a);
  }
`;

const smokeFragment = `
  precision mediump float;
  varying vec2 vUv;
  varying vec4 vShot;
  uniform vec3 violet;
  uniform vec3 slate;
  uniform vec3 warm;
  uniform vec3 hot;
  float puff(vec2 p, vec2 c, float r) {
    return 1.0 - smoothstep(r * .62, r, length(p - c));
  }
  void main() {
    vec2 p = vUv;
    float age = vShot.x;
    float kind = vShot.y;
    float warmPart = 1.0 - smoothstep(.0, .14, age);
    float n = sin(p.x * 8.0 + vShot.w * 19.0) * .045 + sin(p.y * 11.0 - vShot.w * 27.0) * .035;
    float cloud = 0.0;
    cloud = max(cloud, puff(p, vec2(-.43, -.10 + age * .16), .38 + age * .10));
    cloud = max(cloud, puff(p, vec2(-.09, .09 + age * .25), .47 + age * .13));
    cloud = max(cloud, puff(p, vec2(.30, -.05 + age * .31), .34 + age * .14));
    cloud = max(cloud, puff(p, vec2(.05, -.38 + age * .05), .27 + age * .11));
    cloud = max(cloud, puff(p, vec2(.55, .24 + age * .20), .28 + age * .13));
    cloud = clamp(cloud + n, 0.0, 1.0);
    float below = smoothstep(-1.0, .65, p.y);
    vec3 smoke = mix(violet * .62, slate, below * .62);
    smoke = mix(smoke, mix(warm, hot, .42), warmPart);
    if (kind > 1.5) {
      float flecks = smoothstep(.54, .91, sin((p.x + vShot.w) * 31.0) * sin((p.y - vShot.w) * 27.0));
      float ember = cloud * flecks * (1.0 - smoothstep(.32, 1.0, age));
      smoke = mix(warm, hot, .45 + .35 * sin(vShot.w * 37.0));
      gl_FragColor = vec4(smoke, ember * .62);
    } else {
      gl_FragColor = vec4(smoke, cloud * (1.0 - smoothstep(.58, 1.0, age)) * .34);
    }
    if (gl_FragColor.a < .006) discard;
  }
`;

const projectileFragment = `
  precision mediump float;
  varying vec2 vUv;
  varying vec4 vShot;
  uniform vec3 hot;
  uniform vec3 amber;
  uniform vec3 rose;
  uniform vec3 iron;
  uniform vec3 steel;
  void main() {
    vec2 p = vUv;
    float kind = vShot.x;
    float progress = vShot.y;
    float alpha = vShot.z;
    float seed = vShot.w;
    if (kind < .5) {
      float line = 1.0 - smoothstep(.035, .16, abs(p.y) * (1.0 + .4 * (1.0 - p.x)));
      line *= smoothstep(-.98, -.42, p.x);
      float head = 1.0 - smoothstep(.0, .29, length((p - vec2(.73, 0.0)) * vec2(1.0, 1.6)));
      float tail = (1.0 - smoothstep(-.98, .55, p.x)) * (1.0 - smoothstep(.04, .20, abs(p.y))) * .33;
      float a = max(line * (.53 + .47 * p.x), head) * alpha;
      vec3 c = mix(rose, amber, clamp(p.x * .65 + .52, 0.0, 1.0));
      c = mix(c, hot, head * .9);
      gl_FragColor = vec4(c, a + tail * alpha * .20);
    } else if (kind < 1.5) {
      vec2 shellP = (p - vec2(.72, 0.0)) * vec2(1.0, 4.0);
      float shell = 1.0 - smoothstep(.0, .27, length(shellP));
      float rim = smoothstep(.10, .26, length(shellP)) * shell;
      float trail = (1.0 - smoothstep(-.94, .42, p.x)) * (1.0 - smoothstep(.03, .19, abs(p.y)));
      float sparks = 1.0 - smoothstep(0.0, .88, abs(sin(p.x * 33.0 + seed * 41.0) * .12 - p.y));
      vec3 c = mix(steel, iron, .58 + .22 * p.y);
      c = mix(c, amber, rim);
      c = mix(c, hot, rim * rim);
      gl_FragColor = vec4(c, max(shell, trail * .25 + sparks * trail * .4) * alpha);
    } else {
      float rag = .14 * sin(p.y * 13.0 + seed * 24.0) + .09 * sin(p.y * 29.0 - seed * 12.0);
      float body = smoothstep(-.98, -.72, p.x) * (1.0 - smoothstep(.84 + rag, .99 + rag, p.x));
      float edge = 1.0 - smoothstep(.06, .38, abs(p.y) - .05 * sin(p.x * 21.0 + seed * 19.0));
      float torn = (1.0 - smoothstep(0.0, .12, abs(p.y - rag * 1.8))) * smoothstep(.52, .95, p.x);
      float a = max(body * edge, torn) * alpha;
      vec3 c = mix(rose, amber, smoothstep(.0, .75, abs(p.y)));
      c = mix(c, hot, 1.0 - smoothstep(.0, .28, abs(p.y)));
      gl_FragColor = vec4(c, a);
    }
    if (gl_FragColor.a < .004) discard;
  }
`;

const impactFragment = `
  precision mediump float;
  varying vec2 vUv;
  varying vec4 vShot;
  uniform vec3 hot;
  uniform vec3 amber;
  uniform vec3 rose;
  uniform vec3 grit;
  void main() {
    vec2 p = vUv;
    float age = vShot.x;
    float alpha = vShot.y;
    float seed = vShot.z;
    float r = length(p);
    float ring = (1.0 - smoothstep(.11, .28, abs(r - (.24 + age * .35)))) * (1.0 - smoothstep(.76, 1.0, age));
    float rays = 0.0;
    for (int i = 0; i < 7; i++) {
      float fi = float(i);
      float angle = fi * .897 + seed * 6.2831853;
      vec2 d = vec2(cos(angle), sin(angle));
      float along = dot(p, d);
      float across = abs(dot(p, vec2(-d.y, d.x)));
      rays = max(rays, (1.0 - smoothstep(.025, .075, across)) * smoothstep(.02, .42 + age * .38, along) * (1.0 - smoothstep(.38 + age * .48, .72 + age * .44, along)));
    }
    float dust = (1.0 - smoothstep(.32, .94, r)) * (0.5 + .5 * sin((p.x + seed) * 31.0) * sin((p.y - seed) * 27.0));
    float a = max(ring, max(rays, dust * .52)) * alpha;
    vec3 c = mix(rose, amber, clamp(r * 1.3, 0.0, 1.0));
    c = mix(c, hot, rays);
    c = mix(c, grit, dust * .45);
    gl_FragColor = vec4(c, a);
    if (a < .006) discard;
  }
`;

export function makeShots(): Shots {
  const root = new T.Group();
  root.visible = false;

  const starData = new T.InstancedBufferAttribute(new Float32Array(MAX_SHOTS * 4), 4);
  const glowData = new T.InstancedBufferAttribute(new Float32Array(MAX_SHOTS * 4), 4);
  const smokeData = new T.InstancedBufferAttribute(new Float32Array(MAX_SHOTS * 4), 4);
  const projectileData = new T.InstancedBufferAttribute(new Float32Array(MAX_SHOTS * 4), 4);
  const impactData = new T.InstancedBufferAttribute(new Float32Array(MAX_SHOTS * 4), 4);

  const starMaterial = new T.ShaderMaterial({
    vertexShader: vertex, fragmentShader: starFragment, transparent: true, depthWrite: false,
    blending: T.AdditiveBlending, toneMapped: false,
    uniforms: { hot: { value: paint(P.ice) }, amber: { value: paint(P.wick) }, rose: { value: paint(P.vigil) } }
  });
  const glowMaterial = new T.ShaderMaterial({
    vertexShader: vertex, fragmentShader: glowFragment, transparent: true, depthWrite: false,
    blending: T.AdditiveBlending, toneMapped: false,
    uniforms: { hot: { value: paint(P.flare) }, amber: { value: paint(P.wick) }, rose: { value: paint(P.vigil) } }
  });
  const smokeMaterial = new T.ShaderMaterial({
    vertexShader: vertex, fragmentShader: smokeFragment, transparent: true, depthWrite: false,
    blending: T.NormalBlending, toneMapped: false,
    uniforms: { violet: { value: paint(P.violet) }, slate: { value: paint(P.slate) }, warm: { value: paint(P.bronze) }, hot: { value: paint(P.wick) } }
  });
  const projectileMaterial = new T.ShaderMaterial({
    vertexShader: vertex, fragmentShader: projectileFragment, transparent: true, depthWrite: false,
    blending: T.NormalBlending, toneMapped: false,
    uniforms: { hot: { value: paint(P.ice) }, amber: { value: paint(P.wick) }, rose: { value: paint(P.vigil) }, iron: { value: paint(P.iron) }, steel: { value: paint(P.steel) } }
  });
  const impactMaterial = new T.ShaderMaterial({
    vertexShader: vertex, fragmentShader: impactFragment, transparent: true, depthWrite: false,
    blending: T.NormalBlending, toneMapped: false,
    uniforms: { hot: { value: paint(P.ice) }, amber: { value: paint(P.wick) }, rose: { value: paint(P.vigil) }, grit: { value: paint(P.ash) } }
  });

  const star = new T.InstancedMesh(makePlane(starData), starMaterial, MAX_SHOTS);
  const glow = new T.InstancedMesh(makePlane(glowData), glowMaterial, MAX_SHOTS);
  const smoke = new T.InstancedMesh(makePlane(smokeData), smokeMaterial, MAX_SHOTS);
  const projectile = new T.InstancedMesh(makePlane(projectileData), projectileMaterial, MAX_SHOTS);
  const impact = new T.InstancedMesh(makePlane(impactData), impactMaterial, MAX_SHOTS);
  const layers = [star, glow, smoke, projectile, impact];
  for (const layer of layers) {
    layer.frustumCulled = false;
    root.add(layer);
  }
  smoke.renderOrder = 4;
  glow.renderOrder = 6;
  projectile.renderOrder = 8;
  star.renderOrder = 10;
  impact.renderOrder = 12;

  const matrix = new T.Matrix4();
  const scale = new T.Vector3();
  const hidden = new T.Matrix4();
  hide(hidden);
  for (let i = 0; i < MAX_SHOTS; i++) {
    star.setMatrixAt(i, hidden);
    glow.setMatrixAt(i, hidden);
    smoke.setMatrixAt(i, hidden);
    projectile.setMatrixAt(i, hidden);
    impact.setMatrixAt(i, hidden);
  }
  star.instanceMatrix.needsUpdate = true;
  glow.instanceMatrix.needsUpdate = true;
  smoke.instanceMatrix.needsUpdate = true;
  projectile.instanceMatrix.needsUpdate = true;
  impact.instanceMatrix.needsUpdate = true;

  const draw = (shots: readonly Shot[]): void => {
    root.visible = shots.length > 0;
    for (let i = 0; i < MAX_SHOTS; i++) {
      if (i >= shots.length) {
        star.setMatrixAt(i, hidden);
        glow.setMatrixAt(i, hidden);
        smoke.setMatrixAt(i, hidden);
        projectile.setMatrixAt(i, hidden);
        impact.setMatrixAt(i, hidden);
        starData.setXYZW(i, 0, 0, 0, 0);
        glowData.setXYZW(i, 0, 0, 0, 0);
        smokeData.setXYZW(i, 0, 0, 0, 0);
        projectileData.setXYZW(i, 0, 0, 0, 0);
        impactData.setXYZW(i, 0, 0, 0, 0);
        continue;
      }
      const shot = shots[i]!;
      const age = Math.max(0, shot.ms);
      const fromX = shot.from[0];
      const fromY = shot.from[1];
      let dx = -1;
      let dy = 0;
      let distance = 1;
      if (shot.to !== null) {
        dx = shot.to[0] - fromX;
        dy = shot.to[1] - fromY;
        distance = Math.hypot(dx, dy);
        if (distance < .001) { dx = -1; dy = 0; distance = 1; }
        else { dx /= distance; dy /= distance; }
      }
      const angle = Math.atan2(dy, dx);
      const seed = seedFor(shot);
      const cannon = shot.art === 'enemy/pay_wagon' && shot.flight >= 100;
      const cook = shot.art === 'enemy/cook';
      const kind = cannon ? 1 : cook ? 2 : 0;
      const figureScale = Math.max(.75, Math.min(1.8, shot.tall / 1.6));
      const starLife = 1 - Math.min(1, Math.max(0, (age - 58) / 32));
      const starLength = cannon ? 1.5 : cook ? .72 : .45;
      const starWidth = cannon ? .32 * figureScale : cook ? .25 : .14;
      const starX = fromX + dx * starLength * .34;
      const starY = fromY + dy * starLength * .34;
      orient(matrix, starX, starY, 2.78, starLength * .5, starWidth * .5, angle, scale);
      star.setMatrixAt(i, matrix);
      starData.setXYZW(i, starLength, starWidth, starLife, seed);

      const glowLife = 1 - Math.min(1, Math.max(0, (age - 38) / 102));
      const glowSize = cannon ? .92 * figureScale : cook ? .60 : .44;
      orient(matrix, fromX + dx * .04, fromY + dy * .04, 2.70, glowSize, glowSize, 0, scale);
      glow.setMatrixAt(i, matrix);
      glowData.setXYZW(i, glowLife, .18 + .55 * seed, 0, 0);

      const flight = Math.max(1, shot.flight);
      const smokeAge = Math.min(1, age / 600);
      const smokeMove = Math.min(.19, age * .00075);
      const smokeX = fromX + dx * smokeMove;
      const smokeY = fromY + dy * smokeMove + .16 * smokeAge;
      const smokeSize = (cannon ? .44 * figureScale : cook ? .26 : .18) * (1 + 2 * smokeAge);
      orient(matrix, smokeX, smokeY, 2.59, smokeSize, smokeSize * 1.12, 0, scale);
      smoke.setMatrixAt(i, matrix);
      const emberLife = cook ? (age <= flight + 160 ? 1 - Math.min(1, Math.max(0, (age - flight) / 160)) : 0) : 1;
      smokeData.setXYZW(i, smokeAge, kind, emberLife, seed);

      const arrived = age >= flight;
      const progress = Math.min(1, age / flight);
      const after = Math.min(1, Math.max(0, (age - flight) / 160));
      const fireLength = cook && shot.to !== null ? distance * progress + distance * after * .18 + .03 : (cannon ? 1.10 : .52);
      const projectileHeadX = cook && shot.to !== null ? fromX + dx * (distance * progress + distance * after * .18) : fromX + dx * distance * progress;
      const projectileHeadY = cook && shot.to !== null ? fromY + dy * (distance * progress + distance * after * .18) : fromY + dy * distance * progress;
      const projectileTail = fireLength;
      const projectileCenterX = projectileHeadX - dx * projectileTail * .5;
      const projectileCenterY = projectileHeadY - dy * projectileTail * .5;
      const projectileWidth = cannon ? .25 * figureScale : cook ? .23 : .055;
      const projectileAlpha = cook ? (age <= flight + 160 ? 1 - Math.max(0, (age - flight - 120) / 40) : 0) : (arrived ? 0 : 1);
      orient(matrix, projectileCenterX, projectileCenterY, 2.73, projectileTail * .5, projectileWidth * .5, angle, scale);
      projectile.setMatrixAt(i, matrix);
      projectileData.setXYZW(i, kind, progress, projectileAlpha, seed);

      if (shot.to !== null && age >= flight && age <= flight + 120) {
        const burstAge = Math.max(0, (age - flight) / 120);
        const burstDistance = .05 + burstAge * .38;
        orient(matrix, shot.to[0] + dx * burstDistance, shot.to[1] + dy * burstDistance, 2.84, .36 + burstAge * .10, .36 + burstAge * .10, angle, scale);
        impact.setMatrixAt(i, matrix);
        impactData.setXYZW(i, burstAge, 1 - burstAge, seed, 0);
      } else {
        impact.setMatrixAt(i, hidden);
        impactData.setXYZW(i, 0, 0, seed, 0);
      }
    }
    star.instanceMatrix.needsUpdate = true;
    glow.instanceMatrix.needsUpdate = true;
    smoke.instanceMatrix.needsUpdate = true;
    projectile.instanceMatrix.needsUpdate = true;
    impact.instanceMatrix.needsUpdate = true;
    starData.needsUpdate = true;
    glowData.needsUpdate = true;
    smokeData.needsUpdate = true;
    projectileData.needsUpdate = true;
    impactData.needsUpdate = true;
  };

  return { root, draw };
}
