// The stage texts and the words standard (HG-C, 2026-12-09; BRIEF 5.21: "my guy these words are absolutely insane";
// docs/yard/harness/WORDS.md). The first game's words were built to checks: a critic asked that the call name the prop
// on every run, a budget cut every line to about twelve words, and the judges ranked the hook and the structure while
// nobody read a sentence aloud. Every stage text that writes or judges words a player reads cites the standard, none
// asks for what made those words, and every stage the cold read is registered at says how to run it.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import coldRead from "../../checks/words/cold-read.check.ts";
import coldReadList from "../../checks/words/cold-read-list.check.ts";

const TEXTS = join(import.meta.dirname, "..", "..", "stages");
const read = (f: string): string => readFileSync(join(TEXTS, f), "utf8");
const STANDARD = "`docs/yard/harness/WORDS.md`";

/** The texts that write or judge words a player reads: the story's seats, the slice, the rules, the pool's names, the acts, the screens, the wiki, the integration. */
const WORDS_TEXTS = ["T2.draft.md", "T2.judge.md", "T2.synthesis.md", "T2.revise.md", "T2.referee.md", "T7.md", "A1.md", "A3.draft.md", "A4.md", "G2.md", "G4.md", "G4.wire.md", "J1.md", "F1.md", "W1.md", "F5.md", "F6.md"];

/** What made the first game's words: a count on a line, a line that must carry or name something, a ranking on the hook before the lines. */
const OLD_FAULT: readonly { readonly what: string; readonly re: RegExp }[] = [
  { what: "a count of words", re: /\b(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|\d+)\s+words\b/i },
  { what: "a word budget on a line or a sentence", re: /\bword (?:count|budget|limit)s?\b[^.]*\b(?:line|sentence)s?\b|\b(?:each|every|per|a) (?:line|sentence)\b[^.]*\b(?:at most|no more than|under|within|cut to|budget)\b[^.]*\bwords?\b/i },
  { what: "a line that must name or mention a thing", re: /\b(?:must|should|has to|needs to) (?:name|mention)\b|\bnames? the (?:prop|object|clue)\b/i },
  { what: "a line made to carry a fact", re: /\b(?:must|should|has to|needs to) (?:carry|state|say) (?:a|the|its) (?:named )?(?:fact|prop|clue)\b/i },
  { what: "the hook ranked before the lines", re: /\bhook first\b/i },
];

const faultsIn = (text: string): string[] => OLD_FAULT.flatMap((f) => (f.re.test(text) ? [f.what] : []));

describe("the stage texts and the words standard", () => {
  it("cite the standard in every text that writes or judges words a player reads", () => {
    for (const f of WORDS_TEXTS) expect(read(f), f).toContain(STANDARD);
  });

  it("ask for nothing that made the first game's words: no count on a line, no line made to name or carry a thing, no hook ranked first", () => {
    for (const f of readdirSync(TEXTS).filter((x) => x.endsWith(".md"))) expect(faultsIn(read(f)), f).toEqual([]);
  });

  it("catch each old instruction as the first game's texts and critics gave it", () => {
    expect(faultsIn("Rank the drafts on the hook first: would the owner repeat it.")).toEqual(["the hook ranked before the lines"]);
    expect(faultsIn("The hook in one sentence, and in the ten words a player would say to a friend.")).toEqual(["a count of words"]);
    expect(faultsIn("Cut every line to a budget of about 12 words.")).toEqual(["a count of words", "a word budget on a line or a sentence"]);
    expect(faultsIn("Keep each line within its word budget.")).toEqual(["a word budget on a line or a sentence"]);
    expect(faultsIn("The call must name the prop on every run.")).toEqual(["a line that must name or mention a thing"]);
    expect(faultsIn("Each case's opening must state the fact the spine needs.")).toEqual(["a line made to carry a fact"]);
    // A screen's budget is the standard's own: it stays.
    expect(faultsIn("After the fight screen was cut to its word budget, the screen beside it kept hundreds of words.")).toEqual([]);
  });

  it("say how to run the cold read at every stage it is registered for", () => {
    for (const id of new Set([...coldRead.stages, ...coldReadList.stages])) expect(read(`${id}.md`), id).toContain("--question words");
    expect(read("G4.wire.md")).toContain("--question words");
  });
});
