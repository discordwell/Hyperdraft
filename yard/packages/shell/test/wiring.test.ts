// The two conventions the wiring check (harness `screen.wired`) reads a shell game by: a frame of an encounter is tagged
// `case:<id>` (page.ts `encounterTag`), and a final of the art run is drawn by the call its name gives (art/names.ts).
// The client template follows the first: it scripts a frame for every encounter of its pack.

import { describe, expect, it } from "vitest";
import { game } from "../../../harness/scaffold/content/index.ts";
import { frames } from "../../../harness/scaffold/client/facts.tsx";
import { callOf, callText, fileOfUrl, loadsFinal } from "../src/art/names.ts";
import { encounterTag } from "../src/page.ts";

describe("a frame of an encounter", () => {
  it("is tagged with its encounter, and the template scripts one for every encounter of its pack, at that encounter", () => {
    const all = frames.scripted();
    for (const c of Object.values(game.content.cases)) {
      const tagged = all.filter((f) => f.tags.includes(encounterTag(c.id)));
      expect(tagged.length, c.id).toBeGreaterThan(0);
      for (const f of tagged) expect((f.save as { screen: { enc: { caseId: string } } }).screen.enc.caseId, f.id).toBe(c.id);
    }
    // A frame off a fight names no encounter.
    expect(all.find((f) => f.id === "title")!.tags.some((t) => t.startsWith("case:"))).toBe(false);
  });
});

describe("a final's name and the call that draws it", () => {
  it("draws a figure by the hero's key or the enemy's, and anything else by its name with slashes", () => {
    expect(callOf("char.salt_eel.idle", "player")).toEqual({ kind: "figure", art: "enemy/salt_eel", pose: "idle" });
    expect(callOf("char.player.attack", "player")).toEqual({ kind: "figure", art: "hero", pose: "attack" });
    expect(callOf("card.salt_wall", null)).toEqual({ kind: "picture", key: "card/salt_wall" });
    expect(callOf("bg.fell.ground", null)).toEqual({ kind: "picture", key: "bg/fell/ground" });
    expect(callOf("plate", null)).toBeNull();
    expect(callText(callOf("char.eel.hit", null)!)).toBe('figure("enemy/eel", "hit")');
  });

  it("tells a URL that loads the final, as served or as built with a hash, from a drawing or another picture", () => {
    expect(loadsFinal("/@fs/x/art-runs/yard-g/final/print/char.eel.idle.png", "char.eel.idle")).toBe(true);
    expect(loadsFinal("./assets/char.eel.idle-B1x9_q2Z.webp?v=1", "char.eel.idle")).toBe(true);
    expect(loadsFinal("./assets/plate-B1x9_q2Z.png", "char.eel.idle")).toBe(false);
    expect(loadsFinal("./assets/char.eel.idle-extra.png", "char.eel.idle")).toBe(false);
    expect(loadsFinal("data:image/svg+xml,<svg/>", "char.eel.idle")).toBe(false);
    expect(fileOfUrl("data:image/svg+xml,<svg/>")).toBeNull();
  });
});
