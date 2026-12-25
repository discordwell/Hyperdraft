// The frame the common things' questions stand on (mechanics/cage/foes; 2026-12-22): every hook is asked at its place in
// a card and in the turn's end, and the shared operations (goes along, waits, gets out, judged at the door, the push, a
// whole card, a noise again) do what the design's section 3 says, for made-up questions put on two things that no fight
// deals.

import { afterEach, describe, expect, it } from "vitest";
import { caseId, enemyId, mechFoePuts } from "../../../../packages/core/src/index.ts";
import { describeEnemy, foeOrder, movesAhead, plainSentence } from "../../../../packages/wiki/src/behaviour.ts";
import type { Readings } from "../../../../packages/wiki/src/own.ts";
import { checkClaim, simulateFights } from "../../../../packages/wiki/src/simulate.ts";
import { game } from "../../content/index.ts";
import { extraDog } from "../../mechanics/cage/foes/extra_dog.ts";
import type { Foe } from "../../mechanics/cage/foes/foe.ts";
import { FOES, keyOf, ruleOf } from "../../mechanics/cage/foes/index.ts";
import { kitOf } from "../../mechanics/cage/rules.ts";
import { ruleCtx } from "../../mechanics/cage/data.ts";
import { cagePort } from "../../mechanics/cage/port.ts";
import type { FoeSign } from "../../mechanics/types.ts";
import { READINGS, STRONG_DECK } from "../../wiki/readings.ts";
import { cageEvents, cageIn, edit, endTurn, frightOf, read, thingAt } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, press, viewOf } from "../helpers/foe-fight.ts";

// The thing with a thousand eyes (nerve 29, push 11) and the hall monitor (nerve 34, push 13): kept for the testers.
const table = FOES as Record<string, Foe>;
const says = (): string => "A made-up question.";
afterEach(() => {
  delete table["eyes"];
  delete table["monitor"];
  table["extra_dog"] = extraDog;
});
const cageOf = (f: FoeFight) => cageIn(f.s, f.game);
const fright = (f: FoeFight, i: number): number => frightOf(f.s, thingAt(f.s, i, f.game), f.game);

describe("the table", () => {
  const kinds = new Set(Object.keys(game.content.enemies).map(keyOf));
  it.each(Object.keys(FOES))("%s names a thing of the game, and asks in one sentence of twenty words at most", (key) => {
    expect(kinds.has(key)).toBe(true);
    for (const hard of [false, true]) {
      const line = FOES[key]!.says(hard, 1);
      expect(line.split(/\s+/).length).toBeLessThanOrEqual(20);
      expect(line).toMatch(/^[A-Z].*[.]$/);
    }
    expect(ruleOf(key).length).toBeGreaterThan(0);
  });
});

// The page hides every hit where the end clears the room (client/turn.tsx `clears`), so the last things shut in may ask nothing
// that costs him health first. Regression (a fresh player, 2026-12-22): Law's Left Hand did, from inside.
describe("a door that shuts on all that is left", () => {
  it.each(Object.keys(FOES))("%s, alone in the cage with five cards left in the hand: costs him nothing", (key) => {
    for (const hard of [false, true]) {
      const end = asShown(foeFight([{ key, in: true }], ["surprise", "duck", "encore", "put_up_bars", "hello"], { bars: 60, hard }));
      expect(end.after.s.screen.screen === "encounter" && end.after.s.screen.enc.outcome === null ? "goes on" : end.lost).toSatisfy((x: unknown) => x === 0 || x === "goes on");
    }
  });
});

