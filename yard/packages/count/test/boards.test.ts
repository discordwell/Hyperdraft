import type { Action } from "@yard/core";
import { newRun, seed } from "@yard/core";
import { gameRefOf, loadGame, manifestOf } from "@yard/sim";
import { describe, expect, it } from "vitest";
import { changed, deckOf } from "../src/boards.ts";

describe("a deck changed before the step into its fight", () => {
  // Bug 2026-12-24: the count dropped the very card the step into the fight is about.
  it("keeps the card that step is about, and loses another like it", async () => {
    const s = newRun(await loadGame(gameRefOf(manifestOf("delve"))), { seed: seed(1), difficulty: "hard" });
    const alike = Object.values(s.run.deck).filter((c, _, all) => c.card === all[0]!.card).map((c) => c.uid);
    expect(alike.length).toBeGreaterThan(1);
    const name = deckOf(s)[0]!;
    const left = (drop: readonly string[]): readonly number[] => ((deck) => alike.filter((uid) => deck[uid] !== undefined))(changed(s, { drop }, { t: "mech", id: "course", payload: `raise:${alike[0]}` } as unknown as Action).run.deck);
    expect([left([name]), left(alike.map(() => name))]).toEqual([alike.filter((uid) => uid !== alike[1]), [alike[0]]]);
  });
});
