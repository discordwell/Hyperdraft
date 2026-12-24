// The defects the probes' players found in T5 round 8 (the run's results/T5/r8/p1/triage.md, findings F3 to F9), one
// example each, written by the triage to fail until the fixer fixes the defect at its cause, and kept as their
// regression tests. A title that says "guard" holds before the fix and must hold after it. Findings F1 (bold.far-stronger
// on the starter's Drive Home) and F2 (Light the Room lowers every road) are measures: the gate's band check and the
// light-room fork's runner hold them, not an example here.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CardDef, Game, GameState } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { narrate, renderObservation } from "../../../packages/protocol/src/index.ts";
import { forecastText } from "../../../packages/players/src/index.ts";
import { forecastWork, game as pack } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { temperTiers } from "../mechanics/course/standing.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { cardText } from "../mechanics/course/words.ts";
import { FORKS_FILE } from "../players/forks.ts";
import { fightStart } from "../players/record.ts";
import { deckOf, edit, fightOf, fixture, inHand, raise, withTuning, work } from "./helpers/course-fixture.ts";
import { fight as noiseFight, fixture as noiseFixture, work as noiseWork } from "./helpers/noise-fixture.ts";

/** The text game's screen of a state. */
const screen = (s: GameState, game: Game = fixture): string => renderObservation(observe(game, s));
/** The seam's line of a fight's screen. */
const seamLine = (s: GameState, game: Game = fixture): string => screen(s, game).split("\n").find((l) => l.trim().startsWith("Seam:")) ?? "";
/** The narration of one Work. */
function workLines(s: GameState, payload: string, game: Game = fixture): string[] {
  const r = work(s, payload, game);
  return narrate(r.events, observe(game, s), observe(game, r.state));
}
const card = (key: KindKey): CardDef => pack.content.cards[kindId(key)] as CardDef;

// Player model-d (run 1 lines 86 and 87): "no digging card in your hand is a high enough tier for roots-metal", and the
// next Work a stone Pick laid right of a Cairn and a Read the Grain from the same hand dug 4. The line reads what stands
// (T5 r6 F1) and not what the hand can lay to the digger's left. The meadow's seam is bluesilver: a wood Pick is two
// tiers under it, and a Cairn laid to its left in the same Work lifts it to stone, one under, so it digs.
describe("F3: the seam line counts a lift the hand can lay to the digger's left", () => {
  const start = (): GameState => fightOf("pack", [["pick", 0], "cairn", "brace", "brace", "brace"]);

  it("F3's guard: a Cairn and a wood Pick from the same hand, laid Cairn then Pick on the face, dig", () => {
    const s = start();
    expect(workLines(s, `${inHand(s, "cairn")[0]}@2,${inHand(s, "pick")[0]}@3`)).toContain("Pick digs 2 ore from the seam.");
  });

  it("F3: with that hand, the seam line does not say that no digging card in the hand is a high enough tier", () => {
    const line = seamLine(start());
    expect(line).not.toMatch(/no digging card in your hand is a high enough level/);
    expect(line).toMatch(/Pick/);
  });
});

// Player model-a (run 1 [72], [89]): "Struck Lode on block 1 rings: 1 noise." and no line named the ore it shook loose;
// the ore showed only in the seam's count. Muffled, the same fire is said as ore ("takes 1 ore quietly").
describe("F4: Struck Lode's ore is said as it falls, heard or quiet", () => {
  const lode = (game: Game) => {
    const s = fightOf("pack", ["lode", "brace", "brace", "brace", "brace"], { game });
    return workLines(s, `${inHand(s, "lode", game)[0]}@0`, game);
  };

  it("F4's guard: unheard, Struck Lode's fire is said as the ore it takes", () => {
    const quiet = withTuning({ lodeHeard: false });
    expect(lode(quiet)).toContain("Struck Lode takes 1 ore quietly.");
  });

  it("F4: heard, Struck Lode's fire names the ore it shakes loose, not only its noise", () => {
    expect(lode(fixture).some((l) => /^Struck Lode\b.*\bore\b/.test(l))).toBe(true);
  });
});

