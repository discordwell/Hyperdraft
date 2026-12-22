// The defects T5 round 2's lookers found that the fixer fixed at their causes (the run's results/T5/r2/p0/looker-*.md),
// one example each, each failing without its fix. Each title names its finding.

import { describe, expect, it } from "vitest";
import { cloneState, legalAction, observe, step } from "../../../packages/core/src/index.ts";
import { narrate, renderObservation } from "../../../packages/protocol/src/index.ts";
import { game as pack } from "../content/index.ts";
import { OWN_STATUSES } from "../content/statuses.ts";
import { fightId } from "../content/fights.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { course } from "../mechanics/course/index.ts";
import { forecast } from "../mechanics/course/forecast.ts";
import { rowProblem } from "../mechanics/course/row.ts";
import { COURSE } from "../mechanics/types.ts";
import { courseEvents, deckOf, edit, fightOf, fixture, inHand, raise, withTuning, work } from "./helpers/course-fixture.ts";

const BRACES = ["brace", "brace", "brace", "brace"] as const;

describe("looker-screen S8: a rimed face is not reached", () => {
  it("S8: with rime on the face, no card in hand is listed as reaching it, and the line says why", () => {
    const s = edit(fightOf("wolf", ["pick", "mattock", ...BRACES]), (_es, c) => void (c.rime = { n: 1, until: 99 }));
    const text = renderObservation(observe(fixture, s));
    expect(text).not.toMatch(/Seam: [^\n]*dig it with/);
    expect(text).toMatch(/Seam: [^\n]*the face is frozen this turn/);
  });
});

