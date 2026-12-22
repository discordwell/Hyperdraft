// What the bosses of Acts 2 and 3 do to a landing (mechanics/line/habits.ts `fat`, `seen`), and who steps in once a room
// is cleared (content/act2.ts `WAVES2`, act3.ts `WAVES3`): the answers to one huge landing on the first turn.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS, STARTER, fight, foe } from "../content/keys.ts";
import type { FoeKey } from "../content/keys.ts";
import { landingOf, standsAt } from "../mechanics/line/landing.ts";
import { managementNow } from "../mechanics/line/habits.ts";
import { landPrice } from "../mechanics/line/observe.ts";
import { FOE_HP, lineValue } from "../mechanics/line/value.ts";
import { lineOf } from "../mechanics/state.ts";
import type { FoeLine, LineView } from "../mechanics/types.ts";
import { KINDS, LINE, emptyBar } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, lineIn, read } from "./helpers/fight.ts";
import { observe } from "../../../packages/core/src/index.ts";

const start = (key: string): GameState => fightOf(game, fight(key) as string, [...STARTER]);
const habitN = (k: FoeKey): number => (game.content.enemies[foe(k)]!.mech![LINE] as unknown as FoeLine).habit!.n;
const foes = (s: GameState) => (s.screen.screen === "encounter" ? read(game, s).enc.enemies : []);
const boss = (s: GameState, k: FoeKey) => foes(s).find((e) => e.enemy === foe(k))!;
/** The fight with a line of one trick of `points` and nothing on the bar, her Block at `block`, his Block and marks gone. */
const lined = (s: GameState, points: number, block = 0): GameState =>
  edit(game, s, (es) => {
    const l = lineOf(es)!;
    l.cards = [{ uid: Object.values(es.run.deck)[0]!.uid as number, key: "ollie", tier: 0, points, plain: false, put: emptyBar() }];
    l.trickPoints = points;
    l.bar = emptyBar();
    l.sand = 0;
    l.grabbedBy = null;
    es.enc.player.block = block;
    for (const e of es.enc.enemies) e.block = 0;
  });
const landsFor = (s: GameState, k: FoeKey): number => landingOf(read(game, s), lineIn(game, s), boss(s, k).uid as number).deals;
/** What the Land button says of him, and the health it says he stands at. */
const told = (s: GameState, k: FoeKey) => {
  const es = read(game, s);
  const l = lineOf(es)!;
  return { says: landPrice(es, l, boss(s, k).uid as number).words, stands: standsAt(es, l, boss(s, k).uid, landsFor(s, k)) };
};
const land = (s: GameState, k: FoeKey) => endTurn(game, s, `land:${boss(s, k).uid as number}`).state;

describe("Suet's hot fat", () => {
  /** Her health after a landing of so many points on him, with no hit of his own to count: only his fat differs between the two. */
  const hp = (points: number, block: number): number => land(lined(start("a2-boss"), points, block), "cook").run.hp;

  it("hits her for one in so many of the health a landing took, and the Land button says how much", () => {
    const s = lined(start("a2-boss"), 3 * habitN("cook"));
    const back = Math.floor(landsFor(s, "cook") / habitN("cook"));
    expect(back).toBeGreaterThan(1);
    expect(told(s, "cook").says).toContain(`Hot fat hits you for ${back}.`);
    expect(hp(1, 0) - hp(3 * habitN("cook"), 0)).toBe(back);
  });

  it("is stopped by Block, and a small landing spits nothing", () => {
    expect(hp(1, 500)).toBe(hp(3 * habitN("cook"), 500));
    expect(told(lined(start("a2-boss"), 1), "cook").says).not.toContain("Hot fat");
  });
});

