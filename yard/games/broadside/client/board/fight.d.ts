// The fight's board as the page's TypeScript sees it: fight.js and what it hands out.

import type { Loads } from "./turn.js";
import type { Ev, Fight, FightGame, Foe, Side, endsOf } from "../../fight/index.ts";

export type Place = Side | "helm";
export type Sums = { readonly me: { readonly n: number; readonly stopped: number } };
export type Box = { readonly w: number; readonly h: number; readonly k: number; readonly x: number; readonly y: number; readonly phone: boolean; readonly free: readonly [number, number, number, number] };
export type Options = {
  readonly rules: FightGame & { readonly SIDES: readonly Side[]; readonly endsOf: typeof endsOf; loadsOf(s: Fight): Loads };
  readonly phone: boolean;
  /** For a hand that looks at one picture at a time: draws only what changed. */
  readonly still: boolean;
  /** A picture's marks as an svg. */
  svg(name: string): string;
  card(s: Fight, uid: string): { readonly pic: string; readonly name: string; readonly ground: string; readonly light: string };
  name(kind: string): string;
  /** What the examiner's item pays, as a picture and a number. */
  pay(s: Fight): { readonly pic: string; readonly n: string };
  readonly words: { readonly side: Readonly<Record<Place, string>>; readonly close: string; readonly aims: string; readonly tar: string; burn(n: number): string; readonly from: Readonly<Record<string, string>>; readonly signs: Readonly<Record<"drill" | "pile" | "skin" | "saved", (n: number) => string>> };
  act(key: string): void;
  /** Milliseconds into the turn that plays, or null. */
  clock(): number | null;
  /** Whether a hand has done this once: what it has not, a finger shows. */
  knows(what: "steer" | "load"): boolean;
  learn(what: "steer" | "load" | "none"): void;
  /** Whether the picture must not tremble. */
  calm?(): boolean;
  sound?(name: string, what?: Readonly<Record<string, unknown>>): void;
  onPlan?(s: Fight, fc: ReturnType<FightGame["forecast"]>, sums: Sums): void;
};
export type Mounted = {
  layout(box: Box): void;
  show(s: Fight, how?: { readonly where?: string; readonly fresh?: boolean }): void;
  play(was: Fight, events: readonly Ev[], loads: Loads, next: Fight | null): void;
  key(k: string): boolean;
  letGo(): void;
  goal(side: Place): [number, number];
  px(x: number, y: number, h?: number): [number, number];
  readonly busy: boolean;
  readonly held: { readonly uid: string } | null;
  readonly aimed: ReadonlySet<string>;
  readonly rules: Options["rules"];
  readonly state: Fight | null;
  act(key: string): void;
  step(seconds: number): void;
  render(): void;
  readonly board: { readonly playing: unknown; readonly jump: number; readonly recs: Readonly<Record<string, { readonly x: number; readonly y: number; readonly h: number }>> };
  dispose(): void;
};
export function mountFight(root: HTMLElement, canvas: HTMLCanvasElement, o: Options): Mounted;
export function sums(s: Fight, fc: ReturnType<FightGame["forecast"]>): Sums;
export type { Foe };
