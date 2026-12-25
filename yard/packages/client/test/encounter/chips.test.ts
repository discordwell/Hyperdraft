// The chips and plates read the observation into glyphs, numbers and the
// tooltip's words (ui-v2 D1 to D8; audit 5.3 C1). Each case is a real
// engine state, one of the reference states (hooks/reference.ts); the cast
// face lays a cast name over the boss's Debtor. What the owner asked for, 2026-12-04
// (BRIEF 5.4): an intent is a symbol and a number ("2x10"), the status it
// inflicts rides on it, statuses sit under every character with a count, a
// slight tooltip says the rest, and nothing on a plate is a word.

import { describe, expect, it } from "vitest";
import type { EncounterView, GameState, IntentView } from "@yard/core";
import { cardId, endTurnPlan, observe, progressSteps, step } from "@yard/core";
import { noir } from "@yard/content-noir";

import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { intentChips } from "../../src/encounter/chips.ts";
import { rowFit } from "../../src/encounter/IntentChips.tsx";
import { heartOf } from "../../src/encounter/plan.ts";
import { end } from "../../../protocol/test/truth/helpers.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, render, tagsWith, s1 } from "./helpers.ts";

function encOf(state: GameState, game = noir): EncounterView {
  const o = observe(game, state);
  if (o.screen.view !== "encounter") throw new Error("not an encounter");
  return o.screen;
}

// Regression (a reader of every sign, 2026-12-24): a call that brings nobody, on one just in or for the turn after, was
// drawn as a clock whose words were the engine's own, "Ring for the Staff: no Lamplighters arrive."
it("shows a call nobody can answer as doing nothing, and says who cannot come", () => {
  const none = { exposed: 0, shaken: 0, bleeding: 0, grit: 0 };
  const call = { action: "ring" as IntentView["action"], name: "Ring for the Staff", text: "Ring for the Staff: no Lamplighters arrive", hesitate: false, nothing: null, parts: [{ part: "arrives", arrivals: [{ enemy: "lamplighter", name: "Lamplighter", count: 0, said: "0 Lamplighters" }] }] } as unknown as IntentView;
  const chips = intentChips(call, { actor: none, you: none, meter: null, steps: [] } as unknown as Parameters<typeof intentChips>[1]);
  expect(chips.map((c) => [c.sym, c.tip.title, c.tip.line])).toEqual([["hesitate", "Ring for the Staff", "It does nothing now: no more Lamplighters can come."]]);
});

