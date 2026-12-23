// The ask box's own search (src/wiki/search.ts) on how a term is lost: lose, remove, take away, get rid of, break,
// strip, clear. It answers from the sentences that say what removes or spends the term (its readers' or the page's own),
// and where nothing says so, with the term's words alone; never with the cards that make it.
// Regression (shell-mend, 2026-12-20): "how do I take a foe's guard", "how do I make a foe lose guard" and "how do I get
// rid of cracks" were answered with the makers' list.
// Regression (shell-mend verify, round 1): "how do I take a foe's guard" also quoted Counterweight, whose "that Guard is
// spent" spends the player's own Guard, not a foe's.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseAskFile } from "../src/wiki/ask.ts";
import { answerLocal } from "../src/wiki/search.ts";

const delve = parseAskFile(JSON.parse(readFileSync(new URL("./fixture/delve-ask.json", import.meta.url), "utf8")))!;
const ask = (q: string) => answerLocal(q, delve, null);
const short = (id: string) => delve.pages.find((p) => p.id === id)!.short!;

describe("a question of how a term is lost", () => {
  it("is answered by the readers that take it from a foe where it names a foe, never one that spends your own", () => {
    for (const q of ["how do I take a foe's guard", "how do I make a foe lose guard", "how do I strip a foe's guard"]) {
      const a = ask(q);
      expect(a.answer, q).toBe(`${short("t:guard")} Break Guard: The front foe loses all its Guard.`);
      expect(a.pages.slice(0, 2), q).toEqual(["t:guard", "c:delve_breakguard"]);
      expect(a.answer, q).not.toContain("Counterweight");
    }
  });

  it("quotes every reader that takes it where the question names no foe", () => {
    const a = ask("how do I lose guard");
    expect(a.answer).toContain("Counterweight: Hit the front foe for as much Guard as you have, and that Guard is spent.");
  });

  it("quotes the sentence before where the reader says the term as them", () => {
    for (const q of ["how do I get rid of cracks", "how do I clear cracks", "how do I remove Cracks"]) {
      const a = ask(q);
      expect(a.answer, q).toBe(`${short("t:cracks")} Shatter: Hit the front foe once for twice its Cracks. It loses them all.`);
      expect(a.pages.slice(0, 2), q).toEqual(["t:cracks", "c:delve_shatter"]);
    }
  });

  it("is the term's words alone where nothing says it is lost, never its makers", () => {
    expect(ask("how do I lose wall").answer).toBe(short("t:wall"));
  });

  it("leaves a question of how to make it, and a losing word inside a thing's name, as they were", () => {
    expect(ask("how do I get cracks").answer).toContain("Made by Feather and Plug");
    expect(ask("how do I give a foe Cracks").answer).toContain("To give a foe Cracks, lay Wedge");
    expect(ask("does Break Guard give guard").answer.endsWith(short("t:guard"))).toBe(true);
  });
});
