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
/** What of the ground round her a picture of her holds, m: all of it, and what is under her soles for her shadow; how far right of her soles its middle is. The lens stands far off and looks a little down on her, degrees: her wheels are seen to stand on a floor. */
export const WHEELS_FRAME = { wide: 2.6, high: 2.2, foot: .2, middle: .42, far: 11, down: 6 } as const;

export type Wheels = {
  readonly root: T.Group;
  /** Puts her into a pose, or `share` of the way from one into another; and over that so much of others, each by how it differs from standing (a breath, a turn of her head: below 0 the other way). */
  pose(to: WheelsPose, from?: WheelsPose, share?: number, over?: readonly (readonly [WheelsPose, number])[]): void;
  /** Rolls her and her cart so far forward from where they stand, m, after a pose: every wheel turns by it. */
  roll(by: number): void;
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
  const p = new T.Vector3(), q = new T.Quaternion(), turn = new T.Quaternion();
  // Her wheels and the cart's go in pairs, each as high over the ground as it is round, their axle between them.
  const discs = [...joints].filter(([name]) => /^(cart-)?wheel\d$/.test(name)).map(([name, disc]) => ({ disc, r: disc.position.y, still: disc.quaternion.clone(), axle: joints.get(name.replace(/\d$/, (n) => String(Number(n) ^ 1)))!.position.clone().sub(disc.position).setY(0).normalize() }));
  // Forward is square to the cart's axles, to the side she faces.
  const ahead = discs.at(-1)!.axle.clone().cross(new T.Vector3(0, 1, 0));
  if (ahead.x > 0) ahead.negate();
  const across = new T.Vector3(0, 1, 0).cross(ahead);
  for (const { axle } of discs) if (axle.dot(across) < 0) axle.negate();
  return {
    root,
    pose(to, from = to, share = 1, over = []) {
      const rest = POSES.stands, a = POSES[from], b = POSES[to];
      for (const [name, joint] of joints) {
        const is = put(rest, name);
        if (is === undefined) continue;
        const [x, y, z, i, j, k, w, s = 1] = put(a, name) ?? is, [x2, y2, z2, i2, j2, k2, w2, s2 = 1] = put(b, name) ?? is;
        joint.position.set(x!, y!, z!).lerp(p.set(x2!, y2!, z2!), share);
        joint.quaternion.set(i!, j!, k!, w!).slerp(q.set(i2!, j2!, k2!, w2!), share);
        joint.scale.y = s + (s2 - s) * share;
        for (const [other, much] of over) {
          const o = put(POSES[other], name);
          if (o === undefined || much === 0) continue;
          joint.position.x += (o[0]! - is[0]!) * much; joint.position.y += (o[1]! - is[1]!) * much; joint.position.z += (o[2]! - is[2]!) * much;
          turn.set(o[3]!, o[4]!, o[5]!, o[6]!).multiply(q.set(-is[3]!, -is[4]!, -is[5]!, is[6]!));
          if (turn.w < 0) turn.set(-turn.x, -turn.y, -turn.z, -turn.w);
          joint.quaternion.premultiply(turn.set(turn.x * much, turn.y * much, turn.z * much, 1 + (turn.w - 1) * Math.abs(much)).normalize());
        }
      }
      const from_ = a.cart ?? rest.cart!, to_ = b.cart ?? rest.cart!;
      cart.position.set(from_[0]!, from_[1]!, from_[2]!).lerp(p.set(to_[0]!, to_[1]!, to_[2]!), share);
    },
    roll(by) {
      her.position.copy(ahead).multiplyScalar(by);
      cart.position.addScaledVector(ahead, by);
      for (const { disc, r, still, axle } of discs) disc.quaternion.setFromAxisAngle(axle, by / r).multiply(still);
    },
  };
}
