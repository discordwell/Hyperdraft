// The spots' tricks (mechanics/line/spots.ts): the table's own rules, and Act 2's fights one by one: the button says it
// before she does it, the ending does it, and it pays what the board says.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { forecastTurn, legalActions, observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS, STARTER, fight, foe, part } from "../content/keys.ts";
import { caseLineOf } from "../mechanics/line/data.ts";
import { LONGEST, leftAt, rowOf, said, spotKeys, spotTraits } from "../mechanics/line/spots.ts";
import { holdsMark } from "../mechanics/line/spot-verbs.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import type { EventBlock, LogEntry } from "../../../packages/core/src/index.ts";
import { act, edit, endTurn, fightOf, flat, inHand, lineIn, mechEvents, nextFight, play, read } from "./helpers/fight.ts";
import { plantHand } from "./helpers/fixture.ts";
import { lineFor, spotFight, standing, toCome, trickNow, tricksFor, unhurt, viewOf } from "./helpers/spots.ts";
import type { ActMark, ActMarks, DebtRun, Kind } from "../mechanics/types.ts";
import { KINDS } from "../mechanics/types.ts";
import { debtsOwed } from "../mechanics/state.ts";

/** What each of them shows for this turn, left to right: a move's name, or null for one who does nothing in it. */
const shown = (s: GameState): (string | null)[] =>
  read(game, s).enc.enemies.map((e) => (e.justIn || e.intent === null || e.intent.hesitate ? null : game.content.enemies[e.enemy]!.pattern.actions.find((a) => a.id === e.intent!.action)!.name));
/** What each of them shows, turn after turn, with nobody touched. */
const turns = (s: GameState, n: number): (string | null)[][] => {
  const out: (string | null)[][] = [];
  for (let i = 0, x = unhurt(s); i < n; i++, x = endTurn(game, withGrip(lineFor(x, 0), 9), "ride").state) out.push(shown(x));
  return out;
};

/** Coin paid her in a step, whatever they took of it after. */
const paid = (events: readonly EventBlock[]): number => flat(events as unknown as LogEntry[]).reduce((n, e) => n + (e.e === "gold" && e.delta > 0 ? e.delta : 0), 0);
const grants = (s: GameState) => read(game, s).enc.bonusRewards;
/** The parts on the page a won fight's trick pays, past its cards: she may take one, or leave it. */
const partOffered = (won: GameState): readonly string[] => {
  const s = act(game, won, "skipCard").state;
  const legal = legalActions(game, s).map((l) => l.action);
  expect(legal.some((a) => a.t === "leaveRelic"), "it can be left").toBe(true);
  expect(act(game, s, "leaveRelic").state.run.relics).toEqual(won.run.relics);
  return legal.flatMap((a) => (a.t === "takeRelic" ? [a.relic] : []));
};
const first = (s: GameState): number => standing(s)[0]!.uid;

describe("the table", () => {
  it("each row's fight knows it, and has no bonus for a kind beside it but in a hard fight or at a boss's", () => {
    for (const key of spotKeys()) {
      const { boss, hard, last } = rowOf(key)!;
      // A hard fight can hang on one of them too (`boss`: once he is gone, whoever is left goes): Old No's has since he puts up signs.
      expect(FIGHTS[key]?.tier, key).toBe(hard === true ? "elite" : boss !== undefined || last === true ? "boss" : "normal");
      expect(caseLineOf(game, fight(key))?.trick, key).toBe(key);
      expect(lineIn(game, spotFight(key)).spot.bonus, key).toBe(boss !== undefined || hard === true || last === true);
    }
  });
  it("says each in a sentence the board has room for, at both difficulties", () => {
    for (const key of spotKeys()) for (const hard of [true, false]) expect(said(rowOf(key)!.says, hard).length, said(rowOf(key)!.says, hard)).toBeLessThanOrEqual(LONGEST);
  });
});

// Regression (2026-12-23, the test players' count): the hardest blows of a room fell in one turn, the turn after an easy
// one, so it cost nothing most times and the run the next.
describe("a room's hardest blows", () => {
  it("fall in different turns, and a Greedygut ties his bib on in front of her before he bites", () => {
    expect(turns(spotFight("a2-larder"), 6)).toEqual([["Grab", "Grab"], ["Take a Bite", "Bib Up"], ["Bib Up", "Take a Bite"], ["Grab", "Bib Up"], ["Take a Bite", "Grab"], ["Bib Up", "Take a Bite"]]);
    const regular = { difficulty: "regular" } as const;
    expect(turns(spotFight("a2-gravy", regular), 3)).toEqual([["Grab", "Pass It On"], ["Bib Up", "Lash Out"], ["Take a Bite", "Pass It On"]]);
    expect(turns(spotFight("a2-trench", regular), 3).map((x) => x[0])).toEqual(["Grab", "Bib Up", "Take a Bite"]);
    // On Hard he bites on her second turn, and the other has his light one to make.
    expect(turns(spotFight("a2-gravy"), 3)).toEqual([["Grab", "Pass It On"], ["Take a Bite", "Pass It On"], ["Bib Up", "Lash Out"]]);
    expect(turns(spotFight("a2-trench"), 3)).toEqual([["Grab", "Snatch the Bag"], ["Take a Bite", "Snatch the Bag"], ["Bib Up", "Bayonet"]]);
    expect(turns(spotFight("a2-air"), 4)).toEqual([["Pass It On", "Pass It On"], ["Lash Out", "Pass It On"], ["Pass It On", "Lash Out"], ["Lash Out", "Pass It On"]]);
  });
});

