// Shared 3D paint kit for the two opening stills.
// The set is real geometry. Painted figures stay as large cut-out planes.
export const WIDTH = 1672;
export const HEIGHT = 941;
export const SCALE = 2;

export const ink = '#331d45';
export const plum = '#241a3f';
export const raspberry = '#bd3f78';
export const lemon = '#f2ec83';
export const lime = '#c8e967';
export const bone = '#f5e7cf';
export const cream = '#fff3d6';
export const cocoa = '#71413f';
export const slate = '#4a496f';
export const slateDeep = '#292849';
export const steel = '#a7a8c6';
export const sage = '#778a84';
export const ground = '#65727b';

export type AssetMap = Record<string, string>;
export type SceneContext = {
  T: any;
  scene: any;
  assets: Record<string, HTMLImageElement>;
  camera: any;
};

export function material(T: any, colour: string, roughness = 0.82, emissive = '#000000', intensity = 0): any {
  return new T.MeshStandardMaterial({ color: colour, roughness, metalness: 0.03, emissive, emissiveIntensity: intensity });
}

export function object(T: any, scene: any, mesh: any, x: number, y: number, z: number, outline = true): any {
  mesh.position.set(x, y, z);
  scene.add(mesh);
  if (outline && mesh.geometry) {
    const edges = new T.LineSegments(new T.EdgesGeometry(mesh.geometry, 28), new T.LineBasicMaterial({ color: ink, transparent: true, opacity: 0.82 }));
    edges.position.copy(mesh.position);
    edges.rotation.copy(mesh.rotation);
    scene.add(edges);
  }
  return mesh;
}

export function box(T: any, scene: any, x: number, y: number, z: number, w: number, h: number, d: number, colour: string, bevel = 0.08, outline = true): any {
  const geometry = new T.BoxGeometry(w, h, d);
  const mesh = object(T, scene, new T.Mesh(geometry, material(T, colour)), x, y, z, outline);
  if (bevel > 0) {
    const rim = new T.Mesh(new T.BoxGeometry(w * .96, h * .96, d * .96), new T.MeshBasicMaterial({ color: colour, transparent: true, opacity: 0.16 }));
    rim.position.set(x, y, z + d * .015);
    scene.add(rim);
  }
  return mesh;
}

export function cylinder(T: any, scene: any, x: number, y: number, z: number, radius: number, height: number, colour: string, rotateX = 0, rotateZ = 0): any {
  const mesh = new T.Mesh(new T.CylinderGeometry(radius, radius * 1.04, height, 16), material(T, colour));
  mesh.rotation.x = rotateX;
  mesh.rotation.z = rotateZ;
  return object(T, scene, mesh, x, y, z);
}

export function sphere(T: any, scene: any, x: number, y: number, z: number, radius: number, colour: string, outline = true): any {
  return object(T, scene, new T.Mesh(new T.SphereGeometry(radius, 20, 12), material(T, colour)), x, y, z, outline);
}

export function plane(T: any, scene: any, x: number, y: number, z: number, w: number, h: number, texture: any, transparent = false, opacity = 1): any {
  const mat = new T.MeshBasicMaterial({ map: texture, transparent, opacity, depthWrite: !transparent, side: T.DoubleSide });
  const mesh = new T.Mesh(new T.PlaneGeometry(w, h), mat);
  mesh.position.set(x, y, z);
  scene.add(mesh);
  return mesh;
}

