// The renderer, in the browser: a built model (fig.ts) becomes one InstancedMesh of unit cubes per part, posed by part
// groups, drawn by a fixed camera and fixed lights, then a keyline pass at SS times the size and a box filter down.
// render.ts drives it through window.hk; nothing here knows which subject it draws.
import * as THREE from "./vendor/three-0.169.0.module.min.js";

// The fixed camera and lights, the same for every subject.
export const PITCH = 14; // degrees the camera looks down
const SS = 3; // supersampling for the keyline and edges
const INK = [0.055, 0.075, 0.12]; // keyline, sRGB
const LIGHT = {
  skyTop: [0.62, 0.72, 0.86], // hemisphere, linear multipliers
  skyLow: [0.22, 0.27, 0.33],
  ambient: 0.62,
  moonDir: new THREE.Vector3(-0.45, 0.85, 0.4).normalize(),
  moon: [0.78, 0.86, 1.0],
  moonK: 0.62,
  warmDir: new THREE.Vector3(0.85, 0.12, 0.5).normalize(),
  warm: [1.0, 0.82, 0.52],
  warmK: 0.42,
};

const canvas = document.getElementById("c");
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // shaders write the bytes they mean
renderer.setClearColor(0x000000, 0);

const cube = new THREE.BoxGeometry(1, 1, 1);

const voxelVert = /* glsl */ `
attribute vec4 iCol;
attribute vec3 iAoA;
attribute vec3 iAoB;
varying vec4 vCol;
varying vec3 vN;
varying vec3 vLocal;
varying vec3 vCell;
varying vec4 vAo;
varying vec3 vWorld;
vec4 unpack(float p) { return vec4(mod(p, 4.0), mod(floor(p / 4.0), 4.0), mod(floor(p / 16.0), 4.0), floor(p / 64.0)); }
void main() {
  vCol = iCol;
  vLocal = position;
  vCell = instanceMatrix[3].xyz - 0.5;
  float p = normal.x > 0.5 ? iAoA.x : normal.x < -0.5 ? iAoA.y : normal.y > 0.5 ? iAoA.z : normal.y < -0.5 ? iAoB.x : normal.z > 0.5 ? iAoB.y : iAoB.z;
  vAo = unpack(p);
  vN = normalize(mat3(modelMatrix) * normal);
  vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const voxelFrag = /* glsl */ `
