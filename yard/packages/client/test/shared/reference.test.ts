// The combat screen's reference states (hooks/reference.ts; audit 5.6, ui-v2
// section 6) are the moments they say they are, reached by the real `step`:
// each is checked on what the observation shows, so a content or rules change
// that moves a moment fails here before a screenshot quietly shows another.

import { describe, expect, it } from "vitest";
import type { EncounterView } from "@yard/core";
import { endTurnPlan, legalActions, observe, parseSpendPayload, spendPayload } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { ReferenceId } from "../../src/shared/hooks/reference.ts";
import { REFERENCES, referenceGame, referenceState } from "../../src/shared/hooks/reference.ts";

function enc(id: ReferenceId): EncounterView {
  const o = observe(noir, referenceState(id));
  if (o.screen.view !== "encounter") throw new Error(`${id} is not in an encounter`);
  return o.screen;
}

const hits = (e: EncounterView) => e.enemies.flatMap((x) => (x.intent?.parts ?? []).filter((p) => p.part === "hit"));
const marked = (s: EncounterView["statuses"]) => Object.values(s).some((n) => n > 0);

describe("the reference states", () => {
  it("lists eight, each with a mock to compare against", () => {
    expect(REFERENCES.map((r) => r.id)).toEqual(["v2-first-turn", "v2-tell", "v2-tell-after", "v2-elite", "v2-boss", "v2-cellar", "v2-drunk", "v2-refused"]);
  });

  it("v2-drunk: the turn after five drinks, read at 5 and dropped to 4, a miss and dead symbols rolled on the draw", () => {
    const e = enc("v2-drunk");
    expect([e.drunk, e.drinking.thisTurn.drunk]).toEqual([4, 5]);
    expect(e.hand.filter((h) => h.miss === "misses").map((h) => h.name)).toEqual(["Needle Beer"]);
    expect(e.hand.filter((h) => h.deadSymbols.length > 0).map((h) => [h.name, h.deadSymbols])).toEqual([["Case File", ["lens", "book"]]]);
    expect(e.drinking.next).toMatchObject({ drunk: 4, miss: 2000, dead: 2000 });
  });

  it("v2-refused: ten drinks in, a Shot of Rye in hand he refuses (rule 81)", () => {
    const e = enc("v2-refused");
    expect([e.drunk, e.drinking.refuses]).toEqual([10, true]);
    expect(e.hand.filter((h) => h.refused).map((h) => [h.name, h.playable])).toEqual([["Shot of Rye", false]]);
  });

  it("v2-first-turn: the cold open's first turn, the landlady in the doorway saying the opening line, the picker's tell at the window", () => {
    const e = enc("v2-first-turn");
    expect(e.turn).toBe(1);
    expect(e.stage.people.map((p) => p.who)).toEqual(["landlady"]);
    expect(e.stage.line?.who).toEqual({ by: "person", person: "landlady" });
    expect(e.scene.tell?.arrivals.map((a) => a.enemy)).toEqual(["ragpicker"]);
    expect(e.beats[0]!.state).toBe("open");
    expect(e.beats[0]!.steps.length).toBe(2);
    expect(e.fightThrough).toBeNull();
  });

  it("v2-tell: the last wave's tell shows at the window, the first beat done, the stairs begun", () => {
    const e = enc("v2-tell");
    expect(e.scene.tell?.arrivals.map((a) => a.enemy)).toEqual(["ragpicker", "mugger"]);
    // At the window, the content's way in.
    expect(e.scene.tell?.at).toEqual(e.stage.place.ways.find((w) => w.id === "window")!.at);
    expect(e.beats.map((b) => b.state)).toEqual(["done", "open"]);
    expect([e.stage.augie.pose, e.stage.augie.faces]).toEqual(["boot", "left"]);
    expect(e.fightThrough).toBeNull();
  });

  it("v2-tell-after: the last wave is in, so the fist is lit with everyone standing, and a clear passes the case", () => {
    const e = enc("v2-tell-after");
    expect(e.scene.tell).toBeNull();
    expect(e.fightThrough).toEqual({ standing: e.enemies.length });
    expect(e.enemies.length).toBe(4);
    expect(e.ifCleared?.then).toBe("passed");
  });

  it("v2-elite: statuses on both sides, a multi-hit intent, one that inflicts a status, and a hit counting a status not yet on you", () => {
    const e = enc("v2-elite");
    expect(marked(e.statuses)).toBe(true);
    expect(e.enemies.some((x) => marked(x.statuses))).toBe(true);
    expect(hits(e).some((p) => p.part === "hit" && p.hits > 1)).toBe(true);
    expect(e.enemies.some((x) => x.intent?.parts.some((p) => p.part === "status" && p.on === "you"))).toBe(true);
    expect(hits(e).some((p) => p.part === "hit" && p.byThen.length > 0)).toBe(true);
    // A case ends with its man: the elite down, it closes whatever its last scene still asks.
    expect(e.ifCleared?.then).toBe("cracked");
    expect(e.beats.map((b) => b.state)).toEqual(["done", "open"]);
  });

  // The words table (2026-12-09) cuts the Loft's own question; the plan's arrival line opens all three forms (BUILD-WORDS
  // C1; built by the words build's fixer, owner-lines.md day 12).
  it("v2-boss: the Ledger Cage's first turn, the Ragman's arrival, a Debtor in front of him", () => {
    const e = enc("v2-boss");
    expect(e.turn).toBe(1);
    expect(e.stage.line?.says).toBe("Come about a debt, Mr. Sloane? You know this one. You witnessed it, at my stove.");
    expect(e.enemies.map((x) => x.enemy)).toEqual(["debtor", "ragman"]);
    expect(e.fightThrough).toBeNull();
  });

  // Rule 54 (2026-12-06, BRIEF 5.8): the Goon the spend brings in is just in, so his move, a pick not rolled yet, lands
  // nothing this turn and leaves nothing unknown (before, the plan named it as the one unknown).
  it("v2-pick-arrival: a staged spend fills Not a bull and brings in a Goon whose move is a pick not rolled yet, just in", () => {
    const s = referenceState("v2-pick-arrival");
    const g = referenceGame("v2-pick-arrival");
    const ends = legalActions(g, s).flatMap((l) => (l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length > 0 ? [endTurnPlan(g, s, parseSpendPayload(l.action.payload)!.optionalFirst ? spendPayload(parseSpendPayload(l.action.payload)!.spend, false) : l.action.payload)!] : []));
    const brings = ends.find((p) => p.actors.some((a) => a.arrival?.enemy === "goon" && a.unknown));
    const goon = brings?.actors.find((a) => a.arrival !== null);
    expect(goon?.arrival?.enemy).toBe("goon");
    expect([goon?.acts, goon?.justIn, goon?.hits, goon?.intent]).toEqual([false, true, 0, null]);
    expect(brings?.unknown).toEqual([]);
  });

  it("v2-cellar: four rats standing beside Haller's friend, the drain's pick doing nothing (rule 155), Bridget among the barrels", () => {
    const e = enc("v2-cellar");
    expect(e.enemies.map((x) => x.enemy).sort()).toEqual(["goon", ...Array<string>(4).fill("sewer_rat")]);
    expect(e.scene.intent?.nothing).toBe("noEffect");
    expect(e.stage.people.map((p) => p.who)).toEqual(["bridget"]);
  });
});
