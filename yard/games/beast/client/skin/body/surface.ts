// The colours of his body where a game's own ones go over them: white as a blow lands on him, and in some cards' pictures a
// shape in one colour with his eyes and his teeth in another (staged.ts `Shade`). Whatever his surface is made of, a fur
// laid over it too, takes both by one call.

import * as THREE from "three";
import { meshesOf } from "../../../../../packages/shell/src/cinema/figure/read.ts";
import { inHisLamp } from "./lamp.ts";

type Shader = { vertexShader: string; fragmentShader: string; uniforms: Record<string, THREE.IUniform> };
export type Surface = {
  /** Has every mesh under this take the colours below; again for what is laid over him later. */
  readonly takes: (root: THREE.Object3D) => void;
  readonly pales: (much: number) => void;
  /** `chin`: under this height in the world what is white is a shoe. */
  readonly shades: (as: readonly [dark: number, lit: number] | null, chin: () => number) => void;
};

/** `room`: the light at the edge of him (lamp.ts `edge`). */
export function surfaceOf(room: THREE.IUniform<THREE.Color>): Surface {
  const pale = { value: 0 }, dark = { value: new THREE.Vector4(0, 0, 0, 0) }, lit = { value: new THREE.Vector4(0, 0, 0, 0) }, color = new THREE.Color(), took = new WeakSet<THREE.Material>(), all: THREE.Material[] = [];
  let chin = (): number => 0;
  return {
    takes(root) {
      for (const mesh of meshesOf(root)) {
        const before = mesh.onBeforeRender;
        mesh.onBeforeRender = function (...rest) { before.apply(this, rest); lit.value.w = chin(); };
        for (const material of [mesh.material].flat()) {
          if (took.has(material)) continue;
          took.add(material);
          all.push(material);
          const compiled = material.onBeforeCompile, key = material.customProgramCacheKey();
          material.onBeforeCompile = (shader, renderer) => { compiled.call(material, shader, renderer); worn(shader as Shader, { hisPale: pale, hisDark: dark, hisLit: lit, hisRoom: room }); };
          material.customProgramCacheKey = () => `${key} his`;
        }
      }
    },
    pales(much) { pale.value = much; },
    shades(as, at) {
      chin = at;
      // For the wiki's plate, which has no shaders (plain/plate.ts).
      for (const { userData } of all) Object.assign(userData, { shade: as, chin: at });
      color.set(as?.[0] ?? 0);
      dark.value.set(color.r, color.g, color.b, as === null ? 0 : 1);
      color.set(as?.[1] ?? 0);
      lit.value.set(color.r, color.g, color.b, 0);
    },
  };
}

function worn(shader: Shader, uniforms: Record<string, THREE.IUniform>): void {
  Object.assign(shader.uniforms, uniforms);
  shader.vertexShader = `varying float vHisHigh;\n${shader.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n\tvHisHigh = (modelMatrix * vec4(transformed, 1.)).y;")}`;
  shader.fragmentShader = inHisLamp(shader.fragmentShader);
  shader.fragmentShader = `uniform float hisPale; uniform vec3 hisRoom; uniform vec4 hisDark, hisLit; varying float vHisHigh;\n${shader.fragmentShader.replace("#include <opaque_fragment>", "outgoingLight = mix(outgoingLight, vec3(1., .98, .9), hisPale);\n\toutgoingLight = mix(outgoingLight, mix(hisDark.rgb, hisLit.rgb, step(hisLit.a, vHisHigh) * smoothstep(.34, .5, min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)))), hisDark.a);\n\t#include <opaque_fragment>")}`;
}
