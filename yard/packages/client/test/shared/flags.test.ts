// Regression (2026-12-03, VERIFY-client defect 6): the case band's side column
// printed raw flag ids ("IF FILLED: sets *cufflink*", "WHEN FULL: ... and set
// *letter_burned*") and the LOG printed "Flag set: *letter_found*: ...". A
// player now reads what each flag means, as the CASEBOOK says it.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { flagParts, plainLine } from "../../src/shared/ui/flags.ts";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import { assets, render } from "../encounter/helpers.ts";
import { testStore } from "./store-runs.ts";

const meanings = { cufflink: "Augie pocketed the cufflink in the Ashworth study.", letter_burned: "The Ashworth butler burned the Alderman's papers." };

describe("flags in words", () => {
  it("say what a set flag means", () => {
    expect(flagParts("sets *cufflink*", meanings)).toEqual([{ text: "writes in the casebook: " }, { meaning: "Augie pocketed the cufflink in the Ashworth study" }]);
    expect(plainLine("Rewrite step 3 to 3 of book, and set *letter_burned*", meanings)).toBe("Rewrite step 3 to 3 of book, and write in the casebook: The Ashworth butler burned the Alderman's papers");
    expect(plainLine("Flag set: *letter_found*: Augie has the letter.", meanings)).toBe("In the casebook: Augie has the letter.");
  });

  // Regression (Her Mark 4a's look, finding 11): the live region and the LOG read each cutscene line with its art key.
  it("read a cutscene's line without its picture's key", () => {
    expect(plainLine("[panel.a1.book] Ten years of names. Some marked for the Hill. Hers, too.", meanings)).toBe("Ten years of names. Some marked for the Hill. Hers, too.");
    expect(plainLine("[panel.a3.clerk] The clerk: “Plaintiff's name?” Dot Pruitt: “Dorothy Pruitt. Spell it right.”", meanings)).toBe("The clerk: “Plaintiff's name?” Dot Pruitt: “Dorothy Pruitt. Spell it right.”");
    expect(plainLine("[1, 2] stays", meanings)).toBe("[1, 2] stays");
  });

  it("leave no flag id or asterisk on the case band", async () => {
    await assets();
    const { store, clock } = testStore();
    store.load(exampleSession(noir, "optional-rival-rewrite", "start"));
    clock.advance(400);
    const markup = render(store);
    // The optional step's and the rival's words are their tiles' tooltips and accessible names now (audit 5.3 C2).
    const at = markup.indexOf('data-band="true"');
    expect(at).toBeGreaterThan(0);
    const band = markup.slice(at);
    expect(band).not.toMatch(/\*\w+\*/);
    for (const id of Object.keys(noir.content.flags)) expect(markup).not.toContain(`>${id}<`);
    // Each flag the band's tooltips name, in the content's words (the observation's flag parts, screen T0).
    expect(markup.toLowerCase()).toContain("in the casebook:");
  });
});
