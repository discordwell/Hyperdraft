// What the wiki says of the setting Hard, on "Plan a run", on a fight's page and on a foe's (src/hard.ts). 2026-12-22: a
// reader planned a Hard run of two games from the wiki alone, and it said "Heals 18 health" of a fight that heals 12
// there, and never spoke of Hard.

import { expect, it } from "vitest";
import type { Economy, Game } from "@yard/core";
import { initialRun, makeMap, seed } from "@yard/core";
import { noir } from "@yard/content-noir";
import { game as delve } from "../../../games/delve/content/index.ts";
import { own as delvePlan } from "../../../games/delve/wiki/plan.ts";
import { game as mothlight } from "../../../games/mothlight/content/index.ts";
import { foeHealth, sameOnHard, traitLines } from "../src/behaviour.ts";
import { caseFacts } from "../src/cases.ts";
import { onHard } from "../src/hard.ts";
import { layActs } from "../src/plan/core-acts.ts";
import { corePlan } from "../src/plan/core.ts";

const art = { card: (id: string) => id, relic: (id: string) => id };
const plan = corePlan({ game: delve, wiki: { title: "Delve!" }, art }, delvePlan);
const casesOf = (game: Game) => Object.values(game.content.cases).map((c) => c.id);

type Share = Economy["bossHealMissing"];
const ALL: Share = { regular: 10000, hard: 9000 }, HALF: Share = { regular: 5000, hard: 4000 };
/** Mothlight, its fights healing 18 (6 on Hard), its bosses by the economy's share and by each later act's own where one is given. */
const healing = (economy: Share, ...own: readonly (Share | undefined)[]): Game => ({ ...mothlight, content: {
  ...mothlight.content,
  economy: { ...mothlight.content.economy, healAfterCase: { regular: 18, hard: 6 }, bossHealMissing: economy },
  acts: mothlight.content.acts.map(({ healsIn: _, healAfterCase: _h, ...a }, i) => (own[i - 1] === undefined ? a : { ...a, healsIn: own[i - 1]! })) as unknown as Game["content"]["acts"],
} });

// Only Skating, 2026-12-22: its plan said a boss heals all of it, where the last act begins with half.
it("says what a fight and a boss heal on both settings, by the act where one act has its own", () => {
  const gives = (game: Game, ...of: readonly string[]) => ((stops) => of.map((id) => stops.find((s) => s.id === id)!.gives!))(corePlan({ game, wiki: { title: "Mothlight" }, art }, { page: () => ({}) }).stops);
  const [fight, boss] = gives(healing(HALF), "fight", "boss");
  expect(fight).toContain("Heals 18 health (6 on Hard).");
  expect(boss).toContain("Then you heal half of the health you have lost (four tenths on Hard).");
  expect(gives(healing(ALL, undefined, HALF), "boss")[0]).toContain("Before Act 2 you heal all of the health you have lost (nine tenths on Hard), before Act 3 half of it (four tenths on Hard).");
  expect(onHard(healing(HALF), casesOf(mothlight)).join(" ")).toContain("After a fight you heal 6, not 18.");
  const bosses = caseFacts(healing(ALL, undefined, HALF)).filter((c) => c.def.tier === "boss" && c.def.act < 3);
  expect(bosses.length).toBeGreaterThan(1);
  for (const c of bosses) expect(c.pays, c.def.name).toMatch(c.def.act === 1 ? /then 100% of your missing .*\(Hard 90%\)/ : /then 50% of your missing .*\(Hard 40%\)/);
});

