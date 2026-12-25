// What a card or a carriage throws at a foe lands with its blow: laid out by the shell's own replay timeline over real steps
// of the engine.

import { describe, expect, it } from "vitest";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import type { Laid } from "../../../../packages/shell/src/stage/timeline.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { card, type CardKey } from "../../content/keys.ts";
import type { AshState, TrainState } from "../../mechanics/types.ts";
import { ASH, TRAIN, at } from "../../mechanics/types.ts";
import { between, inFight } from "../../test/helpers/road-stops.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import type { LtState, Shape } from "../shape.tsx";
import { FIG } from "../shape.tsx";

/** Two heelers with much to lose, `hand` in the hand and `cars` on the train; so many Cinders in the ash pan. */
function fightOf(hand: readonly CardKey[], cars: readonly CardKey[], pan = 0): LtState {
  const s = inFight(between({ act: 1, seed: 3, money: 60, cards: [...hand, ...cars] } as Parameters<typeof between>[0]), "a1_heelers" as Parameters<typeof inFight>[1]);
  const g = edit(s, (es, t) => {
    const left = Object.values(es.run.deck).filter((c) => c.origin !== "encounter").map((c) => c.uid);
    const lift = (kind: CardKey) => left.splice(left.findIndex((uid) => es.run.deck[uid]!.card === card(kind)), 1)[0]!;
    const held = hand.map(lift), on = cars.map(lift);
    const { piles, player, mech, enemies } = es.enc;
    piles.hand = held.map((uid) => ({ uid, paired: false }));
    piles.exhausted = [...on];
    piles.discard = [];
    piles.unseen = [];
    piles.window = [...left];
    const train: TrainState = t;
    train.cars = Object.fromEntries(on.map((uid, i) => [at(i + 1), uid]));
    train.order = [...on];
    train.flatcars = 4;
    train.heat = 12;
    player.energy = 30;
    (mech![ASH] as unknown as AshState).pan = pan;
    for (const e of enemies) e.hp = e.maxHp = 160;
  }, game);
  return engine.pack!.enter!(g);
}

/** The replay of the step whose key or name says `what`. */
function laidOf(s: LtState, what: string): readonly Laid<Shape>[] {
  const before = engine.observe(s);
  const key = before.legal.map((l) => l.key as string).find((k) => k === what || engine.name(before, k as ActionKey).startsWith(what));
  if (key === undefined) throw new Error(`nothing here is called ${what}`);
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(r.reason);
  const after = engine.observe(r.state);
  return layoutReplay<Shape>(engine.present(s), { shown: engine.shown(r.log, before, after), panels: [] }, { engine, cues, obs: after, before, timing: { level: "light", reach: () => 0 } }, "normal").cues;
}

/** For each foe: when each thing thrown at it lands, and each blow. */
function lands(laid: readonly Laid<Shape>[]): readonly { readonly who: string; readonly shots: readonly number[]; readonly blows: readonly number[] }[] {
  return [FIG.foe(1), FIG.foe(2)].map((who) => ({
    who,
    shots: laid.flatMap((c) => c.beats.filter((b) => b.beat === "scenery" && b.cue.startsWith("shot:") && b.who === who).map(() => Math.round(c.at + c.dur))),
    blows: laid.flatMap((c) => c.beats.filter((b) => b.beat === "hit" && b.who === who).map(() => Math.round(c.at))),
  }));
}

describe("what is thrown at a foe", () => {
  // Regressions (a player's look and a probe of the cues, 2026-12-25): Wrecking Crane's second throw and each of Ashes to
  // Ashes' was on him long before its blow; and with Cinders in the pan nothing at all came at the second foe of Spark Shower.
  it("lands as its blow does, one for each blow and each foe", () => {
    for (const [kind, name, pan] of [["wrecking_crane", "Play Wrecking Crane", 0], ["ashes_to_ashes", "Play Ashes to Ashes", 0], ["spark_shower", "Play Spark Shower", 2]] as const) {
      const told = lands(laidOf(fightOf([kind, "brace"], ["headbutt", "brace"], pan), name));
      expect(told.flatMap((f) => f.blows).length, kind).toBeGreaterThan(0);
      for (const { who, shots, blows } of told) expect(shots, `${kind} at ${who}`).toEqual(blows);
    }
  });
});