// What the page foretells is what happens, for Act 2's rule on Hard (docs/yard/only-skating/hard-round-2.md, 25 December 2026).
describe("On Hard, as soon as one is left", () => {
  const ROOMS = spotKeys().filter((k) => rowOf(k)!.beside === true);
  const comeNext = (s: GameState): number => viewOf(s).next.reduce((n, x) => n + x.n, 0);
  const oneLow = (s: GameState): GameState => edit(game, lineFor(unhurt(s), 6), (es) => void (es.enc.enemies[0]!.hp = 5));
  /** An end of her turn: how many stand and are still to come after it, and what hit her first once they came in. */
  const ends = (s: GameState, end: string) => {
    const { state, events } = endTurn(game, s, end), told = flat(events as unknown as LogEntry[]), at = told.findIndex((e) => e.e === "waveIn");
    const hit = told.slice(at).find((e) => e.e === "hit" && e.target.unit === "player");
    return { up: standing(state).length, toCome: toCome(state), hit: at < 0 || hit?.e !== "hit" ? null : hit.amount, state };
  };
  it.each(ROOMS)("the next lot steps in beside him, and hits for what NEXT and the button said (%s)", (key) => {
    const low = oneLow(spotFight(key)), said = viewOf(low), lots = toCome(low), next = comeNext(low), land = said.lands[0]!;
    expect(said.nextAtOne).toBe(true);
    expect(land.beside).toContain(`you for ${said.nextSwing}.`);
    const fells = ends(low, land.payload);
    expect(fells).toMatchObject({ up: 1 + next, toCome: lots - 1, hit: said.nextSwing });
    // With two or more of them up nobody comes, whether she rides or lands and fells none.
    const both = lineFor(unhurt(spotFight(key)), 6);
    for (const end of ["ride", viewOf(both).lands[0]!.payload]) expect(ends(both, end), end).toMatchObject({ up: standing(both).length, toCome: lots });
    expect(ends(lineFor(fells.state, 6), "ride").toCome).toBe(lots - 1);
    // Nobody steps in beside those who have just come into a room she cleared; beside the last of them, a turn later, the next one does.
    const clears = ends(lineFor(unhurt(spotFight(key)), 900), land.payload), lone = edit(game, lineFor(clears.state, 6), (es) => void es.enc.enemies.splice(1)), rides = viewOf(lone);
    expect(clears).toMatchObject({ up: next, toCome: lots - 1, hit: said.nextSwing });
    expect(rides.ride.beside).toContain(`you for ${rides.nextSwing}.`);
    expect(ends(lone, "ride")).toMatchObject({ up: 1 + comeNext(lone), toCome: lots - 2, hit: rides.nextSwing });
  });
  it.each(ROOMS)("and on Regular he stands alone (%s)", (key) => {
    const low = oneLow(spotFight(key, { difficulty: "regular" })), land = viewOf(low).lands[0]!;
    expect([viewOf(low).nextAtOne, land.beside]).toEqual([false, undefined]);
    expect(ends(low, land.payload)).toMatchObject({ up: 1, toCome: toCome(low) });
  });
});

describe("The Flyover", () => {
  const S = spotFight("a2-gap");
  it("is cleared by a landing from 90 to 120, which costs 6 health, pays 30 coin and keeps the next two away", () => {
    for (const [n, does] of [[89, false], [90, true], [120, true], [121, false]] as const) {
      const s = edit(game, lineFor(S, n), (es) => void (es.enc.player.block = 99));
      const price = viewOf(s).lands[0]!;
      expect(price.landing.trick !== undefined, `${n}`).toBe(does);
      const { state: after, events } = endTurn(game, s, price.payload);
      expect(paid(events), `${n}`).toBe(does ? 30 : 0);
      expect(toCome(after), `${n}`).toBe(does ? 0 : 1);
      expect(trickNow(after)!.state, `${n}`).toBe(does ? "done" : "open");
      expect(s.run.hp - after.run.hp, `${n}`).toBe(does ? 6 : 0);
    }
  });
  it("has one of the three on the far side: out of reach while another is up, until she is over", () => {
    const [a, b, far] = standing(S).map((e) => e.uid) as [number, number, number];
    expect(viewOf(lineFor(S, 400)).lands.map((l) => l.foe)).toEqual([a, b]);
    const { state: two } = endTurn(game, lineFor(S, 400), `land:${a}`);
    expect(standing(two).map((e) => [e.uid, e.hp]), "nothing runs on to him").toEqual([[far, 72]]);
    expect(viewOf(lineFor(two, 40)).lands.map((l) => l.foe)).toEqual([far]);
    const over = endTurn(game, lineFor(S, 100), `land:${a}`).state;
    expect(viewOf(lineFor(over, 40)).lands.map((l) => l.foe)).toEqual([b, far]);
  });
  it("measures the line itself, whatever a part adds to every landing", () => {
    const rich = spotFight("a2-gap", { parts: ["strongbox"], gold: 600 });
    const price = viewOf(lineFor(rich, 100)).lands[0]!;
    expect(price.landing.deals).toBeGreaterThan(120);
    expect(price.landing.trick?.n).toBe(100);
    expect(viewOf(lineFor(rich, 100)).spot.trick!.note).toBe("100 now");
    expect(viewOf(lineFor(rich, 121)).lands[0]!.landing.trick).toBeUndefined();
    expect(viewOf(lineFor(rich, 121)).spot.trick!.note).toBe("121 now: too far");
  });
  // Regression (2026-12-23, a fresh player): the hover said nothing of a part's was counted, and the Two-Tone Deck's share of the multiplier was.
  it("goes by the multiplier that stands on the line, a part's share in it too, and says so", () => {
    const line = [[10, "grind"], [10, "flip"], [10, "flip"]] as const;
    const far = (parts: readonly string[]): readonly [number, string | null] => {
      const { points, times, spot } = viewOf(tricksFor(spotFight("a2-gap", { parts }), line));
      return [Math.floor(points.tricks * times.n + points.plain), spot.trick!.note];
    };
    const [bare, bareSays] = far([]), [two, twoSays] = far(["two_tone_deck"]);
    expect(two).toBeGreaterThan(bare);
    expect([bareSays, twoSays]).toEqual([`${bare} now`, `${two} now`]);
    expect(viewOf(S).spot.trick!.rule).toContain("points times multiplier as they stand");
  });
  // Regression (2026-12-23, a fresh player): "too far" stood in the green of good news.
  it("says what is past it as bad news, and what is short of it as neither", () => {
    expect([40, 100, 121].map((n) => viewOf(lineFor(S, n)).spot.trick!.noteBad)).toEqual([false, false, true]);
  });
  it("ends the fight, and says so, where the landing that does it clears the room", () => {
    const last = endTurn(game, lineFor(S, 400), `land:${first(S)}`).state;
    const weak = lineFor(last, 100);
    const price = viewOf(weak).lands[0]!;
    expect(price.landing.endsFight).toBe(true);
    const after = act(game, weak, `endTurn:${price.payload}`);
    expect(after.state.screen.screen).not.toBe("encounter");
    expect(paid(after.events)).toBeGreaterThanOrEqual(30 + 10);
  });
});

