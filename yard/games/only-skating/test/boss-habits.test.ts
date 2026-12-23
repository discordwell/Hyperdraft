// What the bosses and hard fights of Acts 2 and 3 do to a line (mechanics/line/habits.ts `fat`, `seen`, `learns`, `long`), and
// who steps in once a room is cleared or a foe calls (content/act2.ts `WAVES2`, act3.ts `WAVES3`, `LATER3`): the answers to one
// huge landing on the first turn.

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
import type { DebtRun, FoeLine, LineView } from "../mechanics/types.ts";
import { KINDS, LINE, emptyBar } from "../mechanics/types.ts";
import { publicModel } from "../../../packages/sim/src/index.ts";
import { playerOf } from "../players/rows.ts";
import { act, edit, endTurn, fightOf, inHand, lineIn, play, read } from "./helpers/fight.ts";
import { plantHand } from "./helpers/fixture.ts";
import { legalAction, observe } from "../../../packages/core/src/index.ts";

const start = (key: string, more: readonly string[] = []): GameState => fightOf(game, fight(key) as string, [...STARTER, ...more]);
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
/** The line with this many kinds of trick on its bar. */
const ofKinds = (s: GameState, n: number): GameState => edit(game, s, (es) => void KINDS.slice(0, n).forEach((k) => (lineOf(es)!.bar[k] = 1)));
const toCome = (s: GameState): number => read(game, s).enc.waves.filter((w) => w.came === 0).length;
/** The room cleared by one landing nobody gets up from, behind Block nobody gets through. */
const cleared = (s: GameState): GameState => endTurn(game, ofKinds(lined(s, 100_000, 5000), 3), `land:${foes(s)[0]!.uid as number}`).state;
/** The fight as whoever comes last stands there, everybody before them down. */
function last(key: string): GameState {
  let s = start(key);
  while (toCome(s) > 0) s = cleared(s);
  return s;
}

describe("Suet's hot fat", () => {
  /** Her health after a landing of so many points on him, with no hit of his own to count: only his fat differs between the two. */
  const hp = (points: number, block: number): number => land(lined(last("a2-boss"), points, block), "cook").run.hp;

  it("hits her for one in so many of the health a landing took, and the Land button says how much", () => {
    const s = lined(last("a2-boss"), 3 * habitN("cook"));
    const back = Math.floor(landsFor(s, "cook") / habitN("cook"));
    expect(back).toBeGreaterThan(1);
    expect(told(s, "cook").says).toContain(`Hot fat hits you for ${back}.`);
    expect(hp(1, 0) - hp(3 * habitN("cook"), 0)).toBe(back);
  });

  it("is stopped by Block, and a small landing spits nothing", () => {
    expect(hp(1, 500)).toBe(hp(3 * habitN("cook"), 500));
    expect(told(lined(last("a2-boss"), 1), "cook").says).not.toContain("Hot fat");
  });
});

describe("Lord Alabaster has seen better", () => {
  it("takes a part of a landing no bigger than the best on him, and the whole of a bigger one; the button and his plate say so", () => {
    const first = lined(last("a3-boss"), 60, 500);
    const full = boss(first, "lord").hp;
    const deals = landsFor(first, "lord");
    const after = land(first, "lord");
    expect(full - boss(after, "lord").hp).toBe(deals);
    expect(managementNow(read(game, after), lineIn(game, after)).seen).toEqual([{ uid: boss(after, "lord").uid as number, best: deals }]);

    const again = lined(after, 60, 500);
    expect(told(again, "lord").says).toContain("has seen better");
    const twice = land(again, "lord");
    expect(boss(again, "lord").hp - boss(twice, "lord").hp).toBe(Math.floor(landsFor(again, "lord") / habitN("lord")));
    expect(boss(twice, "lord").hp).toBe(told(again, "lord").stands);

    const more = lined(twice, 90, 500);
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
      // Without the spot's own trick, which may keep some of them away (spots.test.ts).
      let s = edit(game, start(key), (es) => void (lineIn(game, es.state).spot.trick = null));
      for (const w of game.content.cases[fight(key)]!.waves) {
        const wave = w.enemies.map((x) => game.content.enemies[x.enemy]!);
        expect(next(s).flatMap((x) => Array.from({ length: x.n }, () => x.name)).sort(), key).toEqual(wave.map((e) => e.name).sort());
        s = cleared(s);
        expect(foes(s).map((e) => [e.enemy, e.hp]), key).toEqual(wave.map((e) => [e.id, foes(s).find((x) => x.enemy === e.id)!.maxHp]));
      }
      expect(next(s), key).toEqual([]);
    }
  });
});

