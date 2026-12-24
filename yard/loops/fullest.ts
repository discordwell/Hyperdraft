// The fullest moment of a fight in a later act, and that fight from its start to its end: what a page is timed on
// (page-speed.ts --act). It is found on the engine alone, by a player good enough to get there: the game's own (`pilot`
// of players/run.ts) where its rules are its own, else the sim's expert.

import type { Manifest } from "../packages/core/node/manifest.ts";
import type { ActionKey } from "../packages/shell/src/engine.ts";
import type { Difficulty } from "../packages/shell/src/game.ts";
import { gameRefOf, loadGame, makeBot, parseFlags } from "../packages/sim/src/index.ts";
import type { E, Pick, S } from "./own-player.ts";
import { fightOf } from "./own-player.ts";
import { ownGame } from "./own-walk.ts";
import { enginePlayer } from "./player.ts";

/** A player of the game, made afresh for each run, and what it reads of a state. */
export type Reader = { readonly newPick: () => Pick; readonly act: (s: S) => number | null; /** The fight, where nothing is asked before it goes on. */ readonly fight: (s: S) => unknown; /** Whether a fight waits for a choice. */ readonly asks: (s: S) => boolean };
export type Fullest = { readonly seed: number; readonly state: S; /** The fight as it began, and every action of it. */ readonly from: S; readonly keys: readonly ActionKey[] };

/** A fight's first state, and how many keys the run had taken by then. */
type Begun = { readonly at: number; readonly from: S };

const SEEDS = 20;
const CAP = 5_000;
/** No new run is begun past it. */
const LOOKS_MS = 60_000;

export async function readerOf(m: Manifest, e: E): Promise<Reader> {
  if (m.rules === "own") {
    const { pilot } = await ownGame(m);
    if (pilot === null) throw new Error(`${m.id} has no player of its own (\`pilot\` in games/${m.id}/players/run.ts), and one that knows nothing of it does not reach a later act`);
    return { newPick: () => { const next = pilot(); return (s) => [next(s) as ActionKey]; }, act: (s) => (s as { readonly act?: number }).act ?? null, fight: fightOf, asks: (s) => (s as { readonly place?: { readonly at?: string } }).place?.at === "fight" && fightOf(s) === null };
  }
  const pack = await loadGame(gameRefOf(m));
  const { spec } = parseFlags(["--skill", "expert", "--game", m.id]);
  const { packState } = enginePlayer(e, pack, makeBot(pack, spec));
  return {
    newPick: () => { const p = enginePlayer(e, pack, makeBot(pack, spec)); return (s) => p.next(s); },
    act: (s) => packState(s).run.act,
    fight: (s) => { const { screen } = packState(s); return screen.screen === "encounter" && screen.enc.pending === null ? screen.enc : null; },
    asks: (s) => { const { screen } = packState(s); return screen.screen === "encounter" && screen.enc.pending !== null; },
  };
}

/** The state of a fight in `act` that holds the most, in the first seeded run that has one; null where none got there. */
export function fullestFight(e: E, act: number, r: Reader, difficulty: Difficulty): Fullest | null {
  const until = performance.now() + LOOKS_MS;
  for (let seed = 1; seed <= SEEDS && performance.now() < until; seed++) {
    let s: S = e.newRun({ seed, difficulty, variant: null }, e.profiles.fresh);
    const pick = r.newPick();
    const keys: ActionKey[] = [];
    let here: Begun | null = null;
    let best: { readonly here: Begun; readonly state: S; readonly size: number; over: number | null } | null = null;
    let done = false;
    while (!done && keys.length < CAP)
      for (const key of pick(s)) {
        if (done) break;
        const step = e.step(s, key);
        if (!step.ok) throw new Error(`seed ${seed}: ${key} was refused: ${step.reason}`);
        s = step.state;
        keys.push(key);
        const now = r.act(s);
        done = e.ended(step.log) !== null || (now ?? 0) > act;
        const fight = now === act && !done ? r.fight(s) : null;
        if (fight === null) {
          // A choice asked in the middle of a fight is of that fight: it is over when the next page is no fight's.
          if (!done && r.asks(s)) continue;
          if (best !== null) best.over ??= keys.length;
          here = null;
          continue;
        }
        here ??= { at: keys.length, from: s };
        const size = JSON.stringify(fight).length;
        if (size > (best?.size ?? 0)) best = { here, state: s, size, over: null };
      }
    if (best !== null) return { seed, state: best.state, from: best.here.from, keys: keys.slice(best.here.at, best.over ?? keys.length) };
  }
  return null;
}
