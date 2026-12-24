import * as T from 'three';
import { cornerOf, holderOf, meshesOf, settle } from '../../../../packages/shell/src/cinema/figure/read.ts';
import { group, type Pt } from './materials.ts';

// What the endings do with Velvet (endings.ts, flight.ts), who stands in them in the body she has in a fight: her hair goes
// white, she comes off her board, and what she rides on, holds or wears is put to her by her own measure: 94 to her height,
// 0 under her feet, x to the right, z to the one who looks.

const TALL = 94;
const skinsOf = (v: T.Object3D): readonly T.SkinnedMesh[] => meshesOf(v).filter((m): m is T.SkinnedMesh => m instanceof T.SkinnedMesh);
const boneOf = (v: T.Object3D, name: string): T.Object3D => {
  const bone = v.getObjectByName(name);
  if (!bone) throw new Error(`${v.name} has no ${name}`);
  return bone;
};
/** A place of the picture by her measure, wherever she has been put. */
export function byHer(v: T.Object3D, at: Pt): Pt {
  v.updateWorldMatrix(true, false);
  const p = v.worldToLocal(new T.Vector3(...at));
  return [p.x*TALL, (p.y+.5)*TALL, p.z*TALL];
}
/** What is put to her by her measure and goes with her as a whole. */
export function besideHer(v: T.Group): T.Group {
  const by = group(v, 0, -.5, 0);
  by.scale.setScalar(1/TALL);
  return by;
}
/** Moves a part of her by so much, and turns it where it is, about the axes she is seen by. */
export function shifts(v: T.Object3D, part: string, [x, y, z]: Pt, turned: Pt = [0, 0, 0]): void {
  const bone = boneOf(v, part), over = bone.parent!;
  settle(v);
  const inside = v.matrixWorld.clone().invert(), is = inside.clone().multiply(bone.matrixWorld), at = new T.Vector3().setFromMatrixPosition(is);
  const turn = new T.Matrix4().makeRotationFromEuler(new T.Euler(...turned, 'ZYX'));
  const to = new T.Matrix4().makeTranslation(at.x+x/TALL, at.y+y/TALL, at.z+z/TALL).multiply(turn).multiply(new T.Matrix4().makeTranslation(-at.x, -at.y, -at.z)).multiply(is);
  inside.multiply(over.matrixWorld).invert().multiply(to).decompose(bone.position, bone.quaternion, bone.scale);
}

/** Her board by itself on its wheels, as long as it is under her: along x, its middle over 0. It is gone from under her. */
export function boardOf(v: T.Group): T.Mesh {
  settle(v);
  const inside = v.matrixWorld.clone().invert(), at: T.Vector3[] = [], out: T.Vector3[] = [], paint: number[] = [];
  let wood: T.Material | undefined;
  for (const skin of skinsOf(v)) {
    const { position, normal, uv } = skin.geometry.attributes as Record<'position' | 'normal' | 'uv', T.BufferAttribute>, { index } = skin.geometry as T.BufferGeometry, n = index?.count ?? position.count;
    for (let k = 0; k < n; k += 3) {
      const face = [k, k+1, k+2].map(j => index?.getX(j) ?? j);
      if (!face.every(i => holderOf(skin, i) === 'board')) continue;
      wood = skin.material as T.Material;
      for (const i of face) {
        const from = cornerOf(skin, i, new T.Vector3()).applyMatrix4(inside), tip = new T.Vector3().fromBufferAttribute(position, i).add(new T.Vector3().fromBufferAttribute(normal, i).multiplyScalar(.01));
        skin.applyBoneTransform(i, tip);
        at.push(from);
        out.push(tip.applyMatrix4(skin.matrixWorld).applyMatrix4(inside).sub(from).normalize());
        paint.push(uv.getX(i), uv.getY(i));
      }
    }
  }
  if (!wood) throw new Error(`${v.name} has no board`);
  const middle = new T.Box3().setFromPoints(at).getCenter(new T.Vector3()), tip = at.reduce((far, p) => (Math.hypot(p.x-middle.x, p.z-middle.z) > Math.hypot(far.x-middle.x, far.z-middle.z) ? p : far));
  const turn = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.atan2(tip.z-middle.z, tip.x-middle.x));
  const low = Math.min(...at.map(p => p.y)), shape = new T.BufferGeometry();
  shape.setAttribute('position', new T.Float32BufferAttribute(at.flatMap(p => p.clone().sub(new T.Vector3(middle.x, low, middle.z)).applyQuaternion(turn).toArray()), 3));
  shape.setAttribute('normal', new T.Float32BufferAttribute(out.flatMap(p => p.applyQuaternion(turn).toArray()), 3));
  shape.setAttribute('uv', new T.Float32BufferAttribute(paint, 2));
  offHerBoard(v);
  const board = new T.Mesh(shape, wood);
  board.scale.setScalar(v.scale.y);
  return board;
}
/** Has nothing under her feet. */
export const offHerBoard = (v: T.Object3D): void => void boneOf(v, 'board').scale.setScalar(1e-4);

