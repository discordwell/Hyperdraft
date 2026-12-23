// The bench of the open spine: ?scene=bay&w=2172&h=1086&ss=2. window.ready, window.shot() -> a picture, window.cost(n) -> milliseconds of each frame.
import * as THREE from 'three';
import { organSheet, painter } from './gouache.ts';
import { Pile } from './pile.ts';
import { bay, standIn } from './scenes.ts';
import { onto } from './toolbench.ts';
import type { Made } from './toolbench.ts';
import type { V } from './net.ts';

const q = new URLSearchParams(location.search), num = (n: string, d: number) => Number(q.get(n) ?? d), w = num('w', 1728), h = num('h', 934), ss = num('ss', 1);
const c = document.getElementById('c') as HTMLCanvasElement, r = new THREE.WebGLRenderer({ canvas: c, antialias: false, preserveDrawingBuffer: true }); r.outputColorSpace = THREE.LinearSRGBColorSpace;
async function go() {
  const t0 = performance.now(), p = new Pile(), P = painter(r, organSheet()), it: { at: V } & Partial<Made> = q.get('scene') === 'standin' ? standIn(p) : q.get('scene') === 'tool' ? await onto(p, P, q) : bay(p), t1 = performance.now(), scene = new THREE.Scene(), films = new THREE.Scene(); scene.add(new THREE.Mesh(p.made(), P.material)); scene.children[0]!.frustumCulled = false; const arms = it.arms; if (arms) scene.add(arms.mesh);
  const cam = new THREE.PerspectiveCamera(num('fov', 20), w / h, 1, 200), at = new THREE.Vector3(num('x', it.at[0]), num('y', it.at[1]), it.at[2]), wide = num('wide', q.get('scene') ? 13.6 : 9.6), dist = wide / 2 / Math.tan((cam.fov * Math.PI) / 360) / cam.aspect, yaw = num('yaw', 0.05), pitch = num('pitch', 0.10);
  cam.position.set(at.x + Math.sin(yaw) * Math.cos(pitch) * dist, at.y + Math.sin(pitch) * dist, at.z + Math.cos(yaw) * Math.cos(pitch) * dist); cam.lookAt(at); cam.near = dist * 0.3; cam.far = dist * 2.5; cam.updateProjectionMatrix(); P.size(w, h, ss);
  const moving = q.has('moving'), life = P.own['life']!.value as THREE.Vector2, draw = (t = 0) => { if (moving) { P.shadowsStale = true; life.set(0.06 * Math.sin(t * 0.7), 0.018 * Math.sin(t * 1.1)); arms?.step(t); } P.draw(scene, films, cam, at); }; if (q.get('scene') === 'standin') P.glass['plain']!.value = 1; if (q.has('flat')) P.glass['plain']!.value = 3; life.set(num('bend', 0), num('breath', 0)); if (q.has('star')) P.star.set(60, h - 60, 34);
  draw(); if (it.said) console.log('built:', it.said); console.log(`THREE built ${Math.round(t1 - t0)} ms, ${Math.round(p.idx.length / 3)} triangles`);
  // ?run&per=12: she moves by herself, so many pictures a second; window.drawn counts them. window.weighs(): what lies on the card, in megabytes
  if (q.has('run')) { const gap = 1000 / num('per', 60) - 2; let last = 0; const w1 = window as unknown as { drawn: number }; w1.drawn = 0; const go1 = (t: number) => { requestAnimationFrame(go1); if (t - last < gap) return; last = t; draw(t / 1000); w1.drawn++; }; requestAnimationFrame(go1); }
  const weighs = () => { let mesh = 0, paint = 0; scene.traverse((o) => { if (o instanceof THREE.Mesh) { const g = o.geometry as THREE.BufferGeometry; for (const a of Object.values(g.attributes)) mesh += (a as THREE.BufferAttribute).array.byteLength; mesh += g.index?.array.byteLength ?? 0; } }); for (const n of ['hide', 'whole', 'cards', 'seams', 'organs']) { const i = (P.own[n]!.value as THREE.Texture | null)?.image as { width: number; height: number } | undefined; if (i) paint += i.width * i.height * 4 * 1.333; } const page = w * h * ss * ss * (8 + 4 + 4 + 4 + 4), shade = 2048 * 2048 * 8; return { mesh: mesh / 1e6, paint: paint / 1e6, page: page / 1e6, shade: shade / 1e6 }; };
  Object.assign(window, { weighs, layers: () => (it.sheets ?? []).map((s) => s.toDataURL('image/png')), shot: () => { draw(); return c.toDataURL('image/png'); }, cost: (n: number) => { const px = new Uint8Array(4), g = r.getContext(), out: number[] = []; for (let i = 0; i < n; i++) { const a = performance.now(); draw(i / 12); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); out.push(performance.now() - a); } return out; } });
}
Object.assign(window, { ready: go() });
