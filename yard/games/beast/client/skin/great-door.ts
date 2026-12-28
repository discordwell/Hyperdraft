import * as THREE from "three";
import { vertex } from "./room.ts";

// The round door in the middle of a hall's wall (world.ts `paintWall`) parts down its middle, and a boss comes out of the
// dark behind it (as asked, 2026-12-25). What moves is the wall's own painting: each leaf is its half of the door, slid
// aside behind the frame, so the door is the painted one until it stirs and as soon as it is shut.

/** Its radius inside the frame, in px, 100 to a unit, and how wide the wall is, in units: of the wall painted in code. */
const PAINTED = { radius: 235, wide: 38.4 };
/** The least it takes to part, once he comes, and how long it takes to shut behind him, in ms. */
const PARTS = 250, SHUTS = 700;

const opening = `
  varying vec2 tex;
  uniform sampler2D wall;
  uniform float open, middle, wide, radius;
  uniform vec3 lightTint;
  void main() {
    vec2 at = tex * 2. - 1.;
    float far = length(at), aside = open * .97, x = abs(at.x) - aside;
    if (far > 1.) discard;
    vec2 leaf = vec2(at.x - sign(at.x) * aside, at.y) * radius;
    vec3 painted = texture2D(wall, vec2(leaf.x / wide + .5, (leaf.y + middle) / 10.8 + .5)).rgb;
    // In there: a passage that goes back into the dark, ring behind ring, with the last of a lamp at its end.
    vec2 back = at + vec2(0., .2);
    float deep = length(back);
    float rings = smoothstep(.03, .0, abs(deep - .78)) * .3 + smoothstep(.022, .0, abs(deep - .55)) * .2 + smoothstep(.016, .0, abs(deep - .39)) * .13;
    vec3 inside = lightTint * (.012 + .07 * smoothstep(.62, .0, deep) + .22 * rings * smoothstep(1., .55, far));
    // The leaf throws its shadow into it, and its edge has the light.
    inside *= smoothstep(0., .16, -x);
    vec3 seen = mix(inside, painted + lightTint * .5 * smoothstep(.035, 0., x) * min(1., open * 9.), step(0., x));
    gl_FragColor = vec4(seen, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

/** Hangs it in a hall: `wall`, the painted wall, and `down`, the door's middle on it. `StageScene.scenery`'s `door` (../quiet.ts `doorNow`) is how long it takes to part, in ms; it shuts where nothing is said. */
export function greatDoor(root: THREE.Group, plane: THREE.PlaneGeometry, wall: THREE.Texture, light: string, down: number, { radius, wide } = PAINTED): (time: number, scenery?: Readonly<Record<string, string | number>>) => void {
  const middle = (540 - down) / 100, uniforms = { wall: { value: wall }, open: { value: 0 }, wide: { value: wide }, radius: { value: radius / 100 }, middle: { value: middle }, lightTint: { value: new THREE.Color(light) } };
  const door = new THREE.Mesh(plane, new THREE.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: opening }));
  door.scale.set(radius / 50, radius / 50, 1);
  door.position.set(0, middle, -5.795);
  door.visible = false;
  root.add(door);
  let gone = 0, last: number | null = null;
  return (time, scenery) => {
    const says = scenery?.["door"], goes = typeof says === "number" ? 1 / Math.max(says, PARTS) : -1 / SHUTS;
    gone = Math.min(1, Math.max(0, gone + goes * 1000 * (time - (last ?? time))));
    last = time;
    door.visible = gone > 0;
    uniforms.open.value = gone * gone * (3 - 2 * gone);
  };
}