// Player model-d (run 2 line 33): a wall laid left of a flat Raise the Fold mended by no Fold that Work, and the Fold
// "stands again with health 8" and struck nothing. Rule course.wall-flat says a flat spike that is a wall stands again
// when it next fires, so the walls fired before it in that Work gain nothing from it; the card says only that it lies
// flat.
// A3 r1 (LN159): that a broken wall keeps its block and stands up again when it next fires is the tip of "stands up again"
// (client/test/words.test.tsx) and rule course.wall-flat's. 2026-12-23, as asked for plain words: the rule names the Fold,
// and its card, which is full, does not say it.
describe("F5: Raise the Fold's words say what the cards beside a wall do, and the rule says when a broken Fold stands again", () => {
  it("F5's guard: the Fold's words say that the card just right of a wall hits", () => {
    const text = cardText(pack, card("fold"), 1) ?? "";
    expect(text).toMatch(/^Wall .* Cards beside walls: .*, right hits \d+\./);
    expect(pack.rules.mechanics.defining.rules.find((r) => r.id === "course.wall-flat")?.text ?? "").toContain("Raise the Fold");
  });

  it("F5: rule course.wall-flat says that a flat Fold stands again only when it next fires", () => {
    expect(pack.rules.mechanics.defining.rules.find((r) => r.id === "course.wall-flat")?.text ?? "").toMatch(/stands up again when it next activates/);
  });
});

// Player first-timer-b ([86]): a Pick laid on the seam's face digs and hits nothing, yet it is one of the edges
// Temper counts in that Work; moving it lost 120 damage, and the words "when one of them is bluesilver or better" did not
// say it. Players first-timer-a and model-d read the count twice too.
describe("F6: Temper's words say that an edge laid to dig counts", () => {
  /** Temper on block 1 (A3 r1, bold B1); a bluesilver Mattock on blocks 2 and 3, with or without a bluesilver Pick on the face. */
  const mattockTier = (withPick: boolean): number => {
    const s0 = fightOf("salttor", ["temper", ["mattock", 2], ["pick", 2], "brace", "brace"]);
    const s = edit(s0, (es, c) => raise(es, c, deckOf(s0, "temper")[0]!, 0));
    const row = withPick ? `${inHand(s, "mattock")[0]}@1,${inHand(s, "pick")[0]}@4` : `${inHand(s, "mattock")[0]}@1`;
    // A Work's line says one tier as "a tier" (the A3 r1 fixer's `temperPer` 1 gives one counted edge a single tier).
    const line = workLines(s, row).find((l) => /Mattock\+* activates, (\d+|a) levels? higher/.test(l)) ?? "";
    const n = /Mattock\+* activates, (\d+|a) levels? higher/.exec(line)?.[1];
    return n === undefined ? -1 : n === "a" ? 1 : Number(n);
  };

  it("F6's guard: with Temper on its block, a bluesilver Pick laid on the face to its right to dig lifts the Mattock from one step to two", () => {
    const t = courseTuning(fixture);
    expect([mattockTier(false), mattockTier(true)]).toEqual([temperTiers(t, 1, false, 1, 1), temperTiers(t, 2, false, 1, 1)]);
  });

  // A3 r1 (LN159): said by rule course.temper-row, where Temper's count is told whole.
  it("F6: Temper's rule says that an edge laid on the seam's face to dig is lifted", () => {
    expect(pack.rules.mechanics.defining.rules.find((r) => r.id === "course.temper-row")?.text ?? "").toMatch(/laid on the last block to dig is lifted/);
  });
});

// Players model-a (run 1 [49]: "cannot be done now: Light the Room stands on block 5", one block free) and
// first-timer-a (before R2[23]): a card goes over a thing that stands only on a full course (promise 26, rule
// course.full), and a refused row named only the thing on the block. The screen says it once the course is full.
// T5 r4's refusal example (probes-r4.test.ts, "Cairn stands on block 2") pins today's words and moves with the fix.
describe("F7: a row laid over a thing that stands while a block is free says why", () => {
  /** Wolves at the Door on Hard, turn 1: a Cairn standing on block 2, blocks 1, 3 and 4 free, Drive Home in hand. */
  const typed = (): { readonly s: GameState; readonly row: string } => {
    const s0 = fightStart(pack, { caseId: fightId(1), deck: (["cairn", "drive", "pick", "pick"] as const).map((k) => ({ card: kindId(k), tier: 1 })), hp: 70, maxHp: 70, mech: null, seed: 1000411, difficulty: "hard" });
    const s = edit(s0, (es, c) => raise(es, c, deckOf(s0, "cairn")[0]!, 1), pack);
    return { s, row: `Work: Drive Home #${inHand(s, "drive", pack)[0]} on 2` };
  };
  const why = (): string => {
    const { s, row } = typed();
    return forecastText(pack, s, row, forecastWork).join("\n");
  };

  it("F7's guard: the refusal names the thing on the block", () => {
    // A guard: it holds before and after T5 r9's words (looker-screen V7: "stands on" became "is on").
    expect(why()).toMatch(/cannot be done now: Cairn (stands|is) on block 2/);
  });

  it("F7: the refusal says a card goes over a thing that stands only when no block is free", () => {
    // T5 r9 looker-screen V7: the rule's clause became the way to lay it.
    // Ask T7-refusal-fit: the places it fits, each by its first block.
    expect(why()).toMatch(/lay Drive Home on block 1, 3 or 4/);
  });
});

