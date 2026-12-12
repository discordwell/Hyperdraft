// A flag's meaning as the clause after "if" or "unless" (render.ts asClause). Her Mark 4d: a calendar flag's meaning says
// what happened, then what it changes, so the clause is its first sentence; story's ask found "if the Ragman's men have
// Dot. One of them joins every case" and "if Word is out".

import { describe, expect, it } from "vitest";
import { asClause } from "../../src/text/render.ts";

describe("asClause", () => {
  it("is the meaning's first sentence, with no stop", () => {
    expect(asClause("The Ragman's men have Dot. One of them joins every case.")).toBe("the Ragman's men have Dot");
    expect(asClause("A League lamp was lit on your landing. A Faceless Guest joins every case.")).toBe("a League lamp was lit on your landing");
  });

  it("does not end a sentence at a title or an initial", () => {
    expect(asClause("You have Mr. Ashworth's letter.")).toBe("you have Mr. Ashworth's letter");
    expect(asClause("You found C. Ashworth's signature in the deposit books.")).toBe("you found C. Ashworth's signature in the deposit books");
  });

  it("puts a leading article, a pronoun or 'Word' in lower case, and keeps a name", () => {
    expect(asClause("Word is out that you're looking for Dot. Cases have more enemies now.")).toBe("word is out that you're looking for Dot");
    expect(asClause("Nobody answered the fire on Tar Street.")).toBe("nobody answered the fire on Tar Street");
    expect(asClause("Walt Pacek is home.")).toBe("Walt Pacek is home");
    expect(asClause("Hale wants the strike broken before the vote. One more man joins every case.")).toBe("Hale wants the strike broken before the vote");
  });
});
