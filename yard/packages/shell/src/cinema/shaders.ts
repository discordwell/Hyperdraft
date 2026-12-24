// The shaders of a renderer that outlives what it draws. The page never waits for the graphics card to link one, and none
// is linked twice: three lets a shader go with the last thing drawn by it, so each figure and each fight linked its own again.

import type * as THREE from "three";

type Program = { usedTimes: number; isReady(): boolean };
const held = new WeakSet<Program>();
const programsOf = (renderer: THREE.WebGLRenderer): readonly Program[] => (renderer.info.programs ?? []) as unknown as readonly Program[];

/** Whether every shader asked for is linked, so that drawing with them waits for nothing. */
export const linked = (renderer: THREE.WebGLRenderer): boolean => programsOf(renderer).every((program) => program.isReady());

/**
 * Asks for every shader these are drawn with before any of them is, what is not seen yet too: the graphics card links them
 * side by side. Drawn without it, each is asked for as its turn comes and the page waits for it before it asks for the next,
 * and those of a blow (its light, its sparks) in the middle of the first one.
 */
export function askAll(renderer: Pick<THREE.WebGLRenderer, "compile">, ...pictures: readonly (readonly [scene: THREE.Scene, camera: THREE.Camera])[]): void {
  for (const [scene, camera] of pictures) renderer.compile(scene, camera);
}

/** Has the shaders there are now stay for as long as the renderer does: each counts as used by one thing more. */
export function holdShaders(renderer: THREE.WebGLRenderer): void {
  for (const program of programsOf(renderer)) {
    if (held.has(program)) continue;
    held.add(program);
    program.usedTimes++;
  }
}
