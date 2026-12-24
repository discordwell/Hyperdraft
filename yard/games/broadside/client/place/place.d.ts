export type Win = { readonly w: number; readonly h: number };
export type P3 = readonly [number, number, number];
/** A plane of a set: its middle, which way is right, which way is down, how wide the thing is there, and how much longer it is drawn. */
export type Pin = { readonly o: P3; readonly x: P3; readonly y: P3; readonly w: number; readonly k?: number };
export type Shown = { show(name: string, act: "dawn" | "noon" | "sunset", data?: unknown): void; resize(w: number, h: number): void; does(what: string): void; lift(on: boolean): void; sleep(): void; readonly info: unknown };
export function makePlace(canvas: HTMLCanvasElement, how: { readonly phone: boolean; readonly still: boolean }): Shown;
export function pin(name: string, win: Win, phone: boolean, box: { readonly scale: number; readonly offset: { readonly x: number; readonly y: number } }, at: Pin, pw: number, ph: number): string;
export function spot(name: string, win: Win, phone: boolean, p: P3): readonly [number, number];
export function pinsOf(name: string, phone: boolean): Readonly<Record<string, Pin>>;
export function marksOf(name: string, phone: boolean): Readonly<Record<string, P3>>;
export function ground(name: string, win: Win, phone: boolean, at: readonly [number, number]): readonly [number, number];
