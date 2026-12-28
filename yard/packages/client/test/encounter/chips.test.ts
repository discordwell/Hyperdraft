// The signs over a man and beside a step (ui-v2 D1 to D8). What the owner asked for, 2026-12-04 (BRIEF 5.4): an intent is a
// symbol and a number ("2x10"), the status it inflicts rides on it, statuses sit under every character with a count, a slight
// tooltip says the rest, and nothing on a plate is a word.

import { beforeAll, describe, expect, it } from "vitest";
import type { GameState, IfClearedView, IntentView } from "@yard/core";
import { cardId, progressSteps } from "@yard/core";
import { noir } from "@yard/content-noir";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { comingRewrites } from "../../src/encounter/band.ts";
import { aimChip, intentChips } from "../../src/encounter/chips.ts";
import { rowFit } from "../../src/encounter/IntentChips.tsx";
import { end } from "../../../protocol/test/truth/helpers.ts";
import { shown } from "../shared/stands.ts";
import { assets, enc, render, tagsWith, s1 } from "./helpers.ts";

beforeAll(assets);

const none = { exposed: 0, shaken: 0, bleeding: 0, grit: 0 };
const chipsOf = (over: object) => intentChips({ action: "swing", name: "Swing", text: "Swing 9", hesitate: false, nothing: null, parts: [{ part: "hit", how: "fist", hits: 1, perHit: 9, byThen: [] }], ...over } as unknown as IntentView, { actor: none, you: none, meter: null, steps: [] } as unknown as Parameters<typeof intentChips>[1]);

describe("whoever does nothing", () => {
  // Regressions (2026-12-24): a call that brings nobody was drawn as a clock whose words were the engine's own; a man who
  // loaded his gun had no sign, one who had nothing to take off a step a barred pencil with a 0, one who was stopped the pause.
  it("wears the pause, whatever the reason, whose words say why; one who counts the turns to something is a clock", () => {
    const [call, ...more] = chipsOf({ name: "Ring for the Staff", text: "Ring for the Staff: no Lamplighters arrive", parts: [{ part: "arrives", arrivals: [{ enemy: "lamplighter", name: "Lamplighter", count: 0, said: "0 Lamplighters" }] }] });
    expect([call!.sym, call!.tip.line, more]).toEqual(["hesitate", "It does nothing now: no more Lamplighters can come.", []]);
    for (const idle of [{ nothing: "falls" }, { nothing: "closes" }, { nothing: "noEffect" }, { hesitate: true }, { parts: [] }]) expect(chipsOf(idle).map((c) => [c.sym, c.n]), JSON.stringify(idle)).toEqual([["hesitate", null]]);
    expect(chipsOf({ action: "interest_due_3", text: "Interest due in 3", parts: [] }).map((c) => [c.sym, c.n])).toEqual([["clock", "3"]]);
  });

  it("wears it in the fights too, all who wait in a line, and one who never does a thing wears nothing", () => {
    const second = (id: string): string[] => {
      const markup = render(shown(end(noir, firstTurnState(noir, id, { day: 14 }))).store);
      const at = [...markup.matchAll(/data-intent-of="\d+"/g)].map((x) => x.index!);
      return at.map((from, k) => markup.slice(from, at[k + 1]).match(/data-chip-sym="([^"]*)"/)?.[1] ?? "");
    };
    // The Flatfoot looks the other way on his second turn; Agnes Bloor stands at the counter all night.
    expect(second("last_call_at_the_gilded_bell")).toEqual(["fist", "fist", "hesitate"]);
    expect(second("nobody_move")).toEqual(["gun"]);
    // Regression (2026-12-24): of the men who wait in line on the stairs only one who came along with the five wore it.
    expect(second("five_on_the_stairs")).toEqual(["fist", "hesitate", "hesitate", "hesitate", "hesitate"]);
  });
});

// Regression (2026-12-04): over a blow that closed the case, too, the sign was the door, and the words said who comes in next.
it("the sign of a blow that clears the room is the door only where somebody comes in by it", () => {
  const sign = (then: IfClearedView["then"], count = 0) => aimChip({ then, comes: count === 0 ? [] : [{ enemy: "yard_bull", name: "Yard Bull", count }], text: "" } as unknown as IfClearedView);
  expect([sign("next", 2), sign("again", 1), sign("passed"), sign("cracked")].map((c) => c.sym)).toEqual(["arrive", "again", "rout", "folder"]);
  expect(sign("cracked").tip.line).toMatch(/^That fills the last steps, so the case closes/);
});

it("a man's row too long for his place stands in two lines before it is drawn smaller", () => {
  const at = (own: number, tail: number, w: number, lids: readonly { x: number; y: number; w: number; h: number }[] = []) => rowFit({ own, tail, line: 37, high: 80 }, 6, { x: 400, w, foot: 200 }, 24, lids);
  // Dutch's men have 179 each: "+1" is 78 wide and what your hit makes of it 96 to 108.
  expect(at(78, 108, 179)).toEqual({ lines: 2, natural: 108, k: 1, from: 400 });
  expect(at(72, 96, 179)).toEqual({ lines: 2, natural: 96, k: 1, from: 400 });
  // One line where it keeps clear of the next man's, or nothing follows his chips; two lines too long are drawn smaller.
  expect(at(78, 108, 245)).toEqual({ lines: 1, natural: 192, k: 1, from: 400 });
  expect(at(200, 0, 145)).toEqual({ lines: 1, natural: 200, k: 0.725, from: 400 });
  expect(at(100, 160, 100)).toEqual({ lines: 2, natural: 160, k: 0.625, from: 400 });
  // Where the case's file ends in his place his second line stands right of it, or under it, or he has one line: whichever is largest.
  const file = (to: number, foot: number) => [{ x: 0, y: 0, w: to, h: foot }];
  expect(at(62, 86, 88, file(410, 160))).toEqual({ lines: 2, natural: 86, k: 72 / 86, from: 416 });
  expect(at(62, 86, 88, file(460, 130))).toEqual({ lines: 2, natural: 86, k: 70 / 80, from: 400 });
  expect(at(62, 86, 88, file(460, 160))).toEqual({ lines: 1, natural: 154, k: 88 / 154, from: 400 });
});

