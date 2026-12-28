// What a page says of a foe is what he does (src/behaviour.ts, src/said.ts, src/cases.ts). That the sentences hold in the
// fights that are played is checks.test.ts's and build.test.ts's; how each game's foes read, entries/holds.ts's.

import { expect, it } from "vitest";
import type { CaseDef, EnemyDef, PatternDef } from "@yard/core";
import { enemiesOfCase, enemyId, enemyMaxHp } from "@yard/core";
import { noir } from "@yard/content-noir";
import { describeEnemy, describePattern, foeHealth, foeOrder, healthMet, movesAhead, pickOdds, sameOnHard, traitLines } from "../src/behaviour.ts";
import type { Called } from "../src/behaviour.ts";
import { describeWaves, foesOf } from "../src/cases.ts";
import { noirArt } from "../src/game.ts";
import { actionChips } from "../src/intents.ts";
import { calledIn } from "../src/made/called.ts";
import { playFight } from "../src/made/turns.ts";
import { foesSaid } from "../src/plan/words.ts";
import { foeMoves, moveDoes } from "../src/said.ts";
import { foe, idOf, met, move, pattern, says, some } from "./patterns.ts";
import type { Met } from "./patterns.ts";

const page = (opener: string, round: string, besides?: string): string => says(describePattern(noir, pattern(opener, round, besides)));
const order = (opener: string, round: string): string => foeOrder(noir, foe(pattern(opener, round)));

// The owner, BRIEF.md 5.95 ("explain how the mechanic where the enemy decides when it's going to try to eat works"): a
// foe's page gave its moves, and none said in what order they come.
it("says in what order a foe's moves come", () => {
  expect(order("", "A")).toBe("It does the same every turn: A.");
  expect(order("A B", "C D")).toBe("It opens with A, then B. After that its moves go in order: C, then D, then round again.");
  expect(order("S", "B C S"), "an opening that ends as the round does").toBe("Its moves go in order: S, then B, then C, then round again.");
  expect(order("W P7 C W P9 C", "W P11 C"), "a move that grows is one").toBe("Its moves go in order: W, then P, then C, then round again.");
  expect(order("A", "B A7"), "two of one name").toBe("It opens with A. After that its moves go in order: B, then A 7, then round again.");
});

// Review R37: a page said "about 65%" of the first pick too, which is an even chance and the only one most of them live to show.
it("gives the odds of a move picked at random, the first pick's apart where they are others", () => {
  const picks = (notTwice: boolean): PatternDef => ({ ...pattern("", "A B"), then: { kind: "pick", options: some([{ action: idOf("A"), weight: 1, notTwice: false }, { action: idOf("B"), weight: 1, notTwice }]) } });
  const { first, later } = pickOdds((picks(true).then as Extract<PatternDef["then"], { kind: "pick" }>).options);
  expect([first, later.map((x) => Math.round(x * 300))]).toEqual([[0.5, 0.5], [200, 100]]);
  expect(says(describePattern(noir, picks(true)))).toMatch(/^On its first turn .*A \(about 50%\) or B \(about 50%\)\. After that, .*A \(about 65%\) or B \(about 35%\)\. It never uses B twice in a row\.$/);
  expect(says(describePattern(noir, picks(false)))).not.toMatch(/first turn|After that/);
});

// 2026-12-23: the pages of ten of Only Skating's foes gave a hit that grows ten times, with the whole order between.
it("tells a move that grows once, by how much and how far, on Hard too, and move by move where it does not go evenly", () => {
  expect(page("W4 P10/17 C1 W4 P13/21 C1", "W4 P16/25 C1")).toBe("Repeats in order: W 4, then P 10 (3 more each time it comes, up to 16), then C 1. On Hard: P 17 (4 more each time it comes, up to 25).");
  expect(foeMoves(noir, foe(pattern("P10/17 C1", "P13/21 C1"))).map((m) => m.hard)).toEqual([expect.stringMatching(/^P 17 .*21/), null]);
  expect(page("A4 K10 B5 K10 A4 K12 B5 K12", "A4 K14 B5 K14"), "twice in a round").toContain("K 10 (2 more each round, up to 14)");
  expect(page("P10 C1 P13 C1", "P20 C1")).toContain("P 13");
});

