// What HARD and REGULAR say of themselves as a run is chosen (hard.ts), read against the engine.

import { expect, it } from "vitest";
import type { RunState, Seed } from "../../../../packages/core/src/index.ts";
import { enemyMaxHp, initialRun } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { words } from "../index.tsx";

// Regressions (T7 r1): the template's hardLine said "Harder fights." here, read from the healing alone; HARD's words lost that the junk stays, and no test saw it.
it("HARD says what it does in this pack, as the engine does it", () => {
  const [regular, hard] = (["regular", "hard"] as const).map((difficulty) => initialRun(game, { seed: 7 as Seed, difficulty })) as [RunState, RunState];
  const deck = (r: RunState) => Object.values(r.deck).map((c) => String(c.card)), { content } = game, junk = content.cards[content.hardJunk]!;
  expect(deck(hard).toSorted()).toEqual([...deck(regular), String(content.hardJunk)].toSorted());
  expect(junk.type === "junk" && junk.leaves).toBe("never");
  for (const said of [/^Harder fights, and less healing between acts\./, `You start with a ${junk.name} card in your deck.`, "It does nothing and can't be removed."]) expect(words.hard).toMatch(said);
  const more = Object.values(content.enemies).map((e) => enemyMaxHp(game, hard, e) - enemyMaxHp(game, regular, e)), { healAfterCase: after, bossHealMissing: boss } = content.economy;
  expect([Math.min(...more) >= 0, Math.max(...more) > 0]).toEqual([true, true]);
  expect([after.hard === after.regular, boss.hard < boss.regular]).toEqual([true, true]);
  expect(words.regular).toMatch(/^Foes fall sooner than on Hard/);
});