uniform vec3 uSkyTop, uSkyLow, uMoonDir, uMoon, uWarmDir, uWarm;
uniform float uAmbient, uMoonK, uWarmK, uGrain, uLampR;
uniform vec3 uLampPos, uLampCol;
varying vec3 vWorld;
varying vec4 vCol;
varying vec3 vN;
varying vec3 vLocal;
varying vec3 vCell;
varying vec4 vAo;
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
void main() {
  vec3 n = normalize(vN);
  vec3 a = abs(vLocal) ;
  // in-face coordinates 0..1 for this face (object-space normal is the largest local axis)
  vec2 uv; vec2 cellUv;
  vec3 pos = vCell + vLocal + 0.5;
  if (a.x > a.y && a.x > a.z) { uv = vLocal.yz + 0.5; cellUv = pos.yz; }
  else if (a.y > a.z) { uv = vLocal.xz + 0.5; cellUv = pos.xz; }
  else { uv = vLocal.xy + 0.5; cellUv = pos.xy; }
  float ao = mix(mix(vAo.x, vAo.y, uv.x), mix(vAo.z, vAo.w, uv.x), uv.y) / 3.0;
  vec3 albedo = lin(vCol.rgb);
  vec3 col;
  if (vCol.a > 0.5) {
    col = albedo * 1.15;
  } else {
    vec3 hemi = mix(uSkyLow, uSkyTop, 0.5 + 0.5 * n.y) * uAmbient;
    vec3 light = hemi + uMoon * uMoonK * max(dot(n, uMoonDir), 0.0) + uWarm * uWarmK * max(dot(n, uWarmDir), 0.0);
    if (uLampR > 0.0) {
      vec3 d = uLampPos - vWorld;
      float fall = 1.0 - smoothstep(0.0, uLampR, length(d));
      light += uLampCol * 1.4 * fall * fall * (0.35 + 0.65 * max(dot(n, normalize(d)), 0.0));
    }
    col = albedo * light * mix(0.58, 1.0, ao);
  }
  if (uGrain > 1.5) {
    vec2 f = fract(cellUv / uGrain) * uGrain;
    float e = min(min(f.x, uGrain - f.x), min(f.y, uGrain - f.y));
    col *= mix(0.62, 1.0, smoothstep(0.0, 0.22, e));
  }
  gl_FragColor = vec4(pow(col, vec3(1.0 / 2.2)), 1.0);
}`;

const idFrag = /* glsl */ `
uniform float uId;
void main() { gl_FragColor = vec4(uId / 255.0, 0.0, 0.0, 1.0); }`;
const idVert = /* glsl */ `
void main() { gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }`;

function voxelMaterial(grain, lamp) {
  return new THREE.ShaderMaterial({
    vertexShader: voxelVert,
    fragmentShader: voxelFrag,
    uniforms: {
      uSkyTop: { value: new THREE.Vector3(...LIGHT.skyTop) },
      uSkyLow: { value: new THREE.Vector3(...LIGHT.skyLow) },
      uAmbient: { value: LIGHT.ambient },
      uMoonDir: { value: LIGHT.moonDir },
      uMoon: { value: new THREE.Vector3(...LIGHT.moon) },
      uMoonK: { value: LIGHT.moonK },
      uWarmDir: { value: LIGHT.warmDir },
      uWarm: { value: new THREE.Vector3(...LIGHT.warm) },
      uWarmK: { value: LIGHT.warmK },
      uGrain: { value: grain },
      uLampR: { value: lamp ? lamp.radius : 0 },
      uLampPos: { value: new THREE.Vector3(...(lamp ? lamp.at : [0, 0, 0])) },
      uLampCol: { value: new THREE.Vector3(...(lamp ? lamp.rgb.map((c) => c ** 2.2) : [0, 0, 0])) },
    },
  });
}

/** Build the scene graph for a model: facing group > root group > part groups (each holding its InstancedMesh). */
function decode(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Float32Array(bytes.buffer);
}

function build(model) {
  for (const p of model.parts) if (typeof p.data === "string") p.data = decode(p.data);
  const scene = new THREE.Scene();
  const facing = new THREE.Group();
  facing.rotation.y = model.kind === "figure" ? (-model.facing * Math.PI) / 180 : 0;
  const root = new THREE.Group();
  facing.add(root);
  scene.add(facing);
  const groups = new Map();
  const meshes = [];
  model.parts.forEach((p, idx) => {
    const g = new THREE.Group();
    g.position.set(...p.at);
    (p.parent ? groups.get(p.parent) : root).add(g);
    groups.set(p.name, g);
    const mesh = new THREE.InstancedMesh(cube.clone(), voxelMaterial(p.grain, model.view.lamp), p.count);
    const col = new Float32Array(p.count * 4);
    const aoA = new Float32Array(p.count * 3);
    const aoB = new Float32Array(p.count * 3);
    const m = new THREE.Matrix4();
    for (let i = 0; i < p.count; i++) {
      const d = p.data.subarray(i * 13, i * 13 + 13);
      m.makeTranslation(d[0] + 0.5, d[1] + 0.5, d[2] + 0.5);
      mesh.setMatrixAt(i, m);
      col.set([d[3], d[4], d[5], d[6]], i * 4);
      aoA.set([d[7], d[8], d[9]], i * 3);
      aoB.set([d[10], d[11], d[12]], i * 3);
    }
    mesh.geometry.setAttribute("iCol", new THREE.InstancedBufferAttribute(col, 4));
    mesh.geometry.setAttribute("iAoA", new THREE.InstancedBufferAttribute(aoA, 3));
    mesh.geometry.setAttribute("iAoB", new THREE.InstancedBufferAttribute(aoB, 3));
    mesh.frustumCulled = false;
    mesh.userData = { colourMat: mesh.material, idMat: new THREE.ShaderMaterial({ vertexShader: idVert, fragmentShader: idFrag, uniforms: { uId: { value: idx + 1 } } }), part: p };
    g.add(mesh);
    meshes.push(mesh);
  });
  return { scene, root, groups, meshes };
}

function applyPose(model, built, poseName) {
  const pose = model.poses[poseName];
  if (!pose) throw new Error(`no pose ${poseName}`);
  const set = (g, j, base) => {
    const [sw, tw, sp, dx, dy, dz] = j ?? [0, 0, 0, 0, 0, 0];
    g.position.set(base[0] + dx, base[1] + dy, base[2] + dz);
    g.rotation.set((sp * Math.PI) / 180, (tw * Math.PI) / 180, (sw * Math.PI) / 180, "ZYX");
  };
  set(built.root, pose.joints.root, [0, 0, 0]);
  for (const p of model.parts) {
    set(built.groups.get(p.name), pose.joints[p.name], p.at);
    built.groups.get(p.name).visible = pose.visible[p.name];
  }
  built.scene.updateMatrixWorld(true);
}

function makeCamera() {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 4000);
  const pitch = (PITCH * Math.PI) / 180;
  cam.position.set(0, Math.sin(pitch) * 1000, Math.cos(pitch) * 1000);
  cam.up.set(0, 1, 0);
  cam.lookAt(0, 0, 0);
  cam.updateMatrixWorld(true);
  return cam;
}

/** Camera-space bounds (x right, y up) of every visible voxel corner, over the given poses. */
function bounds(model, built, cam, poses) {
  const inv = cam.matrixWorldInverse;
  const b = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity };
  const v = new THREE.Vector3();
  const m = new THREE.Matrix4();
  for (const pose of poses) {
    applyPose(model, built, pose);
    for (const mesh of built.meshes) {
      if (!mesh.parent.visible || !visibleChain(mesh)) continue;
      m.multiplyMatrices(inv, mesh.matrixWorld);
      const d = mesh.userData.part.data;
      for (let i = 0; i < mesh.userData.part.count; i++) {
        const x = d[i * 13], y = d[i * 13 + 1], z = d[i * 13 + 2];
        for (let c = 0; c < 8; c++) {
          v.set(x + (c & 1), y + ((c >> 1) & 1), z + ((c >> 2) & 1)).applyMatrix4(m);
          if (v.x < b.minX) b.minX = v.x;
          if (v.x > b.maxX) b.maxX = v.x;
          if (v.y < b.minY) b.minY = v.y;
          if (v.y > b.maxY) b.maxY = v.y;
        }
      }
    }
  }
  return b;
}

function visibleChain(o) {
  for (let p = o; p; p = p.parent) if (!p.visible) return false;
  return true;
}

const quadGeo = new THREE.PlaneGeometry(2, 2);
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const fsVert = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

function compositeMaterial(maxR) {
  return new THREE.ShaderMaterial({
    defines: { MAXR: maxR },
    vertexShader: fsVert,
    uniforms: {
      tColor: { value: null }, tId: { value: null }, tDepth: { value: null },
      uRes: { value: new THREE.Vector2() }, uR: { value: 1 }, uRin: { value: 1 },
      uInk: { value: new THREE.Vector3(...INK) }, uNear: { value: 0.1 }, uFar: { value: 4000 }, uT: { value: 1.5 },
      uSky: { value: 0 }, uSkyTop: { value: new THREE.Vector3() }, uSkyBottom: { value: new THREE.Vector3() }, uStars: { value: 0 },
    },
    fragmentShader: /* glsl */ `
      uniform sampler2D tColor, tId, tDepth;
      uniform vec2 uRes; uniform float uR, uRin, uNear, uFar, uT, uSky, uStars;
      uniform vec3 uInk, uSkyTop, uSkyBottom;
      varying vec2 vUv;
      float depthAt(vec2 px) { return uNear + texture2D(tDepth, px / uRes).r * (uFar - uNear); }
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        vec2 px = gl_FragCoord.xy;
        vec4 c = texture2D(tColor, vUv);
        float myId = texture2D(tId, vUv).r;
        float myD = depthAt(px);
        float dOut = 1e9; float dIn = 1e9;
        for (int dy = -MAXR; dy <= MAXR; dy++) {
          for (int dx = -MAXR; dx <= MAXR; dx++) {
            vec2 o = vec2(float(dx), float(dy));
            float l = length(o);
            if (l > uR + 1.0) continue;
            vec2 q = px + o;
            if (q.x < 0.0 || q.y < 0.0 || q.x >= uRes.x || q.y >= uRes.y) continue;
            float a = texture2D(tColor, q / uRes).a;
            if (a < 0.5) continue;
            if (c.a < 0.5) { dOut = min(dOut, l); continue; }
            if (l > uRin + 1.0) continue;
            float nd = depthAt(q);
            float nid = texture2D(tId, q / uRes).r;
            bool front = nd < myD - uT || (abs(nid - myId) > 0.001 && nd < myD - 0.35);
            if (front) dIn = min(dIn, l);
          }
        }
        vec4 bg = vec4(0.0);
        if (uSky > 0.5) {
          vec3 s = mix(uSkyBottom, uSkyTop, smoothstep(0.55, 1.0, vUv.y)); // the band over the ridge glows
          vec2 cell = floor(px / 6.0);
          float h = hash(cell);
          if (h < uStars) { vec2 f = fract(px / 6.0) - 0.5; s = mix(s, vec3(0.85, 0.92, 1.0), (1.0 - smoothstep(0.08, 0.3, length(f))) * (0.5 + 0.5 * hash(cell + 7.0))); }
          bg = vec4(s, 1.0);
        }
        vec4 outc;
        if (c.a < 0.5) {
          float k = 1.0 - smoothstep(uR - 0.5, uR + 0.5, dOut);
          outc = mix(bg, vec4(uInk, 1.0), k);
        } else {
          float k = 1.0 - smoothstep(uRin - 0.5, uRin + 0.5, dIn);
          outc = vec4(mix(c.rgb, uInk, k), 1.0);
        }
        gl_FragColor = vec4(outc.rgb * outc.a, outc.a); // premultiplied
      }`,
  });
}

const downMat = new THREE.ShaderMaterial({
  defines: { SS },
  vertexShader: fsVert,
  uniforms: { tSrc: { value: null }, uSrcRes: { value: new THREE.Vector2() } },
  fragmentShader: /* glsl */ `
    uniform sampler2D tSrc; uniform vec2 uSrcRes;
    void main() {
      vec2 base = floor(gl_FragCoord.xy) * float(SS);
      vec4 acc = vec4(0.0);
      for (int y = 0; y < SS; y++) for (int x = 0; x < SS; x++) acc += texture2D(tSrc, (base + vec2(float(x), float(y)) + 0.5) / uSrcRes);
      gl_FragColor = acc / float(SS * SS);
    }`,
});

function target(w, h, depth) {
  const rt = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true });
  if (depth) rt.depthTexture = new THREE.DepthTexture(w, h, THREE.FloatType);
  return rt;
}

const compMats = new Map();

/** Draw one picture. Returns a PNG data URL and where the baseline (y = 0 under the figure's origin) falls. */
function draw(model, built, cam, frame, opts) {
  const { W, H, sky } = frame;
  const sw = W * SS, sh = H * SS;
  const rtColor = target(sw, sh, false);
  const rtId = target(sw, sh, true);
  const rtComp = target(sw, sh, false);
  renderer.setSize(sw, sh, false);
  renderer.setRenderTarget(rtColor);
  renderer.clear();
  renderer.render(built.scene, cam);
  for (const m of built.meshes) m.material = m.userData.idMat;
  renderer.setRenderTarget(rtId);
  renderer.clear();
  renderer.render(built.scene, cam);
  for (const m of built.meshes) m.material = m.userData.colourMat;
  const R = opts.keyline * SS;
  const maxR = Math.ceil(R + 1);
  if (!compMats.has(maxR)) compMats.set(maxR, compositeMaterial(maxR));
  const comp = compMats.get(maxR);
  const u = comp.uniforms;
  u.tColor.value = rtColor.texture; u.tId.value = rtId.texture; u.tDepth.value = rtId.depthTexture;
  u.uRes.value.set(sw, sh); u.uR.value = R; u.uRin.value = R * 0.55;
  u.uNear.value = cam.near; u.uFar.value = cam.far; u.uT.value = opts.depthStep ?? 1.6;
  u.uSky.value = sky ? 1 : 0;
  if (sky) { u.uSkyTop.value.set(...sky.top); u.uSkyBottom.value.set(...sky.bottom); u.uStars.value = sky.stars; }
  const quad = new THREE.Mesh(quadGeo, comp);
  const qs = new THREE.Scene(); qs.add(quad);
  renderer.setRenderTarget(rtComp);
  renderer.clear();
  renderer.render(qs, quadCam);
  quad.material = downMat;
  downMat.uniforms.tSrc.value = rtComp.texture;
  downMat.uniforms.uSrcRes.value.set(sw, sh);
  renderer.setRenderTarget(null);
  renderer.setSize(W, H, false);
  renderer.clear();
  renderer.render(qs, quadCam);
  const url = canvas.toDataURL("image/png");
  rtColor.dispose(); rtId.dispose(); rtComp.dispose();
  return url;
}

const cache = new Map();

/** Hand the page a built model once; render jobs then name it. Returns the ms the scene graph took to build. */
function load(model) {
  const t0 = performance.now();
  const old = cache.get(model.name);
  if (old) for (const m of old.meshes) m.geometry.dispose();
  cache.set(model.name, { ...build(model), model });
  return performance.now() - t0;
}

/**
 * job: { name, pose, ppv?, height?, keyline, pad? }
 *  figure: ppv (px per voxel) or height (px from the idle figure's top to its baseline); framing covers every pose so a
 *          figure's pictures line up. scene: the model's own frame, look and zoom (ppv overrides zoom when given).
 */
function render(job) {
  const t0 = performance.now();
  const built = cache.get(job.name);
  if (!built) throw new Error(`load ${job.name} first`);
  const model = built.model;
  const cam = makeCamera();
  let W, H, baseline, ppv, originX = 0;
  if (model.kind === "figure") {
    const all = bounds(model, built, cam, model.poseOrder);
    const origin = new THREE.Vector3(0, 0, 0).applyMatrix4(cam.matrixWorldInverse);
    if (job.height) {
      const idle = bounds(model, built, cam, ["idle"]);
      ppv = job.height / (idle.maxY - origin.y);
    } else ppv = job.ppv;
    const pad = (job.pad ?? 6) + job.keyline;
    const L = all.minX - pad / ppv, R = all.maxX + pad / ppv;
    const T = all.maxY + pad / ppv, B = Math.min(all.minY, origin.y) - pad / ppv;
    W = Math.ceil((R - L) * ppv);
    H = Math.ceil((T - B) * ppv);
    cam.left = L; cam.right = L + W / ppv; cam.top = T; cam.bottom = T - H / ppv;
    baseline = (T - origin.y) * ppv;
    originX = (origin.x - L) * ppv;
  } else {
    ppv = job.ppv ?? model.view.zoom;
    [W, H] = model.view.frame;
    const c = new THREE.Vector3(...model.view.look).applyMatrix4(cam.matrixWorldInverse);
    cam.left = c.x - W / 2 / ppv; cam.right = c.x + W / 2 / ppv;
    cam.top = c.y + H / 2 / ppv; cam.bottom = c.y - H / 2 / ppv;
    const origin = new THREE.Vector3(0, 0, 0).applyMatrix4(cam.matrixWorldInverse);
    baseline = (cam.top - origin.y) * ppv;
    originX = (origin.x - cam.left) * ppv;
  }
  cam.updateProjectionMatrix();
  applyPose(model, built, job.pose);
  const url = draw(model, built, cam, { W, H, sky: model.kind === "scene" ? model.view.sky : null }, job);
  return { url, W, H, baseline, originX, ppv, ms: performance.now() - t0 };
}

/** Lay pictures on one canvas: items [{url, x, y, w?, h?}], a plain ground colour. */
async function compose(W, H, ground, items) {
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  g.imageSmoothingQuality = "high";
  if (ground) { g.fillStyle = ground; g.fillRect(0, 0, W, H); }
  for (const it of items) {
    const img = new Image();
    img.src = it.url;
    await img.decode();
    const w = it.w ?? img.width, h = it.h ?? img.height;
    if (it.flip) {
      g.save();
      g.translate(it.x + w, it.y);
      g.scale(-1, 1);
      g.drawImage(img, 0, 0, w, h);
      g.restore();
    } else g.drawImage(img, it.x, it.y, w, h);
  }
  return c.toDataURL("image/png");
}

window.hk = { load, render, compose, ready: true, gl: renderer.getContext().getParameter(renderer.getContext().VERSION) };
