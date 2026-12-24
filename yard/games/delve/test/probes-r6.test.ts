// The defects the probes' players found in T5 round 6 (the run's results/T5/r6/p1/triage.md, findings F1 to F7), one
// example each, written by the triage to fail before the fixer fixed the defect at its cause (results/T5/r6/p1/fixer.md),
// and kept as their regression tests. A title that says "guard" held before the fix and holds after it. The triage's
// report holds the players' lines.

import { describe, expect, it } from "vitest";
import type { CardDef, Game, GameState } from "../../../packages/core/src/index.ts";
import { initialRun, makeMap, observe, seed, withNamedTuning } from "../../../packages/core/src/index.ts";
import { narrate, renderObservation } from "../../../packages/protocol/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import { cardData } from "../mechanics/course/data.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { cardText, tiered } from "../mechanics/course/words.ts";
import type { Entry } from "./helpers/course-fixture.ts";
import { deckOf, edit, fightOf, fixture, inHand, raise, work } from "./helpers/course-fixture.ts";

/** The text game's screen of a state. */
const screen = (s: GameState, game: Game = fixture): string => renderObservation(observe(game, s));
/** The seam's line of a fight's screen. */
const seamLine = (s: GameState, game: Game = fixture): string => screen(s, game).split("\n").find((l) => l.trim().startsWith("Seam:")) ?? "";
/** The narration of one Work. */
function workLines(s: GameState, payload: string, game: Game = fixture): string[] {
  const r = work(s, payload, game);
  return narrate(r.events, observe(game, s), observe(game, r.state));
}
/** A fight of the pack, by its number, with this deck at stone. */
const packFight = (n: number, deck: readonly KindKey[], game: Game = pack, difficulty: "regular" | "hard" = "regular"): GameState =>
  encounterState(game, { caseId: fightId(n), difficulty, soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: true })), relics: [], flags: [], hp: 70 }, 1);

const BRACES: readonly Entry[] = ["brace", "brace", "brace"];

// Players model-a (run 1 [56], [57]), model-b (after A L65), model-c ([38], [39], [45], [51]) and model-d (run 1 line
// 34): the line said no card could dig while the forecast and the Work dug. The meadow's seam is bluesilver; a wood Pick
// alone is two tiers under it (no dig), and a Cairn standing to its left lifts it to stone, one under (it digs).
describe("F1: the seam line reads the tier a digger fires at on the face, not its own", () => {
  const start = (): GameState => {
    const s0 = fightOf("pack", [["pick", 0], "cairn", ...BRACES]);
    return edit(s0, (es, c) => raise(es, c, deckOf(s0, "cairn")[0]!, 0));
  };

  it("F1's guard: with a Cairn standing on block 1, a wood Pick laid on the face digs", () => {
    const s = start();
    expect(workLines(s, `${inHand(s, "pick")[0]}@3`)).toContain("Pick digs 2 ore from the seam.");
  });

  it("F1: with a Cairn standing on block 1, the seam line names the wood Pick that digs the face", () => {
    expect(seamLine(start())).toMatch(/dig it with Pick on block 4/);
  });
});

// Players model-a (run 2 [59]) and model-d (run 1 line 34): a digger whose own tier reaches the seam had no room before
// the face, and the line called it too low a tier.
describe("F2: a digger with no room before the face is not called too low a tier", () => {
  it("F2's guard: a stone Mattock reaches the meadow's bluesilver seam when its two blocks are free", () => {
    expect(seamLine(fightOf("pack", ["mattock", ...BRACES]))).toMatch(/dig it with Mattock on block 3/);
  });

  it("F2: with a wall standing on block 3, the line says why the Mattock cannot reach the face, not that its tier is too low", () => {
    const s0 = fightOf("pack", ["mattock", "wall", ...BRACES]);
    const s = edit(s0, (es, c) => raise(es, c, deckOf(s0, "wall")[0]!, 2, { health: 8 }));
    const line = seamLine(s);
    expect(line).not.toMatch(/high enough level/);
    expect(line).toMatch(/Mattock/);
  });

  it("F2: a Mattock with no room and a wood Pick too low a tier are each said for what they lack", () => {
    const s0 = fightOf("pack", ["mattock", ["pick", 0], "wall", "brace", "brace", "brace"]);
    const s = edit(s0, (es, c) => raise(es, c, deckOf(s0, "wall")[0]!, 2, { health: 8 }));
    expect(seamLine(s)).toContain("Mattock needs blocks 3 and 4 free to reach the last block; no other digging card in your hand is a high enough level for bluesilver ore.");
  });
});

