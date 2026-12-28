// A boss's name goes dark at enough Fright in one turn, and he loses the move he shows (KEPT.md; mechanics/cage/off-air.ts).

import { expect, it } from "vitest";
import type { CardUid, EncSim } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { makeBot, parseFlags, publicModel } from "../../../packages/sim/src/index.ts";
import { nameShare } from "../mechanics/cage/off-air.ts";
import { act, read } from "./helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "./helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, moveOf, playIn, viewOf } from "./helpers/foe-fight.ts";

/** What one Surprise! gives a thing alone in the room. */
const ONE = lineOf(playIn(foeFight(["director"], ["surprise"]), 0, 0), 0).fright;
/** Whoever stands first has so much nerve that so many of them on him put his name out. */
const nameOf = (cards: number) => ({ enc, game }: EncSim): void => {
  const nerve = Math.floor((cards * ONE * 10000) / nameShare(game, enc.enemies[0]!.enemy));
  Object.assign(enc.enemies[0]!, { hp: nerve, maxHp: nerve });
};
const S = "surprise", PILE = Array.from({ length: 10 }, () => S) as readonly (typeof S)[];
const boss = (row: readonly ThingPut[], hand: number, needs: number, opts: FoeFightOpts = {}): FoeFight => foeFight(row, PILE.slice(0, hand), { before: nameOf(needs), pile: PILE, ...opts });
/** The first card of the hand he holds now, played on whoever stands first. */
const playNext = (f: FoeFight): FoeFight => playIn({ ...f, hand: read(f.s, f.game).enc.piles.hand.map((c) => c.uid as CardUid) }, 0, 0);

it("the whole name in one turn takes the boss's move, and the same Fright over two turns takes none", () => {
  const atOnce = playNext(playNext(boss(["grey"], 2, 2)));
  expect(viewOf(atOnce).air?.off).toBe(true);
  const dark = asShown(atOnce), once = asShown(playNext(boss(["grey"], 1, 2)));
  expect([dark.lost, once.lost > 0]).toEqual([0, true]);
  // The next turn begins with every letter lit, so he goes on and hits.
  expect([dark.after, once.after].map((f) => viewOf(f).air?.given)).toEqual([0, 0]);
  expect(asShown(dark.after).lost).toBeGreaterThan(0);
  expect(asShown(playNext(once.after)).lost).toBeGreaterThan(0);
});

// Regression (counted over whole runs, 2026-12-28): the number sank with each of it that was shut in, and one deck put its name out seven turns running.
it("what puts out the name of a boss who is several stays the same however many of it are shut in", () => {
  const all = (f: FoeFight): number => read(f.s, f.game).enc.enemies.reduce((n, e) => n + e.maxHp, 0);
  const two = foeFight(["scp_3199", { key: "scp_3199", in: true }], [], { bars: 99 }), one = asShown(two).after;
  expect(all(one)).toBeLessThan(all(two));
  expect(viewOf(one).air?.needs).toBe(viewOf(two).air!.needs);
});

it("whoever loses the turn it winds up in winds up again, and the blow comes a turn later", () => {
  const winds = { key: "director", move: "Reach for the Switch" };
  const prized = foeFight([winds], ["prize"]);
  for (const f of [playNext(boss([winds], 1, 1)), playIn(prized, 0, 0)]) {
    const next = asShown(f), then = asShown(next.after);
    expect([next.lost, moveOf(next.after, 0), then.lost, asShown(then.after).lost > 0]).toEqual([0, moveOf(prized, 0), 0, true]);
  }
});

it("the strongest player gives a boss who is about to hit hard the whole hand where it puts his name out, and not where it falls short", () => {
  const all = (hand: number): boolean => {
    const f = boss([{ key: "director", move: "Shutters Down" }, "guard"], hand, 4, { bars: 20 });
    const bot = makeBot(f.game, parseFlags(["--game", "beast", "--bot", "t2", "--probes", "1", "--distinct", "1"]).spec), at: string[] = [];
    bot.reset();
    for (let s = f.s, key = ""; !key.startsWith("endTurn"); s = act(s, key, f.game).state) {
      key = bot.decide(observe(f.game, s), publicModel(f.game, s)).key;
      if (key.startsWith("play")) at.push(key.split(":")[2]!);
    }
    return at.length === hand && at.every((x) => x === `e${f.things[0]}`);
  };
  expect([4, 3].map(all)).toEqual([true, false]);
});
