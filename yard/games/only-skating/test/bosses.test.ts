// The bosses (mechanics/line/spots-bosses.ts), one by one: what each of them does is on the page before she does it, and
// is what then happens.

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../packages/core/src/index.ts";
import { observe, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { fight, foe } from "../content/keys.ts";
import type { FoeKey } from "../content/keys.ts";
import { LEVEL } from "../content/level.ts";
import { blessingDef } from "../mechanics/debt/blessings.ts";
import type { Landing } from "../mechanics/types.ts";
import { CLOCK, COLLECTION, GUN, HAMMERS, LORD, PLANK, POT, PUNCH, writtenAt } from "../mechanics/line/spots-bosses.ts";
import { plantHand } from "./helpers/fixture.ts";
import { debtIn, edit, endTurn, fightOf, inHand, lineIn, play, read } from "./helpers/fight.ts";
import { hitsOn } from "./helpers/proof.ts";
import { viewOf } from "./helpers/spots.ts";

const start = (key: string, difficulty: Difficulty = "hard"): GameState => fightOf(game, fight(key), ["kickflip", "kickflip", ...Array.from({ length: 10 }, () => "brace")], { hp: 90, difficulty });
const foes = (s: GameState, k: FoeKey) => read(game, s).enc.enemies.filter((e) => e.enemy === foe(k));
const one = (s: GameState, k: FoeKey) => foes(s, k)[0]!;
/** Her Block, over what it takes to stop them closing in; and a line worth so many points, of one plain card. */
const having = (s: GameState, block: number, points = 0): GameState =>
  edit(game, s, (es) => {
    es.enc.player.block = block + viewOf(s).closing.next;
    const l = es.enc.mech!["line"] as unknown as ReturnType<typeof lineIn>;
    if (points === 0) return;
    const uid = es.enc.piles.hand[0]!.uid as number;
    l.cards.push({ uid, key: "brace", tier: 0, points, plain: true, put: { spin: 0, grind: 0, hands: 0, flip: 0 } });
    l.plainPoints = points;
  });
const ride = (s: GameState) => endTurn(game, s, "ride").state;

describe("the Town Clock", () => {
  /** Its fight on turn `turn` with the hand at `hour` and tricks in her hand. */
  const at = (hour: number, turn: number, difficulty: Difficulty = "hard"): GameState =>
    plantHand(game, edit(game, start("a1-clock", difficulty), (es) => {
      es.enc.turn = turn;
      (es.enc.mech!["line"] as unknown as ReturnType<typeof lineIn>).spot.trick!.n = hour;
    }), ["kickflip", "kickflip", "brace"]);
  const hour = (s: GameState) => viewOf(s).spot.trick!.n;
  const plays = (s: GameState, card: string, on: number | null = null) => play(game, s, inHand(game, s, card)[0]!, on).state;

  it("goes on an hour with each trick, past twelve to one, and for no card that is no trick", () => {
    let s = start("a1-clock");
    expect(hour(s)).toBe(CLOCK.opens);
    s = plays(at(11, 2), "kickflip");
    expect(hour(s)).toBe(12);
    s = plays(s, "kickflip");
    expect(hour(s)).toBe(1);
    expect(hour(plays(s, "brace"))).toBe(1);
  });
  it("takes nothing on turn 1, and from turn 2 the hour in health through her Block, on a landing and on a ride, as both buttons say", () => {
    for (const difficulty of ["hard", "regular"] as const)
      for (const [turn, h] of [[1, 5], [2, 5], [2, 12], [3, 1]] as const) {
        const s = edit(game, plays(at(h === 1 ? 12 : h - 1, turn, difficulty), "kickflip"), (es) => void (es.enc.player.block = 50));
        const costs = turn < CLOCK.from ? 0 : Math.ceil(h * CLOCK.per[difficulty]);
        const land = viewOf(s).lands[0]!, { ride } = viewOf(s), says = `you lose ${costs} health`;
        expect([ride.trick?.n ?? 0, ride.takes]).toEqual([costs, costs]);
        expect([land.words, ride.words].map((w) => w.includes(says))).toEqual([costs > 0, costs > 0]);
        for (const end of ["ride", `land:${land.foe}`]) expect(s.run.hp - endTurn(game, s, end).state.run.hp).toBe(costs);
      }
  });
  it("lands the hour with the line, as a part of its multiplier", () => {
    const [low, high] = [at(2, 2), at(9, 2)].map((s) => viewOf(plays(s, "kickflip")).lands[0]!.landing) as [Landing, Landing];
    expect([low, high].map((l) => l.parts.find((p) => p.what === "hour")?.adds)).toEqual([3, 10]);
    expect(high.times - low.times).toBeCloseTo(7);
    expect(high.deals).toBeGreaterThan(low.deals);
  });
  it("drops back to one once she has landed, after it has struck, and stays where it is for a ride; both buttons say so", () => {
    const s = plays(at(7, 2), "kickflip"), land = viewOf(s).lands[0]!, { ride } = viewOf(s);
    expect([land.words.includes("and the hand drops back to one."), ride.words.includes("and the hand stays at eight.")]).toEqual([true, true]);
    expect(land.landing.trick?.mark).toMatchObject({ n: `${CLOCK.opens}`, most: true });
    expect([endTurn(game, s, `land:${land.foe}`), endTurn(game, s, "ride")].map((x) => hour(x.state))).toEqual([CLOCK.opens, 8]);
  });
  it("counts a landing in the middle of a turn: what she plays after it goes on from there, and the hand drops as the turn ends", () => {
    let s = plantHand(game, edit(game, fightOf(game, fight("a1-clock"), ["kickflip", "kickflip", "stomp", ...Array.from({ length: 9 }, () => "brace")], { hp: 90, difficulty: "hard" }), (es) => {
      es.enc.turn = 2;
      (es.enc.mech!["line"] as unknown as ReturnType<typeof lineIn>).spot.trick!.n = 4;
    }), ["kickflip", "stomp", "kickflip"]);
    s = plays(plays(s, "kickflip"), "stomp", one(s, "town_clock").uid);
    expect(hour(s)).toBe(5);
    s = plays(s, "kickflip");
    expect(hour(s)).toBe(6);
    const over = endTurn(game, s, "ride").state;
    expect([s.run.hp - over.run.hp >= 6, hour(over)]).toEqual([true, CLOCK.opens]);
  });
  // Regression (2026-12-24, played by hand): a Bailiff who had come for a debt bore the clock's sign over his head too.
  it("says what it will strike over itself, and over nobody who stands beside it", () => {
    for (const [turn, id] of [[1, "strikes_next"], [2, "strikes_hour"]] as const) {
      const beside = read(game, fightOf(game, fight("a1-first-boots"), ["brace"], { difficulty: "hard" })).enc.enemies[0]!;
      const s = edit(game, at(4, turn), (es) => void es.enc.enemies.push({ ...structuredClone(beside), uid: 90 as typeof beside.uid }));
      const o = observe(game, s).screen;
      if (o.view !== "encounter") throw new Error("no fight");
      expect(o.enemies.map((e) => (e.traits ?? []).filter((t) => (t.id as string).startsWith("strikes_")).map((t) => [t.id, t.n]))).toEqual([[[id, 4]], []]);
    }
  });
  it("does not strike once a landing has felled it", () => {
    const s = having(at(12, 2), 0, 2000);
    expect([viewOf(s).lands[0]!.landing.endsFight, viewOf(s).lands[0]!.landing.trick]).toEqual([true, undefined]);
    expect(endTurn(game, s, `land:${one(s, "town_clock").uid}`).state.run.hp).toBeGreaterThanOrEqual(s.run.hp);
  });
});

describe("the Giant at the Gate", () => {
  const he = (s: GameState) => one(s, "giant");
  /** What each hammer weighs, the one for a landing first. */
  const hammers = (s: GameState) => viewOf(s).spot.trick!.on;
  /** Her turn ended so with nothing to stop him, and what it took off her. */
  const ends = (s: GameState, by: "land" | "ride"): { readonly s: GameState; readonly took: number } => {
    const at = edit(game, having(s, 0, by === "land" ? 1 : 0), (es) => void ((es.enc.player.block = 0), (es.run.hp = 90)));
    const after = endTurn(game, at, by === "land" ? `land:${he(at).uid}` : "ride").state;
    return { s: after, took: 90 - after.run.hp };
  };

  it("hits her once with the hammer her turn ends on; that one is heavier from then on and the other lighter, never under what it began at", () => {
    for (const [d, difficulty] of [[0, "regular"], [1, "hard"]] as const) {
      const [least, by] = [HAMMERS.least[d], HAMMERS.by[d]];
      let s = start("a1-giant", difficulty), now: readonly number[] = [least, least];
      expect(hammers(s)).toEqual(now);
      for (const end of ["land", "land", "ride", "ride", "ride", "land"] as const) {
        const hit = end === "land" ? 0 : 1, turn = ends(s, end);
        expect(turn.took, `${difficulty}, ${end} at ${now.join("/")}`).toBe(now[hit]);
        now = now.map((n, i) => (i === hit ? n + by : Math.max(least, n - by)));
        expect(hammers(turn.s), difficulty).toEqual(now);
        s = turn.s;
      }
    }
  });
  it("has the number of each on its own button before she presses it, with whatever halves his blow, and nobody closes in", () => {
    const none = ends(ends(start("a1-giant"), "land").s, "ride").s, s = edit(game, having(none, 0, 1), (es) => void (es.enc.player.block = 0));
    expect(hammers(s)).toEqual([8, 16]);
    const { lands, closing } = viewOf(s), { ride } = viewOf(none);
    expect([lands[0]!.landing.trick?.mark, lands[0]!.landing.trick?.says, ride.takes, closing.next]).toEqual([{ does: "harder", n: "8", most: true }, "Then the left hammer hits you for 8.", 16, 0]);
    const dealt = plantHand(game, fightOf(game, fight("a1-giant"), ["hush_money", ...Array.from({ length: 11 }, () => "brace")], { hp: 90, difficulty: "hard" }), ["hush_money"]);
    const paid = edit(game, play(game, edit(game, having(dealt, 0, 1), (es) => void (es.run.gold = 50)), inHand(game, dealt, "hush_money")[0]!).state, (es) => void (es.enc.player.block = 0));
    const half = HAMMERS.least[1] / 2;
    expect([viewOf(paid).lands[0]!.landing.trick?.n, hitsOn(paid)]).toEqual([half, [half]]);
    expect(viewOf(paid).spot.trick!.things).toMatchObject({ weighs_lands: writtenAt(half), weighs_rides: writtenAt(half) });
  });
  it("is stopped by Block, and the hammer that met it is heavier all the same", () => {
    const after = endTurn(game, having(start("a1-giant"), 8), "ride").state;
    expect([after.run.hp, hammers(after)]).toEqual([90, [8, 16]]);
  });
  it("leaves both as they are on a turn he loses", () => {
    const still = edit(game, start("a1-giant"), (es) => void (es.enc.enemies[0]!.intent!.hesitate = true)), after = endTurn(game, still, "ride").state;
    expect([after.run.hp, hammers(after)]).toEqual([90, [8, 8]]);
  });
  it("does nothing more once a landing has felled him, and says so", () => {
    const s = having(start("a1-giant"), 0, 2000);
    expect([viewOf(s).lands[0]!.landing.endsFight, viewOf(s).lands[0]!.landing.trick]).toEqual([true, undefined]);
    expect(endTurn(game, s, `land:${he(s).uid}`).state.run.hp).toBe(90);
  });
});

describe("the Pay Wagon", () => {
  it("lets no landing on it while a man stands before it, and a landing on the men runs on into it", () => {
    const s = having(start("a1-boss"), 0, 100);
    expect(foes(s, "unpaid").map((e) => e.hp)).toEqual([18, 18]);
    expect(viewOf(s).lands.map((l) => l.foe)).toEqual(foes(s, "unpaid").map((e) => e.uid));
    const after = endTurn(game, s, `land:${one(s, "unpaid").uid}`).state;
    expect(one(after, "pay_wagon").hp).toBe(470 - 64);
  });
  it("loses a plate to each man she stops, and each man goes home paid or not: the ride says how many before she takes it", () => {
    for (const [block, off] of [[0, 0], [2, 1], [9, 2]] as const) {
      const s = having(start("a1-boss"), block);
      const { trick, signs } = viewOf(s).ride;
      expect([trick?.n ?? 0, (signs ?? []).map((x) => x.foe)]).toEqual([off * 40, foes(s, "unpaid").slice(0, off).map((e) => e.uid)]);
      const after = ride(s);
      expect(one(after, "pay_wagon").hp).toBe(470 - off * 40);
      expect(foes(after, "unpaid").map((e) => e.uid).filter((u) => foes(s, "unpaid").some((e) => e.uid === u))).toEqual([]);
    }
  });
  it("shuts its doors as turn 1 ends and the Block stays, and plates come off its health behind that; more men come each turn, before it in the row", () => {
    let s = edit(game, start("a1-boss"), (es) => void (es.enc.enemies.at(-1)!.hp = 1000));
    const seen: number[][] = [];
    for (let i = 0; i < 4; i++) {
      s = ride(having(s, 99));
      seen.push([foes(s, "unpaid").length, one(s, "pay_wagon").block, one(s, "pay_wagon").hp]);
      expect(read(game, s).enc.enemies.at(-1)!.enemy).toBe(foe("pay_wagon"));
    }
    expect(seen).toEqual([[3, 270, 920], [4, 270, 800], [5, 270, 640], [5, 270, 440]]);
  });
  /** What stands over it, in the hits its next shot comes to. */
  const shot = (s: GameState): number => (observe(game, s).screen as unknown as { enemies: { enemy: string; intent: { parts: { part: string; perHit?: number }[] } }[] }).enemies.find((e) => e.enemy === foe("pay_wagon"))!.intent.parts.find((p) => p.part === "hit")?.perHit ?? 0;
  it("fires every turn from turn 2, harder for each plate that was off as her turn began, and that is the number over it", () => {
    for (const difficulty of ["hard", "regular"] as const) {
      const at = (plates: number) => (difficulty === "hard" ? 5 : 2) + plates * GUN[difficulty];
      // More on it than nine plates take off.
      let s = edit(game, start("a1-boss", difficulty), (es) => void (es.enc.enemies.at(-1)!.hp = 2000));
      expect(shot(s)).toBe(0);
      const seen: number[] = [];
      // Two men, then three, then four: she stops them all, and then none of them.
      for (const block of [99, 99, 99, 0]) {
        const met = having(s, block);
        const [over, men] = [shot(met), foes(met, "unpaid").length];
        seen.push(over);
        s = ride(met);
        if (block === 0) expect(met.run.hp - s.run.hp).toBe(over + men * (difficulty === "hard" ? 2 : 1));
      }
      expect(seen).toEqual([0, at(2), at(5), at(9)]);
      expect(shot(s)).toBe(at(9));
    }
  });
  it("says on Ride on how much harder that is from her next turn", () => {
    const s = having(start("a1-boss"), 9);
    expect(viewOf(s).ride.trick!.says).toBe(`Two plates come off: the Pay Wagon loses 80 health, and hits ${2 * GUN.hard} harder from your next turn.`);
  });
  it("is a plate worth more to a new player: on Regular her little Block stops a man who hits for 1", () => {
    const s = having(start("a1-boss", "regular"), 2);
    expect([one(s, "pay_wagon").hp, one(s, "unpaid").hp, viewOf(s).ride.trick?.n]).toEqual([280, 12, 140]);
  });
  it("is the end of the fight when it is down, whoever still stands; and the landing says so first", () => {
    const s = edit(game, having(start("a1-boss"), 0, 30), (es) => void (es.enc.enemies.at(-1)!.hp = 10));
    const last = foes(s, "unpaid").at(-1)!;
    const says = viewOf(s).lands.find((l) => l.foe === last.uid)!;
    expect([says.landing.endsFight, says.words.includes("goes home")]).toEqual([true, true]);
    expect(endTurn(game, s, `land:${last.uid}`).state.run.lastEncounter?.result).toBe("victory");
  });
  it("can be taken apart by its own men", () => {
    const s = edit(game, having(start("a1-boss"), 9), (es) => void (es.enc.enemies.at(-1)!.hp = 80));
    expect(viewOf(s).ride.trick).toMatchObject({ n: 80, name: "Down it goes" });
    expect(ride(s).run.lastEncounter?.result).toBe("victory");
  });
  // Regression (2026-12-23, by hand): only Ride on said what the men would tear off; LAND said nothing of those it leaves.
  it("says on LAND too what the men it leaves will tear off it, and that is what they do", () => {
    const s = having(start("a1-boss"), 9, 20);
    const [first, last] = foes(s, "unpaid").map((e) => viewOf(s).lands.find((l) => l.foe === e.uid)!);
    expect([first!, last!].map((l) => [l.landing.fells.length, l.landing.trick?.n, l.landing.trick?.name])).toEqual([[1, 40, "A plate off"], [1, 40, "A plate off"]]);
    expect(last!.words).toContain(`A plate comes off: the Pay Wagon loses 40 health, and hits ${GUN.hard} harder from your next turn.`);
    const after = endTurn(game, s, `land:${last!.foe}`).state;
    expect(one(after, "pay_wagon").hp).toBe(470 - 40 - (last!.landing.hurts[one(s, "pay_wagon").uid] ?? 0));
    const all = having(start("a1-boss"), 9, 60);
    expect(viewOf(all).lands[0]!.landing.trick).toBeUndefined();
  });
});

describe("Lord Alabaster", () => {
  /** Hands her so many tricks already done this turn: the marks are on his floor. */
  const marked = (s: GameState, n: number): GameState => edit(game, s, (es) => void ((es.enc.mech!["line"] as unknown as ReturnType<typeof lineIn>).spot.trick!.n = n));
  /** The two with the cloths gone home. */
  const alone = (s: GameState): GameState => edit(game, s, (es) => void (es.enc.enemies = es.enc.enemies.filter((e) => e.enemy === foe("lord"))));
  const marks = (s: GameState): number => viewOf(s).spot.trick!.n;
  const lord = (s: GameState) => one(s, "lord");
  const FLOOR = LORD.floor;

  it("stands there from the start, behind two with cloths, and every trick leaves a mark", () => {
    const s = plantHand(game, start("a3-boss"), ["kickflip", "brace", "kickflip"]);
    expect(read(game, s).enc.enemies.map((e) => e.enemy)).toEqual([foe("deep_attendant"), foe("deep_attendant"), foe("lord")]);
    const [kick, brace] = [inHand(game, s, "kickflip"), inHand(game, s, "brace")];
    const one_ = play(game, s, kick[0]!).state;
    const plain = play(game, one_, brace[0]!).state;
    expect([marks(s), marks(one_), marks(plain), marks(play(game, plain, kick[1]!).state)]).toEqual([0, 1, 1, 2]);
  });
  it("has each mark cost them both as her turn ends, less what the cloths rub out, and her Block stops none of it; the button says so first", () => {
    const s = marked(having(start("a3-boss"), 500), 6);
    const says = viewOf(s).ride.trick!;
    expect([says.n, says.says]).toEqual([4, "4 marks on his floor: you lose 4 health, and he loses 320."]);
    const after = ride(s);
    expect([s.run.hp - after.run.hp, lord(after).hp, marks(after)]).toEqual([4, FLOOR[0] - 320, 4]);
  });
  // Regression (2026-12-24, somebody who added up nineteen turns): one mark lay there, a mark costs her 1 each turn, and nothing was taken, since each
  // Attendant rubs one out first: the sign says what is left to pay for, and that is what the turn then takes.
  it("has its sign say what the marks will cost her once they have been rubbed out, nothing among it", () => {
    for (let n = 0; n <= 5; n++) {
      const s = marked(having(start("a3-boss"), 500), n), trick = viewOf(s).spot.trick!, cost = trick.sign.marks.find((m) => m.does === "costs")?.n, takes = s.run.hp - ride(s).run.hp;
      expect(cost, `${n} marks`).toBe(n === 0 ? undefined : takes === 0 ? "0" : `\u2212${takes}`);
      expect(trick.note?.includes("rub") ?? false, `${n} marks`).toBe(n > 0);
    }
  });
  // Regression (2026-12-24, a player): "Call an Attendant: no Gallery Attendants arrive and 7 damage."
  it("says nothing of a call that nobody answers, while both of them stand, and says who comes once one is down", () => {
    const s = start("a3-boss"), says = (x: GameState) => (observe(game, x).screen as Extract<ReturnType<typeof observe>["screen"], { view: "encounter" }>).enemies.find((e) => e.enemy === foe("lord"))!.intent!.text;
    const one_ = edit(game, s, (es) => void es.enc.enemies.shift());
    expect([says(s), says(one_)]).toEqual(["Call an Attendant: 7 damage", "Call an Attendant: 1 Gallery Attendant arrives and 7 damage"]);
  });
  it("counts every mark once those with the cloths are down, and says it of the landing that fells them", () => {
    const s = marked(having(start("a3-boss"), 500, 900), 10);
    const first = foes(s, "deep_attendant")[0]!;
    const land = viewOf(s).lands.find((l) => l.foe === first.uid)!;
    expect(land.landing.fells).toHaveLength(2);
    expect(land.landing.trick!.n).toBe(10);
    const after = endTurn(game, s, land.payload.replace("endTurn:", "")).state;
    expect(s.run.hp - after.run.hp).toBe(10);
  });
  it("can't be landed on till the floor has the marks it wants, and says how many more", () => {
    const at = (n: number) => marked(having(start("a3-boss"), 500, 900), n);
    const reached = (n: number): boolean => viewOf(at(n)).lands.some((l) => l.foe === lord(at(n)).uid);
    expect([0, LORD.wants.hard - 1, LORD.wants.hard].map(reached)).toEqual([false, false, true]);
    const short = step(game, at(LORD.wants.hard - 1), { t: "endTurn", payload: `land:${lord(at(0)).uid}` });
    expect(short.ok ? "" : JSON.stringify(short.rejected)).toContain("1 more mark and you can land on him");
  });
  it("gets up on a new floor when he falls, however big the landing: the marks are paid for and gone, and no landing keeps him down", () => {
    const s = marked(having(alone(start("a3-boss")), 500, 99_999), 7);
    const land = viewOf(s).lands[0]!;
    expect([land.landing.endsFight, land.landing.up]).toEqual([false, [lord(s).uid]]);
    expect(land.words).toContain("7 marks on his floor: you lose 7 health. Then he has them filled in.");
    const after = endTurn(game, s, `land:${lord(s).uid}`).state;
    expect([s.run.hp - after.run.hp, lord(after).hp, marks(after)]).toEqual([7, FLOOR[1], 0]);
  });
  it("is down for good the third time, on her third turn at the soonest: a mark costs her what his floor says, and nothing as he goes", () => {
    let s = alone(start("a3-boss"));
    const turns: number[] = [];
    const paid: number[] = [];
    while (s.screen.screen === "encounter") {
      turns.push(read(game, s).enc.turn);
      s = marked(having(alone(s), 500, 99_999), 9);
      const hp = s.run.hp;
      s = endTurn(game, s, `land:${lord(s).uid}`).state;
      paid.push(hp - s.run.hp);
    }
    expect([turns, paid, s.run.lastEncounter?.result]).toEqual([[1, 2, 3], [9 * LORD.her.hard[0], 9 * LORD.her.hard[1], 0], "victory"]);
  });
  it("can fall to the marks alone, and they cost her too", () => {
    const s = marked(having(alone(start("a3-boss")), 500), 50);
    const after = ride(edit(game, s, (es) => void (es.run.hp = 90)));
    expect([lord(after).hp, marks(after), 90 - after.run.hp]).toEqual([FLOOR[1], 0, 50]);
  });
  it("says that he goes down where a landing on another carries on to him and the marks do the rest", () => {
    const met = marked(having(start("a3-boss"), 500, 900), 7);
    const cloths = foes(met, "deep_attendant");
    const s = edit(game, met, (es) => void (es.enc.enemies.find((e) => e.enemy === foe("lord"))!.hp = 7 * LORD.him.hard + 50));
    const land = viewOf(s).lands.find((l) => l.foe === cloths[0]!.uid)!;
    expect(land.landing.fells).toEqual(cloths.map((e) => e.uid));
    expect(land.landing.hurts[lord(s).uid]).toBeGreaterThan(50);
    expect(land.landing.trick!.says).toBe("7 marks on his floor: you lose 7 health, and he goes down. Then he has them filled in.");
    expect(lord(endTurn(game, s, `land:${cloths[0]!.uid}`).state).hp).toBe(FLOOR[1]);
  });
  // Regression (2026-12-23, by hand): LAND said "he goes down" and "Lord Alabaster stands at 270" in one breath.
  it("says once where a landing and the marks after it leave him, and that is where he then stands", () => {
    const s = marked(having(alone(start("a3-boss")), 500, 330), 4);
    for (const hp of [FLOOR[0], 330 + 4 * LORD.him.hard + 50]) {
      const at = edit(game, s, (es) => void (es.enc.enemies[0]!.hp = hp));
      const { words, payload } = viewOf(at).lands[0]!;
      const after = lord(endTurn(game, at, payload.replace("endTurn:", "")).state).hp;
      const left = hp - 330 - 4 * LORD.him.hard;
      expect([after, /stands at (\d+)/.exec(words)?.[1] ?? null, words.includes("he goes down")]).toEqual(left > 0 ? [left, String(left), false] : [FLOOR[1], null, true]);
    }
  });
  // Regression (2026-12-24, a player with the Double Set): he fell, her turn went on and he stood there at once, but no
  // landing could reach him and nothing said why; the tricks she did then cost her health as the turn ended, and him none.
  it("stands on his next floor from the moment he falls, though her turn goes on: the old marks are paid for, and new ones count on it", () => {
    const s0 = plantHand(game, fightOf(game, fight("a3-boss"), ["kickflip", "kickflip", ...Array.from({ length: 10 }, () => "brace")], { hp: 90, difficulty: "hard", parts: ["double_set"] }), ["kickflip", "brace", "brace"]);
    const s = marked(having(alone(s0), 500, 99_999), 9);
    const land = viewOf(s).lands[0]!;
    expect([land.goesOn, land.words.includes("9 marks on his floor: you lose 9 health. Then he has them filled in.")]).toEqual([true, true]);
    const on = endTurn(game, s, land.payload.replace("endTurn:", "")).state;
    expect([s.run.hp - on.run.hp, lord(on).hp, marks(on), read(game, on).enc.turn]).toEqual([9, FLOOR[1], 0, 1]);
    // The badge on his plate counts the floors his words do (2026-12-24, a player: it said 2 while they said one more).
    expect([s0, on].map((x) => [viewOf(x).management.getsUp.find((f) => f.uid === lord(x).uid)?.times, viewOf(x).unreached[0]?.name])).toEqual([[2, "Not on a Clean Floor"], [1, "Not on a Clean Floor"]]);
    // The page has the reason where LAND would stand, and a trick is a mark on the new floor.
    const kicked = play(game, on, inHand(game, on, "kickflip")[0]!).state;
    expect([marks(kicked), viewOf(kicked).lands]).toEqual([1, []]);
    expect(viewOf(kicked).unreached).toMatchObject([{ foe: lord(on).uid, name: "Not on a Clean Floor", n: LORD.wants.hard - 1 }]);
    // With the marks it wants he can be landed on again this same turn, or left to them: they cost them both.
    const again = marked(having(kicked, 500, 99_999), LORD.wants.hard);
    expect(viewOf(again).lands.map((l) => l.foe)).toEqual([lord(again).uid]);
    const after = ride(again);
    expect([again.run.hp - after.run.hp, lord(after).hp, marks(after)]).toEqual([LORD.wants.hard, FLOOR[1] - LORD.wants.hard * LORD.him.hard, LORD.wants.hard]);
  });
  it("goes down for good to the marks on his last floor, and they cost her nothing: the ride says which it will be", () => {
    const on = (floor: number): GameState => edit(game, marked(having(alone(start("a3-boss")), 500), 50), (es) => void ((es.enc.mech!["line"] as unknown as ReturnType<typeof lineIn>).spot.trick!.on = [floor]));
    expect([0, 2].map((floor) => viewOf(on(floor)).ride.trick!.says)).toEqual(["50 marks on his floor: you lose 50 health, and he goes down. Then he has them filled in.", "50 marks on his floor, and he goes down for good."]);
    const s = on(2);
    const after = ride(s);
    expect([after.run.lastEncounter?.result, after.run.hp]).toEqual(["victory", s.run.hp]);
  });
});

describe("Lord Alabaster, The Collection", () => {
  /** What Block can stop of a piece, what gets past it, and his own hit. */
  const [PAST, PIECE, OWN] = [COLLECTION.past.hard, COLLECTION.piece.hard - COLLECTION.past.hard, COLLECTION.own.hard];
  const lord = (s: GameState) => one(s, "lord_collection");
  /** What stands over his head: hits, and what each is for. */
  const shows = (s: GameState): readonly number[] => {
    const { screen } = observe(game, s);
    const intent = screen.view === "encounter" ? screen.enemies[0]!.intent : null;
    return (intent?.parts ?? []).flatMap((p) => (p.part === "hit" ? [p.hits, p.perHit] : []));
  };
  const pieces = (s: GameState): readonly number[] => viewOf(s).spot.trick!.on;
  /** What stands on him of getting up. */
  const lordSays = (s: GameState): string | undefined => {
    const { screen } = observe(game, s);
    return screen.view === "encounter" ? screen.enemies[0]!.traits?.find((t) => t.id === "hang_it_again")?.says : undefined;
  };
  const played = (s: GameState, ...keys: readonly string[]): GameState => keys.reduce((at, k) => play(game, at, inHand(game, at, k)[0]!).state, s);
  const dealt = (...keys: readonly string[]): GameState => plantHand(game, fightOf(game, fight("a3-collection"), [...keys, ...Array.from({ length: 10 }, () => "brace")], { hp: 200, difficulty: "hard" }), [...keys]);

  it("stands alone under four pieces, and does nothing on her first turn but what she brings down herself", () => {
    const s = dealt("kickflip", "ollie", "smith");
    expect([read(game, s).enc.enemies.map((e) => e.enemy), pieces(s), shows(s), viewOf(s).ride.trick]).toEqual([[foe("lord_collection")], [0, 0, 0, 0], [0, 0], undefined]);
    // A card with no symbol brings nothing down; one with two kinds brings two.
    expect([shows(played(s, "ollie")), shows(played(s, "kickflip")), shows(played(s, "kickflip", "smith"))]).toEqual([[0, 0], [1, PIECE], [1, 3 * PIECE]]);
    const quiet = ride(having(s, 0));
    expect([quiet.run.hp, shows(quiet)]).toEqual([s.run.hp, [1, OWN]]);
  });
  it("drops each piece as her turn ends, landed or ridden, for what the buttons say, less her Block; and once only", () => {
    const s = having(played(dealt("kickflip", "smith"), "kickflip", "smith"), 30);
    const says = "Three pieces fall on you: 15 health of it goes past your Block.";
    const land = viewOf(s).lands[0]!;
    expect([viewOf(s).ride.trick!.says, land.landing.trick!.says, land.words.includes(says)]).toEqual([says, says, true]);
    const landed = endTurn(game, s, land.payload.replace("endTurn:", "")).state;
    const block = read(game, s).enc.player.block;
    expect([s.run.hp - landed.run.hp, pieces(landed), shows(landed)]).toEqual([3 * PIECE - block + 3 * PAST, [2, 2, 0, 2], [1, OWN]]);
    const ridden = ride(having(s, 3 * PIECE));
    expect([s.run.hp - ridden.run.hp, pieces(ridden)]).toEqual([3 * PAST, [2, 2, 0, 2]]);
    const again = plantHand(game, landed, ["kickflip"]);
    expect(shows(played(again, "kickflip"))).toEqual([1, OWN]);
  });
  it("has them over her still where he loses his turn, says nothing of them on the ride that does it, and drops them the turn after", () => {
    const s = edit(game, played(dealt("kickflip", "chicken"), "kickflip", "chicken"), (es) => void ((es.enc.mech!["line"] as unknown as ReturnType<typeof lineIn>).grip = 9));
    expect([viewOf(s).ride.trick, viewOf(s).lands[0]!.landing.trick!.says]).toEqual([undefined, "Two pieces fall on you: 10 health of it goes past your Block."]);
    const on = ride(s);
    expect([on.run.hp === s.run.hp, pieces(on), shows(on)]).toEqual([true, [0, 0, 1, 1], [1, 2 * PIECE + OWN]]);
    // The same card on the line would have him lose the next one too, so she lands.
    const land = viewOf(on).lands[0]!, after = endTurn(game, on, land.payload.replace("endTurn:", "")).state;
    expect([land.landing.trick!.says, pieces(after)]).toEqual(["Two pieces fall on you: 10 health of it goes past your Block.", [0, 0, 2, 2]]);
  });
  it("counts a kind double from the turn after its piece fell, on a line she rode with too, and no other kind", () => {
    const lands = (s: GameState): number => viewOf(s).lands[0]!.landing.trickPoints;
    const [kick, heel, grind] = ["kickflip", "heelflip", "five_o"].map((k) => lands(played(dealt(k), k)));
    const next = plantHand(game, ride(having(played(dealt("kickflip", "heelflip", "five_o"), "kickflip"), 200)), ["heelflip", "five_o"]);
    expect([lands(next), lands(played(next, "heelflip")), lands(played(next, "five_o"))]).toEqual([2 * kick!, 2 * kick! + 2 * heel!, 2 * kick! + grind!]);
  });
  it("gets up once when he falls: what stands in the pool goes back up, what she had brought loose still comes down, and LAND says all of it; and the second time he is down for good", () => {
    const first = ride(having(played(dealt("smith", "kickflip"), "smith"), 200));
    const s = edit(game, having(played(plantHand(game, first, ["kickflip"]), "kickflip"), 0), (es) => void (es.enc.enemies[0]!.hp = 1));
    expect([pieces(s), shows(s)]).toEqual([[2, 2, 0, 1], [1, OWN + PIECE]]);
    const land = viewOf(s).lands[0]!, up = COLLECTION.hp[1].toLocaleString("en-US");
    const words = "What stood in the pool goes back up. A piece falls on you: 5 health of it goes past your Block.";
    expect([land.landing.endsFight, land.landing.trick!.says, land.words.includes(words), lordSays(s)?.includes(up)]).toEqual([false, words, true, true]);
    // It is hers from then on, as it always was; the other two have to be brought down once more.
    const after = endTurn(game, s, land.payload.replace("endTurn:", "")).state;
    expect([s.run.hp - after.run.hp, lord(after).hp, lord(after).maxHp, pieces(after), shows(after), lordSays(after)]).toEqual([OWN + PIECE - read(game, s).enc.player.block + PAST, COLLECTION.hp[1], COLLECTION.hp[1], [0, 0, 0, 2], [1, OWN], undefined]);
    // Her Block stops the rest of it like any other hit.
    const held = having(s, OWN + PIECE);
    expect(endTurn(game, held, land.payload.replace("endTurn:", "")).state.run.hp).toBe(held.run.hp - PAST);
    const again = played(plantHand(game, after, ["smith"]), "smith");
    expect([pieces(again), viewOf(again).lands[0]!.landing.trickPoints]).toEqual([[1, 1, 0, 2], viewOf(played(dealt("smith"), "smith")).lands[0]!.landing.trickPoints]);
    const last = edit(game, again, (es) => void (es.enc.enemies[0]!.hp = 1)), ends = viewOf(last).lands[0]!;
    expect([ends.landing.endsFight, ends.landing.trick]).toEqual([true, undefined]);
    const won = endTurn(game, last, ends.payload.replace("endTurn:", "")).state;
    expect([won.run.lastEncounter?.result, won.run.hp]).toEqual(["victory", last.run.hp]);
  });
  // Regression (played, 2026-12-25): with Double Set her turn went on after it, LAND said 0, and nothing said what he would hit her for before he stood.
  it("says on LAND what he hits her for at the end of the turn where hers goes on after he falls, and that is what he does", () => {
    const first = ride(having(dealt("kickflip"), 200)), parts = (es: { run: { relics: unknown[] } }): void => void es.run.relics.push("double_set");
    const s = edit(game, having(played(plantHand(game, first, ["kickflip"]), "kickflip"), 0), (es) => { parts(es); es.enc.enemies[0]!.hp = 1; es.enc.player.block = 0; });
    const land = viewOf(s).lands[0]!, up = endTurn(game, s, land.payload.replace("endTurn:", "")).state;
    expect([land.landing.trick?.then, up.run.hp, lord(up).hp]).toEqual([`he hits you for ${OWN + PIECE}, and ${PAST} more get past your Block`, s.run.hp, COLLECTION.hp[1]]);
    expect(up.run.hp - ride(up).run.hp).toBe(OWN + PIECE + PAST);
    // The second time he stays down, and there is nothing to say.
    const last = edit(game, played(plantHand(game, ride(having(up, 200)), ["kickflip"]), "kickflip"), (es) => void (es.enc.enemies[0]!.hp = 1));
    expect(viewOf(last).lands[0]!.landing.trick).toBeUndefined();
  });
  it("costs her only what she brought loose herself when he falls on turn 1, for he has no blow of his own yet", () => {
    const s = edit(game, having(played(dealt("kickflip"), "kickflip"), 0), (es) => void (es.enc.enemies[0]!.hp = 1));
    const after = endTurn(game, s, viewOf(s).lands[0]!.payload.replace("endTurn:", "")).state;
    expect([s.run.hp - after.run.hp, lord(after).hp, pieces(after)]).toEqual([PIECE - read(game, s).enc.player.block + PAST, COLLECTION.hp[1], [0, 0, 0, 2]]);
  });
  it("has 5 of each piece past any Block, once for each kind, and a second trick of a kind brings nothing", () => {
    const lost = (...keys: readonly string[]): number => {
      const s = having(played(dealt(...keys), ...keys), 500);
      return s.run.hp - ride(s).run.hp;
    };
    expect([lost("five_o"), lost("five_o", "fifty_fifty"), lost("smith", "kickflip", "tail_grab")]).toEqual([5, 5, 20]);
    expect(shows(played(dealt("smith", "kickflip", "tail_grab"), "smith", "kickflip", "tail_grab"))).toEqual([1, 60]);
  });
  it("is half as heavy on Regular", () => {
    const s = plantHand(game, fightOf(game, fight("a3-collection"), ["kickflip", ...Array.from({ length: 10 }, () => "brace")], { hp: 90, difficulty: "regular" }), ["kickflip"]);
    expect([lord(s).hp, shows(played(s, "kickflip")), shows(ride(s))]).toEqual([COLLECTION.hp[0] * 0.65, [1, COLLECTION.piece.regular - COLLECTION.past.regular], [1, COLLECTION.own.regular]]);
  });
});

describe("Suet the Cook", () => {
  const cook = (s: GameState) => one(s, "cook");
  const heat = (s: GameState) => viewOf(s).spot.trick!.chalked[0] ?? null;
  /** His move as his sign has it. */
  const blowsShown = (s: GameState) => {
    const his = (observe(game, s).screen as unknown as { enemies: { enemy: string; intent: { name: string; parts: { part: string; hits?: number; perHit?: number }[] } }[] }).enemies.filter((e) => e.enemy === foe("cook"));
    return his.map(({ intent }) => ({ name: intent.name, ...(intent.parts.find((p) => p.part === "hit") as { hits: number; perHit: number }) }));
  };
  /** Her landing's blows on them, as they came. */
  const blowsOn = (log: unknown): { uid: number; n: number }[] => (Array.isArray(log) ? log : []).flatMap((x: { children?: unknown; e?: string; target?: { unit: string; uid?: number }; amount?: number }) => (x.children !== undefined ? blowsOn(x.children) : x.e === "hit" && x.target!.unit === "enemy" ? [{ uid: x.target!.uid!, n: x.amount! }] : []));
  /** As many of his pots tipped, one a turn, each by a landing of just its heat. */
  const tipped = (s0: GameState, times: number): GameState => {
    let s = s0;
    for (let i = 0; i < times; i++) s = endTurn(game, having(s, 200, heat(s)!), "thing").state;
    return s;
  };
  it("can't be landed on past a pot, and the pot takes a landing of its heat and no less: over it goes, on each of them and a little on her", () => {
    const s = start("a2-boss");
    expect(heat(s)).toBe(150);
    expect(viewOf(having(s, 0, 149)).thing).toBeNull();
    expect(viewOf(having(s, 0, 149)).lands.map((l) => l.foe)).toEqual(foes(s, "brute").map((e) => e.uid));
    const full = having(s, 200, 369);
    expect([viewOf(full).thing!.each, viewOf(full).thing!.words.includes("It splashes: you lose 1 health.")]).toEqual([150, true]);
    // Regression (2026-12-23, a person on Hard): "= 1580. ×1.6: 2528. The pot's 150 on each: 379200": what the landing came to was multiplied by the heat.
    expect(viewOf(full).thing!.words).toMatch(/The pot's 150 on each\. /);
    expect(viewOf(full).thing!.words.match(/\d+/g)!.map(Number).filter((n) => n > 369)).toEqual([]);
    const after = endTurn(game, full, "thing").state;
    expect([cook(after).hp, after.run.hp]).toEqual([cook(s).hp - 150, 90 - 1]);
  });
  it("has the next pot brought as her turn ends, hotter, by a Greedygut who stands before him and hits her as he comes", () => {
    const s = having(start("a2-boss"), 0, 150);
    const after = endTurn(game, s, "thing").state;
    expect([heat(after), read(game, after).enc.enemies.map((e) => e.enemy)]).toEqual([POT.heat[1] + POT.more[1], [foe("brute"), foe("cook")]]);
    // The splash, whoever brings it, and Suet's own cleaver, less the Block she had: the two who stood there are gone.
    expect(after.run.hp).toBe(90 - 1 - (POT.swing[1] + Math.round(4 * LEVEL[2].boss.hit) - viewOf(s).closing.next));
  });
  it("comes down on Suet behind it as well, and says so before it does: whom it fells, and that it ends the fight", () => {
    const s = edit(game, having(start("a2-boss"), 200, 200), (es) => {
      es.enc.enemies.find((e) => e.enemy === foe("cook"))!.hp = heat(start("a2-boss"))!;
      (es.enc.mech!["line"] as unknown as ReturnType<typeof lineIn>).held = 9;
    });
    const { landing, words } = viewOf(s).thing!;
    expect([landing.fells, landing.endsFight, landing.heldLands]).toEqual([[...foes(s, "brute"), cook(s)].map((e) => e.uid), true, 0]);
    expect(words).toContain("Suet the Cook");
    expect(endTurn(game, s, "thing").state.run.lastEncounter?.result).toBe("victory");
  });
  it("goes on into each next pot a landing has the heat for, and what isn't enough for the next is lost: the button says all of it, and it is what happens", () => {
    const [one_, two, three, four] = [150, 370, 660, 1020];
    for (const [points, pots, falls] of [[two - 1, 1, one_], [two, 2, two], [400, 2, two], [four - 1, 3, three], [four, 4, four]] as const) {
      const s = having(start("a2-boss"), 200, points), thing = viewOf(s).thing!, after = endTurn(game, s, "thing").state;
      expect([thing.each, thing.landing.hurts[cook(s).uid]], `${points}`).toEqual([falls, falls]);
      expect([cook(s).hp - cook(after).hp, 90 - after.run.hp, heat(after)], `${points}`).toEqual([falls, Math.floor(falls / 100), pots === 4 ? null : POT.heat[1] + pots * POT.more[1]]);
    }
  });
  it("goes on into him with what is over after the last, and into nobody else: a row of pots and 1,690 is the end of him, for nothing", () => {
    const with1300 = having(start("a2-boss"), 200, 1300), { landing, words } = viewOf(with1300).thing!, after = endTurn(game, with1300, "thing");
    expect([landing.deals, landing.hurts[cook(with1300).uid], words.includes("Four go over, and 280 goes on into him. Now he swings his cleaver twice")]).toEqual([1020, 1300, true]);
    expect([cook(after.state).hp, 90 - after.state.run.hp, heat(after.state)]).toEqual([cook(with1300).maxHp - 1300, 10, null]);
    expect(cook(with1300).maxHp - 1300).toBe(390);
    // Of the two before him each has at the most what the pots held, and the last blow of all is his.
    const on = blowsOn(after.events), last_ = on.at(-1)!;
    expect([last_.uid, last_.n, Math.max(...foes(with1300, "brute").map((e) => on.filter((x) => x.uid === (e.uid as number)).reduce((n, x) => n + x.n, 0))) <= 1020]).toEqual([cook(with1300).uid, 280, true]);
    const last = tipped(start("a2-boss"), 3), over = having(last, 200, heat(last)! + 240);
    expect(viewOf(over).thing!.words).toContain("Over it goes, and 240 goes on into him.");
    const all = having(start("a2-boss"), 0, 1690), end = viewOf(all).thing!;
    expect([end.landing.endsFight, end.landing.fells.length, end.costs]).toEqual([true, 3, undefined]);
    const won = endTurn(game, all, "thing").state;
    expect([won.run.lastEncounter?.result, viewOf(having(start("a2-boss"), 0, 1689)).thing!.landing.endsFight]).toEqual(["victory", false]);
  });
  it("dips whoever rides on under it, past her Block: RIDE ON says what that is, and it is what she loses", () => {
    const trick = (s: GameState) => viewOf(s).ride.trick, tooLittle = (s: GameState): GameState => having(s, 400);
    const under = (hot: number, s = start("a2-boss")): GameState => edit(game, tooLittle(s), (es) => void ((es.enc.mech!["line"] as unknown as ReturnType<typeof lineIn>).spot.trick!.n = hot));
    for (const [hot, dip] of [[150, 7], [220, 11], [290, 14], [360, 18], [385, 19]] as const) {
      const s = under(hot), after = ride(s);
      expect([trick(s)?.says, viewOf(s).ride.takes, 90 - after.run.hp], `${hot}`).toEqual([`He dips you in the pot: you lose ${dip} health.`, dip, dip]);
      expect(heat(after)).toBe(hot + POT.grows[1]);
    }
    const regular = under(150, start("a2-boss", "regular"));
    expect(90 - ride(regular).run.hp).toBe(3);
    // One who has lost his turn dips nobody, nor does he once a pot has gone over that turn, or the last of them.
    const still = edit(game, under(150), (es) => void (es.enc.enemies.find((e) => e.enemy === foe("cook"))!.intent!.hesitate = true));
    expect([trick(still), ride(still).run.hp]).toEqual([undefined, 90]);
    const gone = edit(game, tooLittle(start("a2-boss")), (es) => {
      const { trick: now } = (es.enc.mech!["line"] as unknown as ReturnType<typeof lineIn>).spot;
      Object.assign(now!, { n: 0, on: [1, 1, 0] });
    });
    expect(viewOf(gone).ride.words).not.toContain("dips");
    const open = having(tipped(start("a2-boss"), 4), 400);
    expect([trick(open), ride(open).run.hp]).toEqual([undefined, open.run.hp]);
  });
  it("has no turn of his own for it: he swings and he grabs, and what stands on him says what the pot is for", () => {
    let s = start("a2-boss");
    const his: string[] = [];
    for (let i = 0; i < 6; i++) {
      his.push(blowsShown(s)[0]!.name);
      s = edit(game, ride(having(s, 400)), (es) => void (es.run.hp = 90));
    }
    expect(his).toEqual(["Cleaver", "Grab for the Pot", "Cleaver", "Grab for the Pot", "Cleaver", "Grab for the Pot"]);
  });
  it("leaves him nothing to cook: from then on he swings his cleaver every turn, twice, and harder each time, as his sign has it", () => {
    let s = endTurn(game, having(start("a2-boss"), 200, 1020), "thing").state, says = 0;
    const hits: number[] = [];
    for (let i = 0; i < 3; i++) {
      const [blow] = blowsShown(s);
      expect([blow!.name, blow!.hits]).toEqual(["Cleaver", 2]);
      // Regression (2026-12-24): the sign for what it will be the next time went as the last pot did, since the place has him swing out of his own order.
      if (i > 0) expect(says).toBe(blow!.perHit);
      says = viewOf(s).grows.find((g) => g.uid === cook(s).uid)!.to;
      const next = ride(having(s, 0));
      expect(s.run.hp - next.run.hp).toBe(2 * blow!.perHit);
      hits.push(blow!.perHit);
      s = edit(game, next, (es) => void (es.run.hp = 90));
    }
    expect([hits[1]! > hits[0]!, hits[2]! > hits[1]!]).toEqual([true, true]);
  });
  it("gets hotter for each turn she leaves it", () => {
    expect(heat(ride(having(start("a2-boss"), 99)))).toBe(POT.heat[1] + POT.grows[1]);
  });
  it("lets go of her when it goes over, whoever had hold of her", () => {
    const held = ride(having(start("a2-boss"), 200));
    expect(viewOf(held).marks.grabbedBy).not.toBeNull();
    const now = POT.heat[1] + POT.grows[1];
    const s = having(held, 200, now);
    expect(viewOf(s).thing?.each).toBe(now);
    expect(foes(endTurn(game, s, "thing").state, "cook")).toHaveLength(1);
  });
  // Regression (2026-12-24, two players): somebody had hold of her, and three places on the page said that she could land on nobody but him, while
  // the pot's LAND stood there, worked, and got her loose.
  it("is named with whoever has hold of her where it is said what she can land on, and alone where that is Suet, whom no landing reaches", () => {
    const held = having(ride(having(start("a2-boss"), 200)), 200, 10), by = viewOf(held).marks.grabbedBy!, says = (s: GameState): readonly string[] => viewOf(s).unreached.map((x) => `${x.name}: ${x.says}`);
    expect(viewOf(held).marks.heldTo).toEqual({ him: true, thing: "the pot" });
    expect(says(held).filter((x) => x.includes("Grabbed"))).toEqual([expect.stringMatching(/^Greedygut (\d) has you Grabbed: You can land only on Greedygut \1 or the pot\.$/)]);
    const his = edit(game, held, (es) => void ((es.enc.mech!["line"] as unknown as ReturnType<typeof lineIn>).grabbedBy = cook(held).uid as number));
    expect(by).not.toBe(cook(held).uid);
    expect([viewOf(his).marks.heldTo, viewOf(his).lands]).toEqual([{ him: false, thing: "the pot" }, []]);
    for (const x of says(his).filter((y) => y.includes("Grabbed"))) expect(x).toBe("Suet the Cook has you Grabbed: You can land only on the pot.");
  });
  // Regression (2026-12-24): a line of 8,091 on four pots of 1,045 was told as 1,045, and nowhere what she had made.
  it("says what the line came to as well as what the pots give of it, and that also while nobody and nothing takes a landing", () => {
    const s = having(start("a2-boss"), 200, 1500), { landing } = viewOf(s).thing!;
    expect([landing.comes, landing.deals, viewOf(s).comes!.deals]).toEqual([1500, 1020, 1500]);
    const blood = edit(game, having(start("a2-boss"), 200, 90), (es) => {
      debtIn(game, es.state).blessings.push({ id: "bloodIn", god: blessingDef("bloodIn").god, act: 1, debt: 1 });
      (es.enc.mech!["line"] as unknown as ReturnType<typeof lineIn>).grabbedBy = cook(s).uid as number;
    });
    expect([viewOf(blood).lands, viewOf(blood).thing, viewOf(blood).wants, viewOf(blood).comes!.deals]).toEqual([[], null, 150, 120]);
  });
  it("goes over first and reaches him behind it: a heat he can't stand ends the fight, and the button says so", () => {
    const well = having(start("a2-boss"), 0, 150);
    expect(viewOf(well).thing!.landing.endsFight).toBe(false);
    const s = edit(game, well, (es) => void (es.enc.enemies.find((e) => e.enemy === foe("cook"))!.hp = 150));
    expect(viewOf(s).thing!.landing.endsFight).toBe(true);
    expect(endTurn(game, s, "thing").state.run.lastEncounter?.result).toBe("victory");
  });
  it("cooks four and no more: after the last he stands in the open", () => {
    const s = tipped(start("a2-boss"), 4);
    expect(heat(s)).toBeNull();
    expect(viewOf(having(s, 0, 10)).lands.map((l) => l.foe)).toContain(cook(s).uid);
  });
});

describe("the Prizefighter", () => {
  const he = (s: GameState) => one(s, "prizefighter");
  /** His blow as his sign has it. */
  const shown = (s: GameState): number => read(game, s).enc.enemies.length === 0 ? 0 : (observe(game, s).screen as unknown as { enemies: { intent: { parts: { part: string; perHit?: number }[] } }[] }).enemies[0]!.intent.parts.find((p) => p.part === "hit")!.perHit!;
  const land = (s: GameState) => viewOf(s).lands[0]!;
  const landed = (s: GameState): GameState => endTurn(game, s, `land:${he(s).uid}`).state;

  it("hits her once as her turn ends, for more by what she has taken off him and what waits in her line: over his head, on LAND and as it comes it is one number", () => {
    for (const [d, difficulty] of [[0, "regular"], [1, "hard"]] as const) {
      let s = start("a2-ring", difficulty), off = 0;
      expect(shown(s)).toBe(PUNCH.whole[d]);
      for (const points of [PUNCH.each[d] - 1, 1, 170, 900]) {
        off += points;
        const before = edit(game, having(s, 0, points), (es) => void (es.enc.player.block = 0));
        const comes = PUNCH.whole[d] + Math.floor(off / PUNCH.each[d]);
        expect([shown(before), land(before).landing.trick?.mark], `${difficulty}, ${points}`).toEqual([comes, { does: "harder", n: `${comes}`, most: true }]);
        const after = landed(before);
        expect([he(after).maxHp - he(after).hp, before.run.hp - after.run.hp, shown(after)], `${difficulty}, ${points}`).toEqual([off, comes, comes]);
        s = edit(game, after, (es) => void (es.run.hp = 90));
      }
    }
  });
  // Half the strong decks gathered behind their Block and had him down with one landing: his blow had never grown (2026-12-24).
  it("hits her for what waits as well when she rides on with it, and for all of him where it would fell him", () => {
    const hurt = edit(game, start("a2-ring"), (es) => void (es.enc.enemies[0]!.hp -= 10 * PUNCH.each[1]));
    for (const [waiting, comes] of [[0, PUNCH.whole[1] + 10], [5 * PUNCH.each[1], PUNCH.whole[1] + 15], [9000, PUNCH.whole[1] + Math.floor(he(hurt).maxHp / PUNCH.each[1])]] as const) {
      const s = having(hurt, 0, waiting);
      expect([shown(s), hitsOn(s).at(-1)], `${waiting} waiting`).toEqual([comes, comes]);
    }
  });
  // Regression (2026-12-24, somebody new): he stood hunched over with his fists at his knees under a 39, for only what he had lost made him stand up.
  it("stands by the number over his head, whatever that is made of, and shows how hurt he is beside that", () => {
    const stood = (s: GameState) => viewOf(s).spot.trick!.things, most = he(start("a2-ring")).maxHp;
    const whole = start("a2-ring"), hurt = edit(game, whole, (es) => void (es.enc.enemies[0]!.hp -= most / 2));
    expect(stood(whole)).toEqual({ fists: 0, hurt: 0 });
    expect(stood(hurt)["hurt"]).toBe(0.5);
    expect(stood(hurt)["fists"]).toBeCloseTo(0.5, 1);
    // What waits lifts his fists and leaves no mark on him; all of him waiting is the most he can hit for.
    expect(stood(having(whole, 0, most / 2))).toEqual({ fists: stood(hurt)["fists"], hurt: 0 });
    expect(stood(having(hurt, 0, 9000))).toEqual({ fists: 1, hurt: 0.5 });
    // Whatever halves his blow has them come down.
    const softer = edit(game, plantHand(game, fightOf(game, fight("a2-ring"), ["hush_money", ...Array.from({ length: 11 }, () => "brace")], { hp: 90, difficulty: "hard" }), ["hush_money"]), (es) => void ((es.enc.enemies[0]!.hp -= most / 2), (es.run.gold = 50)));
    const after = play(game, softer, inHand(game, softer, "hush_money")[0]!).state;
    expect([shown(after) < shown(softer), stood(after)["fists"]! < stood(softer)["fists"]!]).toEqual([true, true]);
  });
  it("says his rule on himself, with what it counts now", () => {
    const says = (s: GameState): string | undefined => (observe(game, s).screen as unknown as { enemies: { traits?: { says: string }[] }[] }).enemies[0]!.traits?.map((t) => t.says).join(" ");
    const s = edit(game, start("a2-ring"), (es) => void (es.enc.enemies[0]!.hp -= 300));
    expect(says(start("a2-ring"))).toBe(`${PUNCH.whole[1]}, and 1 more for each ${PUNCH.each[1]} you have landed on him or have waiting to land.`);
    expect(says(having(s, 0, 100))).toBe(`${PUNCH.whole[1]}, and 1 more for each ${PUNCH.each[1]} you have landed on him or have waiting to land, 400 so far.`);
  });
  it("gives nothing back for the landing that brings him down, and says so", () => {
    const s = edit(game, having(start("a2-ring"), 0, 5000), (es) => void (es.enc.player.block = 0));
    expect([land(s).landing.endsFight, land(s).landing.trick?.mark]).toEqual([true, undefined]);
    const won = landed(s);
    expect([won.run.lastEncounter?.result, won.run.hp]).toEqual(["victory", 90]);
  });
  it("is stopped by Block, so small landings behind it cost her nothing", () => {
    let s = start("a2-ring");
    for (let i = 0; i < 3; i++) s = landed(having(s, 14, 100));
    expect([he(s).maxHp - he(s).hp, s.run.hp]).toEqual([300, 90]);
  });
  // LAND said the whole blow (20) where Disarm had him hit her for half of it.
  it("has LAND say the blow as it comes, halved by a card that halves it as she lands or before", () => {
    for (const card of ["yank", "hush_money"] as const) {
      const dealt = plantHand(game, fightOf(game, fight("a2-ring"), [card, ...Array.from({ length: 11 }, () => "brace")], { hp: 90, difficulty: "hard" }), [card]);
      const s = edit(game, play(game, edit(game, having(dealt, 0, 20 * PUNCH.each[1]), (es) => void (es.run.gold = 50)), inHand(game, dealt, card)[0]!).state, (es) => void (es.enc.player.block = 0));
      const comes = Math.floor((PUNCH.whole[1] + 20) / 2);
      expect(land(s).landing.trick, card).toMatchObject({ says: `Then he hits you for ${comes}.`, mark: { n: `${comes}` } });
      expect(90 - landed(s).run.hp, card).toBe(comes);
    }
  });
});

describe("the Two Brothers", () => {
  const [level, each] = [PLANK.level[1], PLANK.each[1]];
  type Row = { enemies: { uid: number; cast: string | null; traits?: { id: string }[]; intent: { parts: { part: string; perHit?: number; hits?: number }[] } }[] };
  const seen = (s: GameState) => (observe(game, s).screen as unknown as Row).enemies;
  /** What stands over each of them, left to right: the blow, or 0 for the one who does nothing. */
  const shown = (s: GameState) => seen(s).map((e) => e.intent.parts.filter((p) => p.part === "hit").reduce((n, p) => n + p.perHit! * p.hits!, 0));
  /** Their fight with so much health left to each, a line worth `points` and so much Block. */
  const at = (left: number, right: number, points = 0, block = 0, difficulty: Difficulty = "hard"): GameState =>
    edit(game, having(start("a2-plank", difficulty), 0, points), (es) => {
      [left, right].forEach((hp, i) => void (es.enc.enemies[i]!.hp = hp));
      es.enc.player.block = block;
    });
  const landOn = (s: GameState, i: number) => viewOf(s).lands.find((l) => l.foe === foes(s, "brother")[i]!.uid)!;
  const landed = (s: GameState, i: number) => endTurn(game, s, `land:${foes(s, "brother")[i]!.uid}`).state;

  it("has whoever has more health left hit her, 1 harder for each so much he has more, the left one while they are level; and the other does nothing", () => {
    for (const [d, difficulty] of [[0, "regular"], [1, "hard"]] as const)
      for (const [left, right] of [[900, 900], [900, 875], [500, 900], [899, 900], [900, 100]] as const) {
        const s = at(left, right, 0, 0, difficulty), n = PLANK.level[d] + Math.floor(Math.abs(left - right) / PLANK.each[d]);
        expect(shown(s), `${difficulty} ${left} ${right}`).toEqual(left >= right ? [n, 0] : [0, n]);
        expect(hitsOn(s), `${difficulty} ${left} ${right}`).toEqual([viewOf(s).closing.next, n].filter((x) => x > 0));
      }
  });
  it("says on LAND, for each of them, the blow that comes back after it, and that is the one that comes", () => {
    const after = (more: number): number => level + Math.floor(more / each);
    // Off the heavier one they are level; off the lighter one the gap grows; and with one down the other has all he has more.
    for (const [left, right, points, on, says] of [
      [900, 700, 200, 0, `Then he hits you for ${level}.`],
      [900, 700, 200, 1, `Then his brother hits you for ${after(400)}.`],
      [900, 700, 300, 0, `Then his brother hits you for ${after(100)}.`],
      [900, 700, 900, 0, `Then his brother hits you for ${after(700)}.`],
      // What is left of a landing goes no further than the one it is on.
      [900, 700, 1100, 0, `Then his brother hits you for ${after(700)}.`],
    ] as const) {
      const s = at(left, right, points), n = Number(/(\d+)\.$/.exec(says)![1]);
      const { trick } = landOn(s, on).landing;
      expect([trick?.says, trick?.mark], `${left} ${right}, ${points} on ${on}`).toEqual([says, { does: "harder", n: `${n}`, most: true }]);
      expect(90 - landed(s, on).run.hp, `${left} ${right}, ${points} on ${on}`).toBe(n);
    }
  });
  // The lead's rule (2026-12-24): a Bailiff took a landing of his own, and a deck with a debt lost most of its health to him.
  it("lets what is left of a landing go on into every Bailiff and never into a brother, whomever it is on, as LAND says before it, on the first turn and the next", () => {
    for (const gods of [["grind"], ["grind", "flip"]] as const) {
      const owed = gods.map((god, i) => ({ id: i + 1, god, blessing: null, act: 2 as const, from: "stash" as const }));
      const first = fightOf(game, fight("a2-plank"), Array.from({ length: 12 }, () => "brace"), { hp: 90, difficulty: "hard", act: 2, debt: (r) => ({ ...r, owed, nextId: gods.length + 1 }) });
      for (const s0 of [first, ride(having(first, 400))]) {
        const s = edit(game, having(s0, 400, 5000), (es) => es.enc.enemies.forEach((e) => void (e.block = 0)));
        const [left, right] = foes(s, "brother"), bailiffs = read(game, s).enc.enemies.filter((e) => e.enemy !== foe("brother")).map((e) => e.uid as number);
        expect(bailiffs.length, `${gods}`).toBe(gods.length);
        for (const [on, falls] of [[left!, [left!.uid, ...bailiffs]], [right!, [right!.uid, ...bailiffs]], ...bailiffs.map((uid) => [{ uid }, bailiffs] as const)] as const) {
          const says = viewOf(s).lands.find((l) => l.foe === on.uid)!, after = endTurn(game, s, `land:${on.uid}`).state;
          expect([...says.landing.fells].sort(), `${gods} on ${on.uid}`).toEqual([...falls].sort());
          expect(read(game, after).enc.enemies.filter((e) => e.hp > 0).map((e) => [e.uid, e.hp]), `${gods} on ${on.uid}`).toEqual([left!, right!].filter((b) => !(falls as readonly number[]).includes(b.uid as number)).map((b) => [b.uid, b.hp]));
        }
        // No more of it goes on than is left: a brother just felled leaves the Bailiff what is over.
        const short = having(edit(game, s, (es) => { const l = es.enc.mech!["line"] as unknown as ReturnType<typeof lineIn>; l.cards.length = 0; l.plainPoints = 0; }), 400, left!.hp + 5);
        const hit = viewOf(short).lands.find((l) => l.foe === left!.uid)!.landing;
        expect([hit.fells, hit.hurts[bailiffs[0]!]]).toEqual([[left!.uid], 5]);
      }
    }
  });
  it("is over when both are down and not with the first of them, however large the landing, and the one that fells the last costs nothing", () => {
    const one = landed(at(900, 700, 5000), 0);
    expect([one.run.lastEncounter?.result, foes(one, "brother").map((e) => e.hp)]).toEqual([undefined, [700]]);
    const s = having(one, 0, 700);
    expect([landOn(s, 0).landing.endsFight, landOn(s, 0).landing.trick?.mark]).toEqual([true, undefined]);
    const won = landed(s, 0);
    expect([won.run.lastEncounter?.result, won.run.hp]).toEqual(["victory", one.run.hp]);
  });
  it("settles who hits as her turn ends: what he loses while he hits her doesn't have his brother hit her too", () => {
    const s = at(900, 899), [left] = foes(s, "brother");
    const thorny = edit(game, s, (es) => void ((es.enc.mech!["line"] as unknown as ReturnType<typeof lineIn>).spot.trick!.n = left!.uid as number));
    const tipped = edit(game, thorny, (es) => void (es.enc.enemies[0]!.hp = 500));
    expect(shown(tipped)).toEqual([level, 0]);
  });
  it("calls each of them by a name of his own, and the one up in the air says why he does nothing", () => {
    const s = at(500, 900);
    expect(seen(s).map((e) => [e.cast, (e.traits ?? []).map((t) => t.id)])).toEqual([["The Left Brother", ["up_in_the_air"]], ["The Right Brother", []]]);
  });
});

describe("Old No", () => {
  const SIGNS: readonly FoeKey[] = ["no_spin", "no_grind", "no_hands", "no_flip"];
  const row = (s: GameState): string[] => read(game, s).enc.enemies.map((e) => e.enemy as string);
  /** Her turn, every trick of it one of these kinds, and Block enough that nothing of theirs is felt. */
  const did = (s: GameState, kinds: Partial<Record<"spin" | "grind" | "hands" | "flip", number>>): GameState =>
    edit(game, having(s, 900), (es) => void Object.assign((es.enc.mech!["line"] as unknown as ReturnType<typeof lineIn>).printed, kinds));
  const half = (s: GameState): number => Math.ceil(one(s, "old_no").maxHp / 2);

  it("stands behind a sign against the kind her deck has most of, and puts up one more each turn against the kind she did most that has none: the board says which", () => {
    let s = start("a1-under-last");
    expect(row(s)).toEqual(["no_flip", "old_no"]);
    const goes: (string | null)[] = [];
    for (const kinds of [{ flip: 5, grind: 1 }, { flip: 4, hands: 2, spin: 1 }, { flip: 9 }, { flip: 9 }]) {
      s = did(s, kinds);
      goes.push(viewOf(s).spot.trick?.note ?? null);
      s = ride(s);
    }
    expect(goes).toEqual(["no grinds next", "no hand tricks next", "no spins next", null]);
    expect(row(s)).toEqual(["no_flip", "no_grind", "no_hands", "no_spin", "old_no"]);
  });
  it("has each sign hit her for a trick of its own kind and no other, for less on Regular", () => {
    for (const [difficulty, n] of [["hard", 4], ["regular", 2]] as const) {
      const s = plantHand(game, fightOf(game, fight("a1-under-last"), ["kickflip", "kickflip", "ollie_180", ...Array.from({ length: 9 }, () => "brace")], { hp: 90, difficulty }), ["kickflip", "ollie_180"]);
      const hp = (x: GameState): number => read(game, x).run.hp;
      expect(viewOf(s).management.bans).toEqual([{ uid: one(s, "no_flip").uid, kind: "flip", hits: n }]);
      const spun = play(game, s, inHand(game, s, "ollie_180")[0]!).state;
      expect(hp(spun)).toBe(hp(s));
      expect(hp(play(game, spun, inHand(game, spun, "kickflip")[0]!).state)).toBe(hp(s) - n);
    }
  });
  it("gets up with half his health as often as he falls while a sign stands, and stays down for a landing that goes through the last of them into him: the buttons say which", () => {
    const s = having(start("a1-under-last"), 900, 1000);
    const says = (x: GameState, k: FoeKey): string => viewOf(x).lands.find((l) => l.foe === one(x, k).uid)!.words;
    const on = (x: GameState, k: FoeKey): GameState => endTurn(game, x, `land:${one(x, k).uid}`).state;
    expect(says(s, "old_no")).toContain(`Old No gets back up with ${half(s)}.`);
    expect(says(s, "no_flip")).toContain("Old No stays down.");
    expect(on(s, "no_flip").run.lastEncounter?.result).toBe("victory");
    // It takes the one against flips down with him, and with most of her tricks flips the next is against them again.
    expect(viewOf(did(s, { flip: 3 })).lands.map((l) => l.landing.trick?.name)).toEqual([undefined, "No flips next"]);
    // Up behind the next sign, and up again as high as before.
    let up = s;
    for (let i = 0; i < 2; i++) {
      up = having(on(up, "old_no"), 900, 1000);
      expect([one(up, "old_no").hp, row(up).length]).toEqual([half(s), 2]);
    }
    expect(on(up, SIGNS.find((k) => foes(up, k).length > 0)!).run.lastEncounter?.result).toBe("victory");
  });
});
