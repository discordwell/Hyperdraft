// What SCP-914's Wrong Copy is printed with (print.ts): any surface, its own colours and the lamps on it included, comes out
// in grey. No loader of files here, so whoever builds the copy's things can ask for it too.

import * as THREE from "three";

/** What he is printed with, dark and light. */
const TONER = { dark: 0x1a1f27, light: 0xe4e8ea } as const;
const inks = { dark: { value: new THREE.Color(TONER.dark) }, light: { value: new THREE.Color(TONER.light) } };
/** Has a surface come out in toner: how light it was says how light it is, a little too hard, with a grain in it; `sheet`: with the lines of the drum across him, where his shape says how high on him it is. */
export function toner(material: THREE.Material, sheet: boolean): void {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey();
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    shader.uniforms["tonerDark"] = inks.dark;
    shader.uniforms["tonerLight"] = inks.light;
    if (sheet) shader.vertexShader = `attribute float high; varying float vHigh;\n${shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n\tvHigh = high;")}`;
    shader.fragmentShader = `uniform vec3 tonerDark, tonerLight; ${sheet ? "varying float vHigh;" : ""}\n${shader.fragmentShader.replace("#include <opaque_fragment>", `
	{ float much = pow(max(0., dot(outgoingLight, vec3(.52, .4, .08))), .4545);
	much = smoothstep(.1, .86, much + .07 * (fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) - .5));
	${sheet ? "float drum = fract(vHigh * 13.7); much = mix(much, much * .55, smoothstep(.93, .96, drum) * step(drum, .99)); much += .1 * smoothstep(.03, .0, abs(fract(vHigh * 5.3 + .4) - .5));" : ""}
	vec3 ink = mix(tonerDark, tonerLight, clamp(much, 0., 1.));
	outgoingLight = ink * ink; }
	#include <opaque_fragment>`)}`;
  };
  material.customProgramCacheKey = () => `${key} in toner ${sheet}`;
}