describe("Lord Alabaster has seen better", () => {
  it("takes a part of a landing no bigger than the best on him, and the whole of a bigger one; the button and his plate say so", () => {
    const first = lined(start("a3-boss"), 60);
    const full = boss(first, "lord").hp;
    const deals = landsFor(first, "lord");
    const after = land(first, "lord");
    expect(full - boss(after, "lord").hp).toBe(deals);
    expect(managementNow(read(game, after), lineIn(game, after)).seen).toEqual([{ uid: boss(after, "lord").uid as number, best: deals }]);

    const again = lined(after, 60);
    expect(told(again, "lord").says).toContain("has seen better");
    const twice = land(again, "lord");
    expect(boss(again, "lord").hp - boss(twice, "lord").hp).toBe(Math.floor(landsFor(again, "lord") / habitN("lord")));
    expect(boss(twice, "lord").hp).toBe(told(again, "lord").stands);

    const more = lined(twice, 90);
    expect(told(more, "lord").says).not.toContain("has seen better");
    expect(boss(more, "lord").hp - boss(land(more, "lord"), "lord").hp).toBe(landsFor(more, "lord"));
  });
});

describe("who steps in once a room is cleared", () => {
  const next = (s: GameState): LineView["next"] => ((observe(game, s).screen as unknown as { mech: Record<string, LineView> }).mech[LINE]!).next;
  const inWaves = Object.keys(FIGHTS).filter((k) => FIGHTS[k]!.act >= 2 && game.content.cases[fight(k)]!.waves.length > 0);

  it("a landing that clears the room ends no fight that has more to come, carries nothing on to them, and the screen named them from the first turn", () => {
    expect(inWaves.length).toBeGreaterThan(20);
    for (const key of inWaves) {
      const s = lined(start(key), 100_000);
      const wave = game.content.cases[fight(key)]!.waves[0]!.enemies.map((x) => game.content.enemies[x.enemy]!);
      expect(next(s).flatMap((x) => Array.from({ length: x.n }, () => x.name)).sort(), key).toEqual(wave.map((e) => e.name).sort());
      const after = endTurn(game, s, `land:${foes(s)[0]!.uid as number}`).state;
      expect(foes(after).map((e) => [e.enemy, e.hp]), key).toEqual(wave.map((e) => [e.id, foes(after).find((x) => x.enemy === e.id)!.maxHp]));
      expect(next(after), key).toEqual([]);
    }
  });
});