// 2026-12-24: the Beast's Doorman has the same door at each of his moves, and his page said what it does at each.
it("says once what three moves or more do in the same words, and gives no figure for a hit of nothing", () => {
  const junk = Object.values(noir.content.cards).find((x) => x.type === "junk")!, puts = [{ op: "addJunk" as const, card: junk.id, to: "drawTop" as const }];
  const said = (n: number) => says(describePattern(noir, { ...pattern("", ["A4", "B5", "C6"].slice(0, n).join(" ")), actions: some(["A4", "B5", "C6"].slice(0, n).map((x) => move(x, puts))) }));
  expect([said(3), said(2)].map((s) => s.split(junk.name).length - 1)).toEqual([1, 2]);
  expect(page("", "A0 B5")).toBe("Alternates A and B 5, starting with A.");
  // 2026-12-25, Moult's Stag, whose throw takes as much as the Shell you wear: its sign said 0.
  expect([[], ["its own"]].map((flags) => actionChips(noir.content, { ...move("A"), effect: [{ op: "attack", amount: 0, times: 1, flags }] })[0]!.n)).toEqual(["0", ""]);
  expect([["Bite", "Bite 8"], ["Tear", "Tear 4x2"], ["Howl", "Howl: gains 2 Rise"], ["Reload", "Reload"]].map(([name, text]) => moveDoes(name!, text!))).toEqual(["8 damage", "4 damage twice", "gains 2 Rise", "does nothing"]);
});

// 2026-12-25: five pages drew the pencil of a rewritten step where the move only empties it, and the five in Five Chairs, who
// get up from the chair they lie in, came in by a door.
it("draws a move with the sign the fight draws it with, also where a step is only emptied and where he himself gets up", () => {
  const signs = new Set(Object.values(noir.content.enemies).flatMap((e) => e.pattern.actions.flatMap((a) => a.effect.flatMap((op) => {
    const sign = actionChips(noir.content, { ...a, effect: [op] }).map((c) => noirArt.partGlyph(c.part))[0];
    return op.op === "summon" ? [`${op.inPlace === true ? "gets up" : "comes in"}: ${sign}`] : op.op === "rewriteStep" ? [`${"grow" in op.to && op.to.back !== undefined ? "empties" : "rewrites"}: ${sign}`] : [];
  }))));
  expect([...signs].sort()).toEqual(["comes in: arrive", "empties: emptied", "gets up: rises", "rewrites: rewrite"]);
});

// 2026-12-21: a spider's move that only a fight's script sets was on no page; 2026-12-22, four foes had an old move, kept for
// the fights saved on it, told a second time. A game may say when such a move comes.
it("tells a move only the fight sets as that, in the game's words where it has any, and no move twice", () => {
  expect(page("", "A", "Z")).toBe("Every turn: A. When the fight calls for it, instead: Z.");
  const old = { ...pattern("", "A1"), actions: some([move("A1"), { ...move("A1"), id: idOf("old") }]) };
  expect([says(describePattern(noir, old)), describePattern(noir, old).setByFight]).toEqual(["Every turn: A 1.", [idOf("old")]]);
  const called: Called = (_, m) => (m === idOf("B") ? "While it rains: " : "At night: ");
  expect(says(describeEnemy(noir, foe(pattern("", "A", "B C D")), called))).toMatch(/^Every turn: A\. While it rains: B\. At night: C; or D\.$/);
});