describe("The Long Trench", () => {
  // With Grip to tear loose of the Greedygut, whose grab is the first thing he does.
  const S = edit(game, lineFor(unhurt(spotFight("a2-trench")), 20), (es) => void (lineIn(game, es.state).grip = 9));
  it("is over at the end of a second ride running, before they act, with a second card of three", () => {
    expect(viewOf(S).ride.trick).toBeUndefined();
    const once = endTurn(game, S, "ride").state;
    expect(trickNow(once)!.state).toBe("open");
    const price = viewOf(once).ride;
    expect(price.trick?.says).toBe("You're away: the fight is over.");
    expect(price.takes, "nobody acts after it, nor closes in").toBe(0);
    const out = endTurn(game, once, "ride");
    expect(out.state.run.hp).toBe(once.run.hp);
    expect(out.state.screen.screen).toBe("reward");
    const { queue, later } = out.state.screen as Extract<GameState["screen"], { screen: "reward" }>;
    expect([...queue, ...later].filter((x) => x.choice === "card")).toHaveLength(2);
  });
  it("asks for the two running, with a line up: a landing between, or an empty line, begins it again", () => {
    const once = endTurn(game, S, "ride").state;
    const landed = endTurn(game, once, `land:${first(once)}`).state;
    expect(viewOf(landed).ride.trick).toBeUndefined();
    expect(viewOf(lineFor(landed, 20)).ride.trick).toBeUndefined();
    const empty = endTurn(game, lineFor(S, 0), "ride").state;
    expect(viewOf(lineFor(empty, 20)).ride.trick).toBeUndefined();
  });
  // Regression (2026-12-23): asked in the middle of the first ride, what is coming was read past a second one, where she is away.
  it("Come At Me done again as she rides adds what is coming, as it did when she played it", () => {
    const keys = ["come_at_me", "ghost_ride"] as const;
    const hand = plantHand(game, fightOf(game, fight("a2-trench"), [...STARTER, ...keys]), keys);
    const s = keys.reduce((x, k) => play(game, x, inHand(game, x, k)[0]!).state, hand);
    const added = (x: GameState): number[] => lineIn(game, x).cards.filter((c) => c.key === "come_at_me").map((c) => c.points);
    const [coming] = added(s);
    expect(coming).toBeGreaterThan(0);
    expect(added(endTurn(game, s, "ride").state)).toEqual([coming, coming]);
  });
});

describe("The Field Kitchen", () => {
  const S = lineFor(spotFight("a2-pots"), 119);
  it("has a Greedygut at his dinner behind the pots, who does nothing and whom no landing reaches till they are down", () => {
    const [him, crawler] = standing(S).map((e) => e.uid) as [number, number];
    expect(viewOf(lineFor(S, 400)).lands.map((l) => l.foe)).not.toContain(him);
    const { state: after } = endTurn(game, lineFor(S, 400), `land:${crawler}`);
    expect(standing(after).map((e) => [e.uid, e.hp]), "nothing runs on to him").toEqual([[him, 144]]);
    const later = endTurn(game, after, "ride").state;
    expect(lineIn(game, later).grabbedBy, "he has his hands full").toBeNull();
    expect(viewOf(lineFor(later, 50)).lands).toHaveLength(0);
    const down = endTurn(game, lineFor(later, 50), "thing").state;
    expect(viewOf(lineFor(down, 50)).lands.map((l) => l.foe)).toContain(him);
  });
  it("has pots to land on: half on each Crawler, and a tenth of that off her health", () => {
    const thing = viewOf(S).thing!;
    expect(thing.each).toBe(59);
    expect(thing.landing.fells).toHaveLength(2);
    const after = endTurn(game, S, "thing");
    expect(standing(after.state).map((e) => [e.enemy, e.hp])).toEqual([["brute", 144]]);
    expect(S.run.hp - after.state.run.hp).toBe(5);
    expect(toCome(after.state)).toBe(1);
    expect(trickNow(after.state)!.state).toBe("done");
    expect(mechEvents(after.events).filter((e) => e.ev === "spotDone")).toEqual([{ by: "line", ev: "spotDone", n: 59 }]);
    expect(viewOf(lineFor(after.state, 50)).thing, "they go over once").toBeNull();
  });
  // Regression (2026-12-24, somebody's whole evening): both Crawlers down before the pots, and the sign still promised half on them.
  it("says it strikes nobody as the last Crawler goes down, before that landing and from then on", () => {
    const one = edit(game, S, (es) => void es.enc.enemies.splice(2)), [, crawler] = standing(one).map((e) => e.uid) as [number, number], strikes = (v: ReturnType<typeof viewOf>) => v.spot.trick!.sign.marks.find((m) => m.does === "strikes")!.n;
    const after = endTurn(game, lineFor(one, 400), `land:${crawler}`).state;
    expect([strikes(viewOf(one)), strikes(viewOf(after)), strikes(viewOf(lineFor(after, 119)))]).toEqual(["59", "0", "0"]);
    expect(viewOf(lineFor(after, 119)).thing!.landing.fells).toEqual([]);
  });
  it("cannot be done on an empty line", () => {
    expect(viewOf(lineFor(S, 0)).thing).toBeNull();
  });
  // Regression (`players`, 2026-12-23, whole runs on Hard): with the Crawlers down only the pots were left to land on, and
  // a line that had grown cost 230 health at 63: every way out of the turn killed her.
  it("costs her ten at most, however long the line has grown", () => {
    const after = endTurn(game, lineFor(S, 4600), "thing").state;
    expect(S.run.hp - after.run.hp).toBe(10);
    expect(viewOf(lineFor(S, 4600)).thing!.landing.trick!.says).toBe("Over go the pots: you lose 10 health, and he's in the open.");
  });
  it("gives a tip: the act's next hard fight has one more part to pick from, once", () => {
    let over = endTurn(game, unhurt(lineFor(S, 288)), "thing").state;
    for (const n of [300, 300]) over = endTurn(game, lineFor(over, n), `land:${first(over)}`).state;
    expect(over.screen.screen).toBe("reward");
    const hard = nextFight(game, over, fight("a2-hunt"));
    expect(grants(hard)).toEqual([{ grant: "more", of: "relics", n: 1 }]);
    expect(holdsMark(lineIn(game, hard), "tip")).toBe(0);
  });
});

