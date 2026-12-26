// What a player reads: the words of the cards and the rules, the lines of the log and what the screen shows (KEPT.md,
// bugs 34, 49 and 57, rulings 18, 56 and 57, promise 15).

import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { GameEvent, Mechanic } from "../../../packages/core/src/index.ts";
import { cardTextAt, legalActions, observe, relicText, step, topTier } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { story } from "../bible/story.ts";
import { SAYS_LOUD } from "../client/reads.ts";
import { game } from "../content/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { KIND_KEYS, kindId } from "../mechanics/cage/cards.ts";
import { cageCounts } from "../mechanics/cage/counts.ts";
import { thingDataOf } from "../mechanics/cage/data.ts";
import { FOES, ruleOf, saysOf } from "../mechanics/cage/foes/index.ts";
import { SHOT } from "../mechanics/cage/foes/scout.ts";
import { lostTip } from "../mechanics/cage/moves.ts";
import { IDLE_SAID, MARKS, REFUSED, cageLine } from "../mechanics/cage/words.ts";
import { CAGE_EVENTS, FAMILY_IDS } from "../mechanics/types.ts";
import { QUESTIONS } from "../wiki/questions.ts";
import { terms } from "../wiki/terms.ts";
import { act, flat } from "./helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "./helpers/foe-fight.ts";
import { foeFight, moveOf, playIn, press, viewOf } from "./helpers/foe-fight.ts";

const strings = (x: unknown): readonly string[] => (typeof x === "string" ? [x] : typeof x === "object" && x !== null ? Object.values(x).flatMap(strings) : []);
const cards = Object.values(game.content.cards).flatMap((c) => Array.from({ length: topTier(game) + 1 }, (_, tier) => ({ name: c.name, text: cardTextAt({ game, combat: null }, c, tier) })));
const trophies = Object.values(game.content.relics).map((r) => ({ name: r.name, text: relicText({ game, combat: null }, r) }));

describe("a card or a trophy", () => {
  // 2026-12-21, 12-22, 12-24: longer words ran out of the box, or took the picture's place, in a full hand at the smallest page; the Loud
  // stands on the horn. And of a trophy with two rules a player said that he had read it three times.
  it("says no more than leaves a card its picture, and a trophy one thing, a boss's its price besides", () => {
    const MOST = 108;
    expect(cards.filter((c) => c.text.replace(SAYS_LOUD, "").length > MOST)).toEqual([]);
    expect(trophies.filter((r) => r.text.length > MOST || r.text.split(/(?<=[.!?]) /).length > 2)).toEqual([]);
  });

  // 2026-12-24.
  it("has a name nothing else in the game has", () => {
    const { enemies, cards: kinds, relics } = game.content, names = (xs: Readonly<Record<string, { readonly name: string }>>) => Object.values(xs).map((x) => x.name);
    // One thing may stand in several acts, and has one name in all.
    const all = [...names(kinds), ...names(relics), ...new Set(names(enemies)), ...terms.terms.map((t) => t.name)].map((n) => n.toLowerCase());
    expect(all.filter((n, i) => all.indexOf(n) !== i)).toEqual([]);
  });
});

