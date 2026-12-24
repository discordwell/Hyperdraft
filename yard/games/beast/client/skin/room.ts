import * as THREE from "three";
import { paintedTexture } from "../../../../packages/shell/src/cinema/painted-texture.ts";
import type { Pen } from "./brush.ts";
import type { OnWall } from "./lives.ts";
import { movesOf, type Part } from "./moves.ts";

// How a room of its own stands round a fight (2026-12-23): one painted wall, a floor that takes the wall's light, and the
// few things on it that move. What is in each room is skin/rooms/.

/** What a room's moving things are made with. Every measure is the wall's px: across from its middle, down from its top. */
export type Stand = {
  /** A flat thing on the wall over `box`, `near` hundredths of its height before it. */
  patch<M extends THREE.Material>(box: OnWall, near: number, material: M): THREE.Mesh<THREE.PlaneGeometry, M>;
  /** A round light, white in its middle and gone at its edge, to tint. */
  readonly soft: THREE.Texture;
  /** A picture for a patch, there again when the browser takes the graphics away. */
  picture(w: number, h: number, paint: (pen: Pen) => void): THREE.CanvasTexture;
  /** How large a thing is made that stands on the floor before the wall, its foot seen so far down: the nearer it stands, the smaller, to be seen as large. */
  madeAt(foot: number): number;
};

export type Room = {
  /** Paints the wall, 3840 by 1080 about its middle; the floor meets it at `FLOOR`. */
  readonly wall: (pen: Pen) => void;
  /**
   * The floor in GLSL: `vec3 ground(vec2 pos, float near, float grit)`, in linear light. `pos`: across, and toward us from
   * -6 at the wall to 2 at the picture's foot, in hundreds of the wall's px. `near`: 0 at the wall, 1 at the foot. It may
   * call `line(dist, width)` and `shine(pos, rough)`, the wall as the floor gives it back.
   */
  readonly floor: string;
  /** Colours the floor asks for by name, each a `uniform vec3`. */
  readonly tints: Readonly<Record<string, string>>;
  /** The middle of the sign a scene hangs up, a boss's name; the hall's place for it where a room says none. */
  readonly name?: readonly [x: number, y: number];
  /** What moves in it (moves.ts), the farthest first. */
  readonly moves: readonly Part[];
};

/** Where the floor meets the wall, in its px down. */
export const FLOOR = 708;

export const vertex = `
  varying vec2 tex;
  varying vec3 point;
  void main(){
    tex = uv;
    vec4 world = modelMatrix * vec4(position, 1.);
    point = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }`;

/** How much wider than its painting the wall stands. */
const SEEN_PAST = 1.25;

/** A painted wall at the back of its place. */
export function standingWall(plane: THREE.PlaneGeometry, painted: THREE.Texture): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> {
  // A phone on its side sees past the wall's painted ends, where it goes on as their mirror. Regression (2026-12-23): it ended
  // 16 px short of the window at both sides, in black.
  painted.wrapS = THREE.MirroredRepeatWrapping;
  painted.repeat.x = SEEN_PAST;
  painted.offset.x = (1 - SEEN_PAST) / 2;
  const wall = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ map: painted }));
  wall.position.z = -5.8;
  wall.scale.set(38.4 * SEEN_PAST, 10.8, 1);
  return wall;
}

const deck = (room: Room): string => `
  varying vec3 point;
  uniform sampler2D reflection;
  uniform float clock;
  ${Object.keys(room.tints).map((name) => `uniform vec3 ${name};`).join("\n")}
  float line(float dist, float width){
    return 1. - smoothstep(width, width + max(fwidth(dist), .001), abs(dist));
  }
  vec3 shine(vec2 pos, vec2 rough){
    float grit = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711,.005837))));
    return texture2D(reflection, vec2(.5,.5-3.36/10.8) + vec2(pos.x*10.8/38.4,1.68)/(5.-pos.y) + (grit-.5)*rough, 1.2).rgb;
  }
  ${room.floor}
  void main(){
    float grit = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711,.005837))));
    gl_FragColor = vec4(ground(point.xz, smoothstep(-6.,2.,point.z), grit), 1.);
    #include <colorspace_fragment>
  }`;

/** `onWall`: a wall as a texture, painted by its own px (world.ts). */
export function makeRoom(room: Room, onWall: (paint: (pen: Pen) => void) => THREE.CanvasTexture): { readonly root: THREE.Group; animate(time: number): void } {
  const root = new THREE.Group(), plane = new THREE.PlaneGeometry(), clock = { value: 0 };
  const painted = onWall(room.wall);
  painted.colorSpace = THREE.SRGBColorSpace;
  const uniforms: Record<string, THREE.IUniform> = { clock, reflection: { value: painted } };
  for (const [name, color] of Object.entries(room.tints)) uniforms[name] = { value: new THREE.Color(color) };
  const floor = new THREE.Mesh(plane, new THREE.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: deck(room) }));
  floor.rotation.x = -Math.PI / 2;
  // As the hall's: on past the stage's foot, and short of the lens.
  floor.scale.set(40, 10, 1);
  floor.position.set(0, -1.68, -1);
  root.add(standingWall(plane, painted), floor);
  let soft: THREE.Texture | null = null;
  const picture: Stand["picture"] = (w, h, paint) => {
    const map = paintedTexture(w, h, paint);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  };
  const stand: Stand = {
    patch({ x, y, w, h }, near, material) {
      const mesh = new THREE.Mesh(plane, material);
      mesh.scale.set(w / 100, h / 100, 1);
      mesh.position.set((x + w / 2) / 100, (540 - y - h / 2) / 100, -5.8 + near / 100);
      root.add(mesh);
      return mesh;
    },
    get soft() {
      return (soft ??= picture(64, 64, (pen) => {
        const g = pen.createRadialGradient(32, 32, 0, 32, 32, 32);
        for (const [at, a] of [[0, 1], [0.35, 0.62], [0.7, 0.16], [1, 0]] as const) g.addColorStop(at, `rgb(255 255 255 / ${a})`);
        pen.fillStyle = g;
        pen.fillRect(0, 0, 64, 64);
      }));
    },
    picture,
    madeAt: (foot) => (FLOOR - 540) / (foot - 540),
  };
  const move = movesOf(room.moves, stand);
  move(0);
  return { root, animate(time) { clock.value = time; move(time); } };
}
