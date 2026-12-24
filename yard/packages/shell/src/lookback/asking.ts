// The one answer to "Why did I lose?" on a page (the owner, 2026-12-24), read by every place that shows it: the lost run's
// ending and the wiki's page of that fight. It is asked once, told as it is found, and kept while the page is open. The
// workers go on only while somebody reads it: leaving the ending, a new run and a closed wiki stop them.

import { useEffect, useReducer } from "react";
import type { GameShape } from "../game.ts";
import type { Store } from "../app/store.ts";
import { useSnap, useStore } from "../app/context.tsx";
import type { FightKept } from "./kept.ts";
import type { WorkerLike } from "./pool.ts";
import { think, workersFor } from "./pool.ts";
import type { Thinking, Told } from "./talk.ts";

/**
 * How the asking stands. `told`: what is found so far, whole at each finding, with its `end` once it is all found.
 * `thinking`: what is being played and how much of it, null when nothing is. `failed`: the workers did not come, or broke;
 * it can be asked again.
 */
export type Answer = { readonly thinking: Thinking | null; readonly told: Told | null; readonly failed: boolean };

const NOT_ASKED: Answer = { thinking: null, told: null, failed: false };
/** Said until the workers have been fetched. */
const FETCHING: Thinking = { doing: "Looking at your last fight", n: 0, of: 0 };

export class Asking {
  private readonly make: () => WorkerLike;
  private fight: FightKept | null = null;
  private now: Answer = NOT_ASKED;
  private stopThinking: (() => void) | null = null;
  private readonly readers = new Set<() => void>();

  constructor(make: () => WorkerLike) {
    this.make = make;
  }

  of(fight: FightKept): Answer {
    return fight === this.fight ? this.now : NOT_ASKED;
  }

  private set(now: Answer): void {
    this.now = now;
    for (const r of [...this.readers]) r();
  }

  ask(fight: FightKept): void {
    if (fight === this.fight && (this.now.thinking !== null || this.now.told?.end != null)) return;
    this.stop();
    this.fight = fight;
    this.set({ ...NOT_ASKED, thinking: FETCHING });
    this.stopThinking = think(this.make, fight, workersFor(globalThis.navigator?.hardwareConcurrency), {
      thinking: (thinking) => this.set({ ...this.now, thinking }),
      told: (told) => this.set({ told, thinking: told.end === null ? this.now.thinking : null, failed: false }),
      failed: () => this.set({ ...NOT_ASKED, failed: true }),
    });
  }

  /** Stops the workers. An answer that is whole stays; one that is not is as if it had never been asked for. */
  private stop(): void {
    this.stopThinking?.();
    this.stopThinking = null;
    if (this.now.told?.end == null) this.now = NOT_ASKED;
  }

  /** Reads along; what it gives back leaves off, and with the last reader gone the workers stop. A page that turns from one reader to another in one go keeps them. */
  read(changed: () => void): () => void {
    this.readers.add(changed);
    return () => {
      this.readers.delete(changed);
      setTimeout(() => {
        if (this.readers.size === 0) this.stop();
      }, 0);
    };
  }
}

const askings = new WeakMap<object, Asking>();

/** The one asking of a page's store; null in a game that does not look back. */
export function askingOf(store: Store<GameShape>): Asking | null {
  const { lookback } = store.game;
  if (lookback === undefined) return null;
  const asking = askings.get(store) ?? new Asking(lookback);
  askings.set(store, asking);
  return asking;
}

/** What a place that shows the answer has: the fight that was lost, how the asking stands, and `ask`. Null where there is nothing to ask about: a run that goes on, or was won or given up, and a game that does not look back. */
export type LostFight = { readonly fight: FightKept; readonly answer: Answer; readonly ask: () => void };

/** The answer for a page to read: of the lost fight on the page, or off a run the one the last run was lost in. */
export function useLostFight(): LostFight | null {
  const store = useStore() as unknown as Store<GameShape>;
  useSnap();
  const [, drawn] = useReducer((n: number) => n + 1, 0);
  const asking = askingOf(store), fight = asking === null ? null : store.lostFight();
  const reads = fight === null ? null : asking;
  useEffect(() => reads?.read(drawn), [reads, fight]);
  return fight === null || reads === null ? null : { fight, answer: reads.of(fight), ask: () => reads.ask(fight) };
}
