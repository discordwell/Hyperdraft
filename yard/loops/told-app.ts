// The first game for `told.ts`: its page is an app of its own and not the shell's, so its runs are stepped by core
// itself, and its test hooks are given the few that the reader asks a shell's page for.

import type { Game, GameState } from "../packages/core/src/index.ts";
import { gameForRun, legalAction, newRun, observe, seed, step } from "../packages/core/src/index.ts";
import type { E } from "./own-player.ts";

type Row = { readonly e?: string; readonly result?: "won" | "lost"; readonly children?: readonly Row[] };
const endedIn = (log: readonly Row[]): "won" | "lost" | null => log.reduce<"won" | "lost" | null>((r, x) => r ?? (x.children !== undefined ? endedIn(x.children) : x.e === "runEnded" ? (x.result ?? null) : null), null);

/** A game on core as `told-states.ts` plays it: a new run, a step and what is seen of a state. */
export function coreEngine(game: Game): E {
  const of = (s: GameState): Game => gameForRun(game, s.run);
  return {
    newRun: (o: { readonly seed: number; readonly difficulty: string }) => newRun(game, { seed: seed(o.seed >>> 0), difficulty: o.difficulty } as unknown as Parameters<typeof newRun>[1]),
    observe: (s: GameState) => observe(of(s), s),
    legal: (o: { readonly legal: readonly unknown[] }) => o.legal,
    step: (s: GameState, key: string) => {
      const legal = legalAction(of(s), s, key as Parameters<typeof legalAction>[2]);
      const r = legal === null ? null : step(of(s), s, legal.action);
      return r === null || !r.ok ? { ok: false, reason: "refused" } : { ok: true, state: r.state, action: legal!.action, log: r.events };
    },
    ended: (log: readonly Row[]) => endedIn(log),
    profiles: { fresh: null },
  } as unknown as E;
}

/** Runs in the page before its own code: it stands alone and names nothing of this file. */
export function appHooks(): void {
  type Hooks = Record<string, unknown> & { log(): readonly string[]; idle(): boolean; observation(): { readonly screen: { readonly view: string } } };
  let hooks: Hooks | undefined;
  const kind = (): string => {
    try {
      const { view } = hooks!.observation().screen;
      return view === "encounter" ? "fight" : view;
    } catch {
      return "title";
    }
  };
  Object.defineProperty(window, "__yard", {
    configurable: true,
    get: () => (hooks === undefined ? undefined : (document.body.setAttribute("data-page-kind", kind()), hooks)),
    set: (h: Hooks) => {
      hooks = Object.assign(h, { revision: () => h.log().length, here: () => null, stage: () => null, pressable: () => h.idle(), gesture: (key: string) => (document.querySelector(`[data-action-key="${CSS.escape(key)}"]`) === null ? null : { kind: "click", at: `[data-action-key="${CSS.escape(key)}"]` }) });
    },
  });
}
