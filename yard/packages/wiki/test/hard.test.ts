// What the wiki says of the setting Hard, on the page a run is planned from and on a foe's own. Regression (2026-12-22):
// a reader planned a Hard run of two games from the wiki alone, and the plan said "Heals 18 health" of a fight that heals
// 12 there and never spoke of Hard.

import { describe, expect, it } from "vitest";
import type { ActionId, Difficulty, EnemyDef, Game } from "@yard/core";
import { initialRun, makeMap, seed } from "@yard/core";
import { noir } from "@yard/content-noir";
import { game as beast } from "../../../games/beast/content/index.ts";
import { own as beastPlan } from "../../../games/beast/wiki/plan.ts";
import { game as delve } from "../../../games/delve/content/index.ts";
import { own as delvePlan } from "../../../games/delve/wiki/plan.ts";
import { game as lastTrain } from "../../../games/last-train/content/index.ts";
import { game as mothlight } from "../../../games/mothlight/content/index.ts";
import { game as skating } from "../../../games/only-skating/content/index.ts";
import { game as pelagic } from "../../../games/pelagic/content/index.ts";
import { changesOnHard, describeEnemy, foeHealth, plainSentence, sameOnHard, traitLines } from "../src/behaviour.ts";
import type { Called } from "../src/behaviour.ts";
import { firstOnHard, onHard } from "../src/hard.ts";
import { layActs } from "../src/plan/core-acts.ts";
import { coreDeal, corePlan } from "../src/plan/core.ts";
import type { OwnPlan, PlanSource } from "../src/plan/core.ts";
import { held } from "../src/plan/held.ts";
import { planPage } from "../src/plan/page.ts";
import { usualRoute } from "../src/plan/plan.ts";

const source = (game: Game, title: string): PlanSource => ({ game, wiki: { title }, art: { card: (id) => id, relic: (id) => id } });
const planOf = (game: Game, title: string, own: OwnPlan) => corePlan(source(game, title), own);
const words = (h: string): string => h.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const linesOf = (plan: ReturnType<typeof corePlan>, stop: string): readonly string[] => plan.stops.find((s) => s.id === stop)!.gives!;

