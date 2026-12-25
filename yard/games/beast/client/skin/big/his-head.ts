import * as THREE from 'three';
import type { Figure } from '../../../../../packages/shell/src/cinema/figure/read.ts';
import { foeNow, foeOf, waitsFor } from '../body/foes.ts';

// His head once he has unlocked himself is the one he had (2026-12-24): where his first form stands on the page in a body out of
// the figure workshop (body/foes.ts), the head is cut off that one here, cap and all, and nothing more is fetched for it. Until
// that file is here, and where there is none, he has the one of porter.ts.

/** His first form's kind of figure (cast.ts), whose file has his head. */
const FIRST_FORM = 'villain';
/** The bones his head hangs on in that file. */
const HEAD = /^(crown|hang-cap)$/;
/** How high his head stands with its neck and its cap, on a hill of a hundred. */
const TALL = 18.6;

/** What is cut already, by the file it was cut from: a file that comes again, finer, is cut anew. */
const CUT = new WeakMap<Figure, THREE.BufferGeometry | null>();
const surface = (figure: Figure): THREE.SkinnedMesh | null => {
  let found: THREE.SkinnedMesh | null = null;
  figure.scene.traverse(o => { if (o instanceof THREE.SkinnedMesh && found === null && o.skeleton.bones.some(b => b.name === 'crown')) found = o; });
  return found;
};
/** The part of a body that hangs on its head's bones, its neck at 0 and as high as his is here; null for a file that has none. */
function headOf(figure: Figure): THREE.BufferGeometry | null {
  const mesh = surface(figure);
  if (mesh === null || mesh.geometry.index === null) return null;
  figure.scene.updateMatrixWorld(true);
  const g = mesh.geometry, on = mesh.skeleton.bones.map(b => HEAD.test(b.name)), bone = g.getAttribute('skinIndex'), share = g.getAttribute('skinWeight'), [p, n, uv] = [g.getAttribute('position'), g.getAttribute('normal'), g.getAttribute('uv')];
  const his = (i: number): boolean => { let sum = 0; for (let k = 0; k < 4; k++) if (on[bone.getComponent(i, k)]) sum += share.getComponent(i, k); return sum > .5; };
  const isHis = Array.from({ length: p.count }, (_, i) => his(i)), number = new Map<number, number>(), index: number[] = [], at: number[] = [], out: number[] = [], where: number[] = [], v = new THREE.Vector3(), turn = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
  const corner = (i: number): number => {
    let to = number.get(i);
    if (to !== undefined) return to;
    number.set(i, (to = number.size));
    // As the file stands at rest, which is how it was painted: upright, his face to the lens.
    v.fromBufferAttribute(p, i); mesh.applyBoneTransform(i, v); v.applyMatrix4(mesh.matrixWorld); at.push(v.x, v.y, v.z);
    v.fromBufferAttribute(n, i).applyMatrix3(turn).normalize(); out.push(v.x, v.y, v.z);
    where.push(uv.getX(i), uv.getY(i));
    return to;
  };
  const corners = g.index!;
  for (let k = 0; k < corners.count; k += 3) { const [a, b, c] = [corners.getX(k), corners.getX(k + 1), corners.getX(k + 2)]; if (isHis[a] && isHis[b] && isHis[c]) index.push(corner(a), corner(b), corner(c)); }
  if (index.length === 0) return null;
  const cut = new THREE.BufferGeometry();
  cut.setIndex(index);
  cut.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); cut.setAttribute('normal', new THREE.Float32BufferAttribute(out, 3)); cut.setAttribute('uv', new THREE.Float32BufferAttribute(where, 2));
  cut.computeBoundingBox();
  const box = cut.boundingBox!, size = TALL / (box.max.y - box.min.y);
  return cut.translate(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2).scale(size, size, size);
}

export type HisHead = {
  /** Every frame: puts his own head in the place of the drawn one as soon as it is here, in the light `lit` and as pale as a blow has him. */
  readonly now: (lit: THREE.Color, pale: number) => void;
};
/** Has his own head on `neck`, and `drawn` there till it is here. */
export function hisHead(neck: THREE.Object3D, drawn: THREE.Object3D): HisHead {
  const id = foeOf(FIRST_FORM), pale = { value: 0 };
  let from: Figure | null = null, mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> | null = null, own = new THREE.Color();
  if (id !== null) waitsFor(id);
  return {
    now(lit, much) {
      const figure = id === null ? null : foeNow(id)?.figure ?? null;
      if (figure !== null && figure !== from) {
        from = figure;
        if (!CUT.has(figure)) CUT.set(figure, headOf(figure));
        const cut = CUT.get(figure)!, its = surface(figure)?.material;
        if (cut !== null && its instanceof THREE.MeshStandardMaterial) {
          mesh?.removeFromParent();
          const material = its.clone();
          own = material.color.clone();
          material.onBeforeCompile = shader => { shader.uniforms['headPale'] = pale; shader.fragmentShader = `uniform float headPale;\n${shader.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= diffuse;').replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, vec3(1.3, 1.26, 1.15) * diffuse, headPale);\n#include <opaque_fragment>')}`; };
          material.customProgramCacheKey = () => 'his head';
          mesh = new THREE.Mesh(cut.clone(), material);
          mesh.position.y = -5.2;
          // He is painted with his chin on his chest; up there he looks straight out.
          mesh.rotation.x = -.16;
          mesh.frustumCulled = false;
          neck.add(mesh);
          drawn.visible = false;
        }
      }
      if (mesh !== null) { mesh.material.color.copy(own).multiply(lit); pale.value = much; }
    },
  };
}