const hpOf = (s: GameState, uid: number): number => standing(s).find((e) => e.uid === uid)?.hp ?? 0;
const over = (s: GameState): boolean => s.screen.screen !== "encounter";
const waitsNow = (s: GameState, uid: number): boolean => read(game, s).enc.enemies.find((e) => (e.uid as number) === uid)?.intent?.hesitate === true;
const landing = (s: GameState, foe: number) => viewOf(s).lands.find((l) => l.foe === foe)!;
const withGrip = (s: GameState, n: number): GameState => edit(game, s, (es) => void (lineIn(game, es.state).grip = n));

describe("Scouts", () => {
  it("has him dragged along by a ride out of his hands: half of what she'd land, no Grip and no fall for it, and he keeps hold", () => {
    const S = unhurt(withGrip(spotFight("a2-first-scouts"), 1));
    const him = first(S);
    const loose = lineFor(edit(game, S, (es) => void (lineIn(game, es.state).grabbedBy = null)), 40);
    expect(viewOf(loose).ride.trick, "with nobody's hand on her").toBeUndefined();
    const held = lineFor(S, 41);
    const price = viewOf(held).ride;
    expect(price.trick?.n).toBe(20);
    // One Grip, for what he does to her on the ride, as on any ride; tearing loose of him anywhere else takes two.
    expect([price.wipeOut, price.grip]).toEqual([false, 1]);
    const after = endTurn(game, held, "ride").state;
    expect(hpOf(after, him)).toBe(144 - 20);
    expect(lineIn(game, after).cards).toHaveLength(1);
    expect(lineIn(game, after).grabbedBy).toBe(him);
  });
  it("has hold of her from the first turn, in which he does nothing else to her; and so has the next, whose sign says so and who does nothing else either", () => {
    const S = unhurt(spotFight("a2-first-scouts"));
    const him = first(S);
    expect(lineIn(game, S).grabbedBy).toBe(him);
    const hurt = (s: GameState, end: string) => s.run.hp - endTurn(game, s, end).state.run.hp;
    expect(hurt(lineFor(S, 5), `land:${him}`)).toBe(5);
    expect([viewOf(S).nextSwing, viewOf(S).nextDoes?.does]).toEqual([0, "grab"]);
    expect(hurt(lineFor(S, 500), `land:${him}`)).toBe(5);
    const next = endTurn(game, lineFor(S, 500), `land:${him}`).state;
    expect(lineIn(game, next).grabbedBy).toBe(first(next));
    expect(hurt(lineFor(next, 500), `land:${first(next)}`), "the landing that wins costs nothing").toBe(0);
  });
  // Regression (2026-12-24, somebody new with a deck that has much Block): he bit for a tenth of the whole drag and Block took it all, 79
  // of it for a man who had 79 health left, so every turn was a ride.
  it("bites her for a tenth of the health he loses by the drag, past Block and before it: the sign and Ride on have both numbers", () => {
    const S = unhurt(withGrip(spotFight("a2-first-scouts"), 1)), him = first(S);
    const block = (s: GameState, n: number): GameState => edit(game, s, (es) => void (es.enc.player.block = n));
    const ride = (s: GameState) => { const after = endTurn(game, s, "ride").state; return { after, took: s.run.hp - after.run.hp, says: viewOf(s).ride }; };
    const sign = (s: GameState) => viewOf(s).spot.trick!.sign;
    // 2 more is what they close in for.
    const small = block(lineFor(S, 100), 0), rode = ride(small);
    expect([sign(small).n, sign(small).bad, sign(small).marks.map((m) => m.n)]).toEqual(["5", true, ["50", "\u22125"]]);
    expect([rode.says.trick?.says, rode.says.takes]).toEqual(["You drag him along: he takes 50, and bites you for 5.", 5 + 2]);
    expect([hpOf(rode.after, him), rode.took]).toEqual([144 - 50, 5 + 2]);
    // Block has what they close in for, and nothing of the bite.
    expect(ride(block(small, 80)).took).toBe(5);
    // It fells him, and he has bitten all the same, for what he had left and no more; the line is still hers, and the next has hold of her.
    const large = block(lineFor(S, 2000), 80), felled = ride(large);
    expect([sign(large).n, felled.took, felled.says.takes, felled.says.trick?.says]).toEqual(["14", 14, 14, "You drag him along: he takes 144, and bites you for 14."]);
    // What his own Block stops he doesn't bite for.
    const behind = edit(game, small, (es) => void (es.enc.enemies[0]!.block = 30));
    expect([sign(behind).n, sign(behind).marks[0]!.n, hpOf(ride(behind).after, him), ride(behind).took]).toEqual(["2", "20", 144 - 20, 2 + 2]);
    expect([lineIn(game, felled.after).cards.length, lineIn(game, felled.after).grabbedBy]).toEqual([1, first(felled.after)]);
    expect(first(felled.after)).not.toBe(him);
    // Nothing on the line drags nobody.
    const empty = block(lineFor(S, 0), 0);
    expect([sign(empty).n, viewOf(empty).ride.trick, ride(empty).took]).toEqual([undefined, undefined, 2]);
  });
});

