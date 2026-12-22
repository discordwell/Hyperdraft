// bible/rules.json is the game's rules as data (A1; DESIGN 6.4), and this is what reads it: every rule's examples exist,
// every promise of the plan has its rule and its example (or the test that shows it), and the modules' `rules`, which
// the engine and the text game read, say the file's sentences under the file's ids. That each example passes is
// test/examples.test.ts's. When a module's sentence moves, `node games/last-train/bible/sync-rules.ts` writes it back.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { RulesFile } from "../../../packages/core/src/index.ts";
import { parseRulesFile, rulesFileFaults, rulesJson, syncRules } from "../../../packages/core/src/index.ts";
import { workshopFaults } from "../../../harness/checks/engine/player-text-words.check.ts";
import { TARGETS } from "../../../harness/targets.ts";
import { PROMISES } from "../bible/plan.ts";
import { RULES_FILE } from "../bible/sync-rules.ts";
import { examples, game } from "../content/index.ts";

const raw = readFileSync(RULES_FILE, "utf8");
const parsed = (): ReturnType<typeof parseRulesFile> => parseRulesFile(JSON.parse(raw));
const file = (): RulesFile => {
  const p = parsed();
  if ("faults" in p) throw new Error(`bible/rules.json does not read: ${p.faults.join("; ")}`);
  return p;
};

/** A rule's sentences, split where one ends and the next starts with a capital. */
const sentences = (text: string): string[] => text.split(/(?<=[.!?]["”)]?)\s+(?=["“(]?[A-Z])/);
const words = (s: string): number => s.split(/\s+/).filter((w) => w !== "").length;

describe("bible/rules.json", () => {
  it("reads as a rules file", () => {
    const p = parsed();
    expect("faults" in p ? p.faults : []).toEqual([]);
  });

  it("agrees with the game: each rule's examples are the pack's, each promise is the plan's with its rule and example, each module rule is the file's sentence", () => {
    expect(rulesFileFaults(file(), game, examples, PROMISES)).toEqual([]);
  });

  // A promise no example form can show names its test, "test/<file>: promise <n>: <title>": that file holds a running
  // test, or a block of them, under exactly that title.
  it("each promise shown by a test names a running test or block of this folder by its whole title", () => {
    const missing = file().promises.flatMap((p) => {
      if (p.test === undefined) return [];
      const [path, ...rest] = p.test.split(": ");
      const title = rest.join(": ");
      const text = (() => {
        try {
          return readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
        } catch {
          return "";
        }
      })();
      const there = ["it", "describe"].some((call) => ['"', "'", "`"].some((q) => text.includes(`${call}(${q}${title}${q}`)));
      return there ? [] : [`promise ${p.n}: ${p.test}`];
    });
    expect(missing).toEqual([]);
  });

  // A1 fixer (verifier finding 9): the brief plays each stacking promise twice, the second use beside what the first
  // arranged (L26). Promise 4 could lose couple-twice and the file still read and agreed: core's `rulesFileFaults` asks a
  // `stacks` rule for its `twice` example, not the promise it keeps.
  it("names, on each promise a stacking rule keeps, the example that plays that rule twice", () => {
    const f = file();
    const byId = new Map(f.rules.map((r) => [r.id, r] as const));
    const stacking = f.promises.filter((p) => p.rules.some((id) => byId.get(id)?.kind === "stacks"));
    expect(stacking.map((p) => p.n)).toContain(4);
    const missing = stacking.flatMap((p) => p.rules.flatMap((id) => {
      const twice = byId.get(id)?.twice;
      return byId.get(id)?.kind === "stacks" && (twice === undefined || !p.examples.includes(twice)) ? [`promise ${p.n}: ${id}'s twice example ${twice ?? "(none)"}`] : [];
    }));
    expect(missing).toEqual([]);
  });

  it("every example the pack exports plays a rule of the file", () => {
    const named = new Set(file().rules.flatMap((r) => r.examples));
    expect(examples.map((e) => e.id).filter((id) => !named.has(id))).toEqual([]);
  });

  it("is as bible/sync-rules.ts writes it", () => {
    const out = syncRules(file(), game, PROMISES);
    expect(out.faults).toEqual([]);
    expect(out.changed).toEqual([]);
    expect(rulesJson(out.file)).toBe(raw);
  });

  // The rules reach the player through the wiki and the text game's rules page, where they speak to "you"; a rule that
  // names Daisy or says "she" or "her" speaks about the player instead.
  it("speaks to the player as you", () => {
    expect(file().rules.filter((r) => /\b(she|her|hers|herself|he|him|his|Daisy)\b/i.test(r.text)).map((r) => `${r.id}: ${r.text}`)).toEqual([]);
  });

  // The brief's two traps for player text (A1): it says what is true now, and no sentence runs over the target's length.
  it("says what is true now, in sentences no longer than text.rule-sentence", () => {
    const most = TARGETS["text.rule-sentence"].value;
    const long = file().rules.flatMap((r) => sentences(r.text).filter((s) => words(s) > most).map((s) => `${r.id}: ${words(s)} words: ${s}`));
    expect(long).toEqual([]);
    expect(workshopFaults(file().rules.map((r) => ({ where: r.id, text: r.text }))).map((f) => f.message)).toEqual([]);
  });

  // Each rule the file names an edge for says where it parts from a sibling that reads the same zone (DESIGN 6.4's
  // sibling-edges measure); the file names one on every rule the A1 measure found differing.
  it("names an edge on each rule that behaves otherwise at a zone's edge than its sibling", () => {
    const edged = file().rules.filter((r) => r.edge !== undefined).map((r) => r.id);
    expect(edged).toEqual(expect.arrayContaining([...EDGED]));
  });
});

/** The rules the A1 sibling-edges measure found parting from a sibling at a zone's edge (run/results/A1/r1/p0/unit-8-rules.md). */
const EDGED: readonly string[] = ["train.again", "train.car-hit", "train.pick-up-cap"];
