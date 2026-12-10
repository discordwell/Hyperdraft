// The defects the probes' players found in T5 round 6 (the run's results/T5/r6/p1/triage.md, findings F1 to F7), one
// example each, written by the triage to fail before the fixer fixed the defect at its cause (results/T5/r6/p1/fixer.md),
// and kept as their regression tests. A title that says "guard" held before the fix and holds after it. The triage's
// report holds the players' lines.

import { describe, expect, it } from "vitest";
import type { CardDef, Game, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, legalActions, newRun, observe, seed, withNamedTuning } from "../../../packages/core/src/index.ts";
import { caseIsPlayable, newLeadArrives, openingLeads } from "../../../packages/core/src/run/leads.ts";
import { narrate, renderObservation } from "../../../packages/protocol/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { FIGHTS, fightId } from "../content/fights.ts";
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
    expect(line).not.toMatch(/high enough tier/);
    expect(line).toMatch(/Mattock/);
  });

  it("F2: a Mattock with no room and a wood Pick too low a tier are each said for what they lack", () => {
    const s0 = fightOf("pack", ["mattock", ["pick", 0], "wall", "brace", "brace", "brace"]);
    const s = edit(s0, (es, c) => raise(es, c, deckOf(s0, "wall")[0]!, 2, { health: 8 }));
    expect(seamLine(s)).toContain("Mattock needs blocks 3 and 4 free to reach the face; no other digging card in your hand is a high enough tier for bluesilver.");
  });
});

// Players model-b (B L75), model-c ([27], [37], [45]), model-d (run 2 line 8) and first-timer-b ([30], [32], [118]).
describe("F3: Temper's idle line names what it lacks, not an empty right", () => {
  it("F3's guard: Temper on the last block says nothing is to its right", () => {
    const s = fightOf("tor", ["temper", ...BRACES]);
    expect(workLines(s, `${inHand(s, "temper")[0]}@3`).some((l) => /^Temper on block 4: .*nothing/.test(l))).toBe(true);
  });

  it("F3: Temper with Swing Through and Drive Home to its right says no Pick, Mattock, Sledge or Chisel is there, not that nothing is", () => {
    const s = fightOf("tor", ["temper", "swing", "drive", ...BRACES]);
    const lines = workLines(s, `${inHand(s, "temper")[0]}@0,${inHand(s, "swing")[0]}@1,${inHand(s, "drive")[0]}@2`);
    expect(lines.filter((l) => l.startsWith("Temper on block 1: nothing is to its right"))).toEqual([]);
    expect(lines.some((l) => /^Temper on block 1:.*(Pick|Mattock|Sledge|Chisel)/.test(l))).toBe(true);
  });
});

// Players model-b (B L74) and model-d (run 2 lines 7 and 8): under the open fork's variant a ring is 15 units, one and a
// half noise (noise/tuning.ts unit 10), and every word of it said 1.
describe("F4: a spike's ring is said as the noise tuning sets it", () => {
  const ring = withNamedTuning(pack, "ring-and-a-half");
  const temper = pack.content.cards[kindId("temper")] as CardDef;

  it("F4's guard: as decided, Temper's words and its ring line say 1 noise", () => {
    expect(cardText(pack, temper, 1)).toContain("It makes 1 noise at every Work");
    const s = packFight(1, ["temper", "brace", "brace", "brace", "brace"]);
    expect(workLines(s, `${inHand(s, "temper", pack)[0]}@0`, pack)).toContain("Temper on block 1 rings: 1 noise.");
  });

  it("F4: under ring-and-a-half, Temper's words and its ring line do not say 1 noise", () => {
    expect(cardText(ring, temper, 1)).not.toContain("It makes 1 noise at every Work");
    const s = packFight(1, ["temper", "brace", "brace", "brace", "brace"], ring);
    expect(workLines(s, `${inHand(s, "temper", ring)[0]}@0`, ring)).not.toContain("Temper on block 1 rings: 1 noise.");
  });

  it("F4: under ring-and-a-half, Temper's words and its ring say one and a half, and the count after its ring says 1.5", () => {
    expect(cardText(ring, temper, 1)).toContain("It makes 1.5 noise at every Work.");
    const s = packFight(1, ["temper", "brace", "brace", "brace", "brace"], ring);
    const payload = `${inHand(s, "temper", ring)[0]}@0`;
    expect(workLines(s, payload, ring)).toContain("Temper on block 1 rings: 1.5 noise.");
    expect(screen(work(s, payload, ring).state, ring)).toMatch(/Noise: 1\.5 of 3\./);
  });

  it("F4: under ring-and-a-half, Struck Lode's falling ore is not said to be heard as dug ore is", () => {
    const lode = pack.content.cards[kindId("lode")] as CardDef;
    expect(cardText(pack, lode, 1)).toContain("That ore makes 1 noise, as dug ore does.");
    expect(cardText(ring, lode, 1)).toContain("That ore makes 1.5 noise.");
  });
});

