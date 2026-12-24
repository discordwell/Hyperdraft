// Wheels, the woman with the cart, out of her two files (people/wheels.glb, people/wheels-cart.glb): she fights nobody, so
// she is no body of the stage (bodies.ts) and has no blows, falls or ways of going. What she does is written down whole, each
// joint's place and turn in the file's own metres (people/wheels.json): how she stands with a hand on her cart, glad with her
// fist up, worried with her hand sinking. Her pictures are drawn with this (render/wheels.ts).

import * as T from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import WRITTEN from './people/wheels.json' with { type: 'json' };

export type WheelsPose = keyof typeof WRITTEN;
type Row = readonly number[];
type Pose = { readonly bones: Readonly<Record<string, Row>>; readonly cart?: Row; readonly of?: Readonly<Record<string, Row>> };
const POSES = WRITTEN as unknown as Readonly<Record<WheelsPose, Pose>>;

/** She was painted turned this far to the left; in her file she faces the one who looks. Degrees. */
const TURN = -33;
/** From her soles to her crown, m. */
export const WHEELS_TALL = 1.8;

export type Wheels = {
  readonly root: T.Group;
  /** Puts her into a pose, or `share` of the way from one into another. */
  pose(to: WheelsPose, from?: WheelsPose, share?: number): void;
};

/** Reads one of her files. */
export async function openFile(bytes: ArrayBuffer): Promise<T.Group> {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  return (await loader.parseAsync(bytes, '')).scene;
}

/** Where cloth folds over itself its faces look at us and their light still falls from behind: there it is turned to our side. */
function litFromHere(surface: T.Material): void {
  surface.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('vec3 normal = normalize( vNormal );', 'vec3 normal = normalize( vNormal ); { vec3 seen = normalize( cross( dFdx( vViewPosition ), dFdy( vViewPosition ) ) ); float turned = dot( normal, seen ); if ( turned < -.1 ) normal = normalize( normal - 2. * turned * seen ); }'));
  };
  surface.customProgramCacheKey = () => 'wheels';
}

/** Her and her cart, standing on the ground at 0, her soles about the middle. `right`: to the right, her cart behind her on the left. */
export function standWheels(her: T.Group, cart: T.Group, right = false): Wheels {
  const root = new T.Group(), turned = new T.Group(), joints = new Map<string, T.Object3D>();
  turned.rotation.y = T.MathUtils.degToRad(TURN);
  if (right) root.scale.x = -1;
  root.add(turned.add(her, cart));
  turned.traverse((o) => {
    const joint = o.userData['joint'] as string | undefined;
    if (joint !== undefined && joint !== 'stance') joints.set(joint, o);
    if (!(o instanceof T.Mesh)) return;
    o.castShadow = o.receiveShadow = true;
    o.frustumCulled = false;
    litFromHere(o.material as T.Material);
  });
  const put = (of: Pose, name: string): Row | undefined => of.bones[name] ?? of.of?.[name];
  const p = new T.Vector3(), q = new T.Quaternion();
  return {
    root,
    pose(to, from = to, share = 1) {
      const rest = POSES.stands, a = POSES[from], b = POSES[to];
      for (const [name, joint] of joints) {
        const is = put(rest, name);
        if (is === undefined) continue;
        const [x, y, z, i, j, k, w, s = 1] = put(a, name) ?? is, [x2, y2, z2, i2, j2, k2, w2, s2 = 1] = put(b, name) ?? is;
        joint.position.set(x!, y!, z!).lerp(p.set(x2!, y2!, z2!), share);
        joint.quaternion.set(i!, j!, k!, w!).slerp(q.set(i2!, j2!, k2!, w2!), share);
        joint.scale.y = s + (s2 - s) * share;
      }
      const from_ = a.cart ?? rest.cart!, to_ = b.cart ?? rest.cart!;
      cart.position.set(from_[0]!, from_[1]!, from_[2]!).lerp(p.set(to_[0]!, to_[1]!, to_[2]!), share);
    },
  };
}
