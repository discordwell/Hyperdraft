// The ask box's own search (src/wiki/search.ts) where a question names a thing whose name holds a term's word: the
// whole name wins, as the wiki's matcher rules for marking (packages/wiki/src/match.ts `findHits`).
// Regression (shell-mend, 2026-12-20): "what does Break Guard do" was answered with the term Guard, "Behind the Wall"
// with Wall, and bench-wiki's planted "Scaffold Guard" with its Guard term, since a term's hit scored 10000 and a whole
// title 1000.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { AskPage } from "../../wiki/src/registry.ts";
import { compileTerms } from "../../wiki/src/registry.ts";
import { terms as benchWikiTerms } from "../../../games/bench-wiki/wiki/terms.ts";
import { parseAskFile } from "../src/wiki/ask.ts";
import { answerLocal, rankPages, termPages } from "../src/wiki/search.ts";

const delve = parseAskFile(JSON.parse(readFileSync(new URL("./fixture/delve-ask.json", import.meta.url), "utf8")))!;
const first = (q: string) => rankPages(q, delve.pages, null)[0]?.id;

describe("a name that holds a term's word", () => {
  it("is the page a question naming it gets, in any case", () => {
    expect(first("what does Break Guard do")).toBe("c:delve_breakguard");
    expect(first("what does break guard do")).toBe("c:delve_breakguard");
    expect(first("Behind the Wall")).toBe("c:delve_behindwall");
    expect(first("what is get behind the wall")).toBe("c:delve_getbehind");
    expect(answerLocal("what does Break Guard do", delve, null).pages[0]).toBe("c:delve_breakguard");
  });

  it("leaves the term its own word said alone, and beside a name", () => {
    expect(first("what does guard do")).toBe("t:guard");
    expect(first("what is a wall")).toBe("t:wall");
    expect(first("does Break Guard give guard")).toBe("t:guard");
  });

  it("holds with a game's compiled terms: bench-wiki's Scaffold Guard is the card, not the Guard term", () => {
    const c = compileTerms(benchWikiTerms, "Bench");
    const pages: AskPage[] = [
      ...termPages(benchWikiTerms),
      { id: "c:scaffold_guard", kind: "card", title: "Scaffold Guard", text: "Scaffold Guard: Gain 5 Block.\nScaffold Guard+: Gain 8 Block.", links: ["t:block"] },
    ];
    expect(rankPages("what does Scaffold Guard do", pages, c)[0]?.id).toBe("c:scaffold_guard");
    expect(rankPages("what is guard", pages, c)[0]?.id).toBe("t:guard");
  });
});
