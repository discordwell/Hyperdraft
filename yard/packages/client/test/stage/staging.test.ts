// The stage's staging (encounter v2 2.6; ui-v2 D12 to D17 and section 9),
// checked on the director's rigs while the real store replays real steps on
// the cases as content stages them (hooks/reference.ts). The owner, 2026-12-04 (BRIEF
// 5.4): "the characters will need to change their positions relative to what
// they're doing", a person mentioned in the background should have "slight
// animation ... while still being clear that they're not interactable with",
// and "often this might mean changing the background".

import { describe, expect, it } from "vitest";
import type { EncounterView, Observation } from "@yard/core";
import { legalOf } from "../../src/shared/app/legal.ts";
import { noir } from "@yard/content-noir";
import { firstTurnState, referenceSession } from "../../src/shared/hooks/fixtures.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import type { ReferenceId } from "../../src/shared/hooks/reference.ts";
import { markX } from "../../src/shared/layout/stand.ts";
import { walkMs } from "../../src/stage/director.ts";
import type { Mounted } from "./stage-harness.ts";
import { endTurnEmpty, mount, sceneNow } from "./stage-harness.ts";
import { parseSpendPayload } from "@yard/core";

const enc = (o: Observation | null): EncounterView => {
  if (o === null || o.screen.view !== "encounter") throw new Error("not an encounter");
  return o.screen;
};

function at(id: ReferenceId, opts: { readonly reduced?: boolean } = {}): Mounted {
  const m = mount({ ...opts, prune: false });
  m.store.load(referenceSession(id));
  m.settle();
  m.run(400);
  return m;
}

/** The end of turn that spends exactly these cards of the hand, by name. */
function endSpending(m: Mounted, ...cards: string[]): string {
  const e = enc(m.store.getSnapshot().obs);
  const uids = cards.map((c) => e.hand.find((h) => h.card === c)!.uid);
  const l = legalOf(m.store.getSnapshot().obs, "endTurn").find((x) => parseSpendPayload(x.action.payload)!.spend.length === uids.length && uids.every((u) => parseSpendPayload(x.action.payload)!.spend.includes(u)));
  if (l === undefined) throw new Error(`no end of turn spending ${cards.join(", ")}`);
  return l.key;
}

const cueAt = (m: Mounted, e: string) => m.cues.find((c) => c.d.cue.t === "event" && c.d.cue.event.e === e);

/** The picture's rectangle at 1440 by 900, as the harness lays it. */
function picture(m: Mounted) {
  return sceneNow(m.store)!.picture;
}

describe("the stage's staging", () => {
  it("stands Augie at the spot of the step he works, in its pose, and walks him there when it changes", () => {
    const m = at("v2-first-turn");
    const p = picture(m);
    const a = m.driver()!.director.rigs.get("augie")!;
    const e0 = enc(m.store.getSnapshot().obs);
    expect(a.slot.final()).toBeCloseTo(p.x + markX(e0.stage.augie.at) * p.w, 3);
    expect(a.rest).toBe(e0.stage.augie.pose);
    expect(m.look("augie", m.now())!.pose).toBe("lips");
    const from = a.slot.final();
    // Case File's lens and book fill the loose floorboard: he goes and kneels at it.
    expect(m.store.press(endSpending(m, "case_file"))).toBeNull();
    for (let i = 0; i < 400 && cueAt(m, "stepWorked") === undefined; i++) m.run(16);
    const worked = cueAt(m, "stepWorked")!;
    m.settle();
    m.run(1200);
    const e1 = enc(m.store.getSnapshot().obs);
    expect(e1.stage.augie.step).toBe("the_loose_floorboard");
    const to = p.x + markX(e1.stage.augie.at) * p.w;
    expect(a.slot.final()).toBeCloseTo(to, 3);
    expect(m.look("augie", m.now())!.pose).toBe("lens");
    // ui-v2 section 9: the walk takes 200 plus 600 a half screen, eased, and he is between the two spots on the way.
    const ms = walkMs(to - from, 1440);
    const mid = m.look("augie", worked.t + ms / 2)!;
    expect(Math.min(from, to) - 1).toBeLessThan(mid.x);
    expect(mid.x).toBeLessThan(Math.max(from, to) + 1);
    expect(Math.abs(mid.x - from)).toBeGreaterThan(1);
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
    m.store.load(new Session(noir, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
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
      if (waveIn === undefined) continue;
      const after = m.cues.slice(m.cues.indexOf(waveIn) + 1);
      expect(after.some((c) => c.d.cue.t === "event" && c.d.cue.event.e === "arrived")).toBe(false);
      expect(m.store.getSnapshot().announce.some((l) => /come[s]? in/i.test(l))).toBe(false);
    }
    expect(waveIn).toBeDefined();
    expect(fighters()).toBe(standing);
    // Its waiting figures, if it showed any, faded out: none still stands (the rigs are not pruned here).
    expect([...d.rigs.values()].some((r) => r.kind === "waiting" && (r.leaveAt === null || r.leaveAt > m.now()))).toBe(false);
    expect(m.store.getSnapshot().stage?.tell ?? null).toBeNull();
    expect(enc(m.store.getSnapshot().obs).scene.tell).toBeNull();
  });
});
