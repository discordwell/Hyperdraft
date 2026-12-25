// What the bosses and hard fights of Acts 2 and 3 do to a line (mechanics/line/habits.ts `fat`, `seen`, `long`), and
// who steps in once a room is cleared or a foe calls (content/act2.ts `WAVES2`, act3.ts `WAVES3`, `LATER3`): the answers to one
// huge landing on the first turn.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS, STARTER, fight, foe } from "../content/keys.ts";
import type { FoeKey } from "../content/keys.ts";
import { landingOf, standsAt } from "../mechanics/line/landing.ts";
import { FOE_STATUS, setStacks } from "../mechanics/line/foes.ts";
import { managementNow } from "../mechanics/line/habits.ts";
import { landPrice } from "../mechanics/line/observe.ts";
import { FOE_HP, lineValue } from "../mechanics/line/value.ts";
import { LORD } from "../mechanics/line/spots-bosses.ts";
import { lineOf } from "../mechanics/state.ts";
import type { DebtRun, FoeLine, LineView } from "../mechanics/types.ts";
import { KINDS, LINE, LINE_EV, emptyBar } from "../mechanics/types.ts";
import { publicModel } from "../../../packages/sim/src/index.ts";
import { playerOf } from "../players/rows.ts";
import { act, edit, endTurn, fightOf, firstLanding, inHand, lineIn, mechEvents, play, read } from "./helpers/fight.ts";
import { plantHand } from "./helpers/fixture.ts";
import { tricksFor, unhurt } from "./helpers/spots.ts";
import { cardId, observe } from "../../../packages/core/src/index.ts";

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
  // Suet stands behind his pots: all of them over.
  return key !== "a2-boss" ? s : edit(game, s, (es) => void Object.assign(lineOf(es)!.spot.trick!, { n: 0, on: [4, 0] }));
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

  it("is half of that from one who is Disarmed, as the Land button says", () => {
    const yanked = (points: number): GameState => edit(game, lined(last("a2-boss"), points), (es) => es.enc.enemies.forEach((e) => setStacks(es, e, FOE_STATUS.yanked, 1)));
    const s = yanked(3 * habitN("cook")), back = Math.floor(Math.floor(landsFor(s, "cook") / habitN("cook")) / 2);
    expect(back).toBeGreaterThan(0);
    expect(told(s, "cook").says).toContain(`Hot fat hits you for ${back}.`);
    expect(land(yanked(1), "cook").run.hp - land(s, "cook").run.hp).toBe(back);
  });

  it("is answered by no trick of the line that is landing: Kick Out lands it on whoever hits her on a ride", () => {
    const s = edit(game, lined(last("a2-boss"), 3 * habitN("cook")), (es) => {
      const c = lineOf(es)!.cards[0]!;
      Object.assign(c, { key: "kick_out" });
      Object.assign(es.run.deck[c.uid as never]!, { card: cardId("kick_out") });
    });
    const after = endTurn(game, s, `land:${boss(s, "cook").uid as number}`);
    expect(told(s, "cook").says).toContain("Hot fat hits you for");
    expect(mechEvents(after.events).filter((e) => e.ev === LINE_EV.landed)).toHaveLength(1);
  });

  it("is stopped by Block, and a small landing spits nothing", () => {
    expect(hp(1, 500)).toBe(hp(3 * habitN("cook"), 500));
    expect(told(lined(last("a2-boss"), 1), "cook").says).not.toContain("Hot fat");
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

describe("Act 3's hard fights, against a line that multiplies", () => {
  const trick = (s: GameState, k: string): GameState => {
    const at = plantHand(game, s, [k]);
    return play(game, at, inHand(game, at, k)[0]!).state;
  };

  it("have more in them than one landing: the biggest there is ends none of them, and whoever comes last is met on the worst he does", () => {
    for (const [key, rooms, worst] of [["a3-oath", 4, ["Great Swing"]], ["a3-private", 3, ["Slapstick", "Hang It Up"]]] as const) {
      // Where a place keeps whoever has just stepped in out of reach for a turn, she rides that turn.
      const reached = (s: GameState): GameState => (firstLanding(game, ofKinds(lined(s, 100_000, 5000), 3)) === "thing" ? endTurn(game, lined(s, 0, 5000), "ride").state : s);
      let [s, n] = [cleared(start(key)), 1];
      while (toCome(s) > 0) [s, n] = [cleared(reached(s)), n + 1];
      expect([key, n + 1]).toEqual([key, rooms]);
      const at = observe(game, s).screen as unknown as { readonly enemies: readonly { readonly intent: { readonly name: string } | null }[] };
      expect(at.enemies.map((e) => e.intent?.name), key).toEqual(worst);
    }
  });

  it("a Critic hits her for each trick past his patience in a turn, and her plate counts down to it", () => {
    const h = (game.content.enemies[foe("critic")]!.mech![LINE] as unknown as FoeLine).habit!;
    const at = (n: number): GameState => edit(game, start("a3-review", ["kickflip"]), (es) => {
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
  const TWICE = [["a2-hunt", "huntsman"]] as const;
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
    const s = lined(last("a1-under-last"), BIG);
    const small = lined(last("a1-under-last"), 1);
    expect(s.run.hp - land(s, "old_no").run.hp).toBe(small.run.hp - land(small, "old_no").run.hp);
    expect(s.run.hp - land(s, "old_no").run.hp).toBeGreaterThan(0);

    // His second turn is the knife, taken with aim.
    const hunt = land(lined(start("a2-hunt"), 1), "huntsman");
    const hit = (points: number): number => hunt.run.hp - land(lined(hunt, points), "huntsman").run.hp;
    expect([hit(1) > 0, hit(BIG)]).toEqual([true, 0]);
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
    const before = lined(start("a3-boss"), 0);
    const after = lined(cleared(before), 0);
    expect(foes(after).length).toBeGreaterThan(0);
    expect(worth(after)).toBeCloseTo(worth(before), 6);
    // A line that clears the room, with hits held: they land all the same, for there is somebody still to come.
    const clears = lined(start("a3-boss"), BIG);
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
        const on = firstLanding(game, s);
        s = edit(game, s, (es) => {
          es.enc.enemies.find((e) => on === "thing" || on === `land:${e.uid as number}`)!.hp = 1;
          // No Block stops them once they have had enough (line/ride.ts `closeIn`).
          es.run.hp = 1e9;
        });
        // She rides on once first, so they are calling by the time one falls.
        s = endTurn(game, s, turn === 0 ? "ride" : on).state;
      }
      expect([room, s.screen.screen]).toEqual([room, "reward"]);
    }
  });
});

// Found in whole runs, 2026-12-22: at 83 health, five energy and five cards the test player let the lord's people kill
// her, for all that was still to beat counted for more than a loss.
describe("the test player in a fight with more in it than one landing", () => {
  it("plays for her life, however much is still to beat", () => {
    const HAND = ["brace", "brace", "brace"];
    const at = (hp: number) => plantHand(game, fightOf(game, fight("a3-boss") as string, [...STARTER, "brace"], { difficulty: "hard", hp, act: 3 }), HAND);
    let s = at(80 - endTurn(game, at(80), "ride").state.run.hp);
    expect(endTurn(game, s, "ride").state.run.hp, "a turn of nothing is her last").toBe(0);
    const player = playerOf("careful");
    for (let i = 0; i < 9 && s.screen.screen === "encounter" && s.screen.enc.turn === 1; i++) s = act(game, s, player.decide(observe(game, s), publicModel(game, s)).key as string).state;
    expect(s.run.hp).toBeGreaterThan(0);
  });

  // 2026-12-23: a pot goes over at one landing of all its heat. With nobody but Suet left behind one, the test player read a line
  // short of it as worth nothing: it kept its tricks in her hand and rode on, turn after turn, until they had closed in.
  it("plays its tricks towards a pot that one turn's cards can't tip", () => {
    const HAND = ["ollie", "ollie", "ollie"];
    const alone = edit(game, fightOf(game, fight("a2-boss") as string, [...STARTER], { difficulty: "hard", hp: 80, act: 2 }), (es) => {
      es.enc.enemies = es.enc.enemies.filter((e) => e.enemy === foe("cook"));
      es.enc.player.block = 500;
    });
    let s = plantHand(game, alone, HAND);
    const player = playerOf("careful");
    for (let i = 0; i < 9; i++) {
      const key = player.decide(observe(game, s), publicModel(game, s)).key as string;
      if (key.startsWith("endTurn")) break;
      s = act(game, s, key).state;
    }
    expect(lineIn(game, s).cards.length).toBeGreaterThan(1);
  });

  // 2026-12-23: he falls and stands there at once at his next floor's health, and till her next turn that floor counted as still
  // to come as well. So felling him read as a loss to the test player: with him at 40 health it kept its tricks in her hand and
  // rode on, turn after turn, until they had closed in.
  it("fells one who gets up on a new floor, where a trick or two will do it", () => {
    const HAND = ["kickflip", "kickflip", "kickflip"];
    const alone = edit(game, fightOf(game, fight("a3-boss") as string, [...STARTER, ...HAND], { difficulty: "hard", hp: 80, act: 3 }), (es) => {
      es.enc.enemies = es.enc.enemies.flatMap((e) => (e.enemy === foe("lord") ? [{ ...e, hp: 40 }] : []));
      es.enc.player.block = 500;
    });
    let s = plantHand(game, alone, HAND);
    const player = playerOf("careful");
    for (let i = 0; i < 9 && read(game, s).enc.turn === 1; i++) s = act(game, s, player.decide(observe(game, s), publicModel(game, s)).key as string).state;
    expect(boss(s, "lord").hp).toBe(LORD.floor[1]);
  });

  // 2026-12-23: tipping a pot read as the health of the Greedygut who brings the next one, so the test player rode on beside a
  // pot it could tip, from 43 health to 5.
  it("owes whoever brings Suet's next pot from the first turn, so tipping one costs it nothing", () => {
    const worth = (s: GameState): number => lineValue(read(game, s), lineIn(game, s));
    const hung = fightOf(game, fight("a2-boss") as string, [...STARTER], { difficulty: "hard", act: 2 });
    const over = lined(endTurn(game, lined(hung, 300, 5000), "thing").state, 0);
    const came = foes(over).filter((e) => e.enemy === foe("brute"));
    expect(came).toHaveLength(1);
    expect(worth(over) - worth(lined(hung, 0))).toBeCloseTo(FOE_HP * came[0]!.hp, 6);
  });

  // 2026-12-23: three rides on a line cost its worth nothing, so behind Block the test player rode on for them at each of the
  // Receiver's parts with a line many times what was enough, and they had closed in on it by turn 23.
  it("lands a line that is enough at one of the Receiver's parts, though her Block would stop their turn", () => {
    const alone = edit(game, unhurt(fightOf(game, fight("a4-park") as string, Array.from({ length: 30 }, () => "ollie"), { difficulty: "hard", act: 4 })), (es) => {
      es.enc.enemies = es.enc.enemies.filter((e) => e.enemy === foe("velvet")).map((e) => ({ ...e, hp: 1 }));
    });
    const out = endTurn(game, cleared(alone), "ride").state;
    const big = edit(game, tricksFor(out, KINDS.map((k) => [400, k] as const)), (es) => {
      es.run.hp = 80;
      es.enc.player.energy = 0;
      es.enc.player.block = 80;
    });
    expect(landsFor(big, "receiver")).toBeGreaterThan(2 * boss(big, "receiver").hp);
    expect(playerOf("careful").decide(observe(game, big), publicModel(game, big)).key).toBe(`endTurn:land:${boss(big, "receiver").uid as number}`);
  });
});
