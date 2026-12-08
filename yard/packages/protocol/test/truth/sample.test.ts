// publicSample draws again every pick the screen does not show, so two states
// that look the same give the same samples (review R28, R44): a pick under a
// Hesitate, with or without Smoked Glasses, and an intent the screen shows as
// nothing (rule 155).

import { describe, expect, it } from "vitest";
import type { ActionId, GameState } from "@yard/core";
import { caseId, cloneState, observe, publicSample, relicId, rngKeys, seed, step } from "@yard/core";
import { edit, enc, encounterOf, noir, starter } from "./helpers.ts";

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

  // The drain keeps up to 4 rats since tune-summons (2026-12-06; the owner, BRIEF 5.13), was 6.
  it("the wine cellar's Scene with 4 rats standing shows its pick with 0 (rule 155, decision 1 of 2026-12-04), so a sample keeps that pick", () => {
    let checked = 0;
    for (let i = 0; i < 20; i++) {
      let s = encounterOf(noir, { ...starter(noir, caseId("wine_cellar")), hp: 80 }, 43_000_000 + i);
      for (let t = 0; t < 8 && s.screen.screen === "encounter" && enc(s).enemies.filter((e) => e.enemy === "sewer_rat").length < 4; t++) {
        const r = step(noir, s, { t: "endTurn", spend: [], optionalFirst: false }, { events: false });
        if (!r.ok) throw new Error("rejected");
        s = r.state;
      }
      if (s.screen.screen !== "encounter" || enc(s).enemies.length !== 4 || enc(s).scene.intent === null) continue;
      const pick = enc(s).scene.intent!.action;
      const other = (pick === "one_rat" ? "two_rats" : "one_rat") as ActionId;
      const v = observe(noir, s).screen;
      expect(v.view === "encounter" && v.scene.intent).toMatchObject({ action: pick, nothing: "noEffect", parts: [{ part: "arrives", arrivals: [{ enemy: "sewer_rat", count: 0 }] }] });
      // The other pick is another screen, so the two are no twins; the sample keeps the shown pick.
      const b = cloneState(s);
      enc(b).scene.intent = { action: other, hesitate: false };
      expect(JSON.stringify(observe(noir, b))).not.toBe(JSON.stringify(observe(noir, s)));
      expect([1, 2, 3, 4, 5].map((k) => enc(publicSample(noir, s, seed(k))).scene.intent?.action)).toEqual(Array(5).fill(pick));
      checked++;
    }
    expect(checked).toBeGreaterThan(0);
  });

  // 2026-12-04, drinking's third design (rules 129, 170): next turn's misses and dead symbols are rolled from the run
  // seed as that turn's cards are drawn, so a sample draws them again from its own seed and a bot cannot read them.
  it("next turn's misses and dead symbols: twins that differ only in the hidden rolls sample the same, and each sample rolls its own", () => {
    const a = edit(encounterOf(noir, { ...starter(noir, caseId("ninth_street_shakedown")), hp: 70 }, 5), (c) => void (enc(c).player.drunk = 8));
    const next = enc(a).turn + 1;
    const b = edit(a, (c) => {
      c.run = { ...c.run, seed: seed(77), forced: { [rngKeys.miss(enc(c).key, next, 0)]: { forced: "index", index: 0 }, [rngKeys.dead(enc(c).key, next, 0)]: { forced: "index", index: 0 } } };
    });
    expect(JSON.stringify(observe(noir, b))).toBe(JSON.stringify(observe(noir, a)));
    expect(samples(b)).toEqual(samples(a));
    // The twin's stated rolls happen in the real game, never in its samples.
    const ended = step(noir, b, { t: "endTurn", spend: [], optionalFirst: false });
    if (!ended.ok) throw new Error("rejected");
    expect(enc(ended.state).piles.hand[0]!.dead).toBe(true);
    const marks = (k: number) => {
      const r = step(noir, publicSample(noir, b, seed(k)), { t: "endTurn", spend: [], optionalFirst: false });
      if (!r.ok || r.state.screen.screen !== "encounter") throw new Error("the sample's turn did not end");
      return JSON.stringify(r.state.screen.enc.piles.hand.map((h) => [h.miss === true, h.dead === true]));
    };
    expect(new Set([1, 2, 3, 4, 5, 6, 7, 8].map(marks)).size).toBeGreaterThan(1);
  });

  it("a pick the screen shows stays as it is", () => {
    const s = encounterOf(noir, { ...starter(noir, caseId("big_sals_back_office")), hp: 70 }, 3);
    const shown = enc(s).enemies.map((e) => e.intent);
    expect(enc(publicSample(noir, s, seed(9))).enemies.map((e) => e.intent)).toEqual(shown);
  });
});
