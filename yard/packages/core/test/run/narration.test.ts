// Narration told apart from the hero's speech (asks delve G2-narrated-line, G2-scene-narrated): a line marked `narrated`
// is the narrator's wherever it stands; in a cutscene, the hero's lines are narration unless the content marks its
// narration (`Content.narration: "marked"`), the first game's way kept as it was.

import { describe, expect, it } from "vitest";
import type { EndingSlot, Game, Line } from "../../src/index.ts";
import { HERO, newRun, observe, panelsOf, seed } from "../../src/index.ts";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";

const game = scaffold as unknown as Game;
const run = newRun(game, { seed: seed(1), difficulty: "regular" }).run;
const said = (lines: readonly Line[]): EndingSlot => [{ when: [], panel: "p", says: lines as unknown as EndingSlot[0]["says"] }];
const narrator: Line = { who: HERO, says: "Your pick breaks into a cave.", narrated: true };
const hero: Line = { who: HERO, says: "I can hear it breathing." };

describe("narration", () => {
  it("in a cutscene, the hero's lines are narration where the content does not mark its narration, as the first game's are", () => {
    const [p] = panelsOf(game, run, [said([narrator, hero])]);
    expect(p!.lines.map((l) => l.narrated)).toEqual([true, true]);
  });

  it("where the content marks its narration, only a marked line is narration, and the hero's own words keep his name", () => {
    const marked = { ...game, content: { ...game.content, narration: "marked" as const } };
    const [p] = panelsOf(marked, run, [said([narrator, hero])]);
    expect(p!.lines.map((l) => l.narrated ?? false)).toEqual([true, false]);
    expect(p!.lines[1]!.name).toBe(game.words?.hero ?? "Augie");
  });

  it("a fight's opening line marked narrated is observed so, and an unmarked one is not", () => {
    for (const [line, want] of [[narrator, true], [hero, undefined]] as const) {
      const first = game.content.acts[0].coldOpens[0]!;
      const g = { ...game, content: { ...game.content, cases: { ...game.content.cases, [first]: { ...game.content.cases[first]!, opening: line } } } } as Game;
      const start = newRun(g, { seed: seed(1), difficulty: "regular" });
      if (start.screen.screen !== "encounter") throw new Error("the scaffold opens on a fight");
      const s = { ...start, screen: { ...start.screen, enc: { ...start.screen.enc, stage: { ...start.screen.enc.stage, line: "opening" } } } } as typeof start;
      const v = observe(g, s).screen;
      if (v.view !== "encounter") throw new Error("not a fight");
      expect(v.stage.line?.says).toBe(line.says);
      expect(v.stage.line?.narrated).toBe(want);
    }
  });
});
