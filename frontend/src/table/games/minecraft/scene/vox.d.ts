export const MATTE: number, LEAF: number, METAL: number, WATER: number, GEM: number, GLOW: number, EYE: number, FIRE: number, CLOTH: number;
export const U: number;
export type Colour = number | ((x: number, y: number, z: number) => number | null);
export class Vox {
  constructor(w: number, h: number, d: number);
  w: number; h: number; d: number; c: Uint32Array;
  at(x: number, y: number, z: number): number;
  box(x: number, y: number, z: number, w: number, h: number, d: number, col: Colour, mat?: number, j?: number): this;
  ball(cx: number, cy: number, cz: number, rx: number, ry: number, rz: number, col: number | ((x: number, y: number, z: number) => number | null), mat?: number, j?: number, rough?: number): this;
  cut(x: number, y: number, z: number, w: number, h: number, d: number): this;
}
export function hash(x: number, y?: number, z?: number, s?: number): number;
export function lin(hex: number): [number, number, number];
export const mat: {
  move(x: number, y: number, z: number): number[]; scale(x: number, y?: number, z?: number): number[];
  rx(a: number): number[]; ry(a: number): number[]; rz(a: number): number[];
  mul(a: number[], b: number[]): number[]; all(...m: number[][]): number[]; apply(m: number[], p: number[]): [number, number, number];
};
