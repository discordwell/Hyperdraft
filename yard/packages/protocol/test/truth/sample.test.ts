// publicSample draws again every pick the screen does not show, so two states
// that look the same give the same samples (review R28, R44): a pick under a
// Hesitate, with or without Smoked Glasses, and an intent the screen shows as
// nothing (rule 155).

import { describe, expect, it } from "vitest";
import type { ActionId, GameState } from "@yard/core";
import { caseId, cloneState, observe, publicSample, relicId, seed, step } from "@yard/core";
import { enc, encounterOf, noir, starter } from "./helpers.ts";

/** Each twin's samples over a few seeds, as JSON. */
const samples = (s: GameState) => [1, 2, 3, 4, 5].map((k) => JSON.stringify(publicSample(noir, s, seed(k))));

/** Big Sal's back office with these relics, and a twin whose Hesitating Goon holds the other pick under its Hesitate. */
function hesitatingTwins(relics: string[]): [GameState, GameState][] {
  const out: [GameState, GameState][] = [];
  for (let i = 0; i < 40 && out.length < 8; i++) {
    const a = encounterOf(noir, { ...starter(noir, caseId("big_sals_back_office")), relics: relics.map(relicId), hp: 70 }, 61_000_000 + i);
    if (a.screen.screen !== "encounter") continue;
    const at = enc(a).enemies.findIndex((e) => e.enemy === "goon" && e.intent?.hesitate === true && e.cursor.lastPick !== null);
    if (at < 0) continue;
    const goon = enc(a).enemies[at]!;
    const alt = (goon.intent!.action === "punch" ? "grab" : "punch") as ActionId;
    if (alt === "grab" && goon.cursor.prevPick === "grab") continue;
    const b = cloneState(a);
    const twin = enc(b).enemies[at]!;
    twin.intent = { action: alt, hesitate: true };
    twin.cursor.lastPick = alt;
    out.push([a, b]);
  }
  return out;
}

describe("publicSample redraws every pick the screen does not show", () => {
  it.each([[["forged_warrant"]], [["forged_warrant", "smoked_glasses"]]])("a Goon's pick under a Hesitate (relics %j): twins that look the same sample the same", (relics) => {
    const twins = hesitatingTwins(relics);
    expect(twins.length).toBeGreaterThan(0);
    for (const [a, b] of twins) {
      expect(JSON.stringify(observe(noir, b))).toBe(JSON.stringify(observe(noir, a)));
      expect(samples(b)).toEqual(samples(a));
    }
  });

  it("the wine cellar's Scene with 6 rats standing shows nothing: one_rat and two_rats sample the same", () => {
    let checked = 0;
    for (let i = 0; i < 20; i++) {
      let s = encounterOf(noir, { ...starter(noir, caseId("wine_cellar")), hp: 80 }, 43_000_000 + i);
      for (let t = 0; t < 8 && s.screen.screen === "encounter" && enc(s).enemies.filter((e) => e.enemy === "sewer_rat").length < 6; t++) {
        const r = step(noir, s, { t: "endTurn", spend: [], optionalFirst: false }, { events: false });
        if (!r.ok) throw new Error("rejected");
        s = r.state;
      }
      if (s.screen.screen !== "encounter" || enc(s).enemies.length !== 6 || enc(s).scene.intent === null) continue;
      const pick = enc(s).scene.intent!.action;
      const other = (pick === "one_rat" ? "two_rats" : "one_rat") as ActionId;
      const b = cloneState(s);
      enc(b).scene.intent = { action: other, hesitate: false };
      if (enc(b).scene.cursor.lastPick === pick) enc(b).scene.cursor.lastPick = other;
      expect(JSON.stringify(observe(noir, b))).toBe(JSON.stringify(observe(noir, s)));
      expect(samples(b)).toEqual(samples(s));
      checked++;
    }
    expect(checked).toBeGreaterThan(0);
  });

  it("a pick the screen shows stays as it is", () => {
    const s = encounterOf(noir, { ...starter(noir, caseId("big_sals_back_office")), hp: 70 }, 3);
    const shown = enc(s).enemies.map((e) => e.intent);
    expect(enc(publicSample(noir, s, seed(9))).enemies.map((e) => e.intent)).toEqual(shown);
  });
});
