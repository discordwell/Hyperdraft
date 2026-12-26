// The number over a carriage: what it does the next time it works, which a player reads the train and its foes by.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { CARDS } from "../content/cards/index.ts";
import type { CardKey } from "../content/keys.ts";
import { CARD_KEYS } from "../content/keys.ts";
import type { TurnAhead } from "../mechanics/train/forecast.ts";
import { playAhead, turnAhead } from "../mechanics/train/forecast.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { flatActs } from "../mechanics/types.ts";
import { endsAsSaid } from "./helpers/ahead.ts";
import { fightWith } from "./helpers/own-cards.ts";
import { gameOfFoes } from "./helpers/own-foes.ts";
import type { Scene } from "./helpers/scene.ts";
import { bites, hits, scene } from "./helpers/scene.ts";
import { edit, read, trainIn } from "./helpers/train-fixture.ts";

const sum = (ns: readonly number[] = []): number => ns.reduce((x, y) => x + y, 0);
const over = (a: TurnAhead, uid: number): number => sum(a.works[String(uid)]?.now.hit);
/** So many trains of four of these kinds, drawn alike each time. */
function trains(n: number, kinds: readonly CardKey[]): readonly (readonly CardKey[])[] {
  let x = 77;
  return Array.from({ length: n }, () => Array.from({ length: 4 }, () => kinds[(x = (x * 48271) % 2147483647) % kinds.length]!));
}

// 24 December, a stranger's run: "5 over a Headbutt that hits for 2, 2 over a Cowhand that hits for 10".
it("is what then lands on a foe that takes it whole, on any train and with a Highball", () => {
  const game = gameOfFoes({ post: hits(1, 900) });
  // Till the Cows makes two passes in one end of the turn, Look, No Hooves three as a turn starts, and a flagged foe takes more than leaves the carriage.
  const kinds = CARD_KEYS.filter((k) => k !== "till_the_cows_come_home" && k !== "look_no_hooves" && !JSON.stringify(CARDS[k]).includes('"flag"'));
  const seen = new Set<string>();
  for (const cars of trains(60, kinds)) {
    const f = fightWith(game, { hand: [], cars, foes: "second" });
    for (const lever of ["", ":hb"]) {
      const a = turnAhead(game, f.s, lever);
      if (a === null || a.won || a.fromPile.length > 0) continue;
      f.cars.forEach((uid, at) => {
        const { now, then } = a.works[String(uid)] ?? { now: {}, then: null };
        if (now.hit === undefined) return;
        const mine = a.cars.filter((c) => c.card === uid && c.line === undefined && c.deals.length > 0);
        const lands = sum(mine.filter((c) => c.when === mine[0]!.when).flatMap((c) => c.deals.map((d) => d.n)));
        // One that first hits as the next turn starts is told for that by its hollow number.
        expect({ cars, lever, at, n: sum((mine[0]?.when === "pass" ? then?.hit : undefined) ?? now.hit) }).toEqual({ cars, lever, at, n: lands });
        seen.add(cars[at]!);
      });
    }
  }
  expect(seen.size).toBeGreaterThan(20);
});

// 25 December, a stranger: "5 x2" over a carriage that the card held set off once, for 5.
it("is what a card held has the carriage do, over each it sets off", () => {
  const levers = CARD_KEYS.filter((k) => flatActs(KINDS[k].played[0]).every((a) => a.do === "activate"));
  const s = scene({ hand: levers, cars: ["headbutt", "brace", "headbutt"], alight: { 2: 2 } });
  const met = levers.filter((k, i) => {
    const { works } = playAhead(s.game, s.s, `play:${read(s.s, s.game).enc.piles.hand[i]!.uid}`, "")!;
    const did = s.play(k);
    const off = Object.keys(trainIn(did.s, did.game).turn.acted);
    const all = (kind: "hit" | "block"): number => sum(off.flatMap((uid) => works[uid]!.now[kind] ?? []));
    expect([k, all("hit"), all("block")]).toEqual([k, s.foes[0]! - did.foes[0]!, did.block]);
    return off.length > 0;
  });
  expect(met.length).toBeGreaterThan(1);
});

// What a Block or a last health takes is the foe's plate's to say.
it("is the hit as it leaves the carriage: no less for Block, or for a foe with 1 health left", () => {
  const s = scene({ cars: ["headbutt", "steam_hammer", "headbutt"] });
  const low = edit(s.s, (es) => void Object.assign(es.enc.enemies[0]!, { hp: 1, block: 1 }), s.game);
  const numbers = (x: GameState): number[] => Object.values(trainIn(x, s.game).cars).map((uid) => over(turnAhead(s.game, x, "")!, uid));
  expect(numbers(low)).toEqual(numbers(s.s));
});

// 24 December, a stranger's run: the Bronc Rider broke the carriage behind the one she read as the best, for a foe with 1
// health left had stood under that one's hit.
it.each([["alone", {}], ["beside a foe with 1 health left", { thin: hits(1, 1) }]] as const)("is the largest on the train over the carriage that a foe who breaks the one that hits hardest goes for, %s", (_, beside) => {
  const game = gameOfFoes({ rider: bites(20, "hardest", 900), ...beside });
  let best = 0;
  // Every name but a foe's own carriage means a decoy.
  for (const cars of trains(40, CARD_KEYS.filter((k) => !JSON.stringify(CARDS[k]).includes('"decoy"')))) {
    const f = fightWith(game, { hand: [], cars, foes: "second" });
    for (const lever of ["", ":hb", ":wo"]) {
      if (turnAhead(game, f.s, lever)?.won !== false) continue;
      const { said, state } = endsAsSaid(game, f.s, lever);
      const struck = said.acts[0]?.hits[0]?.struck ?? null;
      if (struck === null || state.screen.screen !== "encounter") continue;
      // One gone from the train by the time he moves is none he can go for.
      const stay = Object.values(trainIn(state, game).cars).filter((uid) => f.cars.includes(uid as never));
      const top = Math.max(...[struck, ...stay].map((uid) => over(said, uid)));
      expect({ cars, lever, n: over(said, struck) }).toEqual({ cars, lever, n: top });
      if (top > 0) best++;
    }
  }
  expect(best).toBeGreaterThan(40);
});

// 24 December: of two cards laid in a turn, the one further back was "the carriage you coupled last", whichever was laid first.
it("the carriage coupled last is the last card the player laid, wherever it stands", () => {
  const start = scene({ cars: ["coal_shovel"], hand: ["headbutt", "brace", "steam_hammer"], foes: [bites(20, "newest")], flatcars: 6 });
  for (const lays of [[["headbutt", 4], ["brace", 2]], [["headbutt", 2], ["brace", 4]], [["headbutt", 5], ["brace", 2], ["steam_hammer", 3]]] as const) {
    const laid = lays.reduce<Scene>((s, [card, on]) => s.lay(card, on), start);
    const left = laid.end().train.filter((k) => k !== null);
    expect(["coal_shovel", ...lays.map(([k]) => k)].filter((k) => !left.includes(k))).toEqual([lays.at(-1)![0]]);
  }
});
