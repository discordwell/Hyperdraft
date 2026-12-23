// Rule 186's cutscenes between the acts (story v3 7.2 and 7.3; story-v3 BUILD 5, R1 and C11): an act's closing and the
// next act's opening, a cutscene's lines with its act card 48 or fewer, speaker labels not counted. The words build
// (BUILD-WORDS W1 and W12, 2026-12-09) put the seams in the words table's words (seams.words.json): pictures, at most one
// spoken line a panel, often none; it retired the per-line limit (12 words; WORDS.md rule 6 budgets the screen).

import { describe, expect, it } from "vitest";
import type { ActDef, EndingSlot } from "@yard/core";
import { endingLines } from "@yard/core";
import { content, noirStory } from "../src/index.ts";

/** Words as the story counts them: a token with a letter or a digit ("'21" is one, "·" none). */
const words = (t: string): number => t.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const ORDINAL = ["", "ONE", "TWO", "THREE", "FOUR"] as const;
/** The act card's words: ACT TWO · BLACK WATER. */
const cardWords = (a: ActDef): number => words(`ACT ${ORDINAL[a.act]} · ${a.name}`);
const lines = (slots: readonly EndingSlot[]) => slots.flatMap((slot) => slot.flatMap((c) => endingLines(c.says)));
const total = (slots: readonly EndingSlot[]) => lines(slots).reduce((n, l) => n + words(l.says), 0);
const acts = content.acts;
const [act1, act2, act3] = acts;

describe("the seams between acts (rule 186)", () => {
  it("every act but the last has a closing, and every act but the first an opening", () => {
    expect(acts.map((a) => [a.act, a.closing !== undefined, a.opening !== undefined])).toEqual([
      [1, true, false],
      [2, true, true],
      [3, false, true],
    ]);
  });

  it("each picture is one choice that always shows, but Act 2's dawn, with Walt beside Nell on walt_home (story v2 C4); each on a content panel id", () => {
    for (const a of acts) {
      for (const slot of [...(a.closing ?? []), ...(a.opening ?? [])]) {
        if (slot[0]!.panel === "panel.a2.dawn_walt") continue;
        expect(slot, `act ${a.act}`).toHaveLength(1);
        expect(slot[0]!.when).toEqual([]);
        expect(slot[0]!.panel).toMatch(/^panel\.[a-z0-9_.]+$/);
      }
    }
    const dawn = act2!.closing![1]!;
    expect(dawn.map((c) => [c.panel, c.when])).toEqual([
      ["panel.a2.dawn_walt", [{ cond: "flag", flag: "walt_home", set: true }]],
      ["panel.a2.dawn", []],
    ]);
    expect(dawn.map((c) => endingLines(c.says))).toEqual([[], []]);
  });

  it("each picture has at most one spoken line, the doorstep's two aside", () => {
    for (const a of acts) for (const slot of [...(a.closing ?? []), ...(a.opening ?? [])]) for (const c of slot) expect(endingLines(c.says).length, c.panel).toBeLessThanOrEqual(1);
  });

  it("the cutscenes' totals: Act 1's closing 12, Act 2's opening 31 with its card, Act 2's closing 0, Act 3's opening 17 with its card", () => {
    // The act cards still carry the names the words table cuts (W3 takes them off): ACT TWO · BLACK WATER.
    expect([cardWords(act2!), cardWords(act3!)]).toEqual([4, 5]);
    expect(total(act1.closing ?? [])).toBe(12);
    expect(total(act2!.opening ?? []) + cardWords(act2!)).toBe(31);
    expect(total(act2!.closing ?? [])).toBe(0);
    expect(total(act3!.opening ?? []) + cardWords(act3!)).toBe(17);
    for (const n of [total(act1.closing ?? []), total(act2!.opening ?? []) + cardWords(act2!), total(act2!.closing ?? []), total(act3!.opening ?? []) + cardWords(act3!)]) expect(n).toBeLessThanOrEqual(48);
  });

  it("the pictures and their words, as the story writes them (story v3 7.2, 7.3)", () => {
    const said = (slots: readonly EndingSlot[]) =>
      slots.map((slot) => [slot[0]!.panel, ...endingLines(slot[0]!.says).map((l) => `${l.who.by === "augie" ? "" : `${l.who.by === "person" ? l.who.person : "?"}: `}${l.says}`)]);
    // The words table's seams (seams.words.json, 2026-12-09): Augie's one line on Act 1's closing panel 3, Ida's and
    // Dot's opening Act 2 (W2: Ida says panel 1), Dot's on Act 3's opening panel 2; every other panel a picture.
    expect(said(act1.closing ?? [])).toEqual([
      ["panel.a1.book"],
      ["panel.a1.pages"],
      ["panel.a1.lighter", "I signed the Ragman's papers for two years and never read one."],
      ["panel.a1.hill"],
    ]);
    expect(said(act2!.opening ?? [])).toEqual([
      ["panel.a2.home", "ida: Keep it, Mr. Sloane. I won't have it in the house."],
      ["panel.a2.office", "dot: Half the miners at Number Nine signed one of these, mister. They're still paying on them."],
      ["panel.a2.pithead"],
    ]);
    // The first choice of each picture: the dawn's is Walt's, with walt_home (the test above reads both).
    expect(said(act2!.closing ?? [])).toEqual([["panel.a2.under"], ["panel.a2.dawn_walt"], ["panel.ledger"]]);
    expect(said(act3!.opening ?? [])).toEqual([
      ["panel.a3.office"],
      ["panel.a3.carbon", "dot: We can sue the Ashworth Trust over Ma's paper. You're the witness."],
      ["panel.a3.clerk"],
      ["panel.a3.road"],
    ]);
  });

  // Regression (Her Mark 4a's look, finding 1): the boss's close comes just before Act 1's closing, which shows Augie
  // with the black book and Dot by the open cage, then burns the book. The old close had the Ragman sell the book to the
  // Dunne people and never let Dot out. Every form closes on the words table's line, the Ragman's, dying (BUILD-WORDS
  // C1 and W2); Dot out of the cage and the book in Augie's hand are the close's picture.
  it("Act 1's boss close, in every form, is the Ragman's one line, and leads into its closing", () => {
    const forms = [...act1!.boss.variants.map((v) => v.case), act1!.boss.fallback];
    expect(new Set(forms).size).toBe(3);
    for (const c of forms) {
      const told = noirStory.cases.find((x) => x.case === c);
      expect(told?.cracked, c).toEqual([
        "You think it was my money, Mr. Sloane? Go up Crown Hill and ask for Ida Pruitt's paper.",
      ]);
      expect(told!.speaker, c).toBe("bust/ragman");
    }
  });

  it("every speaker is a person of the content: Ida and Dot Pruitt (the clerk's line is cut, W1)", () => {
    const people = new Map(Object.values(content.people).map((p) => [p.id as string, p.name]));
    const speakers = new Set(acts.flatMap((a) => lines([...(a.closing ?? []), ...(a.opening ?? [])])).flatMap((l) => (l.who.by === "person" ? [l.who.person as string] : [])));
    expect([...speakers].map((p) => [p, people.get(p)])).toEqual([
      ["ida", "Ida Pruitt"],
      ["dot", "Dot Pruitt"],
    ]);
  });

  it("no act carries the old act card's quoted line", () => {
    expect(acts.map((a) => a.card)).toEqual([undefined, undefined, undefined]);
  });
});