describe("the page a run is planned from", () => {
  const plan = planOf(delve, "Delve!", delvePlan);

  it("says what a fight and a boss heal on Hard beside what they heal on Regular", () => {
    const { healAfterCase: after, bossHealMissing: boss } = delve.content.economy;
    expect([after, boss]).toEqual([{ regular: 18, hard: 6 }, { regular: 10000, hard: 9000 }]);
    for (const stop of ["hollow", "vein"]) expect(linesOf(plan, stop)).toContain("Heals 18 health (6 on Hard).");
    // 2026-12-24, as asked: on Hard the boss of Act 2 gives back half of what is lost.
    expect(delve.content.acts.map((a) => a.healsIn)).toEqual([undefined, undefined, { regular: 10000, hard: 5000 }]);
    expect(linesOf(plan, "boss")).toContain("Heals all the health you have lost. On Hard it heals 6, then nine tenths of the rest before Act 2 and half of it before Act 3.");
    // 2026-12-23: an act may state its own (core `ActDef.healAfterCase`).
    const apart = { ...delve, content: { ...delve.content, acts: delve.content.acts.map((a) => ({ ...a, healAfterCase: { regular: 18, hard: [12, 8, 6][a.act - 1]! } })) } } as unknown as Game;
    expect(linesOf(planOf(apart, "Delve!", delvePlan), "hollow")).toContain("Heals 18 health (on Hard 12 in Act 1, 8 in Act 2 and 6 in Act 3).");
    expect(linesOf(planOf(apart, "Delve!", delvePlan), "boss")).toContain("Heals all the health you have lost. On Hard it heals 12 in Act 1 and 8 in Act 2, then nine tenths of the rest before Act 2 and half of it before Act 3.");
    // A fight that heals nothing on either has no such line, and its boss gives back a share alone.
    const quiet = planOf(beast, "Everybody Back In", beastPlan);
    expect(linesOf(quiet, "boss")).toContain("Heals all the health you have lost (nine tenths of it on Hard).");
    expect(quiet.stops.flatMap((s) => s.gives ?? []).join(" ")).not.toMatch(/Heals \d+ health/);
  });

  it("has all that Hard changes in one place, which the line over its chances leads to", () => {
    const html = planPage(plan);
    const at = html.indexOf('id="on-hard"');
    expect(at).toBeGreaterThan(0);
    const said = words(html.slice(at, html.indexOf("</article>", at)));
    for (const line of ["The map and every chance on this page are the same as on Regular, except for Act 1's first fights: Hard has its own.", "Your deck also holds Rubble.", "After a fight you heal 6, not 18.", "In Acts 2 and 3 more come in, and the wall behind you opens.", "Before Act 2 you heal nine tenths of the health you have lost, not all; before Act 3 half, not all."]) expect(said).toContain(line);
    const taken = html.indexOf('class="pl-taken"');
    expect(html.slice(taken, html.indexOf("</p>", taken))).toContain('<a href="#on-hard">');
    expect(taken).toBeLessThan(html.indexOf('class="pl-view"'));
  });

  // Regression (2026-12-23): the page gave Wolves at the Door 9.6% and called every chance the same there, and no run on Hard
  // meets them.
  it("shows no fight with Regular's chance and no word whose chance on Hard is nothing or another", () => {
    const runs = Array.from({ length: 1200 }, (_, n) => initialRun(delve, { seed: seed(n + 1), difficulty: "hard" }));
    const stops = [...layActs(delve, runs).values()].flatMap((act) => [...act.met.values()]);
    const met = new Map<string, number>(stops.flatMap((by) => [...by].map(([id, n]) => [`k:${id}`, n / [...by.values()].reduce((a, b) => a + b, 0)] as const)));
    const who = plan.acts.flatMap((a) => Object.values(a.who ?? {}).flat());
    const said = (word: string) => who.filter((w) => w.says?.includes(word)).map((w) => w.name).sort();
    expect(said("On Hard it never comes.")).toEqual(who.filter((w) => !met.has(w.page!)).map((w) => w.name).sort());
    expect(said("On Hard it comes more often.")).toEqual(who.filter((w) => (met.get(w.page!) ?? 0) > w.chance + 0.03).map((w) => w.name).sort());
    expect(words(planPage(plan))).toMatch(/Wolves at the Door [\d.]+% [^%]*On Hard it never comes\./);
    // A game whose Hard starts as Regular does says neither.
    for (const game of [beast, lastTrain, mothlight, skating, pelagic]) {
      const all = Object.values(game.content.cases).map((c) => c.id);
      expect(onHard(game, all)[0], game.content.name).toBe("The map and every chance on this page are the same as on Regular.");
      expect(all.flatMap((id) => firstOnHard(game, id) ?? []), game.content.name).toEqual([]);
    }
  });

  it("says who comes in there alone in the game's own words, or counts the fights that bring one or two", () => {
    expect(plan.hard!.filter((l) => /more comes? in/.test(l))).toEqual(["Wounds heal slower. In Acts 2 and 3 more come in, and the wall behind you opens."]);
    for (const [game, who] of [[delve, "one to two more foes"], [beast, "one to two more foes"]] as const) {
      const fights = Object.values(game.content.cases), some = fights.filter((c) => c.hardWaves !== undefined);
      expect(onHard(game, fights.map((c) => c.id))).toContain(`${some.length} of the ${fights.length} fights bring in ${who}, as each fight's own page says.`);
    }
  });

  it("says what a run starts with", () => {
    expect(plan.starts!.join(" ")).toContain(`${delve.content.economy.maxHp} health (also your maximum), ${delve.content.economy.startGold} gold and ${delve.content.starterDeck.length} cards: Pick ×3`);
  });

  it("counts the foes that have more health there, and by how much", () => {
    const hard = plan.hard!.join(" ");
    const [, n, all] = /(\d+) of the (\d+) foes have \d+% to \d+% more health\./.exec(hard)!;
    const grown = Object.values(delve.content.enemies).filter((e) => foeHealth(delve, e).hard !== null);
    expect(Number(n)).toBe(grown.length);
    expect(Number(all)).toBeGreaterThan(grown.length);
    // Where the setting's own table alone adds to the big ones, their share is said once: the Beast without the Fright its
    // own foes gain there since 2026-12-23.
    const table = { ...beast, content: { ...beast.content, enemies: Object.fromEntries(Object.entries(beast.content.enemies).map(([id, { hardBaseHp: _, ...e }]) => [id, e])) } } as unknown as Game;
    expect(onHard(table, Object.values(table.content.cases).map((c) => c.id)).join(" ")).toContain("Bosses and the big foe of each Hard fight have a tenth more Fright to break. No other foe has more.");
  });

  it("says of a game on a lead board what comes to the board there, and never that its map is the same", () => {
    const hard = onHard(noir, Object.values(noir.content.cases).map((c) => c.id)).join(" ");
    expect(hard).toContain("the map here is Regular's");
    expect(hard).not.toContain("The map and every chance");
    expect(hard).toMatch(/Each act brings three hard cases to the board\./);
    // Each step has its own number there (content `SymbolsGoal.hardCount`).
    expect(hard).toMatch(/\d+ of the \d+ steps ask for 1 to \d more symbols, as each case's own page says\./);
  });
});

describe("a Hard run", () => {
  it.each([["the Beast", beast], ["Delve!", delve], ["Last Train", lastTrain], ["Mothlight", mothlight], ["Only Skating", skating], ["Pelagic", pelagic]] as const)("goes over the maps of a Regular one: %s", (_, game) => {
    // In an act that names the first fights Hard starts on (core `ActDef.coldOpensHard`, 2026-12-23) another fight may stand at
    // a stop, and nothing else of its map differs.
    const maps = (difficulty: Difficulty) =>
      Array.from({ length: 12 }, (_, n) => n + 1).flatMap((n) =>
        game.content.acts.map(({ act, coldOpensHard }) => {
          const map = makeMap(game, { ...initialRun(game, { seed: seed(n), difficulty }), act, closed: [] }, act);
          return coldOpensHard === undefined ? map : { ...map, stops: map.stops.map((s) => ({ ...s, case: null })) };
        }),
      );
    expect(maps("hard")).toEqual(maps("regular"));
  });

  it("is offered what the page says, as often", () => {
    const plan = planOf(delve, "Delve!", delvePlan);
    expect(held(plan, coreDeal(source(delve, "Delve!"), delvePlan, "hard"), { route: usualRoute(plan), runs: 1500 }).apart).toEqual([]);
  }, 120_000);
});

describe("a foe's own page", () => {
  it("says of Hard what changes, or that nothing but its health does", () => {
    for (const game of [delve, beast, lastTrain, mothlight, skating, pelagic, noir]) {
      const foes = Object.values(game.content.enemies);
      for (const e of foes) expect(changesOnHard(game, e) || sameOnHard(game, e) !== null, `${game.content.name}: ${e.name}`).toBe(true);
      const alike = foes.filter((e) => sameOnHard(game, e) === "It is the same on Hard.");
      for (const e of alike) expect(foeHealth(game, e).hard, `${game.content.name}: ${e.name}`).toBeNull();
    }
    const tor = Object.values(delve.content.enemies).find((e) => e.name === "The Great Tor")!;
    expect(sameOnHard(delve, tor)).toBe("On Hard only its health changes.");
    // What the game's own part of the page says of Hard is enough; a Hard fight, a stop of the map, is no word on it.
    expect(sameOnHard(delve, tor, [{ lines: ["On Hard: it wakes two."] }])).toBeNull();
    expect(sameOnHard(delve, tor, [{ lines: ["It stands only on Hard fights."] }])).toBe("On Hard only its health changes.");
  });

  // Nine traits of Only Skating's foes say another number on Hard, and their pages gave Regular's alone.
  it("gives a trait's words on Hard where they are others", () => {
    const other = Object.values(skating.content.enemies).flatMap((e) => (e.traits ?? []).filter((t) => t.hardSays !== undefined && t.hardSays !== t.says).map((t) => ({ e, t })));
    expect(other.length).toBeGreaterThan(0);
    for (const { e, t } of other) expect(traitLines(skating, e).join("\n"), e.name).toContain(` On Hard: ${t.hardSays}`);
    const same = Object.values(skating.content.enemies).filter((e) => (e.traits ?? []).length > 0 && !other.some((o) => o.e === e));
    for (const e of same) expect(traitLines(skating, e).join("\n"), e.name).not.toContain("On Hard:");
  });
});

// Nine foes of Delve! said "When the fight calls for it, instead: Drive 14" of a move their game's module sets, and the
// game had one line for all of them, which could be true of none.
describe("a move only the fight itself sets", () => {
  const miner = Object.values(delve.content.enemies).find((e) => e.name === "King's Miner")!;
  const last = (e: EnemyDef, called?: Called): string => {
    const b = describeEnemy(delve, e, called);
    expect(b.setByFight.length).toBeGreaterThan(0);
    return b.sentences.map(plainSentence).find((s) => s.includes("instead:") || s.startsWith("While"))!;
  };

  it("is opened by the game's words for that foe and that move, or for all of them", () => {
    const [move] = describeEnemy(delve, miner).setByFight;
    expect(last(miner)).toMatch(/^When the fight calls for it, instead: /);
    expect(last(miner, "While the crew is out: ")).toMatch(/^While the crew is out: Pick/);
    expect(last(miner, (enemy, m) => (enemy === miner.id && m === move ? "While his number stands: " : undefined))).toMatch(/^While his number stands: Pick/);
    expect(last(miner, () => undefined)).toMatch(/^When the fight calls for it, instead: /);
  });

  it("stands in a sentence with the others of its opening, and apart from those of another", () => {
    const move = (x: string) => ({ id: x as ActionId, name: x.toUpperCase(), effect: [] });
    const enemy: EnemyDef = { ...miner, pattern: { actions: [move("a"), move("b"), move("c"), move("d")], opener: [], then: { kind: "cycle", order: ["a" as ActionId] }, swaps: [] } };
    const said = describeEnemy(delve, enemy, (_, m) => (m === "c" ? "While it rains: " : "At night: ")).sentences.map(plainSentence).filter((s) => /^(?:While|At)/.test(s));
    expect(said).toHaveLength(2);
    expect(said[0]).toMatch(/^At night: B\b.*; or D\b/);
    expect(said[1]).toMatch(/^While it rains: C\b/);
  });
});