// Regression (a player, 2026-12-24): a man who loaded his gun had no sign, one who had nothing to take off a step a barred
// pencil with a 0, one who was stopped the pause. Whoever does nothing wears the pause, and its words say why.
it("draws one who does nothing as the pause, whatever the reason, and over one who never does a thing nothing at all", async () => {
  await assets();
  const none = { exposed: 0, shaken: 0, bleeding: 0, grit: 0 };
  const ctx = { actor: none, you: none, meter: null, steps: [] } as unknown as Parameters<typeof intentChips>[1];
  const move = (over: object): IntentView => ({ action: "swing", name: "Swing", text: "Swing 9", hesitate: false, nothing: null, parts: [{ part: "hit", how: "fist", hits: 1, perHit: 9, byThen: [] }], ...over }) as unknown as IntentView;
  const look = (i: IntentView) => intentChips(i, ctx).map((c) => [c.sym, c.family, c.n, c.nothing]);
  for (const why of ["falls", "closes", "noEffect"] as const) expect(look(move({ nothing: why })), why).toEqual([["hesitate", "none", null, false]]);
  for (const still of [{ hesitate: true }, { parts: [] }]) expect(look(move(still))).toEqual([["hesitate", "none", null, false]]);
  // One that counts the turns to something is a clock with its number.
  expect(look(move({ action: "interest_due_3", text: "Interest due in 3", parts: [] }))).toEqual([["clock", "board", "3", false]]);

  const rows = (id: string, turns: number): string[] => {
    let s = firstTurnState(noir, id, { day: 14 });
    for (let i = 1; i < turns; i++) s = end(noir, s);
    const { store, clock } = testStore();
    store.load(new Session(noir, s, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    clock.advance(400);
    const markup = render(store);
    const at = [...markup.matchAll(/data-intent-of="\d+"/g)].map((x) => x.index!);
    return at.map((from, k) => markup.slice(from, at[k + 1]).match(/data-chip-sym="([^"]*)"/)?.[1] ?? "");
  };
  // The Flatfoot looks the other way on his second turn; Agnes Bloor stands at the counter all night.
  expect(rows("last_call_at_the_gilded_bell", 2)).toEqual(["fist", "fist", "hesitate"]);
  expect(rows("nobody_move", 2)).toEqual(["gun"]);
  // Regression (2026-12-24): of the men who wait in line on the stairs only one who came along with the five wore it.
  expect(rows("five_on_the_stairs", 2)).toEqual(["fist", "hesitate", "hesitate", "hesitate", "hesitate"]);
  expect(rows("after_hours_at_lindauers", 2)).toEqual(["hesitate", "hesitate", "reach"]);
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

describe("an intent's chips", () => {

  // Regression (a reviewer's film, 2026-12-23): it told the turn after while the men were still striking for this one.
  it("puts the heart tag away while the turn he ended plays itself out, and back with the new hand", async () => {
    await assets();
    const { store } = s1();
    store.setSettings({ speed: "normal" });
    const away = () => tagsWith(render(store), { class: "enc-heart" }).map((tag) => tag.includes('data-away="true"'));
    store.press(store.endTurnKey()!);
    expect(store.getSnapshot().acting?.t).toBe("endTurn");
    expect(away()).toEqual([true]);
    store.timeline.finish();
    expect(away()).toEqual([false]);
  });

  // Regression (the truth test's long run, 2026-12-24): on Dips on the Trolley the coin at the heart said −21, the points
  // that were not blocked, and $42 went.
  it("says the money that goes in place of health as the purse then loses it, and what is left of it once the purse is empty", () => {
    const two = end(noir, firstTurnState(noir, "dips_on_the_trolley_act1"));
    for (const gold of [200, 5]) {
      const s = structuredClone(two);
      s.run.gold = gold;
      const heart = heartOf(endTurnPlan(noir, s, "")!, encOf(s), String, s.run.hp)!, after = end(noir, s);
      expect([heart.gold, heart.loss]).toEqual([gold - after.run.gold, s.run.hp - after.run.hp]);
      expect(heart.gold).toBeGreaterThan(0);
      expect(heart.tip.line).not.toContain("Block");
    }
  });
});

describe("a man who goes for the case", () => {
  /** What his chip draws on turn 1, its words, and what the step's own tile says is coming. */
  async function goes(kase: string, action: string) {
    const { firstTurnSession } = await import("../../src/shared/hooks/fixtures.ts");
    const { comingRewrites } = await import("../../src/encounter/band.ts");
    const o = firstTurnSession(noir, kase as never).obs();
    if (o.screen.view !== "encounter") throw new Error("not an encounter");
    const e = o.screen; const him = e.enemies.find((x) => x.intent?.action === action)!;
    const chip = intentChips(him.intent!, { actor: him.statuses, you: e.statuses, meter: e.meter, steps: e.beats.flatMap((b) => b.steps) }).find((c) => c.sym === "rewrite" || c.sym === "emptied")!;
    const on = [...comingRewrites({ enc: e }, [{ intent: him.intent, by: him.name, later: him.justIn }], null).values()];
    return { sym: chip.sym, n: chip.n, takes: chip.takes, tile: on.map((x) => [x.n, x.later, x.stop]), empties: on.map((x) => x.empties), family: chip.family, against: on.map((x) => x.against) };
  }
  // A player had thrown away both cards that would have stopped him before he saw which they were (2026-12-23), and
  // another read what is emptied as so much less to pay (2026-12-25): it has a sign of its own, and never a minus.
  it("says a turn ahead that he empties the step, and what stops him, on him and on the step", async () => {
    for (const [kase, move, stop] of [["the_raid_wagon_act2", "strikes_it_out", "lips"], ["glass_plates", "puts_the_light_on", "boot"]] as const) {
      const said = await goes(kase, move);
      expect(said, move).toMatchObject({ sym: "emptied", n: expect.not.stringMatching(/[+−]/), tile: [[null, true, stop]] });
      expect(said.empties, "the step says as many as he does").toEqual([said.n === "all" ? "all" : Number(said.n)]);
    }
  });

  /** The turn somebody is at the case, its first or its second, one symbol short on `key`, with a card that brings it pitched. */
  async function lastOne(kase: string, turn: 1 | 2, key: string, card: string): Promise<string> {
    await assets();
    const { firstTurnState } = await import("../../src/shared/hooks/fixtures.ts");
    const first = firstTurnState(noir, kase);
    const next = turn === 1 ? null : step(noir, first, { t: "endTurn", payload: "" as never });
    if (next?.ok === false) throw new Error("no second turn");
    const state = structuredClone(next?.state ?? first) as GameState;
    if (state.screen.screen !== "encounter") throw new Error("no fight");
    const { enc } = state.screen;
    const at = progressSteps(enc.progress).find((x) => x.key === key) as { placed: number; def: { goals: readonly { goal: string; count?: number }[] } };
    at.placed = at.def.goals.find((g) => g.goal === "symbols")!.count! - 1;
    // Two of them: one to pitch, and one left that would stop him.
    const [{ uid }, other] = [enc.piles.hand[0]!, enc.piles.hand[1]!];
    for (const c of [uid, other.uid]) state.run.deck[c] = { ...state.run.deck[c]!, card: cardId(card) };
    const { store } = testStore();
    store.load(new Session(noir, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    store.timeline.finish();
    expect(render(store), "a card stops him").toContain('data-answer-of="');
    store.setStaging([uid], false);
    return render(store);
  }
  // Played, 2026-12-23: with the pitch that fills the step he was at his move is at the other instead, and the tab there
  // asked for the symbol that stops it on another turn, while he took what stops the first.
  it("asks on the step for what he takes this turn, though the pitch makes another move of his", async () => {
    const markup = await lastOne("the_raid_wagon_act2", 2, "rosas_story", "case_file");
    const tab = /data-rewrite-coming="[^"]*"[^>]*/.exec(markup.slice(markup.indexOf('data-step-key="get_her_clear"')))?.[0];
    expect(tab).toContain('data-stop="lips"');
  });
  // Played, 2026-12-23: the step full, he Hesitates, and the box beside his pause still asked for a card.
  it("asks for nothing where the pitch makes him Hesitate", async () => {
    // The grey one beside it is for his next turn, and stays.
    expect((await lastOne("the_undertaker", 1, "the_one_thats_nailed_shut", "sleeve_card")).replaceAll(/data-answer-of="[0-9]+" data-answer-later/g, "")).not.toContain('data-answer-of="');
  });
});
