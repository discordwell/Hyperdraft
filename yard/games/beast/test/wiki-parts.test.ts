// What the wiki's own words say of the game (wiki/parts.ts, wiki/questions.ts), held against the game.
//
// Regressions, all of 2026-12-22, from a reader who planned a Hard run from the wiki alone: a room one hand long said it
// paid a choice of cards, the run's page named two of what Hard changes, the page of what a run remembers told in the open
// what waits behind the last boss, and three lines told him how to play.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { fenceActions, newRun, rollFenceStock, seed, step } from "../../../packages/core/src/index.ts";
import { describeWaves } from "../../../packages/wiki/src/cases.ts";
import { ACT_ONE_PIECES, pieceCaseId } from "../content/act1/index.ts";
import { ONE_HAND } from "../content/fights.ts";
import { HARD_PUSH, hardBlowOf } from "../content/hard.ts";
import { game } from "../content/index.ts";
import { caseDataOf, thingDataOf } from "../mechanics/cage/data.ts";
import { FOES, saysOf } from "../mechanics/cage/foes/index.ts";
import { cageOffer } from "../mechanics/cage/pays.ts";
import type { RungPay } from "../mechanics/types.ts";
import { CREDITS } from "../client/credits.ts";
import { creditLines } from "../../../packages/protocol/src/credits.ts";
import { hardMore } from "../wiki/pack.ts";
import { caseParts, enemyParts, oneHandPays, runParts } from "../wiki/parts.ts";
import { QUESTIONS } from "../wiki/questions.ts";
import { CARD_WORDS, T, terms } from "../wiki/terms.ts";

const cases = Object.values(game.content.cases);
const words: Readonly<Record<RungPay["pays"], RegExp>> = { money: /prize money/, page: /made better/, off: /out of your deck/, trophy: /troph(?:y|ies)/, copy: /second/ };

describe("a room one hand long, on its page", () => {
  it("pays each of its own prizes and no cards, and no other fight says so", () => {
    const rooms = cases.filter((c) => caseDataOf(game, c.id).oneHand !== undefined);
    expect(rooms.map((c) => c.id).sort()).toEqual([...new Set(ONE_HAND.flat())].sort());
    for (const c of cases) {
      const { oneHand } = caseDataOf(game, c.id);
      const says = oneHandPays(game, c.id);
      expect(says === null, c.name).toBe(oneHand === undefined);
      if (oneHand === undefined || says === null) continue;
      for (const r of oneHand.rungs) expect(says, c.name).toMatch(words[r.pays.pays]);
      expect(says, c.name).toMatch(/no other prize money or cards but what a dare wins\.$/);
    }
    expect(cageOffer.now({} as never, { oneHand: {} } as never)).toBe(0);
  });
});

// Regression (a fresh player on Hard, 2026-12-22, shot 0042): Hype's words said that some cards use it, and never for what.
describe("Hype's words", () => {
  it("name every kind of thing the pack's cards get more of for the Hype he has", () => {
    const said: Readonly<Record<string, RegExp>> = { [T.fright]: /frighten a thing/, [T.bars]: /put up bars/, [T.block]: /Block/, draw: /draw cards/ };
    const words = Object.values(CARD_WORDS).filter((w) => w.reads?.includes(T.hype) === true);
    // Fright past a nerve is panic: the card frightens. One that makes Hype of Hype gives more of the count itself.
    const kinds = new Set(words.flatMap((w) => [...(w.makes ?? []), ...(w.later ?? [])].filter((t) => t !== T.panic && t !== T.hype)));
    expect([...kinds].sort()).toEqual([T.block, T.bars, T.fright].sort());
    expect(words.some((w) => w.makes === undefined && w.later === undefined)).toBe(true);
    const row = terms.terms.find((t) => t.id === T.hype)!;
    for (const text of [row.short, row.page.join(" ")]) for (const k of [...kinds, "draw"]) expect(text, k).toMatch(said[k]!);
  });
});

// Regression (a player, 2026-12-22): the Office Chair of Room for One More does not roll its Fright on, as its own page says it does.
it("says of each room one hand long whose own question is not asked in it, and of no other", () => {
  let said = 0;
  for (const id of new Set(ONE_HAND.flat())) {
    const names = [...new Set((caseDataOf(game, id).plain ?? []).filter((e) => saysOf(e, false) !== null))].map((e) => game.content.enemies[e as keyof typeof game.content.enemies]!.name.replace(/^The /, ""));
    const line = caseParts(game, id).flatMap((p) => p.lines).filter((l) => l.includes("in here only"));
    expect(line.length, id).toBe(names.length === 0 ? 0 : 1);
    for (const n of names) expect(line[0], id).toContain(n);
    said += names.length;
  }
  expect(said).toBeGreaterThan(0);
});

