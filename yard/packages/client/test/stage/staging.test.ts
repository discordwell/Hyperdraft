// The stage's staging (encounter v2 2.6; ui-v2 D12 to D17 and section 9),
// checked on the director's rigs while the real store replays real steps on
// the cases as content stages them (hooks/reference.ts). The owner, 2026-12-04 (BRIEF
// 5.4): "the characters will need to change their positions relative to what
// they're doing", a person mentioned in the background should have "slight
// animation ... while still being clear that they're not interactable with",
// and "often this might mean changing the background".

import { describe, expect, it } from "vitest";
import type { EncounterView, Observation } from "@yard/core";
import { noir } from "@yard/content-noir";
import { firstTurnState, referenceSession, saveSession } from "../../src/shared/hooks/fixtures.ts";
import { markX } from "../../src/shared/layout/stand.ts";
import { walkMs } from "../../src/stage/director.ts";
import type { Mounted } from "./stage-harness.ts";
import { endTurnEmpty, mount, sceneNow } from "./stage-harness.ts";

const enc = (o: Observation | null): EncounterView => {
  if (o === null || o.screen.view !== "encounter") throw new Error("not an encounter");
  return o.screen;
};

const cueAt = (m: Mounted, e: string) => m.cues.find((c) => c.d.cue.t === "event" && c.d.cue.event.e === e);

describe("the stage's staging", () => {
  it("stands Augie at the spot of the step he works, in its pose, and walks him there when it changes", () => {
    const m = mount({ prune: false });
    m.store.load(referenceSession("v2-first-turn"));
    m.settle();
    m.run(400);
    const a = m.driver()!.director.rigs.get("augie")!;
    /** Where the case says he works, on the picture as the harness lays it. */
    const spot = () => {
      const p = sceneNow(m.store)!.picture, { augie } = enc(m.store.getSnapshot().obs).stage;
      return { ...augie, x: p.x + markX(augie.at) * p.w };
    };
    const from = spot();
    expect(a.slot.final()).toBeCloseTo(from.x, 3);
    expect(m.look("augie", m.now())!.pose).toBe("lips");
    // Case File's lens and book fill the loose floorboard: he goes and kneels at it.
    m.store.stage(enc(m.store.getSnapshot().obs).hand.find((h) => h.card === "case_file")!.uid);
    expect(m.store.press(m.store.endTurnKey()!)).toBeNull();
    for (let i = 0; i < 400 && cueAt(m, "stepWorked") === undefined; i++) m.run(16);
    const worked = cueAt(m, "stepWorked")!;
    m.settle();
    m.run(1200);
    const to = spot();
    expect(to.step).toBe("the_loose_floorboard");
    expect(a.slot.final()).toBeCloseTo(to.x, 3);
    expect(m.look("augie", m.now())!.pose).toBe("lens");
    // He walks: half of the way through he is between the two.
    const mid = m.look("augie", worked.t + walkMs(to.x - from.x, 1440) / 2)!.x;
    expect([Math.min(from.x, to.x) < mid, mid < Math.max(from.x, to.x)]).toEqual([true, true]);
  });

  // The game check (2026-12-04): a wave can come in with nobody in it (rule 55's cap: the class on Cable Street with three
  // Pickpockets standing). The engine still sends `waveIn` and counts the wave as come; the screen draws nothing for it: no
  // figure, no tell after the fact, no words.
  it("draws nothing for a wave that comes in with nobody in it", () => {
    const state = firstTurnState(noir, "the_school_on_cable_street", { flags: ["word_out", "ragman_paying"] });
    if (state.screen.screen !== "encounter") throw new Error("no fight");
    state.run.hp = state.run.maxHp = 400;
    // The Professor came and went; his class is due next.
    const [professor, boys] = state.screen.enc.waves;
    professor!.came = 1;
    professor!.due = null;
    boys!.due = 3;
    const m = mount({ prune: false });
    m.store.load(saveSession(noir, state));
    m.settle();
    m.run(400);
    const d = m.driver()!.director;
    const fighters = () => [...d.rigs.values()].filter((r) => r.kind === "fighter" && r.leaveAt === null).length;
    const standing = fighters();
    let waveIn: (typeof m.cues)[number] | undefined;
    for (let turn = 0; turn < 4 && waveIn === undefined; turn++) {
      const before = m.cues.length;
      endTurnEmpty(m);
      m.settle();
      m.run(600);
      waveIn = m.cues.slice(before).find((c) => c.d.cue.t === "event" && c.d.cue.event.e === "waveIn");
    }
    expect(waveIn).toBeDefined();
    expect(m.cues.slice(m.cues.indexOf(waveIn!)).some((c) => c.d.cue.t === "event" && c.d.cue.event.e === "arrived")).toBe(false);
    expect(m.store.getSnapshot().announce.some((l) => /come[s]? in/i.test(l))).toBe(false);
    expect(fighters()).toBe(standing);
    // Its waiting figures, if it showed any, faded out: none still stands (the rigs are not pruned here).
    expect([...d.rigs.values()].some((r) => r.kind === "waiting" && (r.leaveAt === null || r.leaveAt > m.now()))).toBe(false);
    expect(m.store.getSnapshot().stage?.tell ?? null).toBeNull();
  });
});
