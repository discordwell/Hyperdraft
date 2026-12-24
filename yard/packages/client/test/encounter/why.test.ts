// Regression (the Her Mark 4b look, finding 2): a card that cannot be played says why on the screen in the core's words,
// and the core cites the rule it follows for the text game (noir's `Words.ruleNumbers`). Section Four, Act 2's first case,
// has no enemies, so every attack in a fresh hand said "it targets an enemy and none is on the board (rule 71)": a rule's
// number on a player's screen (WORDS rule 7). The card's line, P on a selected card and a drop all say it without, in six
// words at the most.

import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { encounterKey } from "../../src/encounter/keys.ts";
import { drop } from "../../src/encounter/drag.ts";
import { encounterModel } from "../../src/encounter/model.ts";
import { cannotPlay, plainWhy } from "../../src/encounter/why.ts";
import { Store } from "../../src/shared/app/store.ts";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { NOTES } from "../../src/run/hub/notes.ts";
import { assets, enc, frameAt, render, tagsWith } from "./helpers.ts";

function sectionFour(): Store {
  const store = new Store({ game: noir, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1 });
  store.setSettings({ speed: "instant" });
  store.load(firstTurnSession(noir, "section_four"));
  return store;
}

describe("why a card cannot be played, on the screen", () => {
  it("drops the rule the core cites, and only that", () => {
    expect(plainWhy("it targets an enemy and none is on the board (rule 71)")).toBe("it targets an enemy and none is on the board");
    expect(plainWhy("you refuse another drink at Drunk 3 (rule 81)")).toBe("you refuse another drink at Drunk 3");
    expect(plainWhy("your spend limit is 2 this turn (rules 22, 23)")).toBe("your spend limit is 2 this turn");
    expect(plainWhy("it costs 2 energy and you have 1")).toBe("it costs 2 energy and you have 1");
  });

  it("says each reason the core has in six plain words at the most, with nothing the core's own does not say", async () => {
    // The sentences as the core and this game's modules write them, so a new one, or one worded anew, is met here.
    const read = async (file: string, from: string, to: string) => {
      const text = await readFile(new URL(`../../../${file}`, import.meta.url), "utf8");
      const at = text.indexOf(from);
      expect(at, file).toBeGreaterThan(0);
      return text.slice(at, text.indexOf(to, at));
    };
    const core = await read("core/src/engine/encounter.ts", "export function cannotPlay(", "return mechRefusal(");
    const drink = await read("mechanics/src/drink/index.ts", "canPlay:", "\n");
    const air = await read("mechanics/src/case/rooms/act3/on-the-air.ts", "canPlay:", "\n");
    const shown = (s: string) => s.replace(/\$\{paid \? " to hit" : ""\}/, " to hit").replace(/\$\{cite\(\d+\)\}/, "").replace(/\$\{[^}]*\}/g, "3");
    const written = [...`${core}\n${drink}\n${air}`.matchAll(/"([^"\n]*)"|`([^`\n]*)`/g)]
      .map((x) => shown(x[1] ?? x[2]!))
      .filter((s) => /^[A-Za-z].* /.test(s) && !s.includes(" gold ") && !/^rule /.test(s));
    expect(written.length).toBeGreaterThanOrEqual(15);
    const said = new Map([...written, "it costs 3 energy and you have 1"].map((why) => [why, cannotPlay({ why, type: "skill" })]));
    for (const [why, line] of said) {
      expect(line.replace(/\.$/, "").split(" ").length, line).toBeLessThanOrEqual(6);
      expect(line, why).toMatch(/^[A-Z].*\.$/);
    }
    expect([...said.values()]).toContain("It costs 3 to hit now.");
    expect(said.get("it costs 3 energy and you have 1")).toBe("It costs 3, you have 1.");
    expect(cannotPlay({ why: null, type: "skill" })).toBe("You cannot play this now.");
  });

  it("names no rule at Section Four, on the card, by P and by a drop on the stage", () => {
    const store = sectionFour();
    const e = enc(store);
    expect(e.enemies).toEqual([]);
    const attack = e.hand.find((h) => h.why !== null && h.why.includes("none is on the board"));
    // The core still cites it, for the text game.
    expect(attack?.why).toMatch(/\(rule 71\)$/);
    expect(attack!.type).toBe("attack");
    expect(cannotPlay(attack!)).toBe("Nobody to hit.");
    store.select(attack!.uid);
    encounterKey({ key: "p", altKey: false } as KeyboardEvent, store, store.getSnapshot());
    expect(store.getSnapshot().status).toBe("Nobody to hit.");
    store.setStatus(null);
    const m = encounterModel(store.getSnapshot(), frameAt(1440, 900), store.game.content)!;
    expect(drop(store, m, { uid: attack!.uid, from: "hand", x: m.layout.stage.x + 300, y: m.layout.stage.y + 60, zone: null, target: null })).toBe("refused");
    expect(store.getSnapshot().status).toBe("Nobody to hit.");
  });
});

// The margin's wave note ("Another one comes in next turn.") points at a wave's tail or its waiting figure. Regression
// (the Her Mark 4b look, for the maintainer): it pointed at any way's tail, the room's too, so on a profile that had not
// met it Section Four's first turn pointed it at the Roof, where nobody comes in.
describe("the wave note's mark", () => {
  it("is on no room's tail: the wine cellar's first turn draws the room's tail and no wave's, and Section Four's none", async () => {
    await assets();
    const at = (id: string) => {
      const store = new Store({ game: noir, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1 });
      store.setSettings({ speed: "instant" });
      store.load(firstTurnSession(noir, id));
      return render(store);
    };
    const cellar = at("wine_cellar");
    expect(tagsWith(cellar, { "data-way-tail": "room" })).toHaveLength(1);
    for (const markup of [cellar, render(sectionFour())]) {
      expect(markup).not.toContain("data-wave-tail");
      expect(markup).not.toContain('data-stander="waiting"');
      // And nothing for the note on who comes next to point at: it points at the sign at the door.
      expect(markup).not.toContain("data-tell=");
    }
    expect(NOTES.find((n) => n.id === "wave")!.at).toBe("[data-tell]");
  });
});