// Regression (2026-12-22): the Extra Dog's page said it alternates sitting and fetching, and the Fire Eater's that
// something else comes "when the fight calls for it", so no turn of either could be planned from it.
describe("a move a thing's own rule puts in", () => {
  const putters = Object.values(game.content.enemies).filter((e) => mechFoePuts(game, e.id) !== null);

  it.each(putters.map((e) => [e.name, e] as const))("%s: is no part of its order, and its page and its hover's page say when it comes", (_name, e) => {
    const put = mechFoePuts(game, e.id)!;
    const { pattern } = e;
    expect([...pattern.opener, ...(pattern.then.kind === "cycle" ? pattern.then.order : pattern.then.options.map((o) => o.action))]).not.toContain(put.move);
    expect(describeEnemy(game, e).sentences.map(plainSentence).join(" ")).toContain(put.says);
    expect(foeOrder(game, e)).toContain(put.says);
  });

  /** The claim on the dog's sentence, over a few fights of its room. */
  const held = (readings: Readings) => {
    const e = game.content.enemies[enemyId("beast_a3_extra_dog")]!;
    const tracks = simulateFights(game, 6, [caseId("beast_a3_extra_dog")], readings).enemies.get(e.id)!;
    return checkClaim(describeEnemy(game, e).claims.find((c) => c.kind === "put")!, tracks);
  };

  it("is held in play to a reading of its sentence, which fails a rule that does otherwise and a sentence nobody has read", () => {
    expect(held(READINGS)).toMatchObject({ ok: true });
    const { puts } = extraDog;
    table["extra_dog"] = { ...extraDog, puts: { move: puts!.move, when: (x) => x.kit.loose().length <= 2 } };
    expect(held(READINGS)).toMatchObject({ ok: false });
    table["extra_dog"] = { ...extraDog, says: () => "It sits while two things or more are loose." };
    expect(held(READINGS)).toMatchObject({ ok: false, detail: "the game's wiki has no reading of “It sits while two things or more are loose.”" });
  });

  // Regression (the wiki check of 2026-12-22): SCP-682's sentence held for 0 of 4,800 moves, for the check's player had the
  // starter deck, which never brings 40 Fright in one turn, so the check failed a sentence that was true.
  it("is seen in play for a thing only a strong turn moves, with the deck the wiki names for it", () => {
    const e = game.content.enemies[enemyId("beast_a3_scp_682")]!;
    const claim = describeEnemy(game, e).claims.find((c) => c.kind === "put")!;
    const over = (deck: typeof STRONG_DECK) => checkClaim(claim, simulateFights(game, 40, [caseId("beast_a3_reptile")], READINGS, deck).enemies.get(e.id)!);
    expect(over(STRONG_DECK)).toMatchObject({ ok: true });
    expect(over([])).toMatchObject({ ok: false });
  });
});

// Regression (2026-12-23, the wiki's own check: "Foxhound: opens, 1100 of 4600 differ"): two of the three at Loose Dogs growl
// in place of showing their teeth and then snap, and the page said "Always opens with Show Its Teeth". The hover of one that
// growls had it show its teeth next, over a sign that said it hits for 12.
describe("a move a room has a thing make before its order", () => {
  const rooms = Object.values(game.content.cases).filter((c) => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)].some((e) => e.opensWith !== undefined));
  const tracks = simulateFights(game, 4, rooms.map((c) => c.id), READINGS).enemies;
  const kinds = [...new Set(rooms.flatMap((c) => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)]).flatMap((e) => (e.opensWith === undefined ? [] : [e.enemy])))];

  it.each(kinds)("%s: its page says what it opens with, and where its order goes on, as the fights deal it", (id) => {
    const b = describeEnemy(game, game.content.enemies[id]!);
    const claims = b.claims.filter((c) => c.kind === "opens" || c.kind === "opensWith" || c.kind === "cycle");
    expect(claims.map((c) => c.kind)).toContain("opensWith");
    for (const c of claims) expect(checkClaim(c, tracks.get(id)!, new Map(), new Map(), b.setByFight), `${id}: ${c.kind}`).toMatchObject({ ok: true });
  });

  it("the corgi's page and its hover both have one that put its front down wag next", () => {
    const dog = game.content.enemies[enemyId("beast_a3_corgi")]!;
    const down = dog.pattern.actions.find((a) => a.name === "Front Down, Rear Up")!.id;
    const page = describeEnemy(game, dog).sentences.map(plainSentence);
    expect(page[0]).toMatch(/^Opens with Jump Up 5, then alternates Wag, Wag/);
    expect(page[1]).toMatch(/^In some fights it opens with Front Down, Rear Up: .*, then goes straight to Wag, Wag\.$/);
    expect(foeOrder(game, dog, undefined, true, down)).toBe("After this move its moves go in order: Wag, Wag, then Sit on You, then round again.");
    expect(movesAhead(game, dog, down, 3)).toEqual(["Front Down, Rear Up", "Wag, Wag", "Sit on You"]);
  });
});

