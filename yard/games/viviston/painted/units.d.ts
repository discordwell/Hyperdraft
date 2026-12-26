export type Page = {
  open(w: number, h: number, dots: number): void;
  stick(name: string, x: number, y: number, k: number, o?: { readonly turn?: number; readonly al?: number }): void;
};
export const Page: new () => Page;
export const canvas: HTMLCanvasElement;
export function load(list: unknown, url: (name: string) => string): Promise<void>;
