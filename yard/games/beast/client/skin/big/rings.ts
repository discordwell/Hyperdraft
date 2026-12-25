import * as THREE from 'three';

// Sound that is seen (2026-12-24): pale arcs in the air, as before the ears of SCP-939 in its painting. They run into what hears it, or out
// from what is heard.

/** One of them, thin at both ends, the middle of it at 0 and its hollow side to the right; `r` how large, `wide` how thick at its middle, `share` how much of half a turn it is. */
export function ringing(r = 34, wide = .62, share = .42): THREE.BufferGeometry {
  const many = 36, points: number[] = [], index: number[] = [];
  for (let i = 0; i <= many; i++) { const t = i / many * 2 - 1, a = t * share * Math.PI / 2, w = wide * (1 - t * t) ** .7; points.push(-Math.cos(a) * (r + w) + r, Math.sin(a) * (r + w), 0, -Math.cos(a) * (r - w) + r, Math.sin(a) * (r - w), 0); if (i > 0) { const k = 2 * i; index.push(k - 2, k - 1, k, k, k - 1, k + 1); } }
  const g = new THREE.BufferGeometry();
  g.setIndex(index); g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); g.computeVertexNormals();
  return g;
}
/** So many of them on `on`, unseen. */
export const rings = (on: THREE.Object3D, many: number, shape: THREE.BufferGeometry, color: number): readonly THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] => Array.from({ length: many }, () => {
  const one = new THREE.Mesh(shape, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  one.visible = false; one.scale.setScalar(.0001); one.userData['air'] = true;
  on.add(one);
  return one;
});
