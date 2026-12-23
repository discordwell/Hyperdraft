// Left Shoes (mechanics/cage/foes/shoes.ts): the front heap is in the air on his 2nd, 4th and 6th card of a turn, a second
// heap on the odd ones, and the whole card misses it, in the cage and out.

import { describe, expect, it } from "vitest";
import type { Game } from "../../../../packages/core/src/index.ts";
import { legalActions } from "../../../../packages/core/src/index.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game as pack } from "../../content/index.ts";
import { KIND_KEYS, kindId } from "../../mechanics/cage/cards.ts";
import { onCameraOf } from "../../mechanics/cage/ops/show.ts";
import { famOf } from "../../mechanics/cage/ops/index.ts";
import { act, cageIn, frightOf, read, thingAt } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, press, thingId, viewOf } from "../helpers/foe-fight.ts";

const fright = (f: FoeFight): number[] => f.things.map((_, i) => frightOf(f.s, thingAt(f.s, i, f.game), f.game));
const up = (f: FoeFight): boolean[] => viewOf(f).things.map((th) => th.foe?.misses === true);
const misses = (f: FoeFight, i: number) => ({ foe: f.things[i], kind: "misses", on: { thing: f.things[i] } });

describe("Left Shoes", () => {
  it("his second card finds the front heap in the air: its Fright and its noise miss, and only it", () => {
    const f = foeFight(["shoes", "monitor"], ["surprise", "surprise", "surprise"]);
    // Surprise!: 5, and Loud 1.
    const one = playIn(f, 0, 1);
    expect([fright(one), one.signs, up(one)]).toEqual([[1, 6], [], [true, false]]);
    const two = playIn(one, 1, 0);
    expect([fright(two), two.signs, two.said]).toEqual([[1, 7], [misses(f, 0)], ["Your card misses Left Shoes, up out of its reach."]]);
    expect(fright(playIn(two, 2, 0))).toEqual([7, 8]);
  });

  it("two heaps hop in turn, and each keeps its beat when the other is shut in", () => {
    const f = foeFight(["shoes", "shoes", "monitor"], ["encore", "encore", "encore"], { bars: 3 });
    expect(up(f)).toEqual([false, true, false]);
    const one = playIn(f, 0);
    const two = playIn(one, 1);
    const three = playIn(two, 2);
    expect([fright(one), fright(two), fright(three)]).toEqual([[3, 0, 3], [3, 3, 6], [6, 3, 9]]);
    // The front heap shut in, the other's first card of a turn still finds it in the air.
    const shut = asShown(foeFight([{ key: "shoes", in: true }, "shoes", "monitor"], [], { bars: 3, pile: ["encore", "encore", "duck", "duck", "duck"] })).after;
    expect(up(shut)).toEqual([true, false]);
  });

  it("the count starts again each turn", () => {
    const f = playIn(foeFight(["shoes", "monitor"], ["encore"]), 0);
    expect(up(f)).toEqual([true, false]);
    expect(up(asShown(f).after)).toEqual([false, false]);
  });

  it("in the cage they still hop, and his noise misses them there", () => {
    const f = foeFight([{ key: "shoes", in: true }, "monitor"], ["encore", "encore", "encore"], { bars: 9 });
    const one = playIn(f, 0);
    const two = playIn(one, 1);
    expect([lineOf(one, 0).panic, lineOf(two, 0).panic, two.signs]).toEqual([3, 3, [misses(f, 0)]]);
    expect(asShown(two).does).toBe("shut");
  });

  it("the rest of the card still works, and a quiet card of his has nothing to miss with", () => {
    const f = playIn(foeFight(["shoes", "monitor"], ["duck", "put_up_bars"]), 0);
    const g = playIn(f, 1);
    expect([viewOf(g).bars, g.signs]).toEqual([6, []]);
  });

  it("Creeped Out's Fright and the Chalk's are no card's, and land on a heap in the air", () => {
    const creeped = foeFight(["shoes", "shoes", "monitor"], ["duck"], { before: (es, c) => void (famOf(c, "dread").creep = { [String(es.enc.enemies[1]!.uid)]: { none: 4 } }) });
    expect(fright(playIn(creeped, 0))).toEqual([0, 4, 0]);
    const chalk = foeFight(["shoes", "shoes", "monitor"], ["encore"], { before: (_es, c) => void (c.chalk.ready = 4) });
    expect(fright(playIn(chalk, 0))).toEqual([7, 4, 7]);
  });

  it("what a card gives everything loose misses it, and so does a card that picks its own thing", () => {
    const camera = playIn(playIn(foeFight(["shoes", "monitor"], ["duck", "like_sub"]), 0), 1);
    expect(camera.things.map((uid) => onCameraOf(cageIn(camera.s, camera.game), uid))).toEqual([0, 1]);
    const last = playIn(foeFight([{ key: "shoes", fright: 8 }, "monitor"], ["duck", "last_one"]), 0);
    expect(legalActions(last.game, last.s).map((l) => l.key)).not.toContain(`play:${last.hand[1]}`);
  });

  it("a card aimed at a hiding heap in the air still finds it, and is spent", () => {
    const id = thingId("shoes");
    const def = pack.content.enemies[id]!;
    const hidden: Game = { ...pack, content: { ...pack.content, enemies: { ...pack.content.enemies, [id]: { ...def, mech: { cage: { ...(def.mech!["cage"] as object), hides: true } } } } } };
    const f = playIn(foeFight(["shoes", "monitor"], ["duck", "surprise"], { game: hidden, before: (es) => void Object.assign(es.enc, { caseId: pieceCaseId({ key: "prizes" }) }) }), 0);
    const g = playIn(f, 1, 0);
    expect([cageIn(g.s, g.game).found, fright(g)]).toEqual([[f.things[0]], [0, 1]]);
    expect(read(g.s, g.game).enc.piles.discard).toContain(g.hand[1]);
  });

  it("every card of the game that is aimed at it, or lands on everything, leaves it as it was", () => {
    // What Overnight Challenge gives with the turn's second card is the power's, and that card is only the first it does it with.
    const powers = ["overnight"];
    const touched: string[] = [];
    let played = 0;
    for (const k of KIND_KEYS)
      for (const tier of powers.includes(k) ? [] : [0, 1]) {
        const f = foeFight([{ key: "shoes", fright: 5 }, "monitor", "monitor"], ["duck", [k, tier], "encore", "duck"]);
        if (f.game.content.cards[kindId(k)]!.type === "junk") continue;
        const g = playIn(f, 0);
        const was = read(g.s, g.game).enc.enemies[0]!;
        const marks = JSON.stringify([was.hp, was.statuses, was.intent, lineOf(g, 0).marks, lineOf(g, 0).family]);
        for (const l of legalActions(g.game, g.s).filter((x) => x.key.startsWith(`play:${g.hand[1]}`))) {
          const after = { ...g, s: act(g.s, l.key, g.game).state };
          const now = read(after.s, after.game).enc.enemies.find((e) => e.uid === was.uid);
          played += 1;
          if (now === undefined || JSON.stringify([now.hp, now.statuses, now.intent, lineOf(after, 0).marks, lineOf(after, 0).family]) !== marks) touched.push(`${k} ${tier} ${l.key}`);
        }
      }
    expect(touched).toEqual([]);
    expect(played).toBeGreaterThan(150);
    // It plays every card of the game at both faces: over a minute on a full machine.
  }, 300_000);

  it("says its rule, and that his next card misses it, on its hover", () => {
    expect(lineOf(foeFight(["shoes"]), 0).foe?.says).toBe("The heap leaps as you play: every second card finds it in the air and misses.");
    expect(press(foeFight(["shoes"])).signs).toEqual([]);
  });
});
