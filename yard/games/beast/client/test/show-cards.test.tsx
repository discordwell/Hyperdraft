// The cards round's part 2d on the page (2026-12-22): a dare on bars to spare is seen as bars and "or fewer"; the bars a
// won dare leaves are up on the next fight's first turn (the bar between fights: run-pages.test.tsx); a card whose Loud its
// own count makes wears that Loud; the prompt of Down the Chute says how loud it is with the cards given so far; and The
// Front Row's Block lands with the Hype that brings it.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ActionKey, DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import type { EventBlock, GameState } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";

import { trophyId } from "../../content/keys.ts";
import { pieceCaseId } from "../../content/fights.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import type { CageState, TrophyKey } from "../../mechanics/types.ts";
import { CAGE, DARE } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { BeastState, Shape } from "../shape.tsx";
import { betOf, cageOf, cardNumbers, chipNumber, encounterOf, loudNow } from "../table.tsx";

type Card = readonly [KindKey, 0 | 1];

const encOf = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  return s.screen.enc;
};
const cageState = (s: GameState): CageState => encOf(s).mech![CAGE] as unknown as CageState;

/** A room of the pack, by its key, with these cards in the hand. */
function room(hand: readonly Card[], key = "pair", relics: readonly TrophyKey[] = []): BeastState {
  const deck = hand.map(([k, tier]) => ({ card: kindId(k), upgraded: tier > 0, tier }));
  return encounterState(game, { caseId: pieceCaseId({ key }), difficulty: "regular", soured: false, deck, relics: relics.map(trophyId), flags: [], hp: 70 }, 1) as BeastState;
}
const uidOf = (s: BeastState, k: KindKey): number => encOf(s).piles.hand.map((h) => h.uid as unknown as number).find((u) => s.run.deck[u as never]!.card === kindId(k))!;

function press(s: BeastState, k: string): BeastState {
  const r = engine.step(s, k as ActionKey);
  if (!r.ok) throw new Error(`${k}: ${r.reason}`);
  return r.state;
}

/** The page of a state as the shell draws it, at a size of the grid. */
function pageOf(s: GameState, w = 1280, h = 800): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(JSON.parse(JSON.stringify(s)) as BeastState);
  const b = boxFor({ w, h }, h < 500 ? "phone" : undefined);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box as DesignBox })));
}
const SIZES = [[1280, 800], [750, 340]] as const;
const REST: readonly Card[] = [["duck", 0], ["duck", 0], ["duck", 0], ["duck", 0]];

describe("a dare on bars to spare", () => {
  it("its card shows the bars and 'or fewer', and is no bet on heads", () => {
    const o = engine.observe(room([["double_dare", 0], ...REST]));
    const card = { card: kindId("double_dare"), tier: 0 } as never;
    expect(cardNumbers(o, card).filter((x) => x.glyph === "dare").map((x) => [chipNumber(x), x.per])).toEqual([["≤2", "bars"]]);
    expect(betOf(o, card)).toBeNull();
    expect(betOf(o, { card: kindId("last_to_leave"), tier: 0 } as never)).toBe(2);
  });

  it("taken, its chip by his plate says the bet in the same words, at a desk and on a phone", () => {
    const s = room([["double_dare", 0], ...REST]);
    const taken = press(s, `play:${uidOf(s, "double_dare")}`);
    for (const [w, h] of SIZES) expect(pageOf(taken, w, h), `${w}x${h}`).toContain("Dare: the next door&#x27;s bars hold with 2 or fewer to spare");
  });
});

describe("bars a won dare leaves for the next fight", () => {
  it("are up as the next fight starts, with a note on its first turn that says whose they are", () => {
    const s = room([["duck", 0], ...REST]);
    (s.run as unknown as { mech: Record<string, unknown> }).mech = { ...(s.run.mech ?? {}), [DARE]: { owed: [], ahead: 14 } };
    for (const [w, h] of SIZES) {
      expect(pageOf(s, w, h), `${w}x${h}`).toContain('data-bars-ahead="14"');
      expect(pageOf(press(s, "endTurn:press"), w, h), `${w}x${h}, turn 2`).not.toContain("data-bars-ahead");
    }
  });
});

