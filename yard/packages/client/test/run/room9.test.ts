// Regression (2026-12-03): Room 9 drew Strand's bust in Act 1's palette, so his
// pencil printed in amber, where SPEC §7.8 and §15 S18 say Room 9 shows no spot
// colour. Every image the panel draws must hold ink and paper only.
//
// Regression (2026-12-05, screen look 3, defect 5): Strand's read-back named the
// turn the run ended on ("went down in Big Sal's Back Office on turn 8"), where
// the owner said "I don't want a timer"; no turn number anywhere a player looks.

import "../../src/shared/assets/drawings.ts";
import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { legalOf } from "../../src/shared/app/legal.ts";
import { Store } from "../../src/shared/app/store.ts";
import { memoryStore } from "../../src/shared/session/save.ts";
import { skin } from "../../src/shared/theme/skin.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { ROOM9_SCENES } from "../../src/run/room9-scenes.ts";
import { CATALOG } from "../../src/shared/assets/catalog.gen.ts";
import { clearOfWords, leafAt } from "../../src/run/end/Leaf.tsx";
import { artIdOf } from "../../src/shared/assets/catalog.ts";
import { reachOf, shapeAt } from "../../src/shared/assets/shapes.ts";
import { enemyShare } from "../../src/shared/layout/figures.ts";
import { assets, render } from "../encounter/helpers.ts";
import { parseSpendPayload } from "@yard/core";

describe("Room 9", () => {
  it("draws Strand and the room without the spot colour", async () => {
    await assets();
    const clock = new ManualClock();
    const store = new Store({ game: noir, clock, storage: memoryStore(), strict: true, randomSeed: () => 9 });
    store.setSettings({ speed: "instant" });
    store.newRun("regular", { seed: 1 });
    clock.advance(1000);
    // Ending every turn spending nothing loses the run.
    for (let i = 0; i < 2000 && store.getSnapshot().screen !== "room9"; i++) {
      const o = store.getSnapshot().obs!;
      const key = legalOf(o, "endTurn").find((l) => parseSpendPayload(l.action.payload)!.spend.length === 0)?.key ?? legalOf(o, "follow")[0]?.key ?? legalOf(o, "takeCard")[0]?.key ?? o.legal[0]!.key;
      expect(store.press(key)).toBeNull();
      clock.advance(400);
    }
    expect(store.getSnapshot().screen).toBe("room9");
    // The room, Strand and what he says; the pictures of the run's days, which lie on his table, have their own colours.
    const markup = render(store).split('data-region="account"')[0]!;
    const images = [...markup.matchAll(/src="data:image\/svg\+xml;charset=utf-8,([^"]*)"/g)].map((m) => decodeURIComponent(m[1]!.replaceAll("&amp;", "&")).toLowerCase());
    expect(markup).toContain('data-asset="panel/room9.last_page"');
    expect(images.length).toBeGreaterThan(0);
    const spots = [1, 2, 3].map((a) => skin.color.acts[a as 1 | 2 | 3].spot.toLowerCase());
    for (const svg of images) for (const spot of spots) expect(svg).not.toContain(spot);
    // With every scene seen, what he can prove or nothing, and no turn.
    for (const sc of ROOM9_SCENES) store.markRoom9(sc.id);
    const text = render(store).replace(/<[^>]+>/g, " ");
    expect(text).not.toMatch(/\bturns?\s*\d+\b/i);
  });

  // The words build (BUILD-WORDS W10, 2026-12-09; act3.read.md Part 3): no heading over Strand's line, and each scene one
  // thing on the table, out of its own painting (W13's five). It is the only page after a loss: the day the run ended on
  // stands on it, stamped, and the way on: the same again first, then the other of Regular and Hard.
  it("shows each scene as one thing on the table before Strand, the day it ended on and the way on, with no heading", async () => {
    await assets();
    expect(Object.fromEntries(ROOM9_SCENES.map((s) => [s.id, s.thing]))).toEqual({ "told-different": "face_down", "strands-pen": "statement", "toe-tag": "tag", "from-the-top": "coffee" });
    for (const t of [...ROOM9_SCENES.map((s) => s.thing), "last_page"]) expect(CATALOG.some((r) => r.key === `panel/room9.${t}`), t).toBe(true);
    const clock = new ManualClock();
    const store = new Store({ game: noir, clock, storage: memoryStore(), strict: true, randomSeed: () => 9 });
    store.setSettings({ speed: "instant" });
    store.newRun("regular", { seed: 1 });
    clock.advance(1000);
    for (let i = 0; i < 2000 && store.getSnapshot().screen !== "room9"; i++) {
      const o = store.getSnapshot().obs!;
      const key = legalOf(o, "endTurn").find((l) => parseSpendPayload(l.action.payload)!.spend.length === 0)?.key ?? legalOf(o, "follow")[0]?.key ?? legalOf(o, "takeCard")[0]?.key ?? o.legal[0]!.key;
      expect(store.press(key)).toBeNull();
      clock.advance(400);
    }
    const markup = render(store);
    expect(markup).not.toMatch(/<h[1-3]/);
    expect(markup).toContain('data-room9-line="from-the-top"');
    expect(markup).toContain('data-on-table="coffee"');
    expect(markup.match(/data-day-tile="\d+"/g)).toHaveLength(1);
    expect(markup.match(/data-fatal="true"/g)).toHaveLength(1);
    expect(markup.replace(/<[^>]+>/g, " ")).toContain("You lost.");
    expect([...markup.matchAll(/data-move-on="[a-z]+" [^>]*?data-control="([a-z]+)"|data-control="([a-z]+)" data-move-on/g)].map((m) => m[1] ?? m[2])).toEqual(["again", "hard", "title"]);
    expect(markup).not.toContain('data-control="statement"');
  });

  // Regression (a player whom Royce beat, 2026-12-24): what Strand says lay over the hand that points at him.
  it("stands whoever felled him clear of what Strand says, however far he reaches, and inside the leaf", async () => {
    await assets();
    const size = { w: 1728, h: 934, k: 1, phone: false };
    const leaf = leafAt(size);
    const says = 738;
    for (const id of Object.keys(noir.content.enemies)) {
      const file = `char.${artIdOf(id)}.idle`;
      if (shapeAt(`${file}.webp`) === null) continue;
      const reach = reachOf(file, Math.min(572, 536 * enemyShare(noir.content, id)));
      const { x, wide } = clearOfWords(size, says, reach);
      expect(wide, id).toBeGreaterThanOrEqual(320);
      expect(says + wide, id).toBeLessThanOrEqual(x - reach.left);
      expect(x + reach.right, id).toBeLessThanOrEqual(Math.max(leaf.x + leaf.w, leaf.x + 446 + reach.right));
    }
  });
});
