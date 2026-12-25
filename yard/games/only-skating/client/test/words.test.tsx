// The client's words (index.tsx `words`, hard.ts, credits.ts, and the terms it hands the shell, wiki/terms.ts): every
// string a player reads from them is one the game can stand behind. A keyword is a term the rules text a player sees
// says, and means it; HARD says what Hard does in this pack, read against the engine; the credits are made from the
// bible and the track; and no word of the voice page's list, no rule id and no workshop word reaches a control, a tooltip or a term's
// popout (docs/yard/harness/WORDS.md rules 7 and 9). test/terms.test.tsx holds the terms themselves.

import { describe, expect, it } from "vitest";
import type { RunState, Seed } from "../../../../packages/core/src/index.ts";
import { enemyMaxHp, initialRun } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { words } from "../index.tsx";

describe("HARD", () => {
  const run = (difficulty: "regular" | "hard"): RunState => initialRun(game, { seed: 7 as Seed, difficulty });
  const regular = run("regular");
  const hard = run("hard");

  // Regression (T7 r1, unit words): the template's hardLine said "Harder fights." here, read from the healing alone.
  it("says what Hard does in this pack, as the engine does it", () => {
    const deck = (r: RunState) => Object.values(r.deck).map((c) => String(c.card)).sort();
    const added = deck(hard).filter((c, i, all) => all.indexOf(c) === i && all.filter((x) => x === c).length > deck(regular).filter((x) => x === c).length);
    expect(added).toEqual([String(game.content.hardJunk)]);
    const junk = game.content.cards[game.content.hardJunk]!;
    expect(words.hard).toContain(`You start with a ${junk.name} card in your deck.`);
    // The verifier's break M52 (T7 r1, 2026-12-15): HARD's words lost that the junk stays, and no test saw it.
    expect(junk.type === "junk" && junk.leaves).toBe("never");
    expect(words.hard).toContain("It does nothing and can't be removed.");
    // The acts' foes have more health and hit harder on Hard (content/level.ts), and no fight heals after it on either.
    const foes = Object.values(game.content.enemies);
    for (const e of foes) expect(enemyMaxHp(game, hard, e), e.name).toBeGreaterThanOrEqual(enemyMaxHp(game, regular, e));
    expect(foes.some((e) => enemyMaxHp(game, hard, e) > enemyMaxHp(game, regular, e))).toBe(true);
    const e = game.content.economy;
    expect(e.healAfterCase.hard).toBe(e.healAfterCase.regular);
    expect(e.bossHealMissing.hard).toBeLessThan(e.bossHealMissing.regular);
    expect(words.hard).toMatch(/^Harder fights, and less healing between acts\. You start with/);
    expect(words.regular).toBe("Foes fall sooner than on Hard, and in Act 1 they hit softer.");
  });
});
