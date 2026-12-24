// The seahorse's words (stirs.ts): each stirs it once on a device, at the moment it is seen, and the lesson's hunts stir it for none.

import { describe, expect, it } from "vitest";
import { cuesOf } from "../../../../packages/shell/src/game.ts";
import type { Committed, Delivered } from "../../../../packages/shell/src/game.ts";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import type { BotKind } from "../../../../packages/sim/src/index.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { TERM } from "../../content/term-ids.ts";
import { terms } from "../../wiki/terms.ts";
import { engine } from "../engine.tsx";
import type { Local, Shape } from "../shape.tsx";
import { mechOf } from "../shape.tsx";
import { slice } from "../slice.tsx";
import { stirIn } from "../stirs.ts";

/** Each step of a run by the sim's player, as the store hands it to the slice. */
function* stepsOf(n: number, bot: BotKind, cap: number): Generator<Committed<Shape>> {
  const player = enginePlayer(engine, game, makeBot(game, { bot }));
  let s = engine.newRun({ seed: n, difficulty: "regular", variant: null }, engine.profiles.fresh);
  for (let taken = 0; taken < cap; )
    for (const key of player.next(s)) {
      const r = engine.step(s, key);
      if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
      const [before, after] = [engine.observe(s), engine.observe(r.state)];
      yield { key, action: r.action, before, after, shown: engine.shown(r.log, before, after), lines: [], ended: engine.ended(r.log) } as unknown as Committed<Shape>;
      s = r.state;
      if (++taken >= cap || engine.ended(r.log) !== null) return;
    }
}

/** A step as the store plays it to the slice: and the words the seahorse stirred for at each of its events, and once it was told. */
function told(c: Committed<Shape>, was: Local): { readonly local: Local; readonly at: readonly { readonly word: string; readonly event: GameEvent | null }[] } {
  const at: { word: string; event: GameEvent | null }[] = [];
  let local = slice.onStep!(c, was);
  const now = (next: Local, event: GameEvent | null): void => {
    if (next.asks !== null && next.asks !== local.asks) at.push({ word: next.asks, event });
    local = next;
  };
  for (const cue of cuesOf(c.shown)) now(slice.onCue!({ cue } as Delivered<GameEvent>, local), cue.t === "event" ? (cue.event as GameEvent) : null);
  now(slice.onSettle!(c.after, local), null);
  return { local, at };
}

const runs = [...stepsOf(1, "greedy", 500), ...stepsOf(2, "random", 500), ...stepsOf(3, "greedy", 500)];

describe("the seahorse", () => {
  it("stirs once for each word, as what it explains is told, and never again on that device", () => {
    let local = slice.init();
    const words: string[] = [];
    for (const c of runs) {
      const r = told(c, local);
      for (const { word, event } of r.at) {
        words.push(word);
        // At its own event and not at the step's end, but for the frenzy, which no event tells.
        expect(event === null, word).toBe(word === TERM.stages);
      }
      expect(r.local.stirs).toBeNull();
      local = r.local;
    }
    expect([...words].sort()).toEqual([TERM.floor, TERM.stages, TERM.through].sort());
    for (const w of [...words, TERM.ink]) expect(terms.terms.some((t) => t.id === w), w).toBe(true);

    const kept = JSON.parse(JSON.stringify(slice.device!.write(local))) as unknown;
    let again = slice.device!.read(kept, slice.init());
    for (const c of runs) {
      const r = told(c, again);
      expect(r.at).toEqual([]);
      again = r.local;
    }
  });

  it("stirs for the ink as a card in her arms waits for another", () => {
    const at = (takes: number): Committed<Shape>["after"] => runs.find((c) => c.after.screen.view === "encounter" && mechOf(c.after)?.fall.ink.takes === takes && c.after.run.map !== undefined)!.after;
    const arms = [{ card: 1 }];
    const first = slice.update(slice.init(), { t: "arms", arms }, at(2));
    expect(first.asks).toBe(TERM.ink);
    expect(slice.update({ ...first, asks: null }, { t: "arms", arms: [...arms, { card: 2 }] }, at(3)).asks).toBeNull();
    expect(slice.update(slice.init(), { t: "arms", arms }, at(1)).asks).toBeNull();
  });

  it("stirs for nothing in the lesson, whose page has no seahorse", () => {
    const lesson = <T extends Committed<Shape>["before"]>(o: T): T => ({ ...o, run: { ...o.run, map: undefined } }) as T;
    for (const c of runs) expect(stirIn({ ...c, before: lesson(c.before), after: lesson(c.after) }, [])).toBeNull();
  });
});
