// Fights lost on purpose, for the test of a game that looks back (the owner, 2026-12-24: "a fight with one planted blunder;
// the button has to name that turn and that blunder"). A blunder is planted as the test runs, on the cards and foes as they
// are: the strong player's line through a fight, with one card of one turn kept in the hand or put in another place, taken
// where that alone turns a fight won from every shuffle into one lost from every shuffle. So a change of a game's numbers
// moves the plant, and the test holds. Every fight is made there; none is a person's.

import { cardLabel, observe } from "../../core/src/index.ts";
import type { ActionKey, GameShape, StateOf } from "../../shell/src/engine.ts";
import type { GameClient } from "../../shell/src/game.ts";
import type { FightKept } from "../../shell/src/lookback/kept.ts";
import type { Told } from "../../shell/src/lookback/talk.ts";
import { memoryStore, readSlot } from "../../shell/src/session/save.ts";
import { Session, expectOf } from "../../shell/src/session/session.ts";
import { cardOf, everyChange, sizeOf } from "../src/changes.ts";
import type { Rules, Turn } from "../src/fight.ts";
import { keysOf, markOf, packOf, startOf, turnsOf } from "../src/fight.ts";
import { answer, lookBack } from "../src/look.ts";
import { ownTurn, playFrom, taken } from "../src/play.ts";
import type { Words } from "../src/words.ts";
import { leftOf } from "../src/words.ts";

/** The blunder: a card kept in the hand, or one played or laid elsewhere than it was. */
export type Blunder = "kept" | "elsewhere";
/** `step`: the key the blunder is in, by its place in the turn as it should have been. */
export type Planted<G extends GameShape> = { readonly fight: FightKept<G>; readonly turn: Turn<G>; readonly card: string; readonly step: number };

export function lostOnPurpose<G extends GameShape>(r: Rules<G>, words: Words = {}) {
  const step = (s: StateOf<G>, key: ActionKey): StateOf<G> => {
    const x = r.engine.step(s, key);
    if (!x.ok) throw new Error(`${key}: ${x.reason}`);
    return x.state;
  };
  const isLost = (s: StateOf<G>): boolean => leftOf(r, s).lost;
  const route = (s: StateOf<G>, keys: readonly string[]): readonly ActionKey[] => (r.engine.pack === undefined ? (keys as readonly ActionKey[]) : r.engine.pack.route(s, keys));

  /** The whole answer in Node, one play after another; a clock that counts plays holds the trying to what a slow device gets. */
  async function told(fight: FightKept<G>): Promise<readonly Told[]> {
    const turns = turnsOf(r, fight) ?? [], all: Told[] = [];
    let ms = 0;
    await lookBack(r, fight, words, { now: () => ms, tell: (t) => all.push(t), ask: async (_doing, _of, jobs) => jobs.map((job) => ((ms += job.t === "play" ? 900 : 0), answer(r, turns, job))) });
    return all;
  }

  /** The strong player's line from a state to the fight's end, on the cards as they lie. */
  function line(from: StateOf<G>): { readonly keys: readonly ActionKey[]; readonly end: StateOf<G> } {
    const keys: ActionKey[] = [];
    let s = from;
    for (let n = 0; markOf(r, s).turn !== null; n++) {
      if (n > 60) throw new Error("the fight did not end");
      for (const key of route(s, ownTurn(r, s))) [s] = [step(s, key), keys.push(key)];
    }
    return { keys, end: s };
  }

  const wins = (from: StateOf<G>, keys: readonly ActionKey[], n: number): number => Array.from({ length: n }, (_, k) => playFrom(r, from, keys, k).won).filter(Boolean).length;
  const kept = (base: StateOf<G>, keys: readonly ActionKey[], before: FightKept<G>["before"] = []): FightKept<G> => ({ id: "x", name: "x", hp: packOf(r, base).run.hp, whole: true, base, keys, before, lost: true });

  /**
   * The first of `fights` that such a blunder with a card of that name loses, in its second turn to its fourth. No other
   * change as small saves that turn as well: of two that win as much the smaller is told.
   */
  function planted(fights: Iterable<StateOf<G>>, blunder: Blunder, is: (card: string) => boolean = () => true): Planted<G> {
    for (const base of fights) {
      const good = line(base), turns = isLost(good.end) ? null : turnsOf(r, { base, keys: good.keys });
      for (const [i, turn] of (turns ?? []).entries()) {
        const did = keysOf(turn), on = startOf(turn);
        if (i === 0 || i > 3 || turn.parts.length > 1) continue;
        for (const [j, x] of turn.parts[0]!.taken.slice(0, -1).entries()) {
          const legal = r.engine.legal(r.engine.observe(x.on)), uid = cardOf(legal.find((l) => l.key === x.key)!.action);
          const card = uid === null ? undefined : observe(r.game, packOf(r, on)).run.deck.find((c) => (c.uid as number) === uid);
          if (card === undefined || !is(cardLabel(card))) continue;
          const others = blunder === "kept" ? [[]] : legal.filter((l) => l.key !== x.key && cardOf(l.action) === uid).map((l) => [l.key]);
          for (const other of others) {
            const wrong = [...did.slice(0, j), ...other, ...did.slice(j + 1)], came = taken(r, on, wrong);
            if (came.left > 0 || came.came !== "ended") continue;
            const rest = isLost(came.state) ? { keys: [], end: came.state } : line(came.state);
            if (!isLost(rest.end) || wins(on, wrong, 6) > 0 || wins(on, [], 4) < 4) continue;
            const lost = kept(base, [...turns!.slice(0, i).flatMap(keysOf), ...wrong, ...rest.keys]);
            // What is as small a change as putting the blunder right, and is another.
            const right = blunder === "kept" ? "more" : "other", rivals = everyChange(r, turnsOf(r, lost)![i]!.parts[0]!, 0).filter((c) => sizeOf(c) <= sizeOf({ ...c, kind: right }) && !(c.kind === right && c.about[0] === uid));
            if (rivals.some((c) => wins(on, c.keys, 4) > 2)) continue;
            return { fight: lost, turn, card: cardLabel(card), step: j };
          }
        }
      }
    }
    throw new Error("none of these fights is lost by one such blunder: the plant needs other fights");
  }

  return { step, isLost, told, line, wins, kept, planted };
}

/**
 * The fight there is to ask about once a lost run's save is opened by the game's next build, as everybody's is after an
 * update: a run that takes the first way on everywhere and `press` in its fights, until it is lost. Null where that build
 * has nothing to ask about any more.
 */
export function lostBeforeAnUpdate<G extends GameShape>(client: GameClient<G>, press: (keys: readonly string[]) => string | undefined): FightKept<G> | null {
  const store = memoryStore(), init = { store, runlog: null, client: null, kept: () => null, at: () => null };
  const s = Session.newRun(client, { seed: 5, difficulty: "hard", variant: null }, { ...init, by: "one-build", mode: "run", profile: client.engine.profiles.fresh });
  for (let n = 0; !s.over(); n++) {
    if (n > 400) throw new Error("the run did not end");
    const keys = s.legal().map((l) => l.key as string);
    s.act(press(keys) ?? keys[0]!);
  }
  if (s.lostFight() === null) throw new Error("the run was lost in no fight");
  const saved = readSlot<G>(store, expectOf(client, "the-next-build"));
  if (saved.kind !== "ok") throw new Error(saved.kind);
  return Session.resume(client, saved.envelope, { ...init, by: "the-next-build" }).lostFight();
}
