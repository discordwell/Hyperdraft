// A foe's answer to the light. The bodies were drawn to be seen in any light: each shines a little by itself, all over
// and round its edge. Here that is turned down, so a foe is a dark shape with its eyes burning until Pip's lantern
// reaches it, and its edge is the moon's to draw.

import * as THREE from "three";

/** How much of its own shine a body keeps, where nothing on it is a lamp or an eye (it had 0.08). */
const OWN = 0.026;

/** The words of a body's paint that are changed, and what stands in their place. A test holds that every body has them. */
export const PAINT = [
  ["(0.08 + coating.z", `(${OWN} + coating.z`],
  ["rim * vec3(0.18, 0.49, 0.85) *", "rim * vec3(0.18, 0.49, 0.85) * edge *"],
] as const;

/** `edge`: how much of the moon is left to draw a body's edge with, set anew for each frame. */
export function answerToLight(root: THREE.Object3D, edge: THREE.IUniform<number>): void {
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    for (const material of [node.material].flat() as THREE.Material[]) {
      if (!(material instanceof THREE.MeshStandardMaterial) || material.userData["dusk"] === true) continue;
      material.userData["dusk"] = true;
      const paint = material.onBeforeCompile, key = material.customProgramCacheKey();
      material.onBeforeCompile = (shader, renderer) => {
        paint.call(material, shader, renderer);
        shader.uniforms["edge"] = edge;
        shader.fragmentShader = `uniform float edge;\n${PAINT.reduce((text, [was, now]) => text.replace(was, now), shader.fragmentShader)}`;
      };
      material.customProgramCacheKey = () => `${key} dusk`;
    }
  });
}