// Regression (2026-12-24): both of the Doorman's pages said at each of his moves what his door does where the hit is blocked.
describe("a move's words on a page", () => {
  const page = (kind: string): string => describeEnemy(game, game.content.enemies[enemyId(`beast_a3_${kind}`)]!).sentences.map(plainSentence).join(" ");

  it.each(["gate_one", "gate_two"])("%s: what his door does stands there once, for each move that hits", (form) => {
    expect(page(form)).toContain("On each move that hits, if none of it gets past your Block, it swings back on him: ");
    expect(page(form).split("swings back")).toHaveLength(2);
    expect(page(form).split("the first in line")).toHaveLength(form === "gate_two" ? 2 : 1);
  });

  it("the Extra Dog sits and stares, for nothing", () => expect(page("extra_dog")).toMatch(/^Every turn: Sit and Stare\. Its own rule puts in Get Up 8x3\./));
});

describe("the order the hooks are asked in", () => {
  it("on a card: where it lands, the noise, each run-in, the card done", () => {
    const heard: string[] = [];
    const log = (who: string): Foe => ({
      says,
      reaches: () => (heard.push(`${who} reaches`), null),
      at: {
        aim: () => void heard.push(`${who} aim`),
        hears: (_x, p) => (heard.push(`${who} hears`), p.n),
        ran: (_x, p) => void heard.push(`${who} ran${p.mine ? "" : " by another"}`),
      },
      done: (_x, c) => void heard.push(`${who} done ${c.landed}`),
    });
    const f = foeFight([{ key: "eyes", fright: 28 }, "monitor"], ["found_you"]);
    table["eyes"] = log("eyes");
    table["monitor"] = log("monitor");
    const g = foeFight([{ key: "eyes", fright: 28 }, "monitor"], ["found_you"]);
    expect(cageOf(f).foes).toBeUndefined();
    playIn(g, 0, 0);
    const once = heard.filter((x) => !x.includes("hears"));
    expect(once).toEqual(["eyes reaches", "monitor reaches", "eyes aim", "monitor aim", "eyes ran", "monitor ran by another", expect.stringMatching(/^eyes done/), expect.stringMatching(/^monitor done/)]);
  });

  it("at his turn's end: what types, who walks in, what forgets, who is pulled out, then the door, then what it shut without", () => {
    const heard: string[] = [];
    const log = (who: string): Foe => ({
      says,
      types: () => void heard.push(`${who} types`),
      walks: () => void heard.push(`${who} walks`),
      overnight: () => void heard.push(`${who} overnight`),
      pulls: () => void heard.push(`${who} pulls`),
      slips: (_x, d) => (heard.push(`${who} slips ${d.bars}/${d.push}`), null),
      shut: (_x, d) => void heard.push(`${who} shut without it, ${d.cell.heads}`),
    });
    table["eyes"] = log("eyes");
    table["monitor"] = log("monitor");
    const f = foeFight(["eyes", { key: "monitor", in: true }], [], { bars: 20 });
    heard.length = 0;
    endTurn(f.s, "press", f.game);
    // The turn's own copies are asked first; the last six are the turn's.
    expect(heard.slice(-6)).toEqual(["eyes types", "eyes walks", "eyes overnight", "eyes pulls", "monitor slips 20/13", "eyes shut without it, 1"]);
  });

  it("nothing that is just in takes part in the turn's end", () => {
    let walked = 0;
    table["eyes"] = { says, walks: () => void (walked += 1) };
    const f = foeFight(["eyes", "monitor"]);
    const g = { ...f, s: edit(f.s, (es) => void (es.enc.enemies[0]!.justIn = true), f.game) };
    endTurn(g.s, "press", g.game);
    expect(walked).toBe(0);
  });
});