/** Paints her anew: `where` says how much of it a corner takes, by the bone that holds it and where it is in the file; `paint` is what `diffuseColor` becomes there, with `anew` from 0 to 1 and `light` how light her own colour is. */
function repaint(v: T.Object3D, name: string, where: (by: string, x: number, y: number, z: number) => number, paint: string): void {
  for (const skin of skinsOf(v)) {
    const shape = (skin.geometry as T.BufferGeometry).clone(), at = shape.getAttribute('position');
    shape.setAttribute('anew', new T.Float32BufferAttribute(Array.from({ length: at.count }, (_, i) => where(holderOf(skin, i), at.getX(i), at.getY(i), at.getZ(i))), 1));
    skin.geometry = shape;
    const surface = skin.material as T.Material, before = surface.onBeforeCompile.bind(surface), key = surface.customProgramCacheKey();
    surface.onBeforeCompile = (shader, renderer) => {
      before(shader, renderer);
      shader.vertexShader = `attribute float anew; varying float vAnew;\n${shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvAnew = anew;')}`;
      shader.fragmentShader = `varying float vAnew;\n${shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
\tfloat anew = smoothstep(.5, .9, vAnew), light = dot(diffuseColor.rgb, vec3(.3, .59, .11));
\t${paint}`)}`;
    };
    surface.customProgramCacheKey = () => `${key}|${name}`;
  }
}

/** Her face, in the file's own lengths: what is dark there (her brows, her eyes, her mouth) stays so. */
const FACE = { from: -.07, to: .06, under: 1.745, before: .02 } as const;
/** Has the hair on her head go white: what is dark of what hangs from it or is on it. */
export const whiten = (v: T.Object3D): void => repaint(v, 'white', (by, x, y, z) => +(by.startsWith('hang-hair') || (by === 'crown' && !(x > FACE.from && x < FACE.to && y < FACE.under && z > FACE.before))),
  'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .87, .93)*(.42+.58*smoothstep(0., .09, light)), anew*(1.-smoothstep(.11, .26, light)));');
/** Has her coat in a navy's blue, its lining as it was. */
export const inBlue = (v: T.Object3D): void => repaint(v, 'navy', by => +!/^(crown|hang-hair|face|fist|curl|thumb|board|shoe|shin)/.test(by),
  'float violet = smoothstep(.0, .05, diffuseColor.b-diffuseColor.g)*smoothstep(-.02, .06, diffuseColor.b-.6*diffuseColor.r);\n\tdiffuseColor.rgb = mix(diffuseColor.rgb, vec3(.34, .52, 1.)*light*1.25, anew*violet);');

/** Turns her head so that she looks this way, out of the picture's right by `yaw` and up by `tilt`, and moves all of her so that her mouth is at a place of it. */
export function putsMouth(v: T.Object3D, at: Pt, yaw: number, tilt: number): void {
  settle(v);
  const of = (name: string): T.Vector3 => boneOf(v, name).getWorldPosition(new T.Vector3()), head = boneOf(v, 'crown');
  const eyes = [of('face-lid1'), of('face-lid-1')] as const, up = eyes[0].clone().lerp(eyes[1], .5).sub(of('face-lip')).normalize(), side = eyes[0].clone().sub(eyes[1]).normalize();
  const ahead = side.clone().cross(up).normalize(), is = new T.Matrix4().makeBasis(side, ahead.clone().cross(side), ahead);
  const to = new T.Matrix4().makeRotationFromEuler(new T.Euler(0, yaw, tilt, 'ZYX')), turn = new T.Quaternion().setFromRotationMatrix(to.multiply(is.invert()));
  head.quaternion.premultiply(head.parent!.getWorldQuaternion(new T.Quaternion()).invert().multiply(turn).multiply(head.parent!.getWorldQuaternion(new T.Quaternion())));
  settle(v);
  v.position.add(new T.Vector3(...at).sub(of('face-lip')));
  settle(v);
}
