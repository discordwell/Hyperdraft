import type { Vox } from './vox.js';
import type { Sky } from './sky.js';
export type P3 = [number, number, number];
export interface Camera { VP: number[]; eye: P3; target: P3; w: number; h: number; ray(x: number, y: number): P3; project(q: P3): [number, number]; scaleAt(q: P3): number }
export function camera(o: { target: P3; yaw?: number; pitch: number; dist: number; px: number; cx: number; cy: number; w: number; h: number }): Camera;
export interface Mesh { vao: unknown; vbo: unknown; n: number }
export interface Item { vox?: Vox; mesh?: Mesh; M: number[]; tint?: number[]; /** A colour laid over it, and how much of it. */ flash?: number[]; fade?: number; /** Near the eye and not over the land: the sun does not know it. */ lifted?: boolean; /** Its edge catches the group's `rim`. */ rim?: boolean; /** A line all round it, and it stands before the others: the line's colour, and how many pixels wide. */ edge?: { col: number[]; px: number } }
/** Something flat on the ground. 2: four corners, 3: an arrow head, 4: a square with light on it. */
export interface Mark { kind: 2 | 3 | 4 | 5; at: P3; ux: P3; uy: P3; col: P3 | number[]; a: number }
export interface Glow { at: P3; r: number; col: number[]; a: number; near?: number }
export interface Blob { at: P3; rx: number; rz: number; a: number }
export interface Group { items: Item[]; torches?: number[][]; sky: Sky; studio?: number; dyn?: number; blobs?: Blob[]; glows?: Glow[]; marks?: Mark[]; cave?: number; cam?: Camera; /** The light on the edges of who stands in the dark: its colour, and so many pixels to the right and up it looks out. */ rim?: { col: number[]; px: [number, number] } }
export interface Light { w: number; h: number; d: number; out: Float32Array }
export interface PaintOptions {
  shadowBox: { c: P3; r: number; k?: number }; sunDir: number[]; vol?: { min: number[]; size: number[] }; volMix?: number; time?: number; dpr?: number;
  caveBox?: number[]; caveTop?: number; hz?: number[];
  /** For a machine without a graphics card: the groups are the land, what stands still and what moves, and each word stands for one
   * of the first two, which are painted again only when it changes. */
  keep?: [string, string, string];
}
export interface Painter {
  gl: WebGL2RenderingContext; soft: boolean;
  upload(mesh: { data: Uint8Array; quads: number }): Mesh;
  setLight(light: Light): void;
  /** False while a part of the land has still to be painted: paint again. */
  paint(groups: Group[], cam: Camera, o: PaintOptions): boolean;
  /** Says, when asked, whether all that has been painted up to now lies there. */
  painted(): () => boolean;
  portrait(items: Item[], cam: Camera, o: Record<string, unknown>): HTMLCanvasElement;
  close(): void;
}
export function makePainter(canvas: HTMLCanvasElement): Painter | null;
