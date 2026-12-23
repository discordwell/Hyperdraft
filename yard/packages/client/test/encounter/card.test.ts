// The card face (SPEC §5.6): the text is the observation's, every word the
// wiki defines prints as a keyword, and a keyword's definition is the wiki's
// own sentence for it.

import { describe, expect, it } from "vitest";
import { cardLine, cardWords, upgradeOf } from "../../src/shared/ui/card/words.ts";
import { printedCard } from "../../src/shared/wiki/pages.ts";
import { TERMS, termsIn } from "../../src/shared/wiki/terms.ts";
import { framePath } from "../../src/shared/ui/card/Card.tsx";
import { assets, enc, render, s1, tagsWith } from "./helpers.ts";

describe("the card face", () => {
  it("marks each word its text means a thing by, with the wiki's own sentence for it", () => {
    const names = (text: string) => termsIn(text).map((h) => h.term.name);
    expect(names("Gain 1 energy. Drink. Exhaust.")).toEqual(["Energy", "Drink", "Exhaust"]);
    expect(names("Spent: Fill 1.")).toEqual(["Spent", "Fill"]);
    expect(termsIn("Exhaust.")[0]!.term.short).toBe(TERMS.byId.get("exhaust")!.short);
  });

  it("says in its explanation what it is and the two ways to use it, and what the marks on it now mean", () => {
    const f = printedCard("jab")!;
    expect(cardLine(f)).toBe("An Attack. 1 energy to play it, or spend it for Boot.");
    expect(cardWords(f)).toMatchObject({ title: "Jab", page: "c:jab", card: f });
    expect(cardWords(f).marks).toBeUndefined();
    expect(cardWords(f, { miss: true, dead: false, refused: false, paired: true }).marks).toEqual(["miss", "paired"]);
    const { now, up } = upgradeOf(f);
    expect(now.upgraded).toBe(false);
    expect(up).toMatchObject({ upgraded: true, text: f.upgrade!.to.text });
    expect(upgradeOf({ ...f, upgrade: null, upgraded: true }).up).toBeNull();
  });

  it("prints the observation's text untouched, with its keywords marked", async () => {
    await assets();
    const { store } = s1();
    const markup = render(store);
    for (const c of enc(store).hand) expect(markup.replace(/<[^>]+>/g, "")).toContain(c.text);
    expect(tagsWith(markup, { "data-keyword": "Drink" }).length).toBeGreaterThan(0);
    expect(tagsWith(markup, { "data-keyword": "Block" }).length).toBeGreaterThan(0);
  });

  it("draws the type as a shape: an Attack cuts a corner, Junk tears its bottom", () => {
    expect(framePath("attack", 152, 212, 3)).toContain("L150.5 17");
    expect(framePath("skill", 152, 212, 3)).toBe("M1.5 1.5H150.5V210.5H1.5Z");
    expect(framePath("junk", 152, 212, 3).match(/L/g)!.length).toBeGreaterThan(8);
  });
});