// Regression (seen on a phone, 2026-12-24): with six men at the Women at the Gate the gunman's 3x7 and his Grit stood at
// half their size, side by side.
it("two signs of what a man does now stand over one another where side by side they would be drawn small", () => {
  const at = (own: number, tail: number, w: number, foot = 200) => rowFit({ own, tail, line: 37, high: 80, loose: true }, 6, { x: 400, w, foot }, 24, [{ x: 0, y: 0, w: 844, h: 90 }]);
  expect(at(66, 62, 70)).toEqual({ lines: 2, natural: 66, k: 1, from: 400 });
  // Side by side where that is nearly their size, however close to the next man's, and where there is no room over them.
  expect(at(66, 62, 134)).toEqual({ lines: 1, natural: 134, k: 1, from: 400 });
  expect(at(66, 62, 110)).toMatchObject({ lines: 1, natural: 134 });
  expect(at(66, 62, 70, 128).lines).toBe(1);
});

// Regression (a reviewer's film, 2026-12-23): it told the turn after while the men were still striking for this one.
it("the heart's tag is away while the turn he ended plays itself out, and back with the new hand", () => {
  const { store } = s1("normal");
  const away = () => tagsWith(render(store), { class: "enc-heart" }).map((tag) => tag.includes('data-away="true"'));
  store.press(store.endTurnKey()!);
  expect(away()).toEqual([true]);
  store.timeline.finish();
  expect(away()).toEqual([false]);
});

describe("a man who goes for the case", () => {
  // A player had thrown away both cards that would have stopped him before he saw which they were (2026-12-23), and
  // another read what is emptied as so much less to pay (2026-12-25): it has a sign of its own, and never a minus.
  it("says a turn ahead that he empties the step, and what stops him, on him and on the step", () => {
    for (const [kase, move, stop] of [["the_raid_wagon_act2", "strikes_it_out", "lips"], ["glass_plates", "puts_the_light_on", "boot"]] as const) {
      const e = enc(shown(firstTurnState(noir, kase)).store), him = e.enemies.find((x) => x.intent?.action === move)!;
      const chip = intentChips(him.intent!, { actor: him.statuses, you: e.statuses, meter: e.meter, steps: e.beats.flatMap((b) => b.steps) }).find((c) => c.sym === "emptied")!;
      expect(chip.n, move).not.toMatch(/[+−]/);
      const tile = [...comingRewrites({ enc: e }, [{ intent: him.intent, by: him.name, later: him.justIn }], null).values()];
      expect(tile.map((x) => [x.n, x.later, x.stop, x.empties]), move).toEqual([[null, true, stop, chip.n === "all" ? "all" : Number(chip.n)]]);
    }
  });

  /** The page with `key` of the case one symbol short and a card that brings it laid to be spent, on the turn `state` stands at. */
  function lastOne(state: GameState, key: string, card: string): string {
    if (state.screen.screen !== "encounter") throw new Error("no fight");
    const { enc } = state.screen;
    const at = progressSteps(enc.progress).find((x) => x.key === key) as { placed: number; def: { goals: readonly { goal: string; count?: number }[] } };
    at.placed = at.def.goals.find((g) => g.goal === "symbols")!.count! - 1;
    // Two of them: one to spend, and one left that would stop him.
    const [{ uid }, other] = [enc.piles.hand[0]!, enc.piles.hand[1]!];
    for (const c of [uid, other.uid]) state.run.deck[c] = { ...state.run.deck[c]!, card: cardId(card) };
    const { store } = shown(state);
    expect(render(store), "a card stops him").toContain('data-answer-of="');
    store.setStaging([uid], false);
    return render(store);
  }
  // Played, 2026-12-23: with the spend that fills the step he was at his move is at the other instead, and the tab there
  // asked for the symbol that stops it on another turn, while he took what stops the first.
  it("asks on the step for what he takes this turn, though the spend makes another move of his", () => {
    const markup = lastOne(structuredClone(end(noir, firstTurnState(noir, "the_raid_wagon_act2"))), "rosas_story", "case_file");
    expect(/data-rewrite-coming="[^"]*"[^>]*/.exec(markup.slice(markup.indexOf('data-step-key="get_her_clear"')))?.[0]).toContain('data-stop="lips"');
  });
  // Played, 2026-12-23: the step full, he Hesitates, and the box beside his pause still asked for a card.
  it("asks for nothing where the spend makes him Hesitate", () => {
    // The grey one beside it is for his next turn, and stays.
    expect(lastOne(firstTurnState(noir, "the_undertaker"), "the_one_thats_nailed_shut", "sleeve_card").replaceAll(/data-answer-of="[0-9]+" data-answer-later/g, "")).not.toContain('data-answer-of="');
  });
});