describe("a foe that gets back up", () => {
  const TWICE = [["a2-hunt", "huntsman"], ["a2-boss", "cook"], ["a3-oath", "oathless"], ["a3-boss", "lord"]] as const;
  const BIG = 90_000;
  /** The line with this many kinds of trick on its bar. */
  const ofKinds = (s: GameState, n: number): GameState => edit(game, s, (es) => void KINDS.slice(0, n).forEach((k) => (lineOf(es)!.bar[k] = 1)));
  const upWith = (s: GameState) => managementNow(read(game, s), lineIn(game, s)).getsUp;
  const landing = (s: GameState, k: FoeKey) => landingOf(read(game, s), lineIn(game, s), boss(s, k).uid as number);

  it("falls to a landing whole, gets back up once with half his health, and the next one ends him; the button and his plate say so", () => {
    for (const [key, k] of TWICE) {
      const s = lined(start(key), BIG, 5000);
      const uid = boss(s, k).uid as number;
      const half = Math.ceil(boss(s, k).maxHp / 2);
      expect([key, upWith(s)]).toEqual([key, [{ uid, with: half }]]);
      expect([key, landing(s, k).fells, landing(s, k).up]).toEqual([key, [uid], [uid]]);
      expect(told(s, k).says).toContain(`gets back up with ${half}.`);
      const once = land(s, k);
      expect([key, boss(once, k).hp, boss(once, k).uid, upWith(once)]).toEqual([key, half, uid, []]);
      const again = lined(once, 2 * BIG, 5000);
      expect([key, landing(again, k).fells, landing(again, k).up]).toEqual([key, [uid], []]);
      expect([key, foes(land(again, k)).some((e) => e.enemy === foe(k))]).toEqual([key, false]);
    }
  });

  it("stays down for a landing with three kinds of trick, and not for one with two", () => {
    for (const [key, k] of TWICE) {
      const two = ofKinds(lined(start(key), BIG, 5000), 2);
      expect([key, landing(two, k).up.length, foes(land(two, k)).some((e) => e.enemy === foe(k))]).toEqual([key, 1, true]);
      const three = ofKinds(lined(start(key), BIG, 5000), 3);
      expect([key, landing(three, k).up, told(three, k).says.includes("stays down")]).toEqual([key, [], true]);
      expect([key, foes(land(three, k)).some((e) => e.enemy === foe(k))]).toEqual([key, false]);
    }
  });

  it("makes the move he was about to make, as a foe who did not fall would, but a Huntsman's aim is broken by it", () => {
    const s = lined(start("a3-boss"), BIG);
    const small = lined(start("a3-boss"), 1);
    expect(s.run.hp - land(s, "lord").run.hp).toBe(small.run.hp - land(small, "lord").run.hp);
    expect(s.run.hp - land(s, "lord").run.hp).toBeGreaterThan(0);

    // His second turn is the knife, taken with aim.
    const hunt = land(lined(start("a2-hunt"), 1), "huntsman");
    const hit = (points: number): number => hunt.run.hp - land(lined(hunt, points), "huntsman").run.hp;
    expect([hit(1) > 0, hit(BIG)]).toEqual([true, 0]);
  });

  it("spits the hot fat of all the health a landing took as it felled him", () => {
    const s = lined(start("a2-boss"), BIG, 5000);
    const back = Math.floor(boss(s, "cook").hp / habitN("cook"));
    expect(told(s, "cook").says).toContain(`Hot fat hits you for ${back}.`);
    const bare = lined(start("a2-boss"), BIG);
    const small = lined(start("a2-boss"), 1);
    expect(land(small, "cook").run.hp - land(bare, "cook").run.hp).toBe(back);
  });

  it("counts among the foes a landing fells, for a card that pays for one", () => {
    const s = lined(start("a2-hunt"), BIG);
    const after = endTurn(game, s, `land:${boss(s, "huntsman").uid as number}`);
    const flat = JSON.stringify(after.events);
    expect([flat.includes('"e":"defeated"'), flat.includes('"ev":"gotUp"')]).toEqual([true, true]);
  });

  it("is worth felling to the test player, and worth more felled for good", () => {
    const worth = (s: GameState): number => {
      const es = read(game, s);
      const standing = es.enc.enemies.reduce((n, e) => n + FOE_HP * e.hp, 0);
      return lineValue(es, lineIn(game, s)) - standing;
    };
    const fresh = start("a2-hunt");
    const up = land(lined(fresh, BIG, 5000), "huntsman");
    expect(worth(up)).toBeGreaterThan(worth(fresh));
    const l = (kinds: number) => landing(ofKinds(lined(fresh, BIG), kinds), "huntsman").takes;
    expect(l(3) - l(2)).toBe(Math.ceil(boss(fresh, "huntsman").maxHp / 2));
  });
});

// 2026-12-22: a deck that fells one foe a turn behind Block that never goes met Crawlers who called one a turn, and the
// fight never ended (Hard, run seed 1000017, The Teeming, 430 turns and going).
describe("foes who call each other", () => {
  it("run out: a deck that fells one a turn and cannot be hurt clears every fight of Crawlers", () => {
    const rooms = Object.keys(FIGHTS).filter((k) => start(k).screen.screen === "encounter" && foes(start(k)).some((e) => e.enemy === foe("crawler")));
    expect(rooms).toContain("a2-road");
    for (const room of rooms) {
      let s = start(room);
      for (let turn = 0; turn < 40 && s.screen.screen === "encounter"; turn++) {
        s = edit(game, lined(s, 1, 9999), (es) => void (es.enc.enemies[0]!.hp = 1));
        // She rides on once first, so they are calling by the time one falls.
        s = endTurn(game, s, turn === 0 ? "ride" : `land:${foes(s)[0]!.uid as number}`).state;
      }
      expect([room, s.screen.screen]).toEqual([room, "reward"]);
    }
  });
});