// Players model-b (B L75), model-c ([27], [37], [45]), model-d (run 2 line 8) and first-timer-b ([30], [32], [118]).
describe("F3: Temper's idle line names what it lacks, not an empty right", () => {
  it("F3's guard: Temper on the last block says nothing is to its right", () => {
    const s = fightOf("tor", ["temper", ...BRACES]);
    expect(workLines(s, `${inHand(s, "temper")[0]}@3`).some((l) => /^Temper on block 4: .*nothing/.test(l))).toBe(true);
  });

  it("F3: Temper with Once More and Drive Home to its right says no Pick, Mattock, Sledgehammer or Chisel is there, not that nothing is", () => {
    const s = fightOf("tor", ["temper", "swing", "drive", ...BRACES]);
    const lines = workLines(s, `${inHand(s, "temper")[0]}@0,${inHand(s, "swing")[0]}@1,${inHand(s, "drive")[0]}@2`);
    expect(lines.filter((l) => l.startsWith("Temper on block 1: nothing is to its right"))).toEqual([]);
    expect(lines.some((l) => /^Temper on block 1:.*(Pick|Mattock|Sledgehammer|Chisel)/.test(l))).toBe(true);
  });
});

// Players model-b (B L74) and model-d (run 2 lines 7 and 8): under the open fork's variant a ring is 15 units, one and a
// half noise (noise/tuning.ts unit 10), and every word of it said 1.
describe("F4: a spike's ring is said as the noise tuning sets it", () => {
  const ring = withNamedTuning(pack, "ring-and-a-half");
  const temper = pack.content.cards[kindId("temper")] as CardDef;

  // Temper's ring words are T4 round 4's (it rings as it is laid, and at each later Work it lifts an edge); the merge of
  // the trunk into the T5 lane (2026-12-11) moved these tests from round 3's "It makes 1 noise at every Work" to them,
  // and T5 r9 (looker-first-timer F5 (b)) from "when you lay it" to "as you lay it".
  // 2026-12-23: "Noise 1 when it lifts.", so a Pick lies to its right here.
  it("F4's guard: as decided, Temper's words and its ring line say 1 noise", () => {
    expect(cardText(pack, temper, 1)).toContain("Noise 1 when it lifts");
    const s = packFight(1, ["temper", "pick", "brace", "brace", "brace"]);
    expect(workLines(s, `${inHand(s, "temper", pack)[0]}@0,${inHand(s, "pick", pack)[0]}@1`, pack)).toContain("Temper on block 1 rings: 1 noise.");
  });

  it("F4: under ring-and-a-half, Temper's words and its ring line do not say 1 noise", () => {
    expect(cardText(ring, temper, 1)).not.toContain("Noise 1 when it lifts");
    const s = packFight(1, ["temper", "pick", "brace", "brace", "brace"], ring);
    expect(workLines(s, `${inHand(s, "temper", ring)[0]}@0,${inHand(s, "pick", ring)[0]}@1`, ring)).not.toContain("Temper on block 1 rings: 1 noise.");
  });

  it("F4: under ring-and-a-half, Temper's words and its ring say one and a half, and the count after its ring says 1.5", () => {
    expect(cardText(ring, temper, 1)).toContain("Noise 1.5 when it lifts");
    const s = packFight(1, ["temper", "pick", "brace", "brace", "brace"], ring);
    const payload = `${inHand(s, "temper", ring)[0]}@0,${inHand(s, "pick", ring)[0]}@1`;
    expect(workLines(s, payload, ring)).toContain("Temper on block 1 rings: 1.5 noise.");
    expect(screen(work(s, payload, ring).state, ring)).toMatch(/Noise: 1\.5 of 3\./);
  });

  it("F4: under ring-and-a-half, Struck Lode's falling ore is not said to be heard as dug ore is", () => {
    const lode = pack.content.cards[kindId("lode")] as CardDef;
    // 2026-12-23, as asked for shorter words: the loose ore's noise is the tip's of "Shake 1 ore loose" (wiki/terms.ts),
    // so the card says none that a variant would make untrue.
    // The same day, as asked for plain words: a spike's noise is on its card in one word and its number, the variant's own.
    expect([pack, ring].map((g) => /Noise (\S+)\.$/.exec(cardText(g, lode, 1)!)?.[1])).toEqual(["1", "1.5"]);
    expect(cardText(ring, lode, 1)).not.toContain("as dug ore");
  });
});

