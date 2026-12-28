// What the page and its workers say to each other when a player asks why he lost (the owner, 2026-12-24: "after a lost run
// one asks the game what went wrong, and it says so exactly"; docs/yard/shell/looking-back.md). The page knows no rules:
// it hands every worker the lost fight, one of them leads, and what the lead asks for goes to whichever worker is free
// (pool.ts). Plain data alone, so it is typed for both sides here and needs no DOM.

import type { FightKept } from "./kept.ts";

/** A play the lead asks for. The page hands it on and reads nothing of it but its number. */
export type Asked = { readonly id: number; readonly job: unknown };

/** What the player is told while the workers think: what is being done, and how much of it. */
export type Thinking = { readonly doing: string; readonly n: number; readonly of: number };

/** One of the two ways "Show me" plays a turn: what it is called, what stands beside it, and the keys the page presses. */
export type Way = { readonly over: string; readonly says: string; readonly keys: readonly string[] };
/** The turn that decided, as it stood when it began, and its two ways: as it was played, then the other. */
export type Shown = { readonly state: unknown; readonly ways: readonly Way[] };

/**
 * What has been found so far: its lines, whole each time, and once it is all found, how it came out. `found`: a turn and
 * what would have done it. `nothing`: no one thing stands out, and the lines say what does. `cannot`: the fight cannot be
 * played again here, which its one line says.
 */
export type Told = { readonly lines: readonly string[]; readonly end: "found" | "nothing" | "cannot" | null; readonly show?: Shown };

/** To a worker. `lead`: it thinks the whole thing through; every worker plays what it is asked. `workers`: how many they are. */
export type ToWorker =
  | { readonly t: "begin"; readonly fight: FightKept; readonly lead: boolean; readonly workers: number }
  | { readonly t: "play"; readonly asked: Asked }
  | { readonly t: "played"; readonly id: number; readonly came: unknown };

/** From a worker. `ask` and `told` come from the lead alone. `of`: how much `doing` comes to in all, as far as the lead knows; `first`: before all that waits. `failed`: something in it broke, and it goes no further. */
export type FromWorker =
  | { readonly t: "ready" }
  | { readonly t: "ask"; readonly doing: string; readonly of: number; readonly asked: readonly Asked[]; readonly first?: boolean }
  | { readonly t: "came"; readonly id: number; readonly came: unknown }
  | { readonly t: "told"; readonly told: Told }
  | { readonly t: "failed"; readonly why: string };