describe("goes along", () => {
  it("runs in right behind its leader with the Fright it has and no panic, a run-in of its own", () => {
    table["monitor"] = { says, at: { ran: (x, p) => void (!p.mine && x.kit.goIn(x.uid)) } };
    const f = foeFight([{ key: "eyes", fright: 28 }, { key: "monitor", fright: 5 }], ["found_you"]);
    const g = playIn(f, 0, 0);
    expect(cageOf(g).inCage).toEqual(f.things);
    expect(cageEvents(g.events).filter((e) => e.startsWith("ran"))).toHaveLength(2);
    expect([lineOf(g, 1).fright, lineOf(g, 1).panic]).toEqual([fright(g, 1), 0]);
    expect(lineOf(g, 1).fright).toBeLessThan(lineOf(g, 1).nerve);
  });
});

describe("waits", () => {
  /** The Eyes keep the Monitor out while they are loose. */
  const keeper: Foe = { says, waits: (x, th) => !x.inside && th.uid !== x.uid };

  it("stays loose past its nerve, more Fright is panic, it can be aimed at, and it makes its move", () => {
    table["eyes"] = keeper;
    const f = foeFight(["eyes", { key: "monitor", fright: 33 }], ["found_you", "found_you"]);
    const g = playIn(playIn(f, 0, 1), 1, 1);
    expect(cageOf(g).inCage).toEqual([]);
    expect(lineOf(g, 1)).toMatchObject({ inCage: false, waits: true });
    expect(lineOf(g, 1).panic).toBeGreaterThan(0);
    expect(lineOf(g, 1).fright).toBe(34 + lineOf(g, 1).panic);
    const alone = asShown(foeFight(["eyes"]));
    expect(asShown(g).lost).toBeGreaterThan(alone.lost);
  });

  it("runs in right behind what kept it, the moment it lets go", () => {
    table["eyes"] = keeper;
    const f = foeFight([{ key: "eyes", fright: 20 }, { key: "monitor", fright: 33 }], ["surprise", "found_you"]);
    const g = playIn(f, 0, 1);
    expect(cageOf(g).inCage).toEqual([]);
    expect(cageOf(playIn(g, 1, 0)).inCage).toEqual(f.things);
  });

  // Regression (2026-12-22): one kept by a thing behind it in the row was asked before that one had gone in, and stayed out.
  it("runs in with what kept it on the same card, though that stands behind it", () => {
    table["eyes"] = keeper;
    const f = foeFight([{ key: "monitor", fright: 33 }, { key: "eyes", fright: 28 }], ["encore"]);
    expect(cageOf(playIn(f, 0)).inCage).toEqual([f.things[1], f.things[0]]);
  });

  it("Last One In passes over it, and takes the next that fits", () => {
    table["eyes"] = keeper;
    const f = foeFight([{ key: "eyes", fright: 20 }, { key: "monitor", fright: 30 }], ["last_one"]);
    expect(cageOf(playIn(f, 0)).inCage[0]).toBe(f.things[0]);
  });
});

