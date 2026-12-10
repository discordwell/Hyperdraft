// Names once a profile (BUILD-WORDS W9, 2026-12-09): a person's name shows under their face the first time a profile
// meets them, and not again. VOICE.md rule 1 puts a face beside every line; the face says who it is after the name has
// been said once. Rendered to markup, the screen reads the profile as it opens; the page marks the name seen as it
// shows (`useNamedOnce`'s effect, held in the browser by gfx/input/named.spec.ts), which `markNamed` stands for here.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { NEW_CLIENT_PROFILE, parseProfile } from "../../src/shared/session/profile.ts";
import { isProperName } from "../../src/shared/ui/NameUnder.tsx";
import { assets, render, tagsWith } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";

describe("a person's name, once a profile", () => {
  it("starts a new profile, or one saved before names were kept, with no one named", () => {
    expect(NEW_CLIENT_PROFILE.named).toEqual([]);
    expect(parseProfile({}).named).toEqual([]);
    expect(parseProfile({ named: ["sorkin", 3] }).named).toEqual(["sorkin"]);
  });

  it("shows Abe Sorkin's name at his feet in the back room the first time, and not the second", async () => {
    await assets();
    const { store, clock } = testStore();
    store.load(firstTurnSession(noir, "sorkin_writes_everything_down"));
    clock.advance(1000);
    store.timeline.finish();
    const first = tagsWith(render(store), { "data-name-under": "sorkin" });
    expect(first, "the first meeting").toHaveLength(1);
    expect(render(store)).toContain(">Abe Sorkin<");
    store.markNamed("sorkin");
    expect(store.getSnapshot().profile.named).toEqual(["sorkin"]);
    expect(tagsWith(render(store), { "data-name-under": "sorkin" }), "the second meeting").toHaveLength(0);
  });

  it("names a person, never a role the picture already says", () => {
    for (const n of ["Abe Sorkin", "Old Tuesday", "June Lacey", "Fritz Haller", "Doc Hennessy"]) expect(isProperName(n), n).toBe(true);
    for (const n of ["The landlady", "The desk sergeant", "the beat cop", "a footman"]) expect(isProperName(n), n).toBe(false);
  });
});