describe("The Teeming", () => {
  const S = unhurt(spotFight("a2-first-swarm"));
  const [a, b, c] = standing(S).map((e) => e.uid) as [number, number, number];
  const lands = (s: GameState, n: number, foe: number) => endTurn(game, lineFor(s, n), `land:${foe}`).state;
  /** What each landing comes to at the holes: how many are shut then. */
  const shut = (s: GameState): number => trickNow(s)!.n;

  it("shuts the hole a landing stops in: the Crawler there is gone, and nobody ever fills his place", () => {
    let s = lands(S, 5, b);
    expect(standing(s).map((e) => e.uid)).toEqual([a, c]);
    expect(shut(s)).toBe(1);
    // Two turns on, nobody new has come up.
    s = endTurn(game, endTurn(game, lineFor(s, 0), "ride").state, "ride").state;
    expect(standing(s)).toHaveLength(2);
  });
  it("runs along the row: past whoever it fells, into the hole of the one it doesn't, and into the last one's where it has nothing left", () => {
    // 36 health each: 50 fells the first and stops in the second's.
    const s = lands(S, 50, a);
    expect([standing(s).map((e) => e.uid), shut(s)]).toEqual([[c], 1]);
    const price = landing(lineFor(S, 50), a);
    expect(price.landing.trick?.goes).toEqual([b]);
    expect(landing(lineFor(S, 5), a).words, "and nothing says he stands").not.toContain("stands at");
    expect([shut(lands(S, 108, a)), standing(lands(S, 108, a)).length]).toEqual([1, 2]);
  });
  it("shuts none with a landing that runs past them all, and all three come up again: twice, and then it's over", () => {
    expect(landing(lineFor(S, 109), a).landing.trick).toBeUndefined();
    const again = lands(S, 200, a);
    expect([standing(again).length, shut(again)]).toEqual([3, 0]);
    const third = lands(again, 200, first(again));
    expect([standing(third).length, shut(third)]).toEqual([3, 0]);
    expect(over(lands(third, 200, first(third)))).toBe(true);
  });
  it("has an empty hole stop what would run past, and the last one left stop anything", () => {
    const one = lands(S, 50, a);
    const two = lands(one, 200, c);
    expect([shut(two), standing(two).length], "one hole is left, and one comes up out of it").toEqual([2, 1]);
    const price = landing(lineFor(two, 200), first(two));
    expect(price.landing.endsFight).toBe(true);
    expect(over(endTurn(game, lineFor(two, 200), price.payload).state)).toBe(true);
  });
  it("brings only as many as there are holes left, and each bites as he comes up", () => {
    const few = lands(S, 5, a);
    expect(viewOf(few).next.map((x) => x.n), "and the sign says how many").toEqual([2]);
    const bite = viewOf(S).nextSwing / 3;
    expect(viewOf(few).nextSwing).toBe(2 * bite);
    expect([S.run.hp - lands(S, 108, a).run.hp, S.run.hp - lands(S, 200, a).run.hp]).toEqual([2 * bite, 3 * bite]);
  });
  // Regression (2026-12-23, a fresh player on Hard): a landing on a debt's Bailiff here sent him off with a hole he doesn't stand in.
  it("leaves a debt's Bailiff where he stands, who stops a landing and shuts nothing", () => {
    const owes = unhurt(spotFight("a2-first-swarm", { debt: owing }));
    const him = read(game, owes).enc.enemies.find((e) => !String(e.enemy).includes("crawler"));
    if (him === undefined) throw new Error("no Bailiff came");
    expect(landing(lineFor(owes, 5), him.uid as number).landing.trick).toBeUndefined();
    expect(shut(lands(owes, 5, him.uid as number))).toBe(0);
  });
});

describe("The Licensed", () => {
  const S = unhurt(spotFight("a2-seal"));
  const him = first(S);
  it("gives up his licence to a landing that leaves him standing, and to no other", () => {
    expect(landing(lineFor(S, 119), him).landing.trick).toBeDefined();
    expect(landing(lineFor(S, 120), him).landing.trick).toBeUndefined();
    expect(landing(lineFor(S, 40), standing(S)[1]!.uid).landing.trick).toBeUndefined();
  });
  it("costs 4 health for each landing till she has it, and nothing for the one that takes it or any after", () => {
    const quiet = (s: GameState) => edit(game, s, (es) => es.enc.enemies.forEach((e) => (e.intent!.hesitate = true)));
    const trooper = standing(S)[1]!.uid;
    const lost = (s: GameState, uid: number) => s.run.hp - endTurn(game, quiet(s), `land:${uid}`).state.run.hp;
    expect(landing(lineFor(S, 5), trooper).words).toContain("No licence: you lose 4 health.");
    expect([lost(lineFor(S, 5), trooper), lost(lineFor(S, 5), him)]).toEqual([4, 0]);
    const taken = endTurn(game, quiet(lineFor(S, 5)), `land:${him}`).state;
    expect(lost(lineFor(taken, 5), trooper)).toBe(0);
  });
  it("pays 15 coin at once, and then no Privateer charges her for riding, for the rest of the act", () => {
    // Nobody but him does anything.
    const alone = (s: GameState) => edit(game, s, (es) => es.enc.enemies.filter((e) => (e.uid as number) !== him).forEach((e) => (e.intent!.hesitate = true)));
    const rich = edit(game, S, (es) => void (es.run.gold = 100));
    const rides = (s: GameState) => endTurn(game, alone(lineFor(s, 10)), "ride").state;
    expect(rides(rides(rich)).run.gold).toBe(100 - 8);
    const taken = endTurn(game, alone(lineFor(rich, 40)), `land:${him}`).state;
    expect(taken.run.gold).toBe(115);
    expect(rides(rides(taken)).run.gold, "both his moves, and he charges for neither").toBe(115);
    // Nor do those of the next fight, who pay her nothing either.
    const won = endTurn(game, lineFor(taken, 500), `land:${him}`).state;
    const over_ = endTurn(game, lineFor(won, 500), `land:${first(won)}`).state;
    expect(nextFight(game, over_, fight("a2-fees")).run.gold).toBe(over_.run.gold);
  });
});

describe("More Licences", () => {
  const S = unhurt(spotFight("a2-bigger"));
  const him = first(S);
  const wait = (s: GameState) => endTurn(game, lineFor(s, 0), "ride").state;
  it("has a Privateer who reads for two turns and then hits twice", () => {
    expect(waitsNow(S, him)).toBe(true);
    const two = wait(S);
    expect(waitsNow(two, him)).toBe(true);
    const three = wait(two);
    expect(waitsNow(three, him)).toBe(false);
    const intent = read(game, three).enc.enemies[0]!.intent;
    expect(intent).not.toBeNull();
    expect(trickNow(three)!.n).toBe(0);
  });
  it("costs 5 health for each page he reads: a ride, or a landing on somebody else, and one more from the next as he comes in", () => {
    const quiet = (s: GameState) => edit(game, s, (es) => es.enc.enemies.slice(1).forEach((e) => (e.intent!.hesitate = true)));
    const lost = (s: GameState, end: string) => s.run.hp - endTurn(game, quiet(s), end).state.run.hp;
    const trooper = standing(S)[1]!.uid;
    expect(landing(lineFor(S, 5), trooper).words).toContain("He reads on: you lose 5 health.");
    expect([lost(lineFor(S, 0), "ride"), lost(lineFor(S, 5), `land:${trooper}`), lost(lineFor(S, 5), `land:${him}`)], "2 of the ride's are for closing in").toEqual([7, 5, 0]);
    expect(lost(lineFor(S, 5000), `land:${him}`), "all three at once, and the next one reads as he comes").toBe(5);
  });
  // His first is read as he comes in: two pages like the first man's, whoever has a licence in her bag.
  it("has the next one read two pages too, the first as he walks in", () => {
    const next = endTurn(game, lineFor(S, 5000), `land:${him}`).state, his = first(next);
    expect([waitsNow(next, his), trickNow(next)!.n]).toEqual([true, 1]);
    expect(waitsNow(wait(next), his)).toBe(false);
  });
  it("sends him back to the first page with a landing that leaves him up", () => {
    const three = wait(wait(S));
    const after = endTurn(game, lineFor(three, 10), `land:${him}`).state;
    expect(waitsNow(after, him)).toBe(true);
    expect(waitsNow(wait(after), him)).toBe(true);
    expect(waitsNow(wait(wait(after)), him)).toBe(false);
  });
});

