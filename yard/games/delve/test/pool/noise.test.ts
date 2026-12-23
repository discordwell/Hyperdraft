// Part P-noise's tests (A3 r1): the ops that make, read and quiet the noise from a card (S36, S42, S43) on a fake fight
// (test/pool/kit.ts). The contract seat wrote them failing (2026-12-12), but the one on `arrived`, which the contract's
// work.ts reads through the port; P-noise makes each pass in mechanics/course/ops/noise.ts and mechanics/noise/.

import { describe, expect, it } from "vitest";
import type { CardId, EncSim, GameEvent, GameState, LogEntry } from "../../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, legalAction, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { fightId } from "../../content/fights.ts";
import { poolScales, poolWords } from "../../mechanics/course/ops/index.ts";
import { SCALES } from "../../mechanics/course/scales.ts";
import { amountAt } from "../../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import type { Say } from "../../mechanics/course/words.ts";
import { courseText } from "../../mechanics/course/words.ts";
import { NOISE_TUNING } from "../../mechanics/noise/tuning.ts";
import { WHO_WORDS } from "../../mechanics/course/who.ts";
import type { CourseOp, NoiseState } from "../../mechanics/types.ts";
import { callsOf, eventsOf } from "../helpers/fake-port.ts";
import { M, inline, laid, move, size, workOnce } from "./kit.ts";

const edge = inline("edge", { kind: "edge", ops: [{ op: "hit", who: "front", size: size(1) }] });

describe("P-noise: the noise's ops (synthesis 12.2 S36, S42, S43, S44)", () => {
  it("S36 repeat: after Deep Echo the next card fires once more each time the dark has heard you this fight", () => {
    const { f } = workOnce([laid(1, move("echo", { op: "repeat", at: "next", count: "marks" }), 0), laid(2, edge, 1)], { foes: [{ hp: 999 }], fight: (x) => void (x.marks = 2) });
    expect(callsOf(f.calls, "fired").filter((c) => c.card === 2).length).toBe(3);
  });

  it("S42 noise: a card's rings are heard as a spike's (Feather and Plug's three)", () => {
    const { f } = workOnce([laid(1, move("plug", { op: "noise", n: 3 }), 0)]);
    expect(eventsOf(f.calls, "rang")).toEqual([1, 1, 1]);
  });

  it("S43 hush: Hush lowers the fight's noise through the port", () => {
    const { f } = workOnce([laid(1, move("hush", { op: "hush", n: 3 }), 0)]);
    expect(callsOf(f.calls, "pool").filter((c) => c.verb === "hush").map((c) => c.args)).toEqual([[3]]);
  });

  it("S44 arrived: Ambush strikes only the foes that came in this fight, as the port names them", () => {
    const { f } = workOnce([laid(1, move("ambush", { op: "hit", who: "arrived", size: size(3) }), 0)], { foes: [{ hp: 999 }, { hp: 999 }], fight: (x) => void x.arrived.push(101) });
    expect(callsOf(f.calls, "hit").map((h) => [h.foe, h.amount])).toEqual([[101, 3 * M()]]);
  });
});

describe("whom a card names has one form of words (course/who.ts)", () => {
  it("an op of a family and one of the course's own say the foes that came in this fight alike", () => {
    const words = (op: CourseOp) => courseText({ kind: "move", ops: [op] }, 1, COURSE_TUNING).toLowerCase();
    const s = size(1);
    for (const op of [{ op: "hit", who: "arrived", size: s }, { op: "hits", who: "arrived", size: s, times: 2 }, { op: "status", who: "arrived", status: "cracks", stacks: s }, { op: "cairnfall", who: "arrived", size: s }] as const) expect(words(op), op.op).toContain(WHO_WORDS.arrived);
  });
});

// ---- the ops' words, measure and edges (A3 r1, P-noise) ---------------------------------------------------------------

const say = (tier = 1): Say => ({ spike: false, grows: 0, beside: false, edges: "card that hits", starter: 1, tier, own: tier, t: COURSE_TUNING, n: (s) => amountAt(COURSE_TUNING, s, tier, tier) });

describe("P-noise: the noise's ops at their edges, in words and in the measure", () => {
  it("repeat with no marks fires the next card once, and stacks with a Swing Through's second fire", () => {
    const echo = move("echo", { op: "repeat", at: "next", count: "marks" });
    const none = workOnce([laid(1, echo, 0), laid(2, edge, 1)], { foes: [{ hp: 999 }] });
    expect(callsOf(none.f.calls, "fired").filter((c) => c.card === 2).length).toBe(1);
    const swing = move("swing", { op: "twice", at: "next" });
    const both = workOnce([laid(1, swing, 0), laid(2, echo, 1), laid(3, edge, 2)], { foes: [{ hp: 999 }], fight: (x) => void (x.marks = 2) });
    // The Swing Through fires Deep Echo twice, each fire adding two: the edge fires five times.
    expect(callsOf(both.f.calls, "fired").filter((c) => c.card === 3).length).toBe(5);
  });

  it("a card's rings are each one ring, named by the card and its block, so a Swing Through before it rings it twice over", () => {
    const plug = move("plug", { op: "noise", n: 3 });
    const { f } = workOnce([laid(1, move("swing", { op: "twice", at: "next" }), 0), laid(2, plug, 1)]);
    expect(callsOf(f.calls, "emit").filter((c) => c.ev === "rang").map((c) => [c.n, c.about])).toEqual(Array.from({ length: 6 }, () => [1, { card: 2, block: 1 }]));
  });

  it("hush calls the port once a fire, and makes no course event of its own (the port's hush says it)", () => {
    const { f } = workOnce([laid(1, move("hush", { op: "hush", n: 3 }), 0)]);
    expect(eventsOf(f.calls, "hushed")).toEqual([]);
  });

  it("their words: whole sentences with their numbers, the noise said at the pack's ring", () => {
    expect(poolWords({ op: "repeat", at: "next", count: "marks" }, say())).toBe("the next card fires once more for each time the dark has heard you this fight");
    expect(poolWords({ op: "noise", n: 3 }, say())).toBe(`it makes ${(3 * NOISE_TUNING.ring) / NOISE_TUNING.unit} noise as it fires`);
    expect(poolWords({ op: "hush", n: 3 }, say())).toBe("the noise falls by 3, this Work's own noise included");
  });

  it("the measure: Deep Echo grows with the dark's marks, the ring and the hush with nothing", () => {
    expect(poolScales({ op: "repeat", at: "next", count: "marks" })).toEqual([SCALES.marks]);
    expect([poolScales({ op: "noise", n: 1 }), poolScales({ op: "hush", n: 3 })]).toEqual([[], []]);
  });
});