// First-timers a (surprise 3: False Dawn, Struck Lode and Topple after a Cairn) and b (surprise 1): the fight's tiers
// line said every card's numbers grow with its tier.
describe("F5: the tiers line holds for the cards in the hand", () => {
  it("F5's guard: False Dawn's words hold a number, and it reads the same a tier up", () => {
    const t = courseTuning(fixture);
    const dawn = cardData(fixture, kindId("pail"))!;
    expect(tiered(dawn, t)).toBe(false);
    expect(cardText(fixture, fixture.content.cards[kindId("pail")] as CardDef, 1)).toMatch(/\d/);
  });

  it("F5: with False Dawn in the hand, the screen does not say that a card's numbers grow with its tier", () => {
    expect(screen(fightOf("noon", ["pail", ...BRACES]))).not.toMatch(/A card's numbers grow with its tier\./);
  });

  it("F5: the tiers line names the cards in the hand whose numbers stay the same, and only those", () => {
    expect(screen(fightOf("noon", ["pail", ...BRACES]))).toContain("A card's numbers grow with its tier, but False Dawn's do not.");
    expect(screen(fightOf("noon", ["pick", ...BRACES]))).toContain("A card's numbers grow with its tier.");
  });
});

// Players model-a (run 1 [87], [95]), model-c ([77] to [81]), model-d (lines 77, 83) and first-timer-a (R1[72],
// R1[79]): Act 3's board listed "His Folk", the act's cold open, already won, with an end day and a reward and no way to
// follow it. The Old Country holds two pool fights, so its street lead is drawn on day 2 or 3, and it points at the cold
// open (content/acts.ts), which a closed case cannot replay (core leads.ts caseIsPlayable, rule 122).
describe("F6: every lead the board lists can be followed", () => {
  /** The board of `act` on day 2 with its cold open won, as a sim; then day 3 after the first lead was followed. */
  function days(act: 1 | 2 | 3, n: number, difficulty: "regular" | "hard"): { readonly day2: GameState; readonly day3: GameState } {
    const s = cloneState(newRun(pack, { seed: seed(n), difficulty }));
    s.screen = { screen: "board" };
    s.run.act = act;
    s.run.day = 2;
    s.run.closed = [pack.content.acts[act - 1]!.coldOpens[0]];
    s.run.offered = [];
    s.run.leads = [];
    const sim = { game: pack, state: s, log: createLog(false) };
    openingLeads(sim as never);
    const day2 = cloneState(s);
    const first = pack.content.leads[s.run.leads[0]!.lead]!;
    if (first.target.kind === "case") s.run.closed.push(first.target.case);
    s.run.leads = s.run.leads.slice(1);
    s.run.day = 3;
    newLeadArrives(sim as never);
    return { day2, day3: s };
  }
  const unplayable = (s: GameState): string[] =>
    s.run.leads.flatMap((l) => {
      const def = pack.content.leads[l.lead]!;
      return def.target.kind === "case" && !caseIsPlayable(pack, s.run, def.target.case) ? [def.title] : [];
    });

  it("F6: on days 2 and 3 of every act, each listed lead's fight can still be played, and day 2 offers a follow for each", () => {
    const bad: string[] = [];
    for (const difficulty of ["regular", "hard"] as const)
      for (const act of [1, 2, 3] as const)
        for (let n = 0; n < 20; n++) {
          const { day2, day3 } = days(act, n, difficulty);
          const follows = legalActions(pack, day2).filter((l) => l.key.startsWith("follow")).length;
          for (const title of unplayable(day2)) bad.push(`${difficulty} act ${act} seed ${n} day 2: ${title}`);
          for (const title of unplayable(day3)) bad.push(`${difficulty} act ${act} seed ${n} day 3: ${title}`);
          if (follows !== day2.run.leads.length) bad.push(`${difficulty} act ${act} seed ${n} day 2: ${day2.run.leads.length} leads, ${follows} follows`);
        }
    expect(bad).toEqual([]);
  });
});

// Players model-b (A L64, L70, L79), model-c (finding 3), model-d (lines 15, 16, 66, 67) and first-timer-a (surprise
// 10): synthesis 2.11 says a foe that repeats its moves opens every fight on the first of them, so a first turn in the
// dark can be answered by a player who looks; nothing on the screen says so. The moves line's "which is next is not
// seen" is the chassis's (ask T5-moves-first-turn); the dark's own line is the module's.
describe("F7: the first turn in the dark says which move comes first", () => {
  const hisFolk = FIGHTS.find((f) => f.place === "hall")!;

  it("F7's guard: His Folk opens in the Old Country's dim starlight with every intent hidden and the moves listed in order", () => {
    const text = screen(packFight(hisFolk.n, ["brace", "brace", "brace", "brace", "brace", "brace"], pack, "hard"), pack);
    expect(text).toContain("intent hidden");
    expect(text).toContain("Moves: Strike, Two Blows, Close Ranks over and over");
  });

  it("F7: on His Folk's first turn with no light, the screen says that a foe whose moves repeat starts with the first of them", () => {
    const text = screen(packFight(hisFolk.n, ["brace", "brace", "brace", "brace", "brace", "brace"], pack, "hard"), pack);
    const says = /\b(opens?|starts?|begins?)\b[^.\n]*\bfirst\b/i.test(text) || /(next|first)(:| is| comes)\s*Strike|Strike (is next|comes first)/i.test(text);
    expect(says).toBe(true);
  });

  it("F7's guard: the line is the first turn's, and only where a foe in the dark repeats its moves", () => {
    const opens = "A foe whose moves repeat starts every fight with the first of them.";
    const s = packFight(hisFolk.n, ["brace", "brace", "brace", "brace", "brace", "brace"], pack, "hard");
    expect(screen(work(s, `${inHand(s, "brace", pack)[0]}@0`, pack).state, pack)).not.toContain(opens);
    // Wolves at the Door: the wolf behind the front picks its moves at random.
    expect(screen(packFight(1, ["brace", "brace", "brace", "brace", "brace", "brace"]), pack)).not.toContain(opens);
  });
});
