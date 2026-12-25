// What a carriage does as it answers something (a coupled card's "whenever", "as it is destroyed") is seen to come from it, and
// what a fitting does from that.
// Run from yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/answering.test.tsx --maxWorkers 2

import { expect, it } from "vitest";
import type { ActionKey, Beat } from "../../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FittingKey } from "../../content/keys.ts";
import { card, fight, fitting } from "../../content/keys.ts";
import { at as placeOf } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import type { Shape } from "../shape.tsx";
import { FIG } from "../shape.tsx";
import { thrownSign } from "../thrown.tsx";

/** What there is to see on the stage as she plays `hand` with these carriages coupled, from the front, and these fittings, against a foe with health to last. */
function seen(hand: CardKey, cars: readonly CardKey[], fittings: readonly FittingKey[] = []): Beat[] {
  const deck = [hand, ...cars, ...Array.from({ length: 10 }, (): CardKey => "brace")].map((k) => ({ card: card(k), tier: 0 }));
  const s = engine.pack!.enter!(
    edit(
      fightStart(game, { caseId: fight("a1_gate"), deck, hp: 80, maxHp: 80, flatcars: 8, seed: 1, relics: fittings.map(fitting) }),
      (es, t) => {
        const [first, ...rest] = Object.values(es.run.deck).map((c) => c.uid);
        const coupled = rest.slice(0, cars.length);
        Object.assign(es.enc.piles, { hand: [{ uid: first!, paired: false }], exhausted: [...coupled], discard: [], unseen: [], window: rest.slice(cars.length) });
        t.cars = Object.fromEntries(coupled.map((uid, i) => [placeOf(i + 1), uid]));
        t.order = [...coupled];
        es.enc.player.energy = 3;
        for (const e of es.enc.enemies) Object.assign(e, { hp: 700, maxHp: 700 });
      },
      game,
    ),
  );
  const before = engine.observe(s);
  const r = engine.step(s, before.legal.find((l) => (l.key as string).startsWith("play:"))!.key as ActionKey);
  if (!r.ok) throw new Error(r.reason);
  const after = engine.observe(r.state);
  return layoutReplay<Shape>(engine.present(s), { shown: engine.shown(r.log, before, after), panels: [] }, { engine, cues, obs: after, before, timing: { level: "light", reach: () => 0 } }, "normal").cues.flatMap((c) => c.beats);
}

// Regression (a look at the painted carriages, 2026-12-24): one that answered was never named in what the page is told, so it
// stood still, and its damage left from Daisy. And (2026-12-25) one whose answer is told only later, as Spare Parts' is.
it("a carriage that answers is seen at work, front to back, its blow leaves from it, and it answers its own loss before it is torn off", () => {
  const does = (all: readonly Beat[]): string[] =>
    all.flatMap((b) => (b.beat === "pose" && b.as === "attack" && b.who !== FIG.hero ? [`${b.who} works`] : b.beat === "attack" ? [`${b.who} shoots`] : b.beat === "scenery" && b.cue === "torn" ? [`${b.who} torn`] : []));
  expect(does(seen("headbutt", ["kitchen_car", "steam_hammer", "kitchen_car"]))).toEqual(["hero shoots", "car:1 works", "car:1 shoots", "car:3 works", "car:3 shoots"]);
  expect(does(seen("loose_coupling", ["spare_parts", "powder_car"]))).toEqual(["car:2 works", "car:2 shoots", "car:2 torn", "car:1 works"]);
});

// Regression (a stranger's look, 2026-12-25): the Spark Arrestor's damage was thrown by Daisy with her own shot, and its number
// came with nothing on its way to the foe, just as a carriage was at work, so it read as that one's.
it("a fitting that strikes a foe throws its sign at him, after the answer it follows, and nobody else shoots for it", () => {
  const all = seen("headbutt", ["kitchen_car"], ["spark_arrestor"]);
  const told = all.flatMap((b) => (b.beat === "attack" ? [`${b.who} shoots ${b.hits}`] : b.beat === "hit" ? [`${b.amount}`] : b.beat === "status" ? [b.glyph] : []));
  expect(told).toEqual(["hero shoots 1", "6", "car:1 shoots 1", "4", thrownSign("spark_arrestor"), "3"]);
});