describe("The Crater", () => {
  const S = unhurt(withGrip(spotFight("a2-bowl"), 9));
  const ride = (s: GameState) => endTurn(game, lineFor(s, 20), "ride").state;
  it("pays the first landing for the rides before it: a card Fixed, a part, or both", () => {
    for (const [rides, pays] of [[0, undefined], [1, ["upgraded"]], [2, ["relicOf"]], [3, ["upgraded", "relicOf"]]] as const) {
      let s = S;
      for (let i = 0; i < rides; i++) s = ride(s);
      s = lineFor(s, 20);
      expect(viewOf(s).lands[0]!.landing.trick !== undefined, `${rides}`).toBe(pays !== undefined);
      expect(viewOf(s).ride.trick?.step, "a ride says what it brings on, up to the top").toBe(rides < 3 ? true : undefined);
      expect(viewOf(s).spot.trick!.note).toBe([null, "one up", "two up", "three up"][rides]);
      const after = endTurn(game, s, `land:${first(s)}`).state;
      expect(trickNow(after)!.state).toBe(pays === undefined ? "gone" : "done");
      expect(grants(after).map((g) => g.grant)).toEqual(pays ?? []);
    }
  });
  // Regression (2026-12-23): the part went on her board as the fight closed, and nobody had asked her.
  it("offers three to pick one of on a page of its own, and she can leave them", () => {
    let s = S;
    for (let i = 0; i < 2; i++) s = ride(s);
    s = endTurn(game, lineFor(s, 20), `land:${first(s)}`).state;
    while (s.screen.screen === "encounter") s = endTurn(game, lineFor(s, 900), `land:${first(s)}`).state;
    expect(partOffered(s)).toHaveLength(3);
  });
  it("lifts her a link with each ride, and with each a third less of every hit reaches her, a Bailiff's too", () => {
    const hits = (s: GameState) => forecastTurn(read(game, edit(game, s, (es) => void (es.enc.player.block = 0))), { payload: "ride" }).hits;
    const plain = (s: GameState) => hits(edit(game, s, (es) => void (lineIn(game, es.state).spot.trick!.state = "gone")));
    for (const from of [S, unhurt(withGrip(spotFight("a2-bowl", { debt: owing }), 9))]) {
      let s = from;
      for (const up of [1, 2, 3]) {
        s = lineFor(s, 20);
        // Each hit is rounded by itself.
        expect(Math.abs(hits(s) - (plain(s) * (3 - up)) / 3), `${up} up`).toBeLessThanOrEqual(2);
        s = ride(s);
      }
    }
  });
});

describe("The Floating Man", () => {
  const S = unhurt(spotFight("a2-air"));
  const up = [2, 3, 4, 5].map((n) => [n, "flip"] as const);
  it("takes four tricks running, each worth more than the last, for 25 coin and nobody else", () => {
    const s = tricksFor(S, up);
    expect(landing(s, first(S)).landing.trick).toBeDefined();
    const { state: after, events } = endTurn(game, s, `land:${first(S)}`);
    expect(paid(events)).toBe(25);
    expect(toCome(after)).toBe(0);
  });
  it("isn't reached by three, nor by four with two alike", () => {
    expect(landing(tricksFor(S, up.slice(1)), first(S)).landing.trick).toBeUndefined();
    expect(landing(tricksFor(S, [[2, "flip"], [3, "spin"], [3, "spin"], [4, "flip"]]), first(S)).landing.trick).toBeUndefined();
  });
});

/** Owing the grind god and the flip god one each, the grind god's the older. */
const owing = (r: DebtRun): DebtRun => ({ ...r, blessings: [{ id: "callus", god: "grind", act: 1, debt: 1 }, { id: "loophole", god: "flip", act: 1, debt: 2 }], owed: [{ id: 1, god: "grind", blessing: "callus", act: 1, from: "stash" }, { id: 2, god: "flip", blessing: "loophole", act: 1, from: "stash" }], nextId: 3 });