// 2026-12-22: "HP 22" of an enemy whose plate in the fight said 33.
it("gives a foe the health he is met with, from the least to the most, on Regular and on Hard", () => {
  for (const difficulty of ["regular", "hard"] as const)
    for (const e of Object.values(noir.content.enemies)) {
      const cases = Object.values(noir.content.cases).filter((c) => enemiesOfCase(noir.content, c).has(e.id));
      // One who only gets up inside a fight is in no case's own rows.
      const has = cases.length === 0 ? [enemyMaxHp(noir, { difficulty }, e)] : cases.flatMap((c) => Array.from({ length: 12 }, (_, i) => enemyMaxHp(noir, { difficulty, day: i + 1 }, e, c)));
      expect(healthMet(noir, e, difficulty), e.id).toEqual([Math.min(...has), Math.max(...has)]);
    }
  const grown = Object.values(noir.content.enemies).find((e) => foeHealth(noir, e).byDay)!;
  expect(foeHealth(noir, grown).regular).toBe(healthMet(noir, grown, "regular").join(" to "));
});

it("says what is another on Hard: a trait's words, or that it is the same there", () => {
  const trait = { id: "bites", name: "Bites", says: "It bites for 2" }, still = foe(pattern("", "A"), { hardBaseHp: undefined, traits: [trait] } as unknown as Partial<EnemyDef>);
  expect(traitLines(noir, { ...still, traits: [{ ...trait, hardSays: "It bites for 3" }] }).join()).toContain(" On Hard: It bites for 3");
  expect(traitLines(noir, still).join()).not.toContain("On Hard");
  expect(sameOnHard(noir, still)).toMatch(/^(?:It is the same on Hard|On Hard only its health changes)\.$/);
  expect(sameOnHard(noir, foe(pattern("", "A4/5")))).toBeNull();
});

// The lead of Hyperdraft, 2026-12-23: a foe that a fight starts further on in its order was told as one that begins at the top,
// which Only Skating's Lord Alabaster never does. 2026-12-23: one that comes in on Hard alone was held to fights on Regular.
it("says where its fights have a foe start", () => {
  const [top, b, c, w] = [{}, { opensOn: idOf("B1") }, { skip: 2 }, { opensWith: [idOf("W1")], opensOn: idOf("B1") }];
  const its = foe(pattern("", "A1 B1 C1", "W1")), of = (...fights: readonly Met[]) => says(describeEnemy(met(its, ...fights), its)).replace(" When the fight calls for it, instead: W 1.", "");
  const ROUND = "Repeats in order: A 1, then B 1, then C 1.";
  expect(of({ first: [top] }, { first: [top, { skip: 3 }], later: [top] })).toBe(ROUND);
  expect(of({ first: [top, b] })).toBe(`${ROUND} Of two together, one starts with B.`);
  expect(of({ first: [top], later: [b] })).toBe(`${ROUND} One that comes in later starts with B.`);
  expect(of({ first: [top] }, { first: [b] }, { first: [c] })).toBe(`${ROUND} In some fights it starts with B, or with C.`);
  expect(of({ first: [b] }, { first: [{ skip: 1 }] })).toBe("Repeats in order: B 1, then C 1, then A 1.");
  expect(of({ first: [w] })).toBe("Always opens with W 1, then repeats in order: B 1, then C 1, then A 1.");
  expect(of({ first: [top] }, { first: [w] })).toBe(`${ROUND} In some fights it opens with W 1, then goes straight to B.`);
  // "Always opens with Show Its Teeth" stood over a Kennel Dog whose room has it growl in that place.
  const shows = foe(pattern("S1", "A1 B1")), told = (...first: Met["first"][]) => says(describeEnemy(met(shows, ...first.map((f) => ({ first: f }))), shows));
  expect([told([top]), told([top], [b])]).toEqual([expect.stringMatching(/^Always opens with S 1, /), expect.stringMatching(/^Opens with S 1, /)]);
  const late = describeEnemy(met(its, { first: [top], later: [w], onHard: true }), its);
  expect([says(late).includes("it opens with W 1"), late.claims.some((x) => x.kind === "opensWith")]).toEqual([true, false]);
  const game = met(its, { first: [top] }, { first: [w, b] });
  expect([movesAhead(game, its, idOf("W1"), 3), movesAhead(game, its, idOf("C1"), 3)]).toEqual([["W", "B", "C"], ["C", "A", "B"]]);
});