// Delve!, 2026-12-23: the page gave Wolves at the Door 9.6% and called every chance the same there, and no run on Hard meets them.
it("marks each fight that Hard's runs never meet, or meet more often, as its runs do", () => {
  const stops = [...layActs(delve, Array.from({ length: 600 }, (_, n) => initialRun(delve, { seed: seed(n + 1), difficulty: "hard" }))).values()].flatMap((act) => [...act.met.values()]);
  const met = new Map<string, number>(stops.flatMap((by) => [...by].map(([id, n]) => [`k:${id}`, n / [...by.values()].reduce((a, b) => a + b, 0)] as const)));
  const who = plan.acts.flatMap((a) => Object.values(a.who ?? {}).flat()), said = (word: string) => who.filter((w) => w.says?.includes(word)).map((w) => w.name).sort();
  expect(said("On Hard it never comes.").length).toBeGreaterThan(0);
  expect(said("On Hard it never comes.")).toEqual(who.filter((w) => !met.has(w.page!)).map((w) => w.name).sort());
  expect(said("On Hard it comes more often.")).toEqual(who.filter((w) => (met.get(w.page!) ?? 0) > w.chance + 0.04).map((w) => w.name).sort());
  expect([onHard(delve, casesOf(delve))[0], onHard(mothlight, casesOf(mothlight))[0]]).toEqual([expect.stringMatching(/ except for /), "The map and every chance on this page are the same as on Regular."]);
});

it("goes over the maps of a Regular run, but for the first fights a game gives Hard", () => {
  const maps = (game: Game, difficulty: "regular" | "hard") => [1, 2, 3, 4].flatMap((n) => game.content.acts.map(({ act, coldOpensHard }) => ((map) => (coldOpensHard === undefined ? map : { ...map, stops: map.stops.map((s) => ({ ...s, case: null })) }))(makeMap(game, { ...initialRun(game, { seed: seed(n), difficulty }), act, closed: [] }, act))));
  for (const game of [delve, mothlight]) expect(maps(game, "hard"), game.content.name).toEqual(maps(game, "regular"));
});

it("counts the foes and the fights that Hard makes harder, and says of a game on a lead board what comes to the board", () => {
  const foes = Object.values(delve.content.enemies), grown = foes.filter((e) => foeHealth(delve, e).hard !== null), fights = Object.values(delve.content.cases), more = fights.filter((c) => c.hardWaves !== undefined);
  const said = onHard(delve, casesOf(delve)).join(" ");
  expect(said).toContain(`${grown.length} of the ${foes.length} foes have`);
  expect(said).toContain(`${more.length} of the ${fights.length} fights bring in`);
  expect(onHard(noir, casesOf(noir)).join(" ")).toMatch(/the map here is Regular's.*Each act brings three hard cases to the board\./);
});

// Only Skating: nine of its foes' rules say another number on Hard, and their pages gave Regular's alone.
it("says on a foe's page what Hard changes of him, or that nothing but his health does", () => {
  const foe = Object.values(mothlight.content.enemies)[0]!, trait = { id: "t", name: "Cold", says: "It bites for 2.", hardSays: "It bites for 3." };
  expect(traitLines(mothlight, { ...foe, traits: [trait] }).join("\n")).toContain(" On Hard: It bites for 3.");
  expect(traitLines(mothlight, { ...foe, traits: [{ ...trait, hardSays: trait.says }] }).join("\n")).not.toContain("On Hard");
  const alone = Object.values(delve.content.enemies).map((e) => sameOnHard(delve, e));
  expect(new Set(alone.filter((s) => s !== null))).toEqual(new Set(alone.includes("It is the same on Hard.") ? ["It is the same on Hard.", "On Hard only its health changes."] : ["On Hard only its health changes."]));
  expect(sameOnHard(delve, Object.values(delve.content.enemies).find((e) => sameOnHard(delve, e) !== null)!, [{ lines: ["On Hard: it wakes two."] }])).toBeNull();
});

// Skate, 2026-12-25: a fight's page gave what its room does on Regular alone, where a foe's gave both.
it("says of a room that hits what it does on Hard", () => {
  const rooms = caseFacts(noir).filter((c) => c.def.scene.pattern?.actions.some((a) => a.hardEffect !== undefined));
  expect(rooms.length).toBeGreaterThan(0);
  expect(rooms.filter((c) => !c.scene.behaviour!.sentences.some((s) => s[0] === "On Hard: ")).map((c) => c.def.name)).toEqual([]);
});