describe("whatever a player reads", () => {
  const said = {
    cards: cards.map((c) => c.text), trophies: trophies.map((r) => r.text),
    words: strings(game.words),
    rules: Object.values(game.rules.mechanics).flatMap((m) => (m as Mechanic).rules.map((r) => r.text)),
    foes: Object.keys(FOES).flatMap((k) => [...ruleOf(k), saysOf(k, false) ?? "", saysOf(k, true) ?? ""]),
    lines: CAGE_EVENTS.flatMap((ev) => [0, 1, 3].flatMap((n) => [[], ["D-Class 1"], ["D-Class 1", "D-Class 2"]].map((names) => cageLine(ev, n, names) ?? ""))),
    counts: cageCounts().map((c) => c.says),
    marks: [...strings(MARKS), ...strings(IDLE_SAID), REFUSED.runNone()],
    wiki: [...terms.terms.flatMap((x) => [x.name, x.short, ...strings(x.page)]), ...Object.values(QUESTIONS).flat().flatMap((x) => [x.q, x.a])],
  };
  const without = (word: RegExp, where: Readonly<Record<string, readonly string[]>> = said): void => {
    for (const [at, all] of Object.entries(where)) expect([at, all.filter((s) => word.test(s))]).toEqual([at, []]);
  };

  // 2026-12-23, 12-24: three words stood for one strip, and "Fill its bar" beside "Put up 6 bars" was read as the cage's.
  it("calls what fills on a thing its Fright, and says none of the words that were taken out", () => {
    for (const all of Object.values(said)) expect(all.length).toBeGreaterThan(5);
    without(/\b(?:nerve|panic)|\b(?:its|his|their|whose|thing's) bar\b/i);
    without(/big noise|On Camera/i);
    without(/extra push|point of/i, { cards: said.cards, trophies: said.trophies });
  });

  // BRIEF 5.166, 2026-12-25; LN702.
  it("has a black box before O5, and no other name for her", () => {
    const { people, enemies, cases, flags, acts, map, narration, intro } = game.content;
    const her = { ...said, story: strings([story.cast.map((c) => c.name), story.scenes.map((s) => s.title), story.strings]), names: strings([people, enemies, cases, flags, acts, map, narration, intro]) };
    const BOXED = /█+\u00a0O5\b/g;
    without(/\bDirector\b|\bO-?5\b/, Object.fromEntries(Object.entries(her).map(([at, all]) => [at, all.map((s) => s.replace(BOXED, ""))])));
    expect(her.names.filter((s) => s.match(BOXED) !== null).length).toBeGreaterThan(2);
  });
});

describe("the log", () => {
  // 2026-12-22: Over Your Shoulder's second hit was read aloud as "Cage: aims:again 0."
  it("has words for every event the rules can tell", () => {
    const dir = new URL("../mechanics/", import.meta.url), name = new RegExp(`"((?:${[...FAMILY_IDS, "trophies", "dares"].join("|")}):[A-Za-z_]+)"`, "g");
    const sent = readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".ts")).flatMap((f) => [...readFileSync(new URL(f, dir), "utf8").matchAll(name)].map((m) => m[1]!));
    const events = [...new Set([...CAGE_EVENTS, ...sent])];
    expect(events.length).toBeGreaterThan(CAGE_EVENTS.length);
    expect(events.filter((ev) => [0, 1, 2].some((n) => ((line) => line === null || /[a-z]:[a-z]/i.test(line))(cageLine(ev, n, ["D-Class"]))))).toEqual([]);
  });

  it("reads out no event's name as a card is played and the turn ends", () => {
    const wordless = new Set<string>();
    for (const k of KIND_KEYS) {
      const f = foeFight([{ key: "grey", fright: 3 }, { key: "moth", fright: 2 }, { key: "moth", in: true }], [k, "surprise", "duck"], { bars: 9 });
      const play = legalActions(game, f.s).find((l) => l.action.t === "play" && l.action.card === f.hand[0]);
      if (play === undefined) continue;
      const played = act(f.s, play.key, game), end = legalActions(game, played.state).find((x) => x.action.t === "endTurn");
      const events: readonly GameEvent[] = flat([...played.events, ...(end === undefined ? [] : act(played.state, end.key, game).events)]);
      for (const e of events) if (e.e === "mech" && e.told === undefined) wordless.add(`${e.by} ${e.ev} (${k})`);
    }
    expect([...wordless]).toEqual([]);
  });

  // 2026-12-13: "loses its next move" stood there twice for one prize, and who fell back to half as it got out "mends 4".
  it("tells a lost move once, and calls it no mending when a thing gets out", () => {
    const f = foeFight(["monitor", { key: "guard", in: true }], ["prize"]), told = (key: string): string => {
      const { state, events } = act(f.s, key, game);
      return narrate(events, observe(game, f.s), observe(game, state)).join(" ");
    };
    expect(told(`play:${f.hand[0]}:e${f.things[0]}`).match(/loses its next move/g)).toHaveLength(1);
    expect(told("endTurn:press")).toMatch(/gets back \d+ Fright/);
    expect(told("endTurn:press")).not.toMatch(/\bmends\b/);
  });

  // 2026-12-14: a card did nothing and said nothing.
  it("says why where a card's count finds nothing, or the door it shuts stays open", () => {
    const told = (k: KindKey, f: FoeFight = foeFight(["monitor"], [k])): string => {
      const aimed = legalActions(game, f.s).some((l) => l.action.t === "play" && l.action.target !== null);
      return flat(playIn(f, 0, aimed ? 0 : null).events).flatMap((e) => (e.e === "mech" ? [e.told ?? ""] : [])).join(" ");
    };
    expect(told("head_count")).toContain("The cage is empty: there is nothing in it to read.");
    expect(told("unboxing")).toContain("You have no Hype to read.");
    expect(told("slam")).toContain("The cage is empty, so the door stays open.");
    expect(told("slam", foeFight([{ key: "guard", in: true }], ["slam"], { bars: 1 }))).toContain("The bars are short, so the door stays open.");
  });

  // 2026-12-24: the list had Little Bear 2 and 3, by which a command names them, and the cage's lines Little Bear 1 and 2.
  it("numbers those of one name as the list a command reads does, in every room", () => {
    let alike = 0;
    for (const { id } of Object.values(game.content.cases)) {
      const s = encounterState(game, { caseId: id, difficulty: "regular", soured: false, deck: Array.from({ length: 6 }, () => ({ card: kindId("duck"), upgraded: false, tier: 0 })), relics: [], flags: [], hp: 70 }, 1);
      const o = observe(game, s), text = renderObservation(o);
      if (o.screen.view !== "encounter") throw new Error(`${id} is no fight`);
      const listed = [...text.slice(text.indexOf("Enemies:")).matchAll(/^ {2}([^:\n]+): /gm)].map((m) => m[1]!);
      const caged = [...text.matchAll(/^ {2}(\S.*?) \(class (?:Safe|Euclid|Keter)\): Fright /gm)].map((m) => m[1]!);
      // The gap in SCP-3125's room is nobody's.
      expect([id, caged.length]).toEqual([id, o.screen.enemies.filter((e) => thingDataOf(game, e.enemy)?.aside !== true).length]);
      expect([id, caged.filter((x) => !listed.includes(x))]).toEqual([id, []]);
      if (new Set(o.screen.enemies.map((e) => e.name)).size < o.screen.enemies.length) alike++;
    }
    expect(alike).toBeGreaterThan(0);
  });

  // 2026-12-26: "SCP-023 sits and stares, and does nothing" was the burst's, and stood under a door held as well, after which it hit three times. And
  // SCP-3198 was said to shoot whoever stood before it in his turn, who had walked into the cage by the time it looked.
  it.each<[string, readonly ThingPut[], number]>([
    ["who is alone once the door is held", [{ key: "guard", in: true }, "extra_dog"], 0],
    ["whom a burst lets out before SCP-3198", [{ key: "hands", in: true }, "scout"], 0],
    ["who hurts him and walks in", ["gorilla", "scout"], 0],
    ["whose blow he blocks", ["gorilla", "scout"], 99],
  ])("tells of each end of the turn what comes of it, and nothing of the other: %s", (_, row, block) => {
    const f = foeFight(row, ["duck"], { before: (es) => void (es.enc.player.block = block) }), { screen } = observe(game, f.s);
    const lines = screen.view === "encounter" ? (screen.mechLines ?? []) : [], line = (head: string): string => lines.find((l) => l.startsWith(head)) ?? "";
    const ends = viewOf(f).door.hold === null ? (["press"] as const) : (["press", "hold"] as const), said = ends.map((end) => press(f, end).said);
    for (const [i, end] of ends.entries()) {
      const told = `${line("  As your turn ends:")} ${line(end === "hold" ? "  If you hold the door:" : "  If you don't:")}`;
      expect(said.flat().filter((x) => /shoots|stares/.test(x) && told.includes(x) !== said[i]!.includes(x)), end).toEqual([]);
    }
    const [of, squad] = [viewOf(f).things[0]!.name, f.things.findIndex((_x, i) => row[i] === "scout")];
    if (squad < 0) return;
    const shoots = ends.map((end) => press(f, end).signs.some((x) => x.kind === "shoots"));
    expect(moveOf(f, squad).includes(of)).toBe(shoots[0]);
    expect(line(`  ${viewOf(f).things[squad]!.name} (class`).includes(lostTip({ shoots: SHOT }, 0))).toBe(shoots.every(Boolean));
  });
});