export function label(T: any, scene: any, value: string, x: number, y: number, z: number, w: number, h: number, options: { fill?: string; ink?: string; size?: number; lines?: string[]; glow?: string } = {}): any {
  const canvas = document.createElement('canvas');
  canvas.width = 1200; canvas.height = 320;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = options.fill ?? bone;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 18;
  ctx.lineJoin = 'round';
  ctx.roundRect(12, 12, canvas.width - 24, canvas.height - 24, 24);
  ctx.fill(); ctx.stroke();
  const rows = options.lines ?? [value];
  const size = options.size ?? (rows.length > 1 ? 76 : 108);
  ctx.font = `800 ${size}px Archivo, Arial, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = options.ink ?? ink;
  rows.forEach((row, i) => ctx.fillText(row, canvas.width / 2, canvas.height * ((i + .5) / rows.length)));
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  if (options.glow) {
    const glow = new T.PointLight(options.glow, 0.45, 3.5, 2);
    glow.position.set(x, y, z + .3); scene.add(glow);
  }
  return plane(T, scene, x, y, z, w, h, texture, true);
}

export function lamp(T: any, scene: any, x: number, y: number, z: number, scale = 1, colour = lemon): void {
  const light = new T.PointLight(colour, 2.2 * scale, 5.4 * scale, 2);
  light.position.set(x, y, z + .35); scene.add(light);
  const bulb = new T.Mesh(new T.SphereGeometry(.13 * scale, 12, 8), new T.MeshBasicMaterial({ color: '#fffbe0' }));
  bulb.position.set(x, y, z); scene.add(bulb);
  cylinder(T, scene, x, y + .31 * scale, z, .18 * scale, .16 * scale, slate, 0, 0);
}

export function backdrop(T: any, scene: any, top: string, bottom: string, stars = true): void {
  const canvas = document.createElement('canvas'); canvas.width = 1400; canvas.height = 900;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, top); gradient.addColorStop(.62, bottom); gradient.addColorStop(1, '#3c315d');
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (stars) {
    ctx.fillStyle = '#d7d7ef';
    for (let i = 0; i < 85; i += 1) { const x = (i * 197) % 1400; const y = 35 + ((i * 83) % 350); ctx.globalAlpha = .35 + (i % 3) * .18; ctx.beginPath(); ctx.arc(x, y, 1 + i % 3, 0, Math.PI * 2); ctx.fill(); }
  }
  const texture = new T.CanvasTexture(canvas); texture.colorSpace = T.SRGBColorSpace;
  plane(T, scene, 0, 5.4, -5.6, 25, 14, texture, false);
}

export function addMoon(T: any, scene: any, x: number, y: number, z: number, radius = .55): void {
  const glow = new T.PointLight(lime, .5, 7, 2); glow.position.set(x, y, z + .4); scene.add(glow);
  sphere(T, scene, x, y, z, radius, lime, false);
}

export function addGround(T: any, scene: any, colour = sage): void {
  const mesh = new T.Mesh(new T.PlaneGeometry(30, 24), material(T, colour));
  mesh.rotation.x = -Math.PI / 2; mesh.position.set(0, -.08, -1.2); scene.add(mesh);
  const shadow = new T.Mesh(new T.CircleGeometry(7, 32), new T.MeshBasicMaterial({ color: '#3d3157', transparent: true, opacity: .25 }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, .012, 1); scene.add(shadow);
}

export async function cutoutTexture(T: any, image: HTMLImageElement): Promise<any> {
  const canvas = document.createElement('canvas'); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
  const ctx = canvas.getContext('2d')!; ctx.drawImage(image, 0, 0);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const r = pixels.data[i]!, g = pixels.data[i + 1]!, b = pixels.data[i + 2]!;
    const distance = Math.hypot(r - 155, g - 190, b - 174);
    if (distance < 46 || (g > r + 18 && g > b + 8 && r > 100 && r < 190)) pixels.data[i + 3] = 0;
  }
  ctx.putImageData(pixels, 0, 0);
  let left = canvas.width, top = canvas.height, right = 0, bottom = 0;
  for (let y = 0; y < canvas.height; y += 1) for (let x = 0; x < canvas.width; x += 1) {
    if (pixels.data[(y * canvas.width + x) * 4 + 3]! > 12) { left = Math.min(left, x); top = Math.min(top, y); right = Math.max(right, x); bottom = Math.max(bottom, y); }
  }
  const trimmed = document.createElement('canvas');
  const pad = 10; trimmed.width = Math.max(1, right - left + 1 + pad * 2); trimmed.height = Math.max(1, bottom - top + 1 + pad * 2);
  trimmed.getContext('2d')!.drawImage(canvas, left, top, right - left + 1, bottom - top + 1, pad, pad, right - left + 1, bottom - top + 1);
  const texture = new T.CanvasTexture(trimmed); texture.colorSpace = T.SRGBColorSpace; texture.minFilter = T.LinearFilter; texture.magFilter = T.LinearFilter;
  return texture;
}

export function drawPersonFigure(T: any, scene: any, x: number, y: number, z: number, scale: number, coat: string, pose: 'tongs' | 'phone' | 'plate' | 'line' = 'line'): void {
  const canvas = document.createElement('canvas'); canvas.width = 420; canvas.height = 780;
  const c = canvas.getContext('2d')!; c.lineJoin = 'round'; c.lineCap = 'round';
  const P = ink;
  c.fillStyle = coat; c.strokeStyle = P; c.lineWidth = 18;
  c.beginPath(); c.moveTo(95, 340); c.bezierCurveTo(62, 412, 74, 516, 56, 600); c.lineTo(364, 600); c.bezierCurveTo(344, 506, 362, 411, 325, 340); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#d8b4a7'; c.beginPath(); c.ellipse(210, 238, 61, 70, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#4c3652'; c.beginPath(); c.arc(210, 191, 69, Math.PI, 0); c.lineTo(277, 231); c.lineTo(143, 231); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = P; c.lineWidth = 12; c.beginPath(); c.moveTo(181, 241); c.lineTo(194, 238); c.moveTo(229, 238); c.lineTo(243, 241); c.moveTo(187, 278); c.lineTo(237, 278); c.stroke();
  c.fillStyle = '#f1e0c2'; c.strokeStyle = P; c.lineWidth = 10; c.beginPath(); c.roundRect(174, 357, 70, 30, 6); c.fill(); c.stroke();
  c.strokeStyle = P; c.lineWidth = 21; c.beginPath(); c.moveTo(136, 384); c.lineTo(78, 508); c.moveTo(284, 384); c.lineTo(343, 508); c.stroke();
  c.strokeStyle = '#343153'; c.lineWidth = 30; c.beginPath(); c.moveTo(153, 594); c.lineTo(137, 746); c.moveTo(267, 594); c.lineTo(285, 746); c.stroke();
  c.strokeStyle = P; c.lineWidth = 12; c.beginPath(); c.moveTo(117, 746); c.lineTo(163, 746); c.moveTo(264, 746); c.lineTo(309, 746); c.stroke();
  c.strokeStyle = '#d8b4a7'; c.lineWidth = 19;
  if (pose === 'tongs') { c.beginPath(); c.moveTo(286, 394); c.lineTo(376, 332); c.stroke(); c.strokeStyle = steel; c.lineWidth = 8; c.beginPath(); c.moveTo(376, 332); c.lineTo(403, 290); c.moveTo(376, 332); c.lineTo(407, 345); c.stroke(); }
  else if (pose === 'phone') { c.beginPath(); c.moveTo(284, 388); c.lineTo(354, 288); c.stroke(); c.fillStyle = slateDeep; c.fillRect(342, 244, 35, 60); c.strokeStyle = P; c.lineWidth = 8; c.strokeRect(342, 244, 35, 60); c.beginPath(); c.moveTo(135, 390); c.lineTo(80, 320); c.stroke(); }
  else if (pose === 'plate') { c.beginPath(); c.moveTo(284, 390); c.lineTo(351, 450); c.stroke(); c.fillStyle = bone; c.beginPath(); c.ellipse(366, 458, 39, 13, 0, 0, Math.PI * 2); c.fill(); c.stroke(); }
  else { c.beginPath(); c.moveTo(135, 390); c.lineTo(73, 458); c.moveTo(285, 390); c.lineTo(342, 458); c.stroke(); }
  const texture = new T.CanvasTexture(canvas); texture.colorSpace = T.SRGBColorSpace;
  plane(T, scene, x, y + 2.2 * scale, z, 1.8 * scale, 3.35 * scale, texture, true);
}

export function addSmoke(T: any, scene: any, x: number, y: number, z: number, scale = 1): void {
  for (let i = 0; i < 5; i += 1) {
    const s = new T.Mesh(new T.SphereGeometry((.26 + i * .08) * scale, 12, 8), new T.MeshStandardMaterial({ color: '#b8a5c6', transparent: true, opacity: .2 }));
    s.position.set(x + Math.sin(i * 2) * .18 * scale, y + i * .45 * scale, z); scene.add(s);
  }
}
