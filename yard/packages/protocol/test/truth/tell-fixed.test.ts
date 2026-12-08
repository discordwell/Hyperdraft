// Rule 179 against the end-of-turn spend (game2-check's design question 2, 2026-12-04). The tell was read before the
// spend, so a fill in that spend changed who came with no screen between: the coal cellar's Block the chute stopped the
// Scene's rat and the wave brought 3 rats where the tell said 2, and Cable Street's Talk Stanley out sent him off and a
// capped class wave no tell had shown brought one. The maintainer's ruling 24 (2026-12-04): "A tell names exactly who
// comes. ... Who a wave brings is fixed when its tell first shows; what a later fill changes applies from the next wave
// on. Where a cap can still cut it, the tell shows the count with its cap."

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { flagId, observe, progressSteps, stepKey } from "@yard/core";
import { act, caseOf, edit, enc, end, flat, gameWith, noir, POST, screen, start } from "./helpers.ts";

const arrivedAfterWave = (events: ReturnType<typeof act>["events"], wave: number): string[] => {
  const ev = flat(events);
  const at = ev.findIndex((e) => e.e === "waveIn" && e.wave === wave);
  const out: string[] = [];
  for (let j = at + 1; at !== -1 && j < ev.length && (ev[j]!.e === "arrived" || ev[j]!.e === "intent"); j++) {
    const e = ev[j]!;
    if (e.e === "arrived") out.push(e.def);
  }
  return out;
};

describe("rule 179: the tell names who comes, fixed as it first shows", () => {
  /** The coal cellar on turn 2: three rats standing, the Scene's rat coming up the chute, the last wave due on turn 3, Block the chute a boot short. */
  function cellar(): GameState {
    let s = start(noir, { case: "rats_in_the_coal_cellar_act1", deck: Array<string>(12).fill("jab"), hp: 400 });
    s = edit(s, (c) => {
      const e = enc(c);
      e.enemies = e.enemies.slice(0, 2);
      // Wave 1 is the rats (wave 0 the picker the calendar brings from day 9, rule 185).
      e.waves[1]!.due = 3;
    });
    // Turn 1 ends with nothing spent: two rats bite, the Scene brings a third, and the wave's tell shows for turn 2.
    s = end(noir, s);
    return edit(s, (c) => void (progressSteps(enc(c).progress).find((x) => x.key === stepKey("block_the_chute"))!.placed = 3));
  }

  // The coal's backup keeps up to 4 rats since tune-summons (2026-12-06; the owner, BRIEF 5.13), was 6.
  it("the coal cellar: the tell says three rats, up to four, and the cap cuts them as they come, the chute blocked in the spend or not", () => {
    const s = cellar();
    expect(enc(s).enemies).toHaveLength(3);
    const tell = screen(noir, s).scene.tell!;
    expect(tell.arrivals).toEqual([{ enemy: "sewer_rat", name: "Sewer Rat", count: 3 }]);
    // Three standing leave room for one, so the cap can cut it.
    expect(tell.upTo).toBe(4);
    expect(tell.text).toBe("3 Sewer Rats come in, up to 4 Sewer Rats on the board");
    // Block the chute with the last boot: the Scene's rat does not come, and the wave brings one of the three it named.
    const blocked = act(noir, s, { t: "endTurn", spend: [enc(s).piles.hand[0]!.uid], optionalFirst: false });
    expect(arrivedAfterWave(blocked.events, 1)).toEqual(["sewer_rat"]);
    // Spend nothing: the Scene's rat comes first and the cap stops the wave at four on the board.
    const open = act(noir, s, { t: "endTurn", spend: [], optionalFirst: false });
    expect(arrivedAfterWave(open.events, 1)).toEqual([]);
    expect(enc(open.state).enemies.filter((e) => e.enemy === "sewer_rat")).toHaveLength(4);
  });

  it("Cable Street: the class's tell shows two Pickpockets up to three though three stand, and talking Stanley out lets one in", () => {
    let s = start(noir, { case: "the_school_on_cable_street", deck: Array<string>(12).fill("sweet_talk"), hp: 400 });
    s = edit(s, (c) => {
      const e = enc(c);
      const [past, talk] = progressSteps(e.progress);
      past!.placed = 3;
      past!.filled = true;
      talk!.placed = 2;
      // The Professor came and went; the class is due on turn 3.
      e.waves[0]!.came = 1;
      e.waves[0]!.due = null;
      e.waves[1]!.due = 3;
    });
    s = end(noir, s);
    expect(enc(s).enemies.filter((e) => e.enemy === "pickpocket")).toHaveLength(3);
    const tell = screen(noir, s).scene.tell!;
    expect(tell.arrivals).toEqual([{ enemy: "pickpocket", name: "Pickpocket", count: 2 }]);
    expect(tell.upTo).toBe(3);
    // Talk Stanley out fills in the spend and he walks: room under the cap for one of the two the tell named.
    const r = act(noir, s, { t: "endTurn", spend: [enc(s).piles.hand[0]!.uid], optionalFirst: false });
    expect(progressSteps(enc(r.state).progress).find((x) => x.key === stepKey("talk_stanley_out"))!.filled).toBe(true);
    expect(arrivedAfterWave(r.events, 1)).toEqual(["pickpocket"]);
  });

  it("a flag a fill sets after the tell showed changes only the waves after it: the told wave brings who it named", () => {
    const F = flagId("truth_reinforced");
    const kase = {
      ...caseOf("truth_told", { enemies: [POST], steps: [{ key: "a", goals: [{ goal: "symbols", accepts: ["lips"], count: 1 }], onFill: [{ op: "setFlag", flag: F }] }, { key: "z", goals: [{ goal: "symbols", accepts: ["boot"], count: 40 }] }] }),
      waves: [
        { enemies: [{ enemy: POST, cast: null, ownStep: null }, { enemy: POST, cast: null, ownStep: null, ifFlag: F }], turn: 3 },
        { enemies: [{ enemy: POST, cast: null, ownStep: null }, { enemy: POST, cast: null, ownStep: null, ifFlag: F }], turn: 5 },
      ],
    } as never;
    const g = gameWith({ cases: [kase] });
    let s = start(g, { case: "truth_told", deck: Array<string>(12).fill("sweet_talk") });
    s = end(g, s);
    expect(screen(g, s).scene.tell!.arrivals.map((a) => a.count)).toEqual([1]);
    // Sweet Talk's lips fill step a, which sets the flag; the told wave still brings the one post it named.
    const r = act(g, s, { t: "endTurn", spend: [enc(s).piles.hand[0]!.uid], optionalFirst: false });
    expect(r.state.run.flags).toContain(F);
    expect(arrivedAfterWave(r.events, 0)).toHaveLength(1);
    // The next wave's tell reads the flag as it shows.
    const later = end(g, r.state);
    expect(observe(g, later).screen.view === "encounter" && screen(g, later).scene.tell!.arrivals.map((a) => a.count)).toEqual([2]);
  });
});