describe("The Bought", () => {
  const S = unhurt(spotFight("a2-debt"));
  /** A line whose last trick is of the kind he does this turn, played this turn. */
  const same = (s: GameState): GameState => edit(game, tricksFor(s, [[4, KINDS[trickNow(s)!.on[0]!]!]]), (es) => void (lineIn(game, es.state).tricksThisTurn = 1));
  it("does a trick she has in her hand, and does nothing on a turn that ends on one like it", () => {
    const him = first(S);
    expect(trickNow(S)!.on).toHaveLength(1);
    const s = same(S);
    expect(viewOf(s).ride.trick?.step).toBe(true);
    expect(viewOf(edit(game, s, (es) => void (lineIn(game, es.state).tricksThisTurn = 0))).ride.trick, "one from the turn before is none").toBeUndefined();
    const only = edit(game, s, (es) => es.enc.enemies.slice(1).forEach((e) => (e.intent!.hesitate = true)));
    const after = endTurn(game, only, `land:${standing(S)[1]!.uid}`).state;
    expect(after.run.hp, "nobody hit her").toBe(only.run.hp);
    // On anything else it costs her 4, whether she lands or rides, and he hits as he meant to.
    const still = edit(game, lineFor(S, 5), (es) => es.enc.enemies.forEach((e) => (e.intent!.hesitate = true)));
    expect(landing(still, standing(S)[1]!.uid).words).toContain("Not his trick: you lose 4 health.");
    const lost = (s: GameState, end: string): number => s.run.hp - endTurn(game, s, end).state.run.hp;
    expect(lost(still, `land:${standing(S)[1]!.uid}`)).toBe(4);
    const mine = edit(game, same(still), (es) => es.enc.enemies.forEach((e) => (e.intent!.hesitate = true)));
    expect(lost(still, "ride") - lost(mine, "ride"), "a ride that isn't on it").toBe(4);
    expect(trickNow(after)!.n).toBe(1);
    expect(hpOf(after, him)).toBe(112);
  });
  // Regression (played by hand, 2026-12-25): a line that ended on his kind took its price all the same where he fell by it, and said "Not his trick", while his own sign had just let it go.
  it("takes nothing for a landing that ends on his kind, though he falls by it", () => {
    const him = first(S), still = edit(game, S, (es) => es.enc.enemies.forEach((e) => (e.intent!.hesitate = true)));
    const ending = (on: number): GameState => edit(game, tricksFor(still, [[500, KINDS[on]!]]), (es) => void (lineIn(game, es.state).tricksThisTurn = 1));
    const his = trickNow(S)!.on[0]!, lost = (s: GameState): number => s.run.hp - endTurn(game, s, `land:${him}`).state.run.hp;
    expect(lost(ending(his))).toBeLessThan(lost(ending((his + 1) % KINDS.length)));
    expect(landing(ending(his), him).words).not.toContain("you lose");
  });
  it("is out of the fight at the third, for 40 coin where she owes nothing", () => {
    let s = S;
    for (let i = 0; i < 2; i++) s = endTurn(game, same(s), "ride").state;
    const him = first(s);
    const { state: after, events } = endTurn(game, same(s), "ride");
    expect(paid(events)).toBe(40);
    expect(standing(after).some((e) => e.uid === him)).toBe(false);
    expect(trickNow(after)!.state).toBe("done");
  });
  it("sends one last who goes down to nothing but his own trick", () => {
    let s = S;
    while (toCome(s) > 0) s = endTurn(game, lineFor(unhurt(s), 500), `land:${first(s)}`).state;
    expect(standing(s)).toHaveLength(1);
    const him = first(s);
    s = unhurt(s);
    expect(trickNow(s)!.key).toBe("a2-debt");
    expect(viewOf(s).spot.trick?.says).toContain("Only a landing that ends on his kind of trick hits him");
    expect(viewOf(lineFor(s, 500)).lands.map((l) => l.foe), "a plain card's line").toEqual([]);
    const kind = KINDS[trickNow(s)!.on[0]!]!;
    const signs = (x: GameState) => read(game, x).enc.enemies.map((e) => spotTraits(read(game, x), lineIn(game, x), e.uid).map((t) => t.id));
    expect(signs(s)).toEqual([["his_only", `his_${kind}`]]);
    const his = edit(game, tricksFor(s, [[500, kind]]), (es) => void (lineIn(game, es.state).tricksThisTurn = 1));
    expect([viewOf(his).lands.map((l) => l.foe), signs(his)]).toEqual([[him], [[`his_${kind}`]]]);
    expect(over(endTurn(game, his, `land:${him}`).state)).toBe(true);
  });
  it("takes her oldest debt with him where she owes one", () => {
    let s = unhurt(spotFight("a2-debt", { debt: owing }));
    for (let i = 0; i < 3; i++) s = endTurn(game, same(s), "ride").state;
    expect(debtsOwed(read(game, s)).map((d) => d.id)).toEqual([2]);
  });
});

describe("Gravy", () => {
  it("boils over on the eighth card played, over the turns: 80 to each of them and 12 to her", () => {
    const S = spotFight("a2-gravy", {}, Array.from({ length: 12 }, () => "ollie"));
    const s = edit(game, S, (es) => {
      es.enc.player.energy = 9;
      lineIn(game, es.state).spot.trick!.n = 6;
    });
    const play = (x: GameState) => act(game, x, `play:${read(game, x).enc.piles.hand[0]!.uid}`);
    const seven = play(s).state;
    expect(trickNow(seven)!.n).toBe(7);
    expect(standing(seven).map((e) => e.hp)).toEqual([144, 112]);
    const eight = play(seven).state;
    expect(trickNow(eight)!.n).toBe(0);
    expect(standing(eight).map((e) => e.hp)).toEqual([64, 32]);
    expect(eight.run.hp).toBe(seven.run.hp - 12);
  });
});

describe("Two Licences", () => {
  const S = unhurt(spotFight("a2-fees"));
  const two = [[3, "spin"], [3, "spin"], [3, "flip"], [3, "flip"]] as const;
  it("keeps both Privateers off her on a turn that ends with her two longest kinds level, and pays the first time", () => {
    const s = tricksFor(withGrip(S, 9), two);
    const { state: after, events } = endTurn(game, s, "ride");
    expect(paid(events)).toBe(25);
    // They close in on a ride, and that is all.
    expect(after.run.hp).toBe(s.run.hp - viewOf(s).closing.next);
    expect(paid(endTurn(game, tricksFor(after, two), "ride").events)).toBe(0);
  });
  it("wants them level, and two of each", () => {
    expect(viewOf(tricksFor(S, two.slice(1))).ride.trick).toBeUndefined();
    expect(viewOf(tricksFor(S, [two[0], two[2]])).ride.trick).toBeUndefined();
  });
  // Regression (2026-12-23, a test player's F13): in hand it read "(26 now)", and added nothing, since its own flip made
  // the two kinds level.
  it("Come At Me says in hand what it adds, with its own flip on the bar: level, nobody but the hit they close in with", () => {
    const S = plantHand(game, fightOf(game, fight("a2-fees"), [...STARTER, "come_at_me"], { difficulty: "hard", act: 2, hp: 60 }), ["come_at_me"]);
    const read = (tricks: readonly (readonly [number, Kind])[]) => {
      const s = tricksFor(S, tricks);
      const v = observe(game, s).screen;
      const says = v.view === "encounter" ? /\((\d+) now\)/.exec(v.hand[0]!.text ?? "")?.[1] : null;
      return [Number(says), viewOf(play(game, s, inHand(game, s, "come_at_me")[0]!).state).points.tricks - viewOf(s).points.tricks];
    };
    const { first } = lineTuning(game).closing;
    expect(read(two.slice(0, 3)), "it makes them level: neither hits her").toEqual([first, first]);
    const [says, adds] = read(two);
    expect(says, "and here it makes them uneven").toBeGreaterThan(first);
    expect(adds).toBe(says);
  });
});

