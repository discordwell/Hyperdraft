// What the wiki says of the game, held against it (KEPT.md, bugs 2, 34, 35 and 36). Its answers to questions are
// wiki-questions.test.ts's.

import { describe, expect, it } from "vitest";
import { caseId, dealsOf, mechFoePuts } from "../../../packages/core/src/index.ts";
import { shellAskFile, spoilerFoe } from "../../../packages/wiki/src/ask.ts";
import { describeEnemy, foeOrder, plainSentence } from "../../../packages/wiki/src/behaviour.ts";
import { coreDeal, corePlan } from "../../../packages/wiki/src/plan/core.ts";
import type { PlanSource } from "../../../packages/wiki/src/plan/core.ts";
import { held } from "../../../packages/wiki/src/plan/held.ts";
import { checkClaim, simulateFights } from "../../../packages/wiki/src/simulate.ts";
import { game } from "../content/index.ts";
import { HOW, hints } from "../wiki/hints.ts";
import { own } from "../wiki/plan.ts";
import { READINGS, STRONG_DECK } from "../wiki/readings.ts";
import { T, terms } from "../wiki/terms.ts";

const file = shellAskFile(game, "delve", "Delve!", terms);

// Regression (2026-12-21): the pages said Guard cannot be kept (Hunker Down keeps it), that no wood card digs a harder seam (Deep Drill
// does), and that nothing digs a covered block (Strip the Seam does).
describe("a page that states a limit", () => {
  it.each([
    [T.guard, /Keep half your Guard|Guard you have left stays/],
    [T.metal, /of any ore|[Aa]ll the ore that is left|past the level your ore stops at/],
    [T.seam, /of any ore|[Aa]ll the ore that is left/],
    [T.face, /of any ore|digs where it lies|[Aa]ll the ore that is left/],
    [T.forge, /past the level your ore stops at|next raise costs no ore/],
    [T.reach, /behind your walls|reaching hits/],
    [T.work, /left in your hand stay/],
    // What heals a wall says "left heals", and is the walls' page.
    ["u:run.healing", /(?<!\bleft )\b[Hh]eals? (?:\d+|last turn)/],
  ] as const)("%s names each card and keepsake that breaks it", (term, re) => {
    const page = file.pages.find((p) => p.id === (term.includes(":") ? term : `t:${term}`))!, names = file.pages.filter((p) => (p.kind === "card" || p.kind === "trophy") && re.test(p.text)).map((p) => p.title);
    expect(names.length).toBeGreaterThan(0);
    expect(names.filter((n) => !page.text.includes(n))).toEqual([]);
  });
});

// Regression (2026-12-21, 2026-12-23): Rise's page, and the question of how a foe picks its next move, named foes of the last act.
it("no term's page and no question on an open page names a foe the wiki hides until asked", () => {
  const foes = Object.values(game.content.enemies), shown = new Set(foes.filter((d) => !spoilerFoe(game, d)).map((d) => d.name)), hidden = foes.map((d) => d.name).filter((n) => !shown.has(n));
  expect(hidden.length).toBeGreaterThan(0);
  // A wager's page says its name and face as the new-run page does, whoever they name; a hidden foe's page is hidden with its questions.
  const wagers = new Set(dealsOf(game).map((d) => `${d.name}: ${d.face}`));
  const open = [...Object.entries(terms.questions ?? {}).filter(([page]) => file.pages.some((p) => p.id === page)).flatMap(([page, qs]) => qs.map((x) => [page, `${x.q} ${x.a}`] as const)), ...terms.terms.map((t) => [t.id, [t.short, ...t.page.filter((l) => !wagers.has(l))].join("\n")] as const)];
  const says = hidden.map((n) => [n, new RegExp(`(?<![\\p{L}])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "u")] as const);
  expect(open.flatMap(([page, text]) => says.filter(([, re]) => re.test(text)).map(([n]) => `${page} names ${n}`))).toEqual([]);
});

// 2026-12-23, 2026-12-24.
it("no hint for a player's first runs names a foe of a later act, and no act's part of the plan one of the last act before it", () => {
  const foes = Object.values(game.content.enemies), from = (act: number) => [...new Set(foes.map((e) => e.name))].filter((n) => foes.filter((e) => e.name === n).every((e) => Math.min(...e.acts) >= act));
  const read = [...[...HOW.turn, ...HOW.hard!, ...HOW.run!].map((s) => `${s.head} ${s.text}`), ...hints.ways.flatMap((w) => [w.name, ...w.lines]), ...hints.mistakes].join("\n");
  const plan = JSON.stringify(Object.entries(own.hidden!).map(([act, parts]) => parts!.map((h) => (Number(act) < 3 ? h : h.title))));
  expect([from(2).length > from(3).length, from(3).length > 0]).toEqual([true, true]);
  expect([from(2).filter((n) => read.includes(n)), from(3).filter((n) => plan.includes(n))]).toEqual([[], []]);
});

// Regression (2026-12-22): nine foes' pages named a move that comes "when the fight calls for it" and never said when.
describe("a move that a foe's own rule puts in", () => {
  const theirs = Object.values(game.content.enemies).flatMap((e) => ((room) => (mechFoePuts(game, e.id) === null || room === undefined ? [] : [[e.name, e, room] as const]))(Object.values(game.content.cases).find((c) => c.enemies.some((x) => x.enemy === e.id))));

  it.each(theirs)("%s: its page and its order say when it comes, and it comes then", (_name, e, room) => {
    const { says } = mechFoePuts(game, e.id)!, told = describeEnemy(game, e);
    expect(told.sentences.map(plainSentence).join(" ")).toContain(says);
    expect(foeOrder(game, e)).toContain(says);
    const tracks = simulateFights(game, 8, [caseId(room.id)], READINGS, STRONG_DECK).enemies.get(e.id)!;
    expect(checkClaim(told.claims.find((c) => c.kind === "put")!, tracks)).toMatchObject({ ok: true, detail: expect.stringMatching(/^0 of/) });
  });
});

// 2026-12-24.
it("the plan of a run agrees with the runs dealt by it down the usual way", () => {
  const source: PlanSource = { game, wiki: { title: "Delve!" }, art: { card: (id) => `card/${id}`, relic: (id) => `relic/${id}` } };
  // Few runs: the mean of a big group strays past the one point `held` gives it, so each thing is held alone.
  const { apart } = held(corePlan(source, own), coreDeal(source, own), { runs: 300 });
  expect(apart.filter((line) => !/^the \d+ alike/.test(line))).toEqual([]);
});
