// `show --all`'s list of relics headed by the game's own word (ask last-train T5-standing-word, its second half): the
// fourth game calls a relic a fitting, and the heading still said "Relics:" above them.

import { describe, expect, it } from "vitest";
import type { Game } from "@yard/core";
import { fixture } from "../../sim/test/contract/fixture.ts";
import { extras, newSession } from "../src/index.ts";

const heading = (g: Game): string => extras(g, newSession(g, "fixture", 7, "regular").state).split("\n")[0]!;

describe("show --all's relics heading", () => {
  it("is the game's word for a relic, made plural", () => {
    expect(heading({ ...fixture, words: { ...fixture.words, relic: "fitting" } } as Game)).toBe("Fittings:");
  });

  it("is \"Relics:\" for a game with no word of its own, as before", () => {
    const { relic: _none, ...rest } = fixture.words ?? {};
    expect(heading({ ...fixture, words: rest } as Game)).toBe("Relics:");
  });
});