// Regressions (2026-12-23), from two Hard runs planned from the wiki alone: he had put money by for four cards to be taken out at one Shop.
it("says that the Shop takes one card a visit, as it does", () => {
  const { run } = newRun(game, { seed: seed(1), difficulty: "hard" });
  const stock = { ...rollFenceStock(game, run), removalPrice: 0 };
  const at = { ...newRun(game, { seed: seed(1), difficulty: "hard" }), screen: { screen: "fence" as const, stock } };
  const outs = (s: GameState) => fenceActions(game, s).filter((a) => a.t === "removeCard");
  expect(outs(at).length).toBeGreaterThan(1);
  const after = step(game, at, outs(at)[0]!);
  expect(after.ok && outs(after.state)).toEqual([]);
  const said = "takes one card a visit out of your deck";
  expect(runParts(game).flatMap((p) => p.lines).filter((l) => l.includes(said))).toHaveLength(1);
});

describe("the run's page on Hard", () => {
  it("names every thing whose own rule is another there, in the act it is met in", () => {
    const parts = runParts(game).filter((p) => p.title.startsWith("On Hard in Act"));
    const said = parts.flatMap((p) => p.lines);
    const harder = Object.values(game.content.enemies).filter((e) => saysOf(e.id, true) !== saysOf(e.id, false));
    expect(harder.length).toBeGreaterThan(0);
    for (const e of harder) expect(said).toContain(`${e.name}: ${saysOf(e.id, true)}`);
    // The manual tells nothing past Act 1, and the run's page folds the last act: both go by the part's act.
    for (const p of parts) expect(p.title).toBe(`On Hard in Act ${p.act}`);
  });
});

// 2026-12-23: content/hard.ts.
describe("what Hard adds in Acts 2 and 3", () => {
  const push = (id: string): string => enemyParts(game, id).flatMap((p) => p.lines).find((l) => l.startsWith("In the cage it pushes"))!;

  it("is a harder push on the page of each thing that has one, by the act where it is met in others too", () => {
    const own = (id: string): number => thingDataOf(game, id)!.push;
    expect(push("beast_a2_security")).toContain(`On Hard it pushes with ${own("beast_a2_security") + HARD_PUSH[1]}.`);
    expect(push("beast_rats")).toContain(`On Hard it pushes with ${own("beast_rats") + HARD_PUSH[1]} in Act 2.`);
    const first = ACT_ONE_PIECES.find((p) => p.key === "wheels")!;
    expect(push(game.content.cases[pieceCaseId(first)]!.enemies[0]!.enemy)).not.toContain("On Hard");
  });

  it("is one more in a room, on the room's page, and said on the run's", () => {
    const [meeting, nets] = ["beast_a2_meeting", "beast_a2_nets"].map((id) => describeWaves(game, cases.find((c) => c.id === id)!));
    expect(meeting!.filter((l) => l.startsWith("On Hard"))).toEqual([expect.stringMatching(/^On Hard, as turn 2 starts, .*: 1 Office Security comes in\./)]);
    expect(nets!.filter((l) => l.startsWith("On Hard"))).toEqual([]);
    const said = runParts(game).find((p) => p.title === "Hard")!.lines;
    expect(hardMore).toHaveLength(4);
    for (const l of hardMore) expect(said).toContain(l);
    const blows = (id: string) => caseParts(game, id).flatMap((p) => p.lines).filter((l) => l.startsWith("On Hard, each move"));
    expect(blows("beast_a2_desk")).toEqual([expect.stringContaining(`hits ${hardBlowOf(2, { key: "a2_desk", kind: "post" }).blow} harder from turn two on`)]);
    expect(blows("beast_a2_nets")).toEqual([]);
  });
});

describe("what waits at the end of a run", () => {
  const gate = cases.find((c) => caseDataOf(game, c.id).queue === true)!;

  it("is let in by the line with the nerve that waiting left it, as the last fight's own page says", () => {
    expect(caseDataOf(game, gate.id).waited).toBe(75);
    expect(caseParts(game, gate.id).flatMap((p) => p.lines).join(" ")).toMatch(/let in one at a time, each with a quarter of its nerve left, until the last boss is out of the fight/);
  });

  it("is told by no flag that only the last fight sets, and by no credit's words of ours", () => {
    const chain = caseDataOf(game, gate.id).gate!;
    const names = [chain.risen, chain.door, chain.part, chain.terminal, chain.portal, chain.spider].map((id) => game.content.enemies[id as keyof typeof game.content.enemies]!.name);
    for (const id of [chain.won, chain.kept]) {
      const { name, meaning } = game.content.flags[id as keyof typeof game.content.flags]!;
      for (const n of [...names, "Doorman", "SCP-"]) expect(`${name} ${meaning}`).not.toContain(n);
    }
    for (const { line } of creditLines(CREDITS)) expect(line).not.toMatch(/last boss/);
  });
});

describe("the pages' words", () => {
  it("say what happens and give no advice", () => {
    const advice = /\bpays to\b|\bworth (?:it|that)\b|\bso (?:play|have|take|keep|put|make)\b|\byour best\b|^(?:Skip|Hold|Calm) .*\bwhen\b/;
    const said = [...Object.values(FOES).flatMap((f) => f.more ?? []), ...Object.values(QUESTIONS).flatMap((qs) => qs.map((q) => q.a))];
    expect(said.filter((s) => advice.test(s))).toEqual([]);
  });
});