describe("judged at the door", () => {
  const slips = (at: number[] = []): Foe => ({ says, slips: (_x, d) => (at.push(d.push), "slips") });

  it("who can get out is judged on the whole push, gets out at half its nerve with no panic, and the rest are shut in", () => {
    const at: number[] = [];
    table["eyes"] = slips(at);
    const f = foeFight([{ key: "eyes", in: true, panic: 4 }, { key: "monitor", in: true }], [], { bars: 28 });
    expect(viewOf(f).door).toMatchObject({ press: "shut", heads: 1, slips: [f.things[0]] });
    const turn = asShown(f);
    expect([...new Set(at)]).toEqual([28]);
    const signs: readonly FoeSign[] = [{ foe: f.things[0]!, kind: "slips", on: { thing: f.things[0]! } }];
    expect(turn.signs).toEqual(signs);
    const c = cageOf(turn.after);
    expect([c.inCage, c.cells.map((x) => x.heads), c.bars, c.escaped]).toEqual([[], [1], 0, 1]);
    expect(lineOf(turn.after, 0)).toMatchObject({ fright: 14, panic: 0, out: 0, inCage: false });
  });

  it("short of the whole push nobody is judged: the cage bursts, or he holds it", () => {
    table["eyes"] = slips();
    const f = foeFight([{ key: "eyes", in: true }, { key: "monitor", in: true }], [], { bars: 23 });
    expect(asShown(f)).toMatchObject({ does: "burst", heads: 2, signs: [] });
    expect(asShown(f, "hold")).toMatchObject({ does: "shut", heads: 1 });
  });

  it("with nobody left there is no cell, and the bars are used up as at any door", () => {
    table["eyes"] = slips();
    const turn = asShown(foeFight([{ key: "eyes", in: true }, "monitor"], [], { bars: 15 }));
    expect([cageOf(turn.after).cells, cageOf(turn.after).bars, turn.heads]).toEqual([[], 0, 0]);
  });

  it("a door a card shuts in the middle of the turn is judged alike, and A Hundred Days holds what it takes", () => {
    table["eyes"] = slips();
    const slam = playIn(foeFight([{ key: "eyes", in: true }, "monitor"], ["slam"], { bars: 40 }), 0);
    expect([slam.signs.map((x) => x.kind), cageOf(slam).cells]).toEqual([["slips"], []]);
    const held = playIn(foeFight([{ key: "eyes", in: true }, "monitor"], ["hundred_days"], { bars: 40 }), 0);
    expect([held.signs, cageOf(held).cells.map((x) => x.heads)]).toEqual([[], [1]]);
  });

  it("its Creeped Out is halved and what it gathered is gone", () => {
    table["eyes"] = { ...slips(), enters: (x) => void (x.me.gathered = 5) };
    const f = foeFight([{ key: "eyes", in: true }, "monitor"], [], { bars: 40, before: (_es, c) => void (c.fam = { ...c.fam, dread: { creep: { [thingAt0]: { none: 5 } }, haunt: [], contagion: [], doubleTick: [] } }) });
    expect(lineOf(f, 0).push).toBe(16);
    const after = press(f).after;
    expect(lineOf(after, 0).push).toBe(11);
    expect(cageOf(after).fam?.dread?.creep[String(f.things[0])]).toEqual({ none: 2 });
  });
  /** The first thing a fight of these holds, by its uid. */
  const thingAt0 = String(foeFight(["eyes"]).things[0]);
});

describe("its own push", () => {
  it("is its number, what it gathered, its company and its panic, and There, There halves the whole once", () => {
    table["eyes"] = { says, enters: (x) => void (x.me.gathered = 3), pushes: (x) => 2 * (x.s.inCage.length - 1) };
    const f = foeFight([{ key: "eyes", in: true, panic: 4 }, { key: "monitor", in: true }], ["there_there"]);
    expect(lineOf(f, 0).push).toBe(11 + 3 + 2 + 4);
    expect(viewOf(f).push).toBe(20 + 13);
  });

  it("from outside it is on the bars only while something is in the cage", () => {
    table["eyes"] = { says, outside: () => true };
    expect(viewOf(foeFight(["eyes", "monitor"])).push).toBe(0);
    const f = foeFight(["eyes", { key: "monitor", in: true }], [], { bars: 20 });
    expect([viewOf(f).push, viewOf(f).door.press]).toEqual([24, "burst"]);
    expect(viewOf(foeFight([{ key: "eyes", in: true }, { key: "monitor", in: true }])).push).toBe(24);
  });
});

describe("a whole card", () => {
  it("is its act, its hits and its noise together, once, and not the Chalk's Fright", () => {
    const given: Record<string, number>[] = [];
    table["eyes"] = { says, done: (_x, c) => void given.push({ ...c.given }) };
    const f = foeFight(["eyes", "monitor"], ["surprise"], { before: (_es, c) => void (c.chalk.ready = 3) });
    const g = playIn(f, 0, 0);
    expect(given).toHaveLength(1);
    expect([given[0]![String(f.things[0])], given[0]![String(f.things[1])]]).toEqual([fright(g, 0) - 3, fright(g, 1) - 3 || undefined]);
    expect(cageOf(g).whole).toBeUndefined();
  });

  it("knows who was in the cage before it", () => {
    const was: (readonly number[])[] = [];
    table["eyes"] = { says, done: (_x, c) => void was.push(c.in) };
    playIn(foeFight([{ key: "eyes", fright: 28 }, "monitor"], ["found_you"]), 0, 0);
    expect(was).toEqual([[]]);
  });
});