// Hyperdraft's readers of Delve!, 2026-12-22: one who planned a run had to open the page of every fight for its foes and
// how much each can take. 2026-12-23: whoever comes in on Hard alone was in no line.
it("names a fight's foes in a line with their health, those who come later and those Hard alone brings", () => {
  const { grows: _, ...base } = Object.values(noir.content.cases).find((k) => k.waves.length > 0)!;
  const [one, two] = ["sewer_rat", "victor"].map((x) => noir.content.enemies[enemyId(x)]!);
  const slot = (e: EnemyDef) => ({ enemy: e.id, cast: null, ownStep: null }), hp = (e: EnemyDef, difficulty: "regular" | "hard") => enemyMaxHp(noir, { difficulty, day: 1 }, e, room);
  const room: CaseDef = { ...base, name: "A Room", enemies: [slot(one!), slot(two!), slot(one!)], waves: [], scene: { ...base.scene, pattern: null } };
  const line = (more: Partial<CaseDef>) => foesSaid("A Room", foesOf(noir, { ...room, ...more }), { health: "HP", named: (f) => f.name });
  const later = some([{ ...base.waves[0]!, turn: 2, enemies: some([slot(two!)]) }]);
  const [rat, man, hard] = [hp(one!, "regular"), hp(two!, "regular"), hp(two!, "hard")];
  expect(line({})).toBe(`${one!.name} ×2 (${rat} each), ${two!.name} (${man}, on Hard ${hard}).`);
  expect(line({ enemies: [slot(one!)], waves: later })).toMatch(new RegExp(` On turn 2, .*: ${two!.name} \\(${man}, on Hard ${hard}\\)\\.$`));
  expect(line({ enemies: [slot(one!)], hardWaves: later })).toMatch(new RegExp(` On Hard, on turn 2, .*: ${two!.name} \\(${hard}\\)\\.$`));
  expect(describeWaves(noir, { ...room, hardWaves: later })).toEqual([expect.stringMatching(/^On Hard, /)]);
  expect(foesOf(noir, room, (id) => (id === two!.id ? "160" : null))[0]!.foes[1], "as the game's module sets it").toMatchObject({ health: "160" });
});

// Skate, 2026-12-25: in seven rooms of Only Skating the next lot comes on Hard while one still stands, and their pages said
// "once nobody else is standing".
it("says when the next lot comes as the game does, by the setting", () => {
  const room = Object.values(noir.content.cases).find((k) => k.waves.length > 0 && k.waves[0]!.turn === null)!, soon = "as soon as only one still stands";
  const tells = (on: string) => (_: string, d: string) => (d === on ? soon : null);
  const said = (on: string) => [describeWaves(noir, room, tells(on))[0], calledIn(noir, room, new Set(), new Set(), tells(on)).map((x) => x.when).join(" ")];
  expect(said("hard")).toEqual([expect.stringMatching(/^When the room is cleared .*; on Hard as soon as only one/), expect.stringMatching(/nobody else is standing, on Hard as soon as only one/)]);
  expect(said("regular")).toEqual([expect.stringMatching(/^As soon as only one/), expect.stringMatching(/as soon as only one still stands, on Hard once nobody/i)]);
});

// A new player in Harrow's wiki, 2026-12-28: the table of turns had the Ragman call a Debtor on the roofs, where he never does.
it("plays a boss's fight as every run that comes to it has it", () => {
  const moves = (id: string): readonly (string | undefined)[] => playFight(noir, id, "regular", { signs: () => [], unhidden: (s) => s }, 501).filter((p) => p.foe === "ragman").flatMap((p) => p.turns.map((t) => t.name));
  const calls = noir.content.enemies[enemyId("ragman")]!.pattern.actions.find((a) => a.effect?.some((o) => o.op === "summon"))!.name;
  expect([moves("the_ledger_cage").includes(calls), moves("the_roofs").includes(calls)]).toEqual([true, false]);
});
