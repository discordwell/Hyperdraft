// A save this build does not load, as the player reads it (src/game.ts SAVE_REFUSED, src/ui/SaveRefused.tsx): every
// refusal says in plain words what happened and that a new run starts fresh, and the developer's reason stays off the
// page. Regression (the Mac's browser check of the Beast's hosted build, 2026-12-20): the title said "Save not loaded:
// the save's schema is 1301, this build's 13."

import { describe, expect, it } from "vitest";
import type { GameShape } from "../src/game.ts";
import { ENVELOPE_VERSION, namespaceOf, openEnvelope, storageKey } from "../src/game.ts";
import { memoryStore } from "../src/session/save.ts";
import { render, tagsWith, testStore } from "./helpers.ts";

const expect_ = { game: namespaceOf("toy"), schema: 3, contentHash: (v: string | null) => (v === null ? "h-default" : null) };
const save = (over: Record<string, unknown> = {}) => JSON.stringify({ v: ENVELOPE_VERSION, game: "toy", schema: 3, contentHash: "h-default", variant: null, state: { hp: 9 }, profile: null, kept: null, rec: null, ...over });

/** Each way a slot's contents are refused: not a save, another format, game, schema, content or variant. */
const REFUSED = ["{", "null", "[]", "7", save({ state: null }), save({ v: 1 }), save({ game: "other" }), save({ schema: 1301 }), save({ contentHash: "h-old" }), save({ variant: 7 }), save({ variant: "gone" })];

/** A word only the workshop uses, or a number: what a save is made of, never what the player did. */
const WORKSHOP = /schema|format|build|content|hash|json|object|variant|state|\d/i;

/** The rule every refusal keeps: a whole sentence or two, the workshop's words left out, and a new run offered. */
function plain(said: string, why: string): void {
  expect(said, why).toMatch(/^[A-Z].*\.$/);
  expect(said, why).not.toMatch(WORKSHOP);
  expect(said, why).toMatch(/new run.*starts fresh/i);
  expect(said, why).not.toContain(why);
}

describe("a refused save", () => {
  it("says each refusal in a player's words, and keeps the reason apart", () => {
    const whys = new Set<string>();
    for (const raw of REFUSED) {
      const o = openEnvelope<GameShape>(raw, expect_);
      expect(o.kind, raw).toBe("stale");
      if (o.kind !== "stale") continue;
      plain(o.said, o.why);
      whys.add(o.why);
    }
    expect(whys.size).toBeGreaterThan(6);
  });

  it("says so when the save plays another variant than the page's", () => {
    const storage = memoryStore();
    const first = testStore({ storage }).store;
    first.send({ kind: "newRun", difficulty: "regular", variant: "sharp" });
    first.send({ kind: "title" });
    const save = testStore({ storage, variant: "base" }).store.getSnapshot().shell.save;
    expect(save.kind).toBe("stale");
    if (save.kind !== "stale") return;
    expect(save.said).toContain("Sharp");
    plain(save.said.replace("Sharp", "it"), save.why);
  });

  it("shows the player's sentence on the title, and the reason only on the element", () => {
    const storage = memoryStore();
    const first = testStore({ storage }).store;
    first.send({ kind: "newRun", difficulty: "regular", variant: null });
    first.send({ kind: "title" });
    const slot = storageKey(first.game.ns, "save");
    storage.setItem(slot, JSON.stringify({ ...(JSON.parse(storage.getItem(slot)!) as object), schema: 1301 }));
    const store = testStore({ storage }).store;
    const save = store.getSnapshot().shell.save;
    expect(save.kind).toBe("stale");
    if (save.kind !== "stale") return;
    const page = render(store);
    const [line] = tagsWith(page, { "data-save-stale": "true" });
    expect(line).toContain(`data-why="${save.why.replaceAll("'", "&#x27;")}"`);
    const text = page.replace(/<[^>]*>/g, " ");
    expect(text).toContain(save.said.replaceAll("'", "&#x27;"));
    expect(text).not.toMatch(/Save not loaded|1301/);
  });
});
