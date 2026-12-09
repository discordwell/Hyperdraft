// The seam between acts (rules 101, 133, 186): after an Act 1 or 2 boss's last reward choice, the act's closing
// cutscene, the heal between acts, the next act's card and opening, then its day 1. Unit: run layer (U5).

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { EndingSlot, GameEvent, RelicDef } from "../../src/index.ts";
import { personId, relicId } from "../../src/ids.ts";
import { resetFakes, started } from "./fakes.ts";
import { C, F, L, mkAct, mkCase, sim, skipRewards, win, world } from "./world.ts";
import type { TestSim } from "./world.ts";
import { playCase } from "../../src/run/leads.ts";

vi.mock("../../src/rng.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).rngFakes }));
vi.mock("../../src/engine/encounter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).encounterFakes }));
vi.mock("../../src/engine/damage.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).damageFakes }));
vi.mock("../../src/engine/log.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).logFakes }));
vi.mock("../../src/engine/interpreter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).interpreterFakes }));

beforeEach(resetFakes);

/** A relic like Her Mark's The Float: "You heal no HP when you close a case." (V32) */
const float: RelicDef = { id: relicId("float"), name: "The Float", rarity: "boss", passives: { triggers: [], statics: [{ mod: "economy", field: "healAfterCase", set: 0 }] } };

/** A fixture's flag: the closing's second picture and the opening's first change with it. */
const SEEN = F("seen_it");
const DOT = personId("dot");
const closing: readonly EndingSlot[] = [
  [{ when: [], panel: "panel.book", says: [{ who: { by: "augie" }, says: "Ten years of names." }] }],
  [
    { when: [{ cond: "flag", flag: SEEN, set: true }], panel: "panel.seen", says: [{ who: { by: "augie" }, says: "I saw it." }] },
    { when: [], panel: "panel.unseen", says: [] },
  ],
];
const opening: readonly EndingSlot[] = [
  [
    { when: [{ cond: "flag", flag: SEEN, set: true }], panel: "panel.home_seen", says: [{ who: { by: "person", person: DOT }, says: "You saw it, mister." }] },
    { when: [], panel: "panel.home", says: [{ who: { by: "person", person: DOT }, says: "Ma's home." }] },
  ],
];

/** Three acts, Her Mark's heal between acts (all missing HP on Regular, 90% on Hard), seams on the first two acts. */
function game3() {
  return world({
    cases: [mkCase("cold2", { act: 2 }), mkCase("boss2", { tier: "boss", act: 2 }), mkCase("cold3", { act: 3 }), mkCase("boss3", { tier: "boss", act: 3 })],
    acts: [
      { ...mkAct({ boss: "boss" }), closing },
      { ...mkAct({ act: 2, coldOpens: ["cold2"], boss: "boss2" }), name: "Black Water", opening, closing },
      { ...mkAct({ act: 3, coldOpens: ["cold3"], boss: "boss3" }), name: "The Long Night", opening },
    ],
    economy: { bossHealMissing: { regular: 10000, hard: 9000 } },
    relics: [float],
    people: [{ id: DOT, name: "Dot Pruitt" }],
  });
}

/** Closes the act's boss case on day 12 and answers its reward choices; returns the events of the answers alone. */
function closeBoss(s: TestSim, boss: string): GameEvent[] {
  s.state.run.day = 12;
  playCase(s, C(boss), false);
  win(s);
  const from = s.log.events.length;
  skipRewards(s);
  return s.log.events.slice(from);
}

const seam = (events: readonly GameEvent[]) =>
  events.filter((e) => ["leadGone", "actEnded", "hp", "actStarted", "day"].includes(e.e)).map((e) => (e.e === "hp" ? `hp+${e.delta}` : e.e === "day" ? `day ${e.act}.${e.day}` : e.e));
const ofKind = <K extends GameEvent["e"]>(s: TestSim, e: K) => s.log.events.filter((x): x is Extract<GameEvent, { e: K }> => x.e === e);

describe("the seam between acts (rule 186)", () => {
  it("V32 regression: closing Act 1's boss while holding The Float heals nothing as the case closes, then all missing HP between the acts", () => {
    const s = sim(game3(), { hp: 30, relics: [float.id] });
    s.state.run.day = 12;
    playCase(s, C("boss"), false);
    win(s);
    // The Float stops rule 96's 5 as the boss case closes.
    expect(s.state.screen.screen).toBe("reward");
    expect(s.state.run.hp).toBe(30);
    skipRewards(s);
    // The heal between acts is not a heal on closing a case.
    expect(s.state.run).toMatchObject({ act: 2, day: 1, hp: 70 });
  });

  it("rule 133: the heal between acts is all missing HP on Regular and 90% on Hard, rounded down", () => {
    const regular = sim(game3(), { hp: 31 });
    closeBoss(regular, "boss");
    // 31 + 5 as the case closes; then all of the 34 missing.
    expect(regular.state.run.hp).toBe(70);
    const hard = sim(game3(), { hp: 31, difficulty: "hard" });
    closeBoss(hard, "boss");
    // 31 + 3 = 34; 90% of the 36 missing is 32.4, so 32.
    expect(hard.state.run.hp).toBe(66);
  });

  it("the steps come in rule 186's order: the leads going cold, the closing, the heal, the next act's card and opening, then day 1 and its cold open", () => {
    const s = sim(game3(), { hp: 40 });
    s.state.run.leads = [{ lead: L("e2"), lastDay: 14, soured: false }];
    // 40 + 5 as the case closes; the 25 missing between the acts.
    expect(seam(closeBoss(s, "boss"))).toEqual(["leadGone", "actEnded", "hp+25", "actStarted", "day 2.1"]);
    expect(started.map((x) => x.caseId)).toEqual(["boss", "cold2"]);
    expect(s.state.screen.screen).toBe("encounter");
  });

  it("actEnded carries the closing and actStarted the next act's name and opening, each picture chosen by the flags as the act ends", () => {
    const without = sim(game3());
    closeBoss(without, "boss");
    expect(ofKind(without, "actEnded")).toEqual([
      {
        e: "actEnded",
        act: 1,
        panels: [
          { panel: "panel.book", lines: [{ name: "The hero", says: "Ten years of names.", narrated: true }] },
          { panel: "panel.unseen", lines: [] },
        ],
      },
    ]);
    expect(ofKind(without, "actStarted")).toEqual([{ e: "actStarted", act: 2, name: "Black Water", panels: [{ panel: "panel.home", lines: [{ name: "Dot Pruitt", says: "Ma's home." }] }] }]);

    const seen = sim(game3(), { flags: [SEEN] });
    closeBoss(seen, "boss");
    expect(ofKind(seen, "actEnded")[0]!.panels.map((p) => p.panel)).toEqual(["panel.book", "panel.seen"]);
    expect(ofKind(seen, "actEnded")[0]!.panels[1]!.lines).toEqual([{ name: "The hero", says: "I saw it.", narrated: true }]);
    expect(ofKind(seen, "actStarted")[0]!.panels).toEqual([{ panel: "panel.home_seen", lines: [{ name: "Dot Pruitt", says: "You saw it, mister." }] }]);
  });

  it("an act with no closing or opening still ends and starts, with no pictures", () => {
    const s = sim(world({ cases: [mkCase("cold2", { act: 2 }), mkCase("boss2", { tier: "boss", act: 2 })], acts: [mkAct({ boss: "boss" }), mkAct({ act: 2, coldOpens: ["cold2"], boss: "boss2" })] }));
    closeBoss(s, "boss");
    expect(ofKind(s, "actEnded")).toEqual([{ e: "actEnded", act: 1, panels: [] }]);
    expect(ofKind(s, "actStarted")).toEqual([{ e: "actStarted", act: 2, name: "act 2", panels: [] }]);
  });

  it("Act 2's boss leads to Act 3 the same way", () => {
    const s = sim(game3(), { hp: 20 });
    s.state.run.act = 2;
    expect(seam(closeBoss(s, "boss2"))).toEqual(["actEnded", "hp+45", "actStarted", "day 3.1"]);
    expect(ofKind(s, "actStarted")[0]).toMatchObject({ act: 3, name: "The Long Night" });
  });

  it("rule 102: Act 3's boss still wins at once, with no seam and no heal", () => {
    const s = sim(game3(), { hp: 20 });
    s.state.run.act = 3;
    s.state.run.day = 12;
    playCase(s, C("boss3"), false);
    win(s);
    expect(s.state.screen).toEqual({ screen: "over", result: "won" });
    expect(s.state.run.hp).toBe(20);
    expect(s.log.events.filter((e) => e.e === "actEnded" || e.e === "actStarted" || e.e === "hp")).toEqual([]);
    expect(s.log.events.at(-1)).toEqual({ e: "runEnded", result: "won" });
  });
});