describe("a noise again, before the door", () => {
  it("lands on everything, runs in what it scares, and the door is judged after it", () => {
    table["eyes"] = {
      says,
      types: (x) => {
        x.kit.noise(x.s.sound!);
        x.kit.runIn();
      },
    };
    const f = foeFight(["eyes", { key: "monitor", fright: 30 }], ["encore"], { bars: 30 });
    const g = playIn(f, 0);
    const landed = cageOf(g).sound!.landed;
    expect(cageOf(g).inCage).toEqual(landed >= 4 ? [f.things[1]] : []);
    const near = foeFight(["eyes", { key: "monitor", fright: 34 - landed - 1 }], ["encore"], { bars: 30 });
    const loud = playIn(near, 0);
    expect(cageOf(loud).inCage).toEqual([]);
    expect(viewOf(loud).door).toMatchObject({ press: "shut", then: { inside: [near.things[1]], push: 13 + landed - 1 } });
    const turn = asShown(loud);
    expect(cageOf(turn.after).cells.map((x) => x.heads)).toEqual([1]);
    expect(fright(turn.after, 0)).toBe(2 * landed);
  });
});

describe("what a thing holds", () => {
  it("falls once: as it is shut in, as it gets out, and as the fight closes", () => {
    const fell: string[] = [];
    table["eyes"] = { says, falls: (x, how) => void fell.push(`${x.uid} ${how}`) };
    const f = foeFight([{ key: "eyes", in: true }, "monitor"], [], { bars: 11 });
    const [eyes] = f.things;
    const shut = press(f).after;
    expect([fell, cageOf(shut).foes]).toEqual([[`${eyes} shut`], {}]);
    fell.length = 0;
    const burst = press({ ...f, s: edit(f.s, (_es, c) => void (c.bars = 0), f.game) }).after;
    expect([fell, Object.keys(cageOf(burst).foes!)]).toEqual([[`${eyes} burst`], [String(eyes)]]);
  });

  it("a fight saved before a thing had a rule goes on, and the thing has its state as the next turn starts", () => {
    const f = foeFight(["eyes", "monitor"]);
    expect(cageOf(f).foes).toBeUndefined();
    let started = 0;
    table["eyes"] = { says, starts: () => void (started += 1), walks: () => void (started += 100) };
    const after = press(f).after;
    expect([Object.keys(cageOf(after).foes!), started]).toEqual([[String(f.things[0])], 1]);
  });
});

describe("where an aimed card lands", () => {
  it("on another, whole, and nowhere", () => {
    let to: "monitor" | "none" = "monitor";
    table["monitor"] = { says, reaches: (x, _card, at) => (at.uid === x.uid ? null : to === "none" ? [] : [x.uid]) };
    const f = foeFight(["eyes", "monitor"], ["surprise"]);
    const other = playIn(f, 0, 0);
    expect(fright(other, 1)).toBeGreaterThan(fright(other, 0));
    // Its noise still lands.
    to = "none";
    const none = playIn(f, 0, 0);
    expect([fright(none, 0), fright(none, 1)]).toEqual([fright(other, 0), fright(other, 0)]);
  });
});

describe("its card and its hit", () => {
  it("a card it shuts is refused with its reason, and a hit at once is met by his Block", () => {
    table["eyes"] = { says, shuts: () => "the Eyes are on it", pulls: (x) => x.strikeFlat(9) };
    const f = foeFight(["eyes", "monitor"], ["found_you"]);
    expect(() => playIn(f, 0, 0)).toThrow("not legal");
    const es = read(f.s, f.game);
    es.enc.player.block = 4;
    const kit = kitOf(cageOf(f), cagePort(es, null), ruleCtx(es));
    expect(kit.loose()).toHaveLength(2);
    expect(asShown(f).lost).toBeGreaterThanOrEqual(9);
  });
});