describe("Act 3's hard fights and its boss, against a line that multiplies", () => {
  const sign = (s: GameState) => managementNow(read(game, s), lineIn(game, s)).sign;
  const trick = (s: GameState, k: string): GameState => {
    const at = plantHand(game, s, [k]);
    return play(game, at, inHand(game, at, k)[0]!).state;
  };

  it("have more in them than one landing: the biggest there is ends none of them, and whoever comes last is met on the worst he does", () => {
    for (const [key, rooms, worst] of [["a3-oath", 3, ["Great Swing"]], ["a3-private", 3, ["Two Stars", "Hang It Up", "Two Stars"]], ["a3-boss", 3, ["Off the Floor, Please"]]] as const) {
      let [s, n] = [cleared(start(key)), 1];
      while (toCome(s) > 0) [s, n] = [cleared(s), n + 1];
      expect([key, n + 1]).toEqual([key, rooms]);
      const at = observe(game, s).screen as unknown as { readonly enemies: readonly { readonly intent: { readonly name: string } | null }[] };
      expect(at.enemies.map((e) => e.intent?.name), key).toEqual(worst);
    }
  });

  it("the first Oathless calls the next with his pen, whether or not he is felled, so she can have two in one landing at the price of a ride", () => {
    const rode = endTurn(game, lined(start("a3-oath"), 1, 500), "ride").state;
    expect(foes(rode).map((e) => e.enemy)).toEqual([foe("oathless"), foe("oathless")]);
    const both = cleared(rode);
    expect([foes(both).length, toCome(both)]).toEqual([1, 0]);
  });

  it("an Oathless hits her for each trick of the kind she played most last turn, and for none on the first", () => {
    const s = start("a3-oath", ["kickflip", "kickflip"]);
    expect(sign(s)).toBeNull();
    const next = endTurn(game, trick(s, "kickflip"), "ride").state;
    const standing = foes(next).length;
    expect(sign(next)).toEqual({ kind: "flip", hits: standing * habitN("oathless") });
    const flat = edit(game, next, (es) => void (es.enc.player.block = 0));
    expect(flat.run.hp - trick(flat, "kickflip").run.hp).toBe(standing * habitN("oathless"));
    expect(flat.run.hp - trick(flat, "ollie_180").run.hp).toBe(0);
  });

  // Regression (2026-12-23, a run on Hard owing one debt): the card said 10 and the trick took 16, each of the two hits 3
  // harder for the debt.
  it("an Oathless's price on that kind of trick is what it takes from her, the debts she owes counted in", () => {
    const owing = { debt: (r: DebtRun): DebtRun => ({ ...r, owed: [{ id: 1, god: "flip" as const, blessing: null, act: 3, from: "foe" as const }], nextId: 2 }) };
    const next = endTurn(game, trick(fightOf(game, fight("a3-oath") as string, [...STARTER, "kickflip", "kickflip"], owing), "kickflip"), "ride").state;
    const flat = edit(game, next, (es) => void (es.enc.player.block = 0));
    const says = sign(flat)!.hits;
    expect(says).toBeGreaterThan(foes(flat).filter((e) => e.enemy === foe("oathless")).length * habitN("oathless"));
    expect(flat.run.hp - trick(flat, "kickflip").run.hp).toBe(says);
  });

  it("a Critic hits her for each trick past his patience in a turn, and her plate counts down to it", () => {
    const h = (game.content.enemies[foe("critic")]!.mech![LINE] as unknown as FoeLine).habit!;
    const at = (n: number): GameState => edit(game, start("a3-private", ["kickflip"]), (es) => {
      lineOf(es)!.tricksThisTurn = n;
      es.enc.player.block = 0;
    });
    const lost = (n: number): number => at(n).run.hp - trick(at(n), "kickflip").run.hp;
    expect([lost(h.n - 1), lost(h.n), lost(h.n + 5)]).toEqual([0, h.hits, h.hits]);
    const long = (n: number) => managementNow(read(game, at(n)), lineIn(game, at(n))).long;
    expect([long(0), long(h.n + 2)]).toEqual([{ left: h.n, hits: h.hits }, { left: 0, hits: h.hits }]);
  });
});