// First-timers a (surprise 3: False Dawn, Struck Lode and Topple after a Cairn) and b (surprise 1): the fight's tiers
// line said every card's numbers grow with its tier.
// A3 r1: the pool sizes False Dawn by M (cap 6, P-lamplight's), so the card whose numbers stay the same is Temper.
describe("F5: the tiers line holds for the cards in the hand", () => {
  it("F5's guard: Temper's words hold a number, and it reads the same a tier up", () => {
    const t = courseTuning(fixture);
    const temper = cardData(fixture, kindId("temper"))!;
    expect(tiered(temper, t)).toBe(false);
    expect(cardText(fixture, fixture.content.cards[kindId("temper")] as CardDef, 1)).toMatch(/\d/);
  });

  it("F5: with Temper in the hand, the screen does not say that a card's numbers grow with its tier", () => {
    expect(screen(fightOf("noon", ["temper", ...BRACES]))).not.toMatch(/A card's numbers grow with its level\./);
  });

  it("F5: the tiers line names the cards in the hand whose numbers stay the same, and only those", () => {
    expect(screen(fightOf("noon", ["temper", ...BRACES]))).toContain("A card's numbers grow with its level, but Temper's do not.");
    expect(screen(fightOf("noon", ["pick", ...BRACES]))).toContain("A card's numbers grow with its level.");
  });
});

// Players model-a (run 1 [87], [95]), model-c ([77] to [81]), model-d (lines 77, 83) and first-timer-a (R1[72],
// R1[79]): Act 3's board listed "His Folk", the act's cold open, already won, with an end day and a reward and no way to
// follow it. The run now travels its map (A1, content/map.ts): the cold open stands alone on the act's first row and in
// no other kind's pool, so no later stop deals it again, and every fight stop holds a case.
describe("F6: every stop the map lists can be gone to, and none offers the act's cold open again", () => {
  it("F6: on 20 seeds of each act, every fight stop past the first row holds a case of the act that is not its cold open", () => {
    const bad: string[] = [];
    for (let n = 0; n < 20; n++) {
      const run = initialRun(pack, { seed: seed(n), difficulty: "regular" });
      for (const act of [1, 2, 3] as const) {
        const open = pack.content.acts[act - 1]!.coldOpens[0];
        for (const stop of makeMap(pack, { ...run, act }, act).stops) {
          if (stop.row === 0 || pack.content.map!.kinds[stop.kind]?.does.does !== "fight") continue;
          const c = stop.case;
          if (c === null || pack.content.cases[c]?.act !== act || c === open) bad.push(`seed ${n} act ${act} ${stop.id}: ${c}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });
});

// Players model-b (A L64, L70, L79), model-c (finding 3), model-d (lines 15, 16, 66, 67) and first-timer-a (surprise
// 10): synthesis 2.11 says a foe that repeats its moves opens every fight on the first of them, so a first turn in the
// dark can be answered by a player who looks; nothing on the screen said so. The lane mended it with a sentence under the
// dark's line; the trunk mended it in the chassis (LN94: the content's `firstMoveShown`, ask T5-moves-first-turn), whose
// moves line marks the first move next on the opening turn, so the merge of 2026-12-11 dropped the sentence and these
// tests read the mark. After the opening turn the mark is course.test's (promise 27, the text game's half).
describe("F7: the first turn in the dark says which move comes first", () => {
  // The Menders' Yard (fight 18): two of the King's Miners come in together there.
  const hisFolk = { n: 18 };

  it("F7's guard: His Folk opens in the Old Country's dim starlight with every intent hidden and the moves listed in order", () => {
    const text = screen(packFight(hisFolk.n, ["brace", "brace", "brace", "brace", "brace", "brace"], pack, "hard"), pack);
    expect(text).toContain("intent hidden");
    expect(text).toMatch(/Moves: Strike( \(next\))?, Two Blows, Close Ranks over and over/);
  });

  it("F7: on His Folk's first turn with no light, the moves line marks Strike as the next move", () => {
    const text = screen(packFight(hisFolk.n, ["brace", "brace", "brace", "brace", "brace", "brace"], pack, "hard"), pack);
    expect(text, "the first lays his pick, which is seen in the dark").toContain("Moves: Strike, Two Blows, Close Ranks over and over; this turn Pick instead");
    // 2026-12-22 (the first turn): in The Menders' Yard he opens on Close Ranks.
    expect(text, "the second opens further on").toContain("Moves: Strike, Two Blows, Close Ranks (next) over and over");
    expect(text).not.toContain("which is next is not seen");
  });
});