describe("how loud a card is now", () => {
  it("Encore's better face wears the highest Loud printed on a card played this turn", () => {
    const s = room([["encore", 1], ["lights_out", 0], ...REST]);
    const loud = (x: BeastState): number | null => loudNow(engine.observe(x), { card: kindId("encore"), tier: 1, uid: uidOf(x, "encore") } as never);
    expect(loud(s)).toBe(3);
    const after = press(s, `play:${uidOf(s, "lights_out")}`);
    expect(loud(after)).toBe(5);
  });

  it("beside three Kennel Dogs a loud card wears the Loud printed on it: the barking is no part of it", () => {
    const s = room([["encore", 0], ...REST], "a3_dogs");
    const loud = (k: KindKey): number | null => loudNow(engine.observe(s), { card: kindId(k), tier: 0, uid: uidOf(s, k) } as never);
    expect([loud("encore"), loud("duck")]).toEqual([3, null]);
    expect(pageOf(s)).not.toContain("now)");
  });

  // Regression (a first-time player, 2026-12-22): under Second Camera the horn said 1 beside words of Loud 2, and a quiet
  // aimed card that lands 1 had no horn.
  it.each<{ readonly by: string; readonly relics?: readonly TrophyKey[]; readonly first?: readonly Card[]; readonly card: Card; readonly loud: number }>([
    { by: "nothing", card: ["surprise", 1], loud: 1 },
    { by: "Second Camera", relics: ["second_camera"], card: ["surprise", 1], loud: 2 },
    { by: "Second Camera, on a quiet card", relics: ["second_camera"], card: ["selfie", 0], loud: 1 },
    { by: "The Bullhorn", relics: ["bullhorn"], card: ["encore", 0], loud: 5 },
    // Not Surprise!+: with the 6 Fright the trophy starts a fight with, that one goes past the first thing's nerve, and the second takes what is over.
    { by: "The Bullhorn, aimed after a big one", relics: ["bullhorn"], first: [["encore", 0]], card: ["surprise", 0], loud: 2 },
    { by: "Indoor Voice", relics: ["indoor"], card: ["surprise", 1], loud: 0 },
    { by: "Up to Eleven", first: [["eleven", 0]], card: ["surprise", 1], loud: 4 },
    { by: "Superfan", first: [["superfan", 0]], card: ["hype_man", 0], loud: 9 },
    { by: "Quiet on Set!", first: [["quiet_set", 0]], card: ["encore", 0], loud: 0 },
  ])("the horn, the words and the noise are one number: $by", ({ relics = [], first = [], card, loud }) => {
    let s = room([...first, card, ["duck", 0], ["duck", 0]], "pair", relics);
    for (const [k] of first) s = press(s, `play:${uidOf(s, k)}`);
    const [k, tier] = card;
    const o = engine.observe(s);
    const seen = encounterOf(o)!.hand.find((h) => (h.uid as unknown as number) === uidOf(s, k))!;
    const shown = /Loud (\d+)(?: \((\d+|quiet) now\))?|quiet \(Loud (\d+) now\)/.exec(seen.text);
    const words = shown === null ? 0 : shown[2] === "quiet" ? 0 : Number(shown[2] ?? shown[1] ?? shown[3]);
    // Played on the first thing, so the second hears its noise and nothing else.
    const key = o.legal.map((l) => l.key as string).find((x) => x.startsWith(`play:${uidOf(s, k)}`))!;
    const heard = (x: BeastState): number => cageOf(engine.observe(x))!.things[1]!.fright;
    const landed = heard(press(s, key)) - heard(s);
    expect({ horn: loudNow(o, { card: kindId(k), tier, uid: uidOf(s, k) } as never) ?? 0, words, landed }).toEqual({ horn: loud, words: loud, landed: loud });
  });

  it("Down the Chute's prompt says its Loud and its draw after each card given", () => {
    let s = room([["jumble_sale", 1], ...REST]);
    s = press(s, `play:${uidOf(s, "jumble_sale")}`);
    const said = (x: BeastState): string | undefined => /data-giving="([^"]*)"/.exec(pageOf(x))?.[1];
    expect(said(s)).toBe("0/1");
    const give = engine.observe(s).legal.map((l) => l.key as string).filter((k) => k.includes(String(uidOf(s, "duck"))));
    expect(give).toHaveLength(1);
    s = press(s, give[0]!);
    expect(said(s)).toBe("1/2");
    expect(pageOf(s, 750, 340)).toContain('data-giving="1/2"');
  });
});

describe("The Front Row", () => {
  it("the Block a card's Hype brings is in that card's own events, as much as the Hype", () => {
    let s = room([["front_row", 0], ["hype_man", 0], ...REST]);
    s = press(s, `play:${uidOf(s, "front_row")}`);
    const hype = cageState(s).hype;
    const r = step(game, s, { t: "play", card: uidOf(s, "hype_man"), target: null } as never, { events: true });
    if (!r.ok) throw new Error("refused");
    const flat = (b: readonly EventBlock[]): { readonly e: string; readonly delta?: number }[] => b.flatMap((x) => ("children" in x ? flat(x.children as never) : [x as never]));
    const blocks = flat(r.events as readonly EventBlock[]).filter((e) => e.e === "block");
    expect(blocks.reduce((n, e) => n + (e.delta ?? 0), 0)).toBe(cageState(r.state).hype - hype);
  });
});
