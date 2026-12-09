// Rule 186's cutscenes between the acts (story v3 7.2 and 7.3; story-v3 BUILD 5, R1 and C11): an act's closing and the
// next act's opening, each picture's line 12 words or fewer, a cutscene's lines with its act card 48 or fewer, speaker
// labels not counted.

import { describe, expect, it } from "vitest";
import type { ActDef, EndingSlot } from "@yard/core";
import { endingLines } from "@yard/core";
import { content, noirStory } from "../src/index.ts";

/** Words as the story counts them: a token with a letter or a digit ("'21" is one, "·" none). */
const words = (t: string): number => t.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const ORDINAL = ["", "ONE", "TWO", "THREE"] as const;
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

  it("each picture is one choice that always shows (C4 adds Walt's dawn), on a content panel id", () => {
    for (const a of acts) {
      for (const slot of [...(a.closing ?? []), ...(a.opening ?? [])]) {
        expect(slot, `act ${a.act}`).toHaveLength(1);
        expect(slot[0]!.when).toEqual([]);
        expect(slot[0]!.panel).toMatch(/^panel\.[a-z0-9_.]+$/);
      }
    }
  });

  it("each picture's line has 12 words or fewer", () => {
    for (const a of acts) for (const l of [...lines(a.closing ?? []), ...lines(a.opening ?? [])]) expect(words(l.says), l.says).toBeLessThanOrEqual(12);
  });

  it("the cutscenes' totals: Act 1's closing 45, Act 2's opening 39 with its card, Act 2's closing 33, Act 3's opening 43 with its card", () => {
    expect([cardWords(act2!), cardWords(act3!)]).toEqual([4, 5]);
    expect(total(act1.closing ?? [])).toBe(45);
    expect(total(act2!.opening ?? []) + cardWords(act2!)).toBe(39);
    expect(total(act2!.closing ?? [])).toBe(33);
    expect(total(act3!.opening ?? []) + cardWords(act3!)).toBe(43);
    for (const n of [total(act1.closing ?? []), total(act2!.opening ?? []) + cardWords(act2!), total(act2!.closing ?? []), total(act3!.opening ?? []) + cardWords(act3!)]) expect(n).toBeLessThanOrEqual(48);
  });

  it("the pictures and their words, as the story writes them (story v3 7.2, 7.3)", () => {
    const said = (slots: readonly EndingSlot[]) =>
      slots.map((slot) => [slot[0]!.panel, ...endingLines(slot[0]!.says).map((l) => `${l.who.by === "augie" ? "" : `${l.who.by === "person" ? l.who.person : "?"}: `}${l.says}`)]);
    expect(said(act1.closing ?? [])).toEqual([
      ["panel.a1.book", "Ten years of names. Some marked for the Hill. Hers, too."],
      ["panel.a1.pages", "A. Sloane, every row. Past them, marks that hurt to look at."],
      ["panel.a1.lighter", "I'd witnessed two years of them and never read one."],
      ["panel.a1.hill", "Up on the Hill, a man in gray gloves felt it burn."],
    ]);
    expect(said(act2!.opening ?? [])).toEqual([
      ["panel.a2.home", "Dot went home. Ida wouldn't have her carbon back in the house."],
      ["panel.a2.office", "dot: You know the Ragman's paper, mister. Hale's miners owe on it."],
      ["panel.a2.pithead", "Number Nine killed Tom Pruitt in '21. It fell again at dawn."],
    ]);
    expect(said(act2!.closing ?? [])).toEqual([
      ["panel.a2.under", "Hale went under like a man going home. He never came up."],
      ["panel.a2.dawn", "The men came up at dawn. Most of them."],
      ["panel.ledger", "Gorski had City Hall by midnight. The Trust still had its paper."],
    ]);
    expect(said(act3!.opening ?? [])).toEqual([
      ["panel.a3.office", "dot: You burned it? That was evidence. There's a whole legal system."],
      ["panel.a3.carbon", "dot: Ma's carbon. Your name under her mark. That's a case."],
      ["panel.a3.clerk", "clerk: Plaintiff's name?", "dot: Dorothy Pruitt. Spell it right."],
      ["panel.a3.road", "dot: Serve him at the League's ball. By the books, mister."],
    ]);
  });

  // Regression (Her Mark 4a's look, finding 1): the boss's close comes just before Act 1's closing, which shows Augie
  // with the black book and Dot by the open cage, then burns the book. The old close had the Ragman sell the book to the
  // Dunne people and never let Dot out. Every form closes on story v3 C1's words: Dot out, the book on Augie.
  it("Act 1's boss close, in every form, leads into its closing: Dot comes out and Augie takes the book it burns", () => {
    const forms = [...act1!.boss.variants.map((v) => v.case), act1!.boss.fallback];
    expect(new Set(forms).size).toBe(3);
    for (const c of forms) {
      const told = noirStory.cases.find((x) => x.case === c);
      expect(told?.cracked, c).toEqual([
        "Fenn died laughing in his rags. 'Hill stakes me,' he said. 'Her paper went back up.' Dot came out on her own feet. I gave her back her tin. She didn't take my hand. I took the book off his wrist.",
      ]);
      expect(words(told!.cracked.join(" ")), c).toBe(41);
    }
  });

  it("every speaker is a person of the content: Dot Pruitt and the clerk, a speaker only", () => {
    const people = new Map(Object.values(content.people).map((p) => [p.id as string, p.name]));
    const speakers = new Set(acts.flatMap((a) => lines([...(a.closing ?? []), ...(a.opening ?? [])])).flatMap((l) => (l.who.by === "person" ? [l.who.person as string] : [])));
    expect([...speakers].map((p) => [p, people.get(p)])).toEqual([
      ["dot", "Dot Pruitt"],
      ["clerk", "The clerk"],
    ]);
  });

  it("no act carries the old act card's quoted line", () => {
    expect(acts.map((a) => a.card)).toEqual([undefined, undefined, undefined]);
  });
});