describe("looker-rules F5: the narration says what the rule does", () => {
  it("F5 (1): a drystone wall at no health is told as going to the discard pile, never as lying flat", () => {
    const s = fightOf("pack", ["wall", ...BRACES]);
    const at = edit(s, (es, c) => raise(es, c, deckOf(s, "wall")[0]!, 0, { health: 1 }));
    const events = courseEvents(work(at, "").events);
    expect(events).toContain("broke:1");
    expect(events.some((e) => e.startsWith("flat:"))).toBe(false);
    expect(course.tell!({ by: COURSE, ev: "broke", n: 1 }, fixture.words as never)).toMatch(/discard pile/);
  });

  it("F5 (1): a spike that is a wall still lies flat and keeps its block", () => {
    const s = fightOf("pack", ["fold", ...BRACES]);
    const at = edit(s, (es, c) => raise(es, c, deckOf(s, "fold")[0]!, 0, { health: 1 }));
    expect(courseEvents(work(at, "").events)).toContain("flat:1");
  });

  it("F5 (3): the meadow's dark line says the hits from the dark pass Guard", () => {
    const text = renderObservation(observe(fixture, fightOf("pack", [...BRACES])));
    expect(text).toMatch(/The foes behind the front are in the dark\. [^\n]*their hits get past your Guard, though walls still stop them/);
  });

  it("F5 (4): the noise's bill says an arrival shows its intent unless the place's dark hides it", () => {
    const bill = pack.rules.mechanics.risk!.rules!.find((r) => r.id === "noise.bill")!;
    expect(bill.text).toMatch(/unless the place's dark hides it/);
  });
});

describe("looker-screen S12: each foe is marked front, lit or in the dark, and by its snap", () => {
  it("S12: the course's lines name the front foe and which foes are lit", () => {
    const text = renderObservation(observe(fixture, fightOf("pack", [...BRACES])));
    expect(text).toMatch(/Foes, front first: Starving Wolf \d+ \(front, lit, night thing\); Starving Wolf \d+ \(in the dark, night thing\)/);
  });

  it("S12: the pack's wolves say they snap back while no wall stands", () => {
    const text = renderObservation(observe(pack, encounterState(pack, { caseId: fightId(1), difficulty: "regular", soured: false, deck: BRACES.map((k) => ({ card: kindId(k), upgraded: true })), relics: [], flags: [], hp: 70 }, 1)));
    expect(text).toMatch(/Each Starving Wolf snaps back 6 when a card you lay hits it and no wall stands, unless that hit fells it or stops it still\./);
  });
});

describe("looker-screen S7: a status note names its status", () => {
  it("S7: every note of the pack's own statuses opens with the status's name", () => {
    expect(OWN_STATUSES.length).toBeGreaterThan(0);
    for (const st of OWN_STATUSES) expect([st.name, st.note?.startsWith(st.name)]).toEqual([st.name, true]);
  });
});

describe("looker-first-timer F4 and F9: a spike's ring and a foe's rime say what they do", () => {
  // T4 round 4: Temper rings when it is set and in each Work it lifts a card (round 5; `temperRings`), the other spikes
  // each time they fire (T5 r9 looker-rules R7: a Swing Through before one rings it twice).
  // A3 r1 (the true-text judge's T1, LN159): "Noise N." is the keyword's form, its tooltip saying it is made at each
  // fire and what noise does (client/test/words.test.tsx); Temper says when it rings, and Struck Lode its loose ore.
  it("F4: a spike's words say a ring is noise the dark hears", () => {
    const g = withTuning({});
    expect(course.cardText!(g, g.content.cards["delve_fold" as never]!, 1)).toMatch(/ Noise 1\. Width 1\.$/);
    expect(course.cardText!(g, g.content.cards["delve_temper" as never]!, 1)).toMatch(/ Noise 1 when laid and each Work it lifts\. No forge raises it\. Width 1\.$/);
    expect(course.cardText!(g, g.content.cards["delve_lode" as never]!, 1)).toMatch(/ It shakes 1 ore loose each fire, which makes 1 noise\. /);
  });
  it("F9: rime says which blocks and for how long", () => {
    expect(course.enemyOp!.text("rime", 2)).toBe("freezes the 2 rightmost blocks of the course with nothing built on them for your next turn");
  });
});

describe("looker-rules F3, looker-screen S3: the forecast has a source", () => {
  it("F3: before Work, the forecast names each block's fire and its tier, the same the Work then makes, and changes nothing", () => {
    const s = fightOf("tor", ["grain", "pick", "swing", ...BRACES]);
    const [grain, pick, swing] = [inHand(s, "grain")[0]!, inHand(s, "pick")[0]!, inHand(s, "swing")[0]!];
    const before = JSON.stringify(s);
    // Read the Grain on 1, Swing Through on 2, the Pick on 4: the Pick, the second card to its right, fires at bluesilver.
    expect(forecast(fixture, s, `${grain}@0,${swing}@1,${pick}@3`)).toEqual([{ at: 0, uid: grain, tier: 1, times: 1 }, { at: 1, uid: swing, tier: 1, times: 1 }, { at: 3, uid: pick, tier: 2, times: 1 }]);
    // Swing Through on the last block: nothing past it fires twice, and the forecast says so by showing one fire each.
    expect(forecast(fixture, s, `${pick}@2,${swing}@3`)).toEqual([{ at: 2, uid: pick, tier: 1, times: 1 }, { at: 3, uid: swing, tier: 1, times: 1 }]);
    // Swing Through before the Pick: two fires of the Pick.
    expect(forecast(fixture, s, `${swing}@0,${pick}@1`)!.filter((f) => f.uid === pick).map((f) => f.times)).toEqual([1, 2]);
    expect(forecast(fixture, s, `${pick}@9`)).toBeNull();
    expect(JSON.stringify(s)).toBe(before);
  });
});

describe("looker-screen S2: a fight whose every intent is hidden shows no Incoming number", () => {
  it("S2: in the Old Country's starlight with no light standing, the Incoming line prints no number", () => {
    const text = renderObservation(observe(fixture, fightOf("hall", [...BRACES])));
    expect(text).toMatch(/Incoming: unknown, enemy intents are hidden/);
    expect(text).not.toMatch(/Incoming: \d/);
  });
});

describe("looker-screen S15: a refused row gives its own reason", () => {
  it("S15: two cards on one block read as a block taken, and a card laid left of the one before as out of order", () => {
    const v = { len: 4, free: [true, true, true, true], face: 3, hand: [{ uid: 1, card: "delve_pick", width: 1, tier: 1, kind: "edge" as const, digs: 1 }, { uid: 2, card: "delve_mattock", width: 2, tier: 1, kind: "edge" as const, digs: 2 }] };
    expect(rowProblem(v, [{ uid: 1, at: 0 }, { uid: 2, at: 0 }])).toBe("card #1 is already on block 1");
    // T5 r9 looker-first-timer F7: the wide card before it takes the block, which the player did not name for it.
    expect(rowProblem(v, [{ uid: 2, at: 1 }, { uid: 1, at: 2 }])).toBe("card #2 on block 2 is 2 blocks wide, so it takes block 3 too");
    expect(rowProblem(v, [{ uid: 2, at: 2 }, { uid: 1, at: 0 }])).toMatch(/is left of card #2, which ends on block 4: a row is laid left to right/);
  });
});

describe("looker-rules F5 (2), looker-first-timer F3: a hit tells the walls' share after Block, as the rule runs", () => {
  it("F5 (2): on the pack's fight 1 with a wall built, the walls' share of a wolf's hit is told after Block, never before it", () => {
    const deck = ["wall", "brace", "brace", "brace", "brace", "brace"].map((k) => ({ card: kindId(k as never), upgraded: true }));
    // LN120 (harness HT): a hit says what reached health, so a hit Guard and walls both meet reads "hits for 8: 6 into
    // Guard, 2 taken by your walls, and you take nothing."; the seeds are read until one such hit is told.
    const both = /hits for \d+: \d+ into Guard, \d+ taken by your walls, and you take (\d+|nothing)\./;
    let told = "";
    for (let sd = 1; sd < 40 && !both.test(told); sd++) {
      const s = encounterState(pack, { caseId: fightId(1), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, sd);
      const hand = (s.screen.screen === "encounter" ? s.screen.enc.piles.hand : []).map((h) => h.uid);
      const wall = hand.find((u) => s.run.deck[u]!.card === kindId("wall"));
      const brace = hand.find((u) => s.run.deck[u]!.card === kindId("brace"));
      if (wall === undefined || brace === undefined) continue;
      const l = legalAction(pack, s, `endTurn:${wall}@0,${brace}@1`)!;
      const r = step(pack, cloneState(s), l.action, { events: true });
      if (!r.ok) throw new Error("refused");
      told = narrate(r.events, observe(pack, s), observe(pack, r.state)).join("\n");
    }
    // Guard is delve's word for Block on every screen since T5 r3 (LN32 (3)).
    expect(told).toMatch(both);
    expect(told).not.toMatch(/taken before (Block|Guard)/);
  });
});
