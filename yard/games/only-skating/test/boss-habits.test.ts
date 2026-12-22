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
import { lineOf } from "../mechanics/state.ts";
import type { FoeLine, LineView } from "../mechanics/types.ts";
import { LINE, emptyBar } from "../mechanics/types.ts";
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
  const HALF = [["a2-hunt", "huntsman"], ["a2-boss", "cook"], ["a3-oath", "oathless"], ["a3-boss", "lord"]] as const;

  it("is each hard fight's and boss's of Acts 2 and 3: no landing beats it, the button says so, and the next one does", () => {
    for (const [key, k] of HALF) {
      const s = lined(start(key), 90_000, 5000);
      const half = Math.ceil(boss(s, k).maxHp / 2);
      expect([key, told(s, k).stands, landingOf(read(game, s), lineIn(game, s), boss(s, k).uid as number).fells]).toEqual([key, half, []]);
      const once = land(s, k);
      expect([key, boss(once, k).hp]).toEqual([key, half]);
      expect(managementNow(read(game, once), lineIn(game, once)).half).toEqual([]);
      expect([key, foes(land(lined(once, 190_000, 5000), k)).some((e) => e.enemy === foe(k))]).toEqual([key, false]);
    }
  });

  it("loses what a smaller landing takes, above half and below it", () => {
    const s = lined(start("a2-hunt"), 40);
    const hp = boss(s, "huntsman").hp;
    expect(boss(land(s, "huntsman"), "huntsman").hp).toBe(hp - landsFor(s, "huntsman"));
    expect(managementNow(read(game, s), lineIn(game, s)).half).toEqual([{ uid: boss(s, "huntsman").uid as number, at: Math.ceil(hp / 2) }]);
  });
});
