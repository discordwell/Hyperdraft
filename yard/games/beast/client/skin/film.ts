// Has the rooms and whoever stands in them drawn on film (stock.ts): on the graphics card, as each is drawn. He never is.

import * as THREE from "three";
import { LUMA, type Stock } from "./stock.ts";

const vec = (v: readonly number[]): string => `vec3(${v.map((x) => x.toFixed(4)).join(",")})`;
const glsl = ({ keeps, lifts, light }: Stock): string => `vec3 onFilm(vec3 c){ return pow(max(mix(vec3(dot(c, ${vec(LUMA)})), c, ${keeps.toFixed(3)}), 0.), vec3(${lifts.toFixed(3)})) * ${vec(light)}; }\n`;
const TAKEN = "gl_FragColor.rgb = onFilm(gl_FragColor.rgb);";

const filmed = new WeakSet<THREE.Material>();
/** For one whose picture is a photograph already. */
export const isFilm = (material: THREE.Material): void => void filmed.add(material);
/** Has a material drawn on film, once. */
function film(material: THREE.Material, stock: Stock): void {
  if (filmed.has(material)) return;
  filmed.add(material);
  if (material instanceof THREE.ShaderMaterial) {
    // A shader of the game's own ends in linear light, with three's own step out of it behind.
    if (material.fragmentShader.includes("#include <colorspace_fragment>")) material.fragmentShader = glsl(stock) + material.fragmentShader.replace("#include <colorspace_fragment>", `${TAKEN}\n#include <colorspace_fragment>`);
    return;
  }
  const before = material.onBeforeCompile.bind(material), key = material.customProgramCacheKey.bind(material);
  material.onBeforeCompile = (shader, renderer) => {
    before(shader, renderer);
    shader.fragmentShader = glsl(stock) + shader.fragmentShader.replace("#include <opaque_fragment>", `#include <opaque_fragment>\n${TAKEN}`);
  };
  // Three keeps one program for all materials whose own words are the same: these are, whatever was theirs before.
  material.customProgramCacheKey = () => `film ${stock.keeps} ${key()}`;
}
/** Has everything under `root` drawn on film. */
export function onFilm(root: THREE.Object3D, stock: Stock): void {
  root.traverse((node) => {
    if (node instanceof THREE.Mesh || node instanceof THREE.Points || node instanceof THREE.Line || node instanceof THREE.Sprite) for (const material of [node.material as THREE.Material | THREE.Material[]].flat()) film(material, stock);
  });
}
