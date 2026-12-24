// A lost fight gone through again (the owner, 2026-12-24, "Why did I lose?"): from the state it began in and the keys taken
// since (the shell's lookback/kept.ts), by the game's own engine. What comes out is its turns, each cut where something
// hidden came to light (a card drawn, a pile shuffled, a foe that arrived): what is done after such a place is weighed from
// that place, so that nothing is judged by what the player could not know yet.

import type { CardView, Game, GameState } from "../../core/src/index.ts";
import { gameForRun } from "../../core/src/index.ts";
import type { ActionKey, Did, Engine, GameShape, ObsOf, StateOf } from "../../shell/src/engine.ts";
import type { FightKept } from "../../shell/src/lookback/kept.ts";
import { statesOf } from "../../shell/src/lookback/kept.ts";
import type { Shown } from "../../shell/src/lookback/talk.ts";
import type { ChanceMark } from "../../sim/src/model.ts";
import { chanceMark, metChance, publicModel, simIn } from "../../sim/src/model.ts";

/**
 * A game as it is looked back on: the page's engine, and the pack its rules are. A game whose keys are no steps of a turn
 * (a plan set a part at a time, an end of the turn whose key names all of it) gives an engine of its own for this, in
 * which each thing done is a key and one of them can be left out or changed. `page` then turns the fight the page kept
 * into that engine's, and what "Show me" is to play into the page's again. `full`: the player looks as far ahead on a slow
 * device as on a quick one, for a game it plays too badly with less. `card`: a card's name, for a page that writes it otherwise
 * than core's `cardLabel`. `together`: what is said of several steps in a row, of which `each` is told by itself, where some of
 * them are said as one ("sent three ghosts to guard"). `plain`: for a game whose turn is laid out and then worked as one, the
 * keys that lay it out as it was worked, and the key that worked it, from the state that key was taken on; null for any other
 * key. What was laid, lifted and laid elsewhere before is then no step of the turn.
 */
export type Rules<G extends GameShape> = {
  readonly engine: Pick<Engine<G>, "did" | "legal" | "name" | "observe" | "pack" | "step">;
  readonly game: Game;
  readonly page?: { readonly from: (fight: FightKept) => FightKept<G>; readonly to: (fight: FightKept, shown: Shown) => Shown };
  readonly full?: true;
  readonly card?: (card: CardView) => string;
  readonly together?: (steps: readonly { readonly key: ActionKey; readonly on: ObsOf<G> }[], each: readonly Did[]) => readonly Did[];
  readonly plain?: (on: StateOf<G>, key: ActionKey) => readonly ActionKey[] | null;
};

/** The pack's state inside the engine's (Engine.pack), and one of the pack's put into the engine's. */
export const packOf = <G extends GameShape>(r: Rules<G>, s: StateOf<G>): GameState => (r.engine.pack === undefined ? s : r.engine.pack.state(s)) as GameState;
export const entered = <G extends GameShape>(r: Rules<G>, pack: GameState): StateOf<G> => {
  if (r.engine.pack === undefined) return pack as StateOf<G>;
  if (r.engine.pack.enter === undefined) throw new Error("the engine wraps its pack's state and cannot take one in (PackBridge.enter)");
  return r.engine.pack.enter(pack);
};

/** The game under the tuning its run plays. */
export const playedIn = <G extends GameShape>(r: Rules<G>, s: StateOf<G>): Game => gameForRun(r.game, packOf(r, s).run);

/** The fight on a state of the pack's, or null off one. */
export const fightOn = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc : null);

/** Whether a card waits for an answer there (which card to burn): nothing else can be done until it has one. */
export const asked = <G extends GameShape>(r: Rules<G>, s: StateOf<G>): boolean => (fightOn(packOf(r, s))?.pending ?? null) !== null;

/**
 * The state as the player saw it, with all he could not see drawn anew, the same way for the same `shuffle`
 * (packages/sim model.ts). Two ways to play on from one state are always played on the same shuffles.
 */