describe("The Larder", () => {
  const S = unhurt(spotFight("a2-larder"));
  const pair = (k: Kind) => [[3, k], [3, k]] as const;
  it("has four shelves with 20 coin on each, for a landing all of one kind, whichever kind it is", () => {
    let s = S;
    // Whoever has hold of her, or the first of them.
    const on = (x: GameState) => viewOf(x).lands[0]!;
    for (const [i, k] of (["grind", "grind", "hands", "flip"] as const).entries()) {
      expect(trickNow(s)!.on).toHaveLength(i);
      const r = endTurn(game, tricksFor(s, pair(k)), on(tricksFor(s, pair(k))).payload);
      s = r.state;
      expect(paid(r.events)).toBe(20);
    }
    expect(trickNow(s)!.state).toBe("done");
    expect(on(tricksFor(s, pair("spin"))).landing.trick).toBeUndefined();
  });
  it("comes down on the one she lands on, who does nothing that turn but eat", () => {
    const s = tricksFor(S, pair("spin"));
    const [him, other] = standing(S).map((e) => e.uid) as [number, number];
    expect(landing(s, him).landing.trick?.says).toBe("All spins: a shelf comes down, and he stops to eat.");
    expect(forecastTurn(read(game, s), { payload: `land:${him}` }).bySource.map((x) => x.actor)).toEqual([other]);
    expect(forecastTurn(read(game, tricksFor(S, [[3, "spin"], [3, "flip"]])), { payload: `land:${him}` }).bySource).toHaveLength(2);
  });
  it("wants two at the least, and no other kind", () => {
    expect(landing(tricksFor(S, [[3, "spin"]]), first(S)).landing.trick).toBeUndefined();
    expect(landing(tricksFor(S, [[3, "spin"], [3, "spin"], [3, "flip"]]), first(S)).landing.trick).toBeUndefined();
  });
});

describe("Acquired", () => {
  const S = unhurt(spotFight("a2-rubble"));
  it("has a step eaten for every Crawler left up, who doesn't bite, and is over with the last of them, for the Velvet Rope", () => {
    let s = S;
    for (const left of [4, 2]) {
      s = endTurn(game, lineFor(s, 0), "ride").state;
      expect(6 - trickNow(s)!.n).toBe(left);
    }
    const price = viewOf(s).ride;
    expect(price.trick?.ends).toBe(true);
    const out = endTurn(game, s, "ride").state;
    expect(over(out)).toBe(true);
    expect(partOffered(out)).toEqual([part("velvet_rope")]);
  });
  it("has the Attendant at the back: no landing reaches him while a Crawler stands", () => {
    const him = first(S);
    const lands = (s: GameState) => viewOf(s).lands.map((l) => l.foe);
    expect(lands(lineFor(S, 500))).not.toContain(him);
    const s = endTurn(game, lineFor(S, 500), `land:${standing(S)[1]!.uid}`).state;
    expect(hpOf(s, him), "nor runs on to him").toBe(128);
    expect(lands(lineFor(s, 10))).toEqual([him]);
  });
  it("is an ordinary fight once the Attendant is down", () => {
    const him = first(S);
    const s = endTurn(game, lineFor(edit(game, S, (es) => void (es.enc.enemies = es.enc.enemies.slice(0, 1))), 128), `land:${him}`).state;
    expect(trickNow(s)!.state).toBe("gone");
  });
});

// Regression (2026-12-24, somebody's whole evening): two men sent home had taken 100 off the Town Clock, and on the map he
// was as whole as before; his fight alone said so. What a place leaves for a later fight is on the map as that fight opens with it.
describe("what a place has left on a fight ahead", () => {
  const of = { home: 2, tip: 1, licence: 1, unseen: 1 };
  /** The fight, opened with those marks of its act, or with none. */
  const opened = (key: string, difficulty: "regular" | "hard", act: number, marks: ActMarks["of"]): GameState => {
    const s = fightOf(game, fight("a1-first-boots"), STARTER, { difficulty, act: act as never });
    Object.assign(s.run.mech!, { line: { bar: null, notches: {}, marks: { act, of: marks } } });
    return nextFight(game, s, fight(key));
  };
  it("is said for a fight just where that fight opens with it", () => {
    const seen = new Set<string>();
    for (const difficulty of ["regular", "hard"] as const)
      for (const [key, { act: n }] of Object.entries(FIGHTS)) {
        // Nothing of the last act leaves anything behind it.
        if (n === 4) continue;
        const s = opened(key, difficulty, n, of), es = read(game, s), l = lineIn(game, s), kase = game.content.cases[fight(key)]!;
        const left = leftAt(kase, { act: n, of }, n, difficulty === "hard"), has = (m: ActMark) => left.find((x) => x.mark === m);
        const traits = es.enc.enemies.flatMap((e) => spotTraits(es, l, e.uid)), named = (id: string) => traits.find((t) => t.id === id)?.name;
        expect(has("home")?.n, `${key}: men sent home`).toBe(named("sent_home"));
        if (has("home") !== undefined) expect(es.enc.enemies.some((e) => e.maxHp - e.hp === -Number(has("home")!.n.replace("\u2212", "-"))), `${key}: what they took`).toBe(true);
        expect(has("tip") !== undefined, `${key}: a tip`).toBe(grants(s).some((g) => g.grant === "more"));
        if (named("her_licence") !== undefined) expect(has("licence"), `${key}: the licence`).toBeDefined();
        const law = es.enc.enemies.filter((e) => [foe("provost"), foe("marshal")].includes(e.enemy));
        expect(has("unseen") !== undefined, `${key}: nobody saw her`).toBe(law.length > 0);
        for (const e of law) expect(e.intent?.hesitate, `${key}: his first move`).toBe(true);
        for (const x of left) seen.add(x.mark);
      }
    expect([...seen].sort()).toEqual(Object.keys(of).sort());
  });
  it("is gone with the act it was got in, and stands nowhere where she has none", () => {
    const boss = game.content.cases[fight("a1-boss")]!;
    expect([leftAt(boss, undefined, 1, true), leftAt(boss, { act: 1, of: {} }, 1, true), leftAt(boss, { act: 1, of }, 2, true)]).toEqual([[], [], []]);
    expect(leftAt(boss, { act: 1, of }, 1, true).map((x) => [x.n, x.says])).toEqual([["\u2212100", "\u2212100: the two men you sent home got to him first."]]);
  });
});