describe("a foe that gets back up", () => {
  const TWICE = [["a1-under-last", "old_no"], ["a2-hunt", "huntsman"], ["a2-boss", "cook"], ["a3-oath", "oathless"], ["a3-boss", "lord"]] as const;
  const BIG = 90_000;
  const upWith = (s: GameState) => managementNow(read(game, s), lineIn(game, s)).getsUp;
  const landing = (s: GameState, k: FoeKey) => landingOf(read(game, s), lineIn(game, s), boss(s, k).uid as number);

  it("falls to a landing whole, gets back up once with half his health, and the next one ends him; the button and his plate say so", () => {
    for (const [key, k] of TWICE) {
      const s = lined(last(key), BIG, 5000);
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
      const two = ofKinds(lined(last(key), BIG, 5000), 2);
      expect([key, landing(two, k).up.length, foes(land(two, k)).some((e) => e.enemy === foe(k))]).toEqual([key, 1, true]);
      const three = ofKinds(lined(last(key), BIG, 5000), 3);
      expect([key, landing(three, k).up, told(three, k).says.includes("stays down")]).toEqual([key, [], true]);
      expect([key, foes(land(three, k)).some((e) => e.enemy === foe(k))]).toEqual([key, false]);
    }
  });

  it("makes the move he was about to make, as a foe who did not fall would, but a Huntsman's aim is broken by it", () => {
    const s = lined(last("a3-boss"), BIG);
    const small = lined(last("a3-boss"), 1);
    expect(s.run.hp - land(s, "lord").run.hp).toBe(small.run.hp - land(small, "lord").run.hp);
    expect(s.run.hp - land(s, "lord").run.hp).toBeGreaterThan(0);

    // His second turn is the knife, taken with aim.
    const hunt = land(lined(start("a2-hunt"), 1), "huntsman");
    const hit = (points: number): number => hunt.run.hp - land(lined(hunt, points), "huntsman").run.hp;
    expect([hit(1) > 0, hit(BIG)]).toEqual([true, 0]);
  });

  it("spits the hot fat of all the health a landing took as it felled him", () => {
    const s = lined(last("a2-boss"), BIG, 5000);
    const back = Math.floor(boss(s, "cook").hp / habitN("cook"));
    expect(told(s, "cook").says).toContain(`Hot fat hits you for ${back}.`);
    const bare = lined(last("a2-boss"), BIG);
    const small = lined(last("a2-boss"), 1);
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

  it("is no worse to meet than to know of: clearing the room before him costs the test player nothing, and no more does it make what Dead Hang holds free", () => {
    const worth = (s: GameState): number => lineValue(read(game, s), lineIn(game, s));
    const before = lined(start("a2-boss"), 0);
    const after = lined(cleared(before), 0);
    expect(boss(after, "cook").hp).toBeGreaterThan(0);
    expect(worth(after)).toBeCloseTo(worth(before), 6);
    // A line that clears the room, with hits held: they land all the same, for there is somebody still to come.
    const clears = lined(start("a2-boss"), BIG);
    expect(worth(clears) - worth(edit(game, clears, (es) => void (lineOf(es)!.held = 40)))).toBe(40);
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
        s = lined(s, 1, 9999);
        // The first a landing reaches; the pots, when he's behind them and by himself.
        const on = foes(s).find((e) => legalAction(game, s, `endTurn:land:${e.uid as number}`) !== null)?.uid;
        s = edit(game, s, (es) => void (es.enc.enemies.find((e) => e.uid === (on ?? e.uid))!.hp = 1));
        // She rides on once first, so they are calling by the time one falls.
        s = endTurn(game, s, turn === 0 ? "ride" : on === undefined ? "thing" : `land:${on as number}`).state;
      }
      expect([room, s.screen.screen]).toEqual([room, "reward"]);
    }
  });
});

// Found in whole runs, 2026-12-22: at 83 health, five energy and five cards the test player let the lord's first room kill
// her, for all three rooms still to beat counted for more than a loss.
describe("the test player in a fight of three rooms", () => {
  it("plays for her life, however much is still to beat", () => {
    const HAND = ["brace", "brace", "brace"];
    let s = plantHand(game, fightOf(game, fight("a3-boss") as string, [...STARTER, "brace"], { difficulty: "hard", hp: 20, act: 3 }), HAND);
    expect(endTurn(game, s, "ride").state.run.hp, "a turn of nothing is her last").toBe(0);
    const player = playerOf("careful");
    for (let i = 0; i < 9 && s.screen.screen === "encounter" && s.screen.enc.turn === 1; i++) s = act(game, s, player.decide(observe(game, s), publicModel(game, s)).key as string).state;
    expect(s.run.hp).toBeGreaterThan(0);
  });
});
