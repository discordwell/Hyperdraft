// bible/rules.json is the game's rules as data (A1; DESIGN 6.4), and this is what reads it: every rule's examples exist,
// every promise of the plan has its rule and its example (or the test that shows it), and the modules' `rules`, which
// the engine and the text game read, say the file's sentences under the file's ids. That each example passes is
// test/examples.test.ts's. When a module's sentence moves, `node games/beast/bible/sync-rules.ts` writes it back. (The
// cage's own rules are tested in test/rules.test.ts.)

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { RulesFile } from "../../../packages/core/src/index.ts";
import { parseRulesFile, rulesFileFaults, rulesJson, syncRules } from "../../../packages/core/src/index.ts";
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

describe("bible/rules.json", () => {

  it("agrees with the game: each rule's examples are the pack's, each promise is the plan's with its rule and example, each module rule is the file's sentence", () => {
    expect(rulesFileFaults(file(), game, examples, PROMISES)).toEqual([]);
  });

  // A promise no example form can show names its test, "test/pack.test.ts: promise 14": that file holds a test whose
  // title starts with the promise.
  it("each promise shown by a test names a test of this folder that is there", () => {
    const missing = file().promises.flatMap((p) => {
      if (p.test === undefined) return [];
      const path = p.test.split(":")[0]!;
      const text = (() => {
        try {
          return readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
        } catch {
          return "";
        }
      })();
      return new RegExp(`\\bit\\(\\s*["'\`]promise ${p.n}:`).test(text) ? [] : [`promise ${p.n}: ${p.test}`];
    });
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
});
