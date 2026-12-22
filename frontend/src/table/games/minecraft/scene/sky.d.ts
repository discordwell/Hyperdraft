export interface Sky {
  name: string; sunDir: number[]; sunCol: number[]; skyUp: number[]; skySide: number[]; ground: number[]; haze: number[]; hazeAmt: number; dark: number; gain: number;
  bands: number[]; ridge: number[]; cloud: number[]; disc: number[]; star: number;
}
export const SKY: Record<'morning' | 'day' | 'dusk' | 'night', Sky>;
export function paintSky(cv: HTMLCanvasElement, w: number, h: number, s: Sky, o: { px: number; horizon: number; at: [number, number]; r: number; far?: number; clouds: number[][] }): void;