// Players first-timer-b ([37], [44]) and model-c (after [10]): a dig of six from no noise passed two marks and woke one
// thing, heavier (rule noise.one-a-work); the Work said only "The dark heard you.", the count read "0 of 3", and the
// player looked for two.
describe("F8: a Work that passes two marks says that one thing wakes, heavier", () => {
  const lines = (payload: string): string[] => {
    const s = noiseFight("first");
    const r = noiseWork(s, payload);
    return narrate(r.events, observe(noiseFixture, s), observe(noiseFixture, r.state));
  };

  it("F8's guard: a Work that passes one mark says the dark heard", () => {
    expect(lines("dug:3")).toContain("The dark heard you.");
  });

  it("F8: a Work that passes two marks says one thing wakes and that it comes heavier", () => {
    expect(lines("dug:6").some((l) => /heav/.test(l))).toBe(true);
  });
});

// The triage reads forks mason-blow on strike-base (T5 r9 wrote back strike-whole: bible/forks.json), temper-step on two-a-step and light-room on its one arm, each by its
// direction (results/T5/r8/p1/triage.md; its settled text is in the triage's scratch, forks.r8-settled.json). A closed
// fork's picked arm is the pack's own: as T5 round 1 wrote its picks back, the tuning takes the arm's values, the arm
// that sets the old value back takes the picked arm's place among the arms, and `settled.arm` keeps the picked arm's
// name (fell-turn's flat-wall-leaves, dig-price's forge-cheaper). variants.test.ts's OPENED_FOR_T5 moves with it.
type Fork = { readonly id: string; readonly arms: readonly { readonly name: string; readonly sets: Record<string, unknown> }[]; readonly settled?: { readonly state: string; readonly arm?: string } };
const forks = (JSON.parse(readFileSync(FORKS_FILE, "utf8")) as { readonly forks: readonly Fork[] }).forks;
const atPath = (root: unknown, path: string): unknown => path.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], root);

describe("F9: each closed fork's picked arm is written back into the pack", () => {
  it("F9's guard: the forks closed before round 8 are written back: each picked arm is as-decided or no longer listed", () => {
    const before = forks.filter((f) => f.settled?.state === "closed" && !["mason-blow", "temper-step", "light-room"].includes(f.id));
    expect(before.filter((f) => f.settled!.arm !== "as-decided" && f.arms.some((a) => a.name === f.settled!.arm)).map((f) => f.id)).toEqual([]);
  });

  it("F9: the three forks T4 round 4 opened are settled, and every closed fork's picked arm is the pack's own: as-decided, or renamed away with the pack holding what it set", () => {
    const wrong: string[] = forks.filter((f) => ["mason-blow", "temper-step", "light-room"].includes(f.id) && f.settled === undefined).map((f) => `${f.id}: not settled`);
    for (const f of forks) {
      if (f.settled?.state !== "closed" || f.settled.arm === "as-decided") continue;
      const arm = f.arms.find((a) => a.name === f.settled!.arm);
      if (arm === undefined) continue;
      wrong.push(`${f.id}: ${arm.name} is still an arm beside as-decided`);
      for (const [path, v] of Object.entries(arm.sets)) if (JSON.stringify(atPath(pack.content, path)) !== JSON.stringify(v)) wrong.push(`${f.id}: the pack's ${path} is not ${JSON.stringify(v)}`);
    }
    expect(wrong).toEqual([]);
  });
});
