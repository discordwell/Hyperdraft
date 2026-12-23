// What the shell's half of the game reads of play/, which is plain JavaScript.

declare module "*/run/road.mjs" {
  export type Hard = "hard" | "regular";
  export type Stop = { readonly kind: string; readonly id?: string; readonly part?: string | null; readonly way?: string; readonly hail?: string; readonly trade?: number };
  /** The run: plain JSON, which only `step` changes. */
  export type Run = {
    readonly v: number; readonly seed: number; readonly hard: Hard;
    readonly place: "stop" | "fight" | "end"; readonly end: "won" | "lost" | null;
    readonly at: number; readonly deck: readonly string[]; readonly parts: readonly string[]; readonly ways: readonly string[];
    readonly districts: number; readonly of: number;
    readonly fight: Fight | null; readonly fighting: string | null;
    readonly log: readonly { readonly at: number; readonly id: string; readonly kind: string; readonly before: number; readonly left: number }[];
    readonly chart: { readonly rows: readonly (readonly Stop[])[]; readonly last: string };
  };
  export type Fight = { readonly [k: string]: unknown };
  export type Key = { readonly key: string; readonly kind: string; readonly text?: string };
  export type Happened = { readonly t: string; readonly [k: string]: unknown };
  /** What the runs before this one have left. */
  export type Past = { readonly people: number; readonly drawer: string | null; readonly captains: number; readonly stoves: number; readonly before?: number };
  export type Road = {
    start(seed: number, hard: Hard, past?: Partial<Past>): Run;
    legal(s: Run): readonly Key[];
    step(s: Run, key: string): { readonly state: Run; readonly events: readonly Happened[] };
    opens(s: unknown): string | null;
    lineup(id: string): { readonly id: string; readonly name: string } | undefined;
    stopAt(s: Run, at?: number, lane?: number): Stop;
  };
  export const VERSION: number;
  export function road(fight: unknown): Road;
  export function leaves(past: Past, s: Run): Past;
}

declare module "*/shadow/rules.mjs" {
  import type { Fight, Hard } from "*/run/road.mjs";
  export const NAMES: Readonly<Record<string, string>>;
  export const LINEUPS: readonly { readonly id: string; readonly name: string }[];
  export const ROAD: { readonly cards: Readonly<Record<string, readonly [number, string]>>; readonly drilled: Readonly<Record<string, string>>; readonly parts: Readonly<Record<string, string>>; readonly ways: readonly string[]; readonly lineups: readonly { readonly id: string; readonly name: string }[] };
  export function start(seed: number, fight: string, hard: Hard, more?: object): Fight;
  export function see(s: Fight): { readonly turn: number; readonly me: { readonly hull: number } };
}

declare module "*/run/table.mjs" {
  export const DISTRICTS: { readonly hard: readonly number[]; readonly regular: readonly number[] };
  export const REGULAR: { readonly mended: number };
  export const FIGHT: { readonly mended: number };
}
