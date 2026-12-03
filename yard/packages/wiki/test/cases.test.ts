// Case pages and the flags page say, in plain sentences, what the content does.

import { describe, expect, it } from "vitest";
import type { CaseId } from "@yard/core";
import { noir } from "@yard/content-noir";
import { plainSentence } from "../src/behaviour.ts";
import { caseFacts, describeScene, flagFacts } from "../src/cases.ts";

const scene = (id: string) => describeScene(noir, noir.content.cases[id as CaseId]!.scene.pattern!).sentences.map(plainSentence);

describe("Scene sentences", () => {
  it("say what the Scene does on which turn, and that it does nothing otherwise", () => {
    expect(scene("closing_time_at_the_anchor")).toEqual(["Turn 3: 2 Goons arrive.", "On other turns it does nothing."]);
  });

  it("word a repeating Scene and a swap into doing nothing", () => {
    expect(scene("wine_cellar")).toEqual(["Every turn, at random: 1 Sewer Rat arrives, up to 6 Sewer Rats (about 50%) or 2 Sewer Rats arrive, up to 6 Sewer Rats (about 50%)."]);
    expect(scene("the_jungle_under_the_viaduct")).toContain("Once the step “Not a bull” has filled, it does nothing in place of 1 Jungle Buzzard arrives.");
  });
});

describe("case facts", () => {
  const ashworth = caseFacts(noir).find((c) => c.def.id === "ashworth_study")!;

  it("give the Heat turn on Regular, on Hard and soured", () => {
    expect(ashworth.heat).toEqual({ regular: 5, hard: 4, souredRegular: 4 });
  });

  it("name every lead that reaches the case, and its route", () => {
    expect(ashworth.reachedBy).toEqual([
      "“Her Employer's Letter”, a follow-up lead, which joins the board when you close Down in the Wine Cellar, by its route “The Ashworth Study” (the other route closes, rule 147): open 2 days on Regular, and if it goes cold: The butler burns the Alderman's papers.",
    ]);
  });
});

describe("flag facts", () => {
  const facts = new Map(flagFacts(noir).map((f) => [f.id as string, f]));

  it("say what sets a flag and what it changes", () => {
    const fire = facts.get("fire_unanswered")!;
    expect(fire.setBy).toEqual(["the lead “Smoke Over Tar Street” going cold"]);
    expect(fire.changes[0]).toContain("The Jungle Under the Viaduct");
  });

  it("say when nothing reads a flag yet", () => {
    expect(facts.get("joe_named")!.changes).toEqual([]);
  });
});
