// A day off looked at before it is taken (rule 110; the owner, 2026-12-06: "I should be able to back out if I want to
// check the study to see what I can upgrade before forcing a spend"), and a card's upgraded face on every view (rule 11).
// Unit: run layer (U5). The real engine, no fakes: the look is a step on a copy.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../src/index.ts";
import { cardId, cardUid } from "../../src/ids.ts";
import { lookClosedOffDuty, lookOffDuty } from "../../src/run/look.ts";
import { observe } from "../../src/observe.ts";
import { step } from "../../src/engine/step.ts";
import { sim, world } from "./world.ts";

function board(): { game: ReturnType<typeof world>; state: GameState } {
  const s = sim(world(), { deck: [{ card: cardId("jab"), upgraded: false }, { card: cardId("duck"), upgraded: true }, { card: cardId("hangover"), upgraded: false }], gold: 400 });
  s.state.run.day = 5;
  return { game: s.game, state: s.state };
}

function enter(game: ReturnType<typeof world>, state: GameState, what: "study" | "fence"): GameState {
  const r = step(game, state, { t: "offDuty", what });
  if (!r.ok) throw new Error(`cannot take ${what}`);
  return r.state;
}

describe("a day off looked at first (rule 110)", () => {
  it("looking at the Fence and backing out leaves the run byte-identical, and the wares are the same on re-entry", () => {
    const { game, state } = board();
    const before = JSON.stringify(state);
    const first = lookOffDuty(game, state, "fence");
    const again = lookOffDuty(game, state, "fence");
    expect(JSON.stringify(state)).toBe(before);
    expect(first).not.toBeNull();
    expect(again).toEqual(first);
    // What the look showed is what entering shows: the same stock, the same legal buys, the day off spent only then.
    const entered = observe(game, enter(game, state, "fence"));
    expect(entered.screen).toEqual(first!.screen);
    expect(entered.legal).toEqual(first!.legal);
    expect(first!.screen.view === "fence" && first!.screen.cards.length).toBe(6);
    // Entering is what spends: a day off and a visit, so the next visit rolls new stock (rule 126).
    const inside = enter(game, state, "fence");
    expect([inside.run.offDutyLeft, inside.run.fenceVisits]).toEqual([state.run.offDutyLeft - 1, state.run.fenceVisits + 1]);
  });

  it("looking at Study shows every card it can upgrade, upgraded, and changes nothing", () => {
    const { game, state } = board();
    const before = JSON.stringify(state);
    const look = lookOffDuty(game, state, "study")!;
    expect(JSON.stringify(state)).toBe(before);
    expect(look.screen.view).toBe("study");
    if (look.screen.view !== "study") return;
    // Jab only: Duck is upgraded already and Hangover is Junk (rule 11).
    expect(look.screen.upgrades.map((c) => [c.uid, c.card, c.upgraded])).toEqual([[cardUid(1), cardId("jab"), true]]);
    expect(observe(game, enter(game, state, "study")).screen).toEqual(look.screen);
  });

  it("a day off that cannot be taken has no look", () => {
    const { game, state } = board();
    state.run.offDutyLeft = 0;
    expect(lookOffDuty(game, state, "fence")).toBeNull();
    expect(lookOffDuty(game, state, "study")).toBeNull();
  });

  it("on a closed day the closed look shows Study's upgrades and the Fence's next stock, and changes nothing (peek look, defect 11)", () => {
    const { game, state } = board();
    // The open day's looks, then the same run with no day off left.
    const study = lookOffDuty(game, state, "study")!;
    const fence = lookOffDuty(game, state, "fence")!;
    expect(lookClosedOffDuty(game, state, "study")).toBeNull();
    state.run.offDutyLeft = 0;
    const before = JSON.stringify(state);
    const closedStudy = lookClosedOffDuty(game, state, "study")!;
    const closedFence = lookClosedOffDuty(game, state, "fence")!;
    expect(JSON.stringify(state)).toBe(before);
    expect(closedStudy.screen).toEqual(study.screen);
    expect(closedFence.screen).toEqual(fence.screen);
    // Nothing in it is legal today: the run's own legal actions hold no offDuty.
    expect(observe(game, state).legal.some((l) => l.action.t === "offDuty")).toBe(false);
  });
});

describe("a card's upgraded face on every view (rule 11)", () => {
  it("a card not yet upgraded carries its printed face before and after; an upgraded card and Junk carry none", () => {
    const { game, state } = board();
    const deck = observe(game, state).run.deck;
    const jab = deck.find((c) => c.card === cardId("jab"))!;
    const jabDef = game.content.cards[cardId("jab")]!;
    if (jabDef.type === "junk") throw new Error("jab is no Junk");
    expect(jab.upgrade).not.toBeNull();
    expect(jab.upgrade!.from).toEqual({ cost: jabDef.base.cost, text: jab.text });
    expect(jab.upgrade!.to.cost).toBe(jabDef.upgraded.cost);
    expect(deck.find((c) => c.card === cardId("duck"))!.upgrade).toBeNull();
    expect(deck.find((c) => c.card === cardId("hangover"))!.upgrade).toBeNull();
    // A Fence offer carries it too.
    const look = lookOffDuty(game, state, "fence")!;
    if (look.screen.view === "fence") for (const c of look.screen.cards) expect(c.card.upgrade === null).toBe(c.card.upgraded || c.card.type === "junk");
  });
});