export const shuffled = <G extends GameShape>(r: Rules<G>, s: StateOf<G>, shuffle: number): StateOf<G> => entered(r, publicModel(playedIn(r, s), packOf(r, s)).sample(shuffle));

/** Where a step stands: the turn it is in, null past the fight, and what a hidden thing shown since would change. */
type Mark = { readonly turn: number | null; readonly chance: ChanceMark | null };
export function markOf<G extends GameShape>(r: Rules<G>, s: StateOf<G>): Mark {
  const pack = packOf(r, s), enc = fightOn(pack);
  return enc === null || enc.outcome !== null ? { turn: null, chance: null } : { turn: enc.turn, chance: chanceMark(simIn(r.game, pack)) };
}

/** What a step did to the turn it was taken in: ended it (or the fight), showed something hidden, or neither. */
export function cameOf<G extends GameShape>(r: Rules<G>, before: Mark, after: StateOf<G>): "ended" | "shown" | "goes on" {
  const now = markOf(r, after);
  if (now.turn !== before.turn || now.turn === null) return "ended";
  const pack = packOf(r, after);
  return before.chance !== null && metChance(before.chance, simIn(r.game, pack)) ? "shown" : "goes on";
}

/** An action taken: its key, and the state it was taken on. */
export type Taken<G extends GameShape> = { readonly key: ActionKey; readonly on: StateOf<G> };
/** A part of a turn: what was done from `start` until something hidden came to light, or the turn's end (`ends`). */
export type Part<G extends GameShape> = { readonly start: StateOf<G>; readonly taken: readonly Taken<G>[]; readonly ends: boolean };
/** A turn: its number as the page counts it, its parts, and the state after it. */
export type Turn<G extends GameShape> = { readonly n: number; readonly parts: readonly Part<G>[]; readonly after: StateOf<G> };

/** Those keys taken one after another, each with the state it is taken on; null where there are none, or one is refused. */
function plainly<G extends GameShape>(r: Rules<G>, from: StateOf<G>, keys: readonly ActionKey[] | null): readonly Taken<G>[] | null {
  const taken: Taken<G>[] = [];
  let on = from;
  for (const key of keys ?? []) {
    const s = r.engine.step(on, key);
    if (!s.ok) return null;
    taken.push({ key, on });
    on = s.state;
  }
  return taken.length === 0 ? null : taken;
}

/** The turns of a fight kept, or null where this build cannot go through it: it refuses one of the keys, or it is no fight. */
export function turnsOf<G extends GameShape>(r: Rules<G>, fight: Pick<FightKept<G>, "base" | "keys">): readonly Turn<G>[] | null {
  const states = statesOf(r.engine, fight);
  if (states === null || markOf(r, fight.base).turn === null) return null;
  const turns: Turn<G>[] = [];
  let parts: Part<G>[] = [], taken: Taken<G>[] = [];
  for (const [i, key] of fight.keys.entries()) {
    const on = states[i]!, after = states[i + 1]!, before = markOf(r, on);
    // Past the fight's end nothing more was done in it.
    if (before.turn === null) break;
    taken.push({ key, on });
    const came = cameOf(r, before, after);
    if (came === "goes on") continue;
    const start = taken[0]!.on;
    parts.push({ start, taken: plainly(r, start, r.plain?.(on, key) ?? null) ?? taken, ends: came === "ended" });
    taken = [];
    if (came !== "ended") continue;
    turns.push({ n: before.turn, parts, after });
    parts = [];
  }
  return taken.length > 0 || parts.length > 0 ? null : turns;
}

/** The keys of a whole turn, as it was played. */
export const keysOf = <G extends GameShape>(t: Turn<G>): readonly ActionKey[] => t.parts.flatMap((p) => p.taken.map((x) => x.key));
/** The state a turn began in. */
export const startOf = <G extends GameShape>(t: Turn<G>): StateOf<G> => t.parts[0]!.start;