// ---- on the pack's own fight, through the real port (A3 r1, P-noise) ----------------------------------------------------

const readPack = (s: GameState): EncSim => encSim({ game, state: s, log: createLog(false) });
const noiseIn = (s: GameState): NoiseState => readPack(s).enc.mech!["noise"] as unknown as NoiseState;

/** The pack's first fight with `deck`, on the first run seed from 7 whose first hand holds one of each of `want`; with each card's uid. */
function packFight(deck: readonly string[], want: readonly string[]): { readonly s: GameState; readonly uid: (card: string) => number } {
  for (let sd = 7; sd < 80; sd++) {
    const s = encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck: deck.map((card) => ({ card: card as CardId, upgraded: true })), relics: [], flags: [], hp: 70 }, sd);
    const hand = readPack(s).enc.piles.hand.map((h) => h.uid);
    const uid = (card: string) => hand.find((u) => s.run.deck[u]!.card === card)!;
    if (want.every((c) => hand.some((u) => s.run.deck[u]!.card === c))) return { s, uid };
  }
  throw new Error(`no first hand from seed 7 to 79 holds ${want.join(", ")}`);
}

/** Ends the turn on `payload` in the pack. */
function packWork(s: GameState, payload: string): { readonly state: GameState; readonly events: readonly LogEntry[] } {
  const l = legalAction(game, s, `endTurn:${payload}`);
  if (l === null) throw new Error(`endTurn:${payload} is not legal`);
  const r = step(game, s, l.action, { events: true });
  if (!r.ok) throw new Error(r.rejected.reason);
  return { state: r.state, events: r.events };
}

const flatOf = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flatOf(x.children) : [x]));

describe("P-noise: the ops fire on the pack's fight through the real port", () => {
  it("Hush: the port says `hushed`, and the noise hears it as the Work ends and lowers the fight's noise", () => {
    const { s, uid } = packFight(["delve_hush", "delve_hush", "delve_hush", "delve_pick", "delve_pick", "delve_brace", "delve_brace", "delve_brace"], ["delve_hush"]);
    const loud = cloneState(s);
    noiseIn(loud).heard = 2 * NOISE_TUNING.unit;
    const r = packWork(loud, `${uid("delve_hush")}@0`);
    expect(flatOf(r.events).some((e) => e.e === "mech" && e.by === "course" && e.ev === "hushed" && e.n === 3)).toBe(true);
    expect(noiseIn(r.state).heard).toBe(0);
  });

  // A3 r2 fixer (the referee's F4): each fire more needs one more mark than the last (ops/noise.ts `climbed`): two marks
  // give one fire more, three give two.
  it("Deep Echo: the next card fires once more with one time the dark has heard you, twice more with three, read through the port", () => {
    const { s, uid } = packFight(["delve_echo", "delve_echo", "delve_echo", "delve_pick", "delve_pick", "delve_pick", "delve_pick", "delve_brace"], ["delve_echo", "delve_pick"]);
    const pick = uid("delve_pick");
    const fires = (marks: number): number => {
      const heard = cloneState(s);
      noiseIn(heard).marks = marks;
      noiseIn(heard).heard = marks * NOISE_TUNING.mark * NOISE_TUNING.unit;
      const r = packWork(heard, `${uid("delve_echo")}@0,${pick}@1`);
      return flatOf(r.events).filter((e) => e.e === "mech" && e.ev === "fired" && e.about?.card === pick).length;
    };
    expect([fires(1), fires(2), fires(3)]).toEqual([2, 2, 3]);
  });
});

// Regression (the integrator, 2026-12-12; P-noise's open 2): the op's words said the pack's ring whatever the game's, so
// under the variant ring-and-a-half a card that rang 3 said "3 noise" where it made 4.5.
describe("the noise op's words follow the game's ring", () => {
  it("a card that rings 3 says the game's noise for them: 3 at the pack's ring, 4.5 at a ring and a half", () => {
    const card = { kind: "move" as const, ops: [{ op: "noise" as const, n: 3 }] };
    expect(courseText(card, 1, COURSE_TUNING)).toContain(`makes ${3 * (NOISE_TUNING.ring / NOISE_TUNING.unit)} noise`);
    expect(courseText(card, 1, COURSE_TUNING, undefined, undefined, { ring: 1.5, ore: 1 })).toContain("makes 4.5 noise");
  });
});
