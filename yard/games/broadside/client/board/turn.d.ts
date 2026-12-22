import type { Ev } from "../../fight/index.ts";

export type Timed = Ev & { readonly act: number; readonly q?: number; readonly z?: number; readonly blow?: string | null };
/** What each side holds: its cards in their order, each with the verbs of what it does. */
export type Loads = Readonly<Record<string, readonly (readonly [card: string, verbs: readonly string[]])[]>>;
export function timeline(events: readonly Ev[], loads?: Loads): { readonly ev: readonly Timed[]; readonly mine: Timed | undefined; readonly T1: number; prog(t: number): number; readonly goes: readonly { readonly t0: number; readonly d: number }[]; readonly total: number };
type Playing = { t: number; readonly total: number };
export function makeTurn(): { readonly now: Playing | null; start(turn: { readonly total: number; readonly cues: readonly (readonly [number, () => void])[] }): Playing; stop(): void; to(t: number): boolean };
