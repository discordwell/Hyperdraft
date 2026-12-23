import * as T from 'three';
import { keyed, type Lamp } from '../../../../packages/shell/src/cinema/keyed.ts';

// The light of a picture for the bodies that come out of files (sitter.ts). The figures drawn in code light themselves
// (materials.ts), the same whichever way they are looked at; these want lamps, and they stand about the lens so that they
// are lit the same from anywhere: the warm lamp of a fight (lamp.ts) up on the left before them, and the picture's own
// colour as an edge from behind. A picture is developed again as a print (cover.ts, stage.ts `expose`), so it is drawn as
// the drawn ones are: in the tones of a screen, not in those of light.

const seenBodies = (actors: T.Object3D): readonly T.Mesh[] => {
  const all: T.Mesh[] = [];
  actors.traverse(o => { if (o instanceof T.Mesh && o.material instanceof T.MeshStandardMaterial) all.push(o); });
  return all;
};

const DEVELOPED = new WeakSet<T.Material>();
/** Has a surface come out of a drawing into a target as it would on the screen: three.js bends its light and gives it the screen's tones there alone. */
function develop(surface: T.Material): void {
  if (DEVELOPED.has(surface)) return;
  DEVELOPED.add(surface);
  const before = surface.onBeforeCompile.bind(surface), key = surface.customProgramCacheKey();
  surface.onBeforeCompile = (shader, renderer) => {
    before(shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\n#include <tonemapping_pars_fragment>')
      .replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb=NeutralToneMapping(gl_FragColor.rgb);')
      .replace('#include <colorspace_fragment>', 'gl_FragColor=sRGBTransferOETF(gl_FragColor);');
  };
  surface.customProgramCacheKey = () => `${key}|developed`;
  surface.needsUpdate = true;
}

/** How a picture is lit: the colour of its edge, which way its lens looks, and how much brighter than a fight it is. */
export type Studio = { readonly rim: number; readonly turn: T.Quaternion; readonly bright?: number };

/** Stands the lamps for the bodies in `actors`; where there is none, there are no lamps. */
export function inTheLight(renderer: T.WebGLRenderer, actors: T.Scene, { rim, turn, bright = 1 }: Studio): { destroy(): void } {
  const bodies = seenBodies(actors);
  if (bodies.length === 0) return { destroy() {} };
  const lamp = (color: number, power: number, ...from: readonly [number, number, number]): Lamp => ({ color, power, from: new T.Vector3(...from).applyQuaternion(turn).toArray() });
  const lights = keyed({
    key: lamp(0xfff3e4, 3.9, -3.6, 4.2, 5.2),
    edges: [lamp(rim, 8, 3.4, 1.8, -5.4), lamp(rim, 4, -4.6, 2.4, -4)],
    sky: { above: 0xa9bce0, below: 0x55464a, power: 1.5 },
    room: {
      walls: 0x2a3242, power: .7,
      windows: [
        { color: 0xdfeaff, power: 7, from: [-7, 7, 6], wide: 7, high: 5 },
        { color: 0xffe2bd, power: 3.2, from: [-2, 9, 2], wide: 5, high: 3 },
        { color: rim, power: 5, from: [9, 3, -5], wide: 2.2, high: 8 },
        { color: 0xc8d8ff, power: 1.6, from: [4, 2, 9], wide: 1.2, high: 7 },
      ],
    },
    exposure: 1, glow: 0, widest: 0,
  }).stand({ renderer, actors, camera: new T.OrthographicCamera(-1, 1, 1, -1) });
  actors.environmentRotation.setFromQuaternion(turn);
  for (const mesh of bodies) {
    mesh.castShadow = mesh.receiveShadow = true;
    develop(mesh.material as T.Material);
  }
  // The strong lamp alone throws shadows, and only over the bodies: what else is in the picture has its light painted on.
  const key = actors.children.find((o): o is T.DirectionalLight => o instanceof T.DirectionalLight && o.castShadow)!;
  const box = new T.Box3();
  for (const mesh of bodies) box.expandByObject(mesh, mesh instanceof T.SkinnedMesh);
  const { center, radius } = box.getBoundingSphere(new T.Sphere());
  key.target.position.copy(center);
  key.position.normalize().multiplyScalar(radius+2).add(center);
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow, { normalBias: .006*radius, bias: -.0004 });
  Object.assign(key.shadow.camera, { left: -radius, right: radius, top: radius, bottom: -radius, near: .5, far: 2*radius+4 });
  key.shadow.camera.updateProjectionMatrix();
  renderer.shadowMap.needsUpdate = true;
  renderer.toneMappingExposure = 1.08*bright;
  return {
    destroy() {
      renderer.shadowMap.enabled = false;
      actors.environment = null;
      for (const o of [...actors.children]) if (o instanceof T.Light) { o.removeFromParent(); o.dispose(); }
      lights.destroy();
    },
  };
}
