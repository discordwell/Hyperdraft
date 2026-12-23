// The bench of the open spine: ?scene=bay&w=2172&h=1086&ss=2. window.ready, window.shot() -> a picture, window.cost(n) -> milliseconds of each frame.
import * as THREE from 'three';
import { organSheet, painter } from './gouache.ts';
import { Pile } from './pile.ts';
import { bay } from './scenes.ts';

const q = new URLSearchParams(location.search), num = (n: string, d: number) => Number(q.get(n) ?? d), w = num('w', 1728), h = num('h', 934), ss = num('ss', 1);
const c = document.getElementById('c') as HTMLCanvasElement, r = new THREE.WebGLRenderer({ canvas: c, antialias: false, preserveDrawingBuffer: true }); r.outputColorSpace = THREE.LinearSRGBColorSpace;
async function go() {
  const t0 = performance.now(), p = new Pile(), it = bay(p), t1 = performance.now(), P = painter(r, organSheet()), scene = new THREE.Scene(), films = new THREE.Scene(); scene.add(new THREE.Mesh(p.made(), P.material)); scene.children[0]!.frustumCulled = false;
  const cam = new THREE.PerspectiveCamera(num('fov', 20), w / h, 1, 200), at = new THREE.Vector3(num('x', it.at[0]), num('y', it.at[1]), it.at[2]), wide = num('wide', 9.6), dist = wide / 2 / Math.tan((cam.fov * Math.PI) / 360) / cam.aspect, yaw = num('yaw', 0.05), pitch = num('pitch', 0.10);
  cam.position.set(at.x + Math.sin(yaw) * Math.cos(pitch) * dist, at.y + Math.sin(pitch) * dist, at.z + Math.cos(yaw) * Math.cos(pitch) * dist); cam.lookAt(at); cam.near = dist * 0.3; cam.far = dist * 2.5; cam.updateProjectionMatrix(); P.size(w, h, ss);
  const draw = () => P.draw(scene, films, cam, at); draw(); console.log(`THREE built ${Math.round(t1 - t0)} ms, ${Math.round(p.idx.length / 3)} triangles`);
  Object.assign(window, { shot: () => { draw(); return c.toDataURL('image/png'); }, cost: (n: number) => { const px = new Uint8Array(4), g = r.getContext(), out: number[] = []; for (let i = 0; i < n; i++) { const a = performance.now(); draw(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); out.push(performance.now() - a); } return out; } });
}
Object.assign(window, { ready: go() });
