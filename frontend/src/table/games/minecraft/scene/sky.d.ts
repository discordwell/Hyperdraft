export interface Sky {
  name: string; sunDir: number[]; sunCol: number[]; skyUp: number[]; skySide: number[]; ground: number[]; haze: number[]; hazeAmt: number; dark: number; gain: number;
  /** The light on the edges of who stands in the dark, as it is seen, and how much of it. */
  rim: number[]; rimAmt: number;
  bands: number[]; ridge: number[]; cloud: number[]; disc: number[]; star: number;
}
export const SKY: Record<'morning' | 'day' | 'dusk' | 'night' | 'blood' | 'fog' | 'fognight', Sky>;
/** Banks of fog: slabs of pale squares, a row of them at each height given, thinner where somebody stands. */
export function paintFog(cv: HTMLCanvasElement, w: number, h: number, px: number, rows: number[], stand?: readonly { left: number; top: number; width: number; height: number }[]): void;
/** One cloud by itself, as wide as it says. */
export function paintCloud(cv: HTMLCanvasElement, w: number, seed: number, s: Sky, px: number): void;
/** The far country by itself, for a sky whose clouds drift behind it. */
export function paintRidges(cv: HTMLCanvasElement, w: number, h: number, s: Sky, o: { px: number; horizon: number; far?: number }): void;
export function paintSky(cv: HTMLCanvasElement, w: number, h: number, s: Sky, o: { px: number; horizon: number; at: [number, number]; r: number; far?: number; clouds: number[][] }): void;