// 2026-12-13: "End turn" typed alone burst a cage whose door he could have held, and "shut the door" burst a short one.
it("a turn's end typed in words is refused where it would do another thing than it says, and where the control offers two ends", () => {
  const goes = (bars: number, inside: boolean, line: string): boolean => {
    const { s } = foeFight(["monitor", inside ? { key: "guard", in: true } : "guard"], [], { bars }), o = observe(game, s), typed = parseCommand(line, actionNames(o), o, game);
    return typed.ok && step(game, s, typed.legal.action).ok;
  };
  const LINES = ["End turn", "End turn: shut the door on one", "End turn: hold the door"];
  expect(LINES.map((line) => goes(1, true, line))).toEqual([false, false, true]);
  expect(LINES.map((line) => goes(90, true, line))).toEqual([true, true, false]);
  expect(LINES.map((line) => goes(90, false, line))).toEqual([true, false, false]);
});

// 2026-12-13: Hype stood on the screen of decks in which nothing read it.
it("Hype is shown once a card in his deck reads it, and this turn's Loud while one in his hand does", () => {
  const shows = (hand: readonly KindKey[], pile: readonly KindKey[]) => {
    const { hype, noise } = viewOf(foeFight(["monitor"], hand, { pile: [...pile, ...Array<KindKey>(8).fill("duck")], before: (_, c) => void Object.assign(c, { hype: 3, noise: 4 }) }));
    return [hype, noise];
  };
  expect(shows(["lights_low", "surprise"], [])).toEqual([null, null]);
  expect(shows(["surprise"], ["unboxing", "air_horn"])).toEqual([3, null]);
  expect(shows(["unboxing", "air_horn"], [])).toEqual([3, 4]);
});
