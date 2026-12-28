declare module "*/hands/rules.mjs" {
  export const CARDS: Record<string, { name: string; grip: number; takes?: number; text: string }>;
  export const FOES: Record<string, { name: string; hull: number; pull: number; wreck: number; claw?: boolean }>;
  export function start(o: { seed?: number; fight?: string; deck?: string | string[]; health?: number }): any;
  export function legal(s: any): { key: string; kind: string; text: string }[];
  export function step(s: any, key: string): { state: any; events: any[] };
  export function power(s: any, a: any, on?: string | null): number;
  export function gripOn(s: any, id: string): number;
  export function caught(s: any, f: any): boolean;
  export function front(s: any, rib: number): { id: string } | undefined;
  export function keeps(s: any): { id: string }[];
}
