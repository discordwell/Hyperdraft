// The cards round's part 2d on the page (2026-12-22): a dare on bars to spare is seen as bars and "or fewer"; the bars a
// won dare leaves are up on the next fight's first turn (the bar between fights: run-pages.test.tsx); a card whose Loud its
// own count makes wears that Loud; the prompt of Down the Chute says how loud it is with the cards given so far; and The
// Bodyguards' Block lands with the Hype that brings it.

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
import { KINDS, KIND_KEYS, kindId } from "../../mechanics/cage/cards.ts";
import type { CageState, TrophyKey } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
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
    { by: "The Bullhorn", relics: ["bullhorn"], card: ["encore", 0], loud: 4 },
    { by: "The Bullhorn, on a card of Loud 1", relics: ["bullhorn"], card: ["surprise", 0], loud: 2 },
    { by: "Indoor Voice", relics: ["indoor"], card: ["surprise", 1], loud: 0 },
    { by: "Turn It Up", first: [["eleven", 0]], card: ["surprise", 1], loud: 4 },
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
});

/** The element whose opening tag begins at `from`, with all that is in it. */
function elementAt(page: string, from: number): string {
  let deep = 0;
  for (const t of page.slice(from).matchAll(/<(\/?)(\w+)[^>]*?(\/?)>/g)) {
    deep += t[1] === "/" ? -1 : t[3] === "/" || ["img", "input", "br"].includes(t[2]!) ? 0 : 1;
    if (deep === 0) return page.slice(from, from + t.index + t[0].length);
  }
  throw new Error("an element with no end");
}

/** The horn each card of the hand has on the page, by its name: "3" for a loud one, "x3" for one struck through, "" for none. */
function hornsOn(page: string, s: BeastState): Readonly<Partial<Record<KindKey, string>>> {
  return Object.fromEntries(encOf(s).piles.hand.map((h) => {
    const card = s.run.deck[h.uid]!.card, drawn = elementAt(page, page.lastIndexOf("<", page.indexOf(`data-card-uid="${h.uid as unknown as number}"`)));
    const horn = /data-(?:loud|quiet-now|tab-loud)="(\d+)"/.exec(drawn);
    return [KIND_KEYS.find((k) => kindId(k) === card)!, horn === null ? "" : `${drawn.includes("data-struck") ? "x" : ""}${horn[1]}`];
  }));
}

describe("Hold It In in the hand", () => {
  // As asked, 2026-12-24: at every card what it will not do now is seen, by the horn that is on it already.
  it.each([[1728, 934], [1024, 700], [844, 390], [667, 375]] as const)("strikes the horn of every other card through, and its own counts up with each one played, at %i by %i", (w, h) => {
    const s = room([["hold_it_in", 0], ["surprise", 1], ["encore", 0], ["hype_man", 0], ["duck", 0]]);
    expect(hornsOn(pageOf(s, w, h), s)).toEqual({ hold_it_in: "0", surprise: "x1", encore: "x3", hype_man: "x3", duck: "" });
    const one = press(s, `play:${uidOf(s, "hype_man")}`);
    expect(hornsOn(pageOf(one, w, h), one)).toEqual({ hold_it_in: "3", surprise: "x1", encore: "x3", duck: "" });
    const out = press(one, `play:${uidOf(one, "hold_it_in")}`);
    expect(hornsOn(pageOf(out, w, h), out)).toEqual({ surprise: "1", encore: "3", duck: "" });
  });

  // Regression (the look at it, 2026-12-24): its first words left no room for a picture at this size, and with it went the
  // horn whose number he is to see climb.
  it.each([0, 1] as const)("has its own horn in the hand of a common window, at either face (tier %i)", (tier) => {
    const s = press(room([["hold_it_in", tier], ["encore", 0], ["duck", 0], ["duck", 0], ["duck", 0]]), "play:2");
    expect(hornsOn(pageOf(s, 1440, 900), s)["hold_it_in"]).toBe(String(3 + 2 * tier));
  });

  it("strikes them through on a hand so full that the cards lie one over the other", () => {
    const loud = (["encore", "hype_man", "surprise", "hello", "lights_out", "air_horn", "found_you"] as const).filter((k) => KINDS[k].base.loud > 0);
    const s = room([["hold_it_in", 0], ...loud.map((k) => [k, 0] as const)]);
    const p = encOf(s).piles;
    p.hand.push(...p.unseen.splice(0).map((uid) => ({ uid, paired: false })));
    for (const [w, h] of [[1280, 800], [750, 340]] as const)
      expect(hornsOn(pageOf(s, w, h), s), `${w}x${h}`).toEqual({ hold_it_in: "0", ...Object.fromEntries(loud.map((k) => [k, `x${KINDS[k].base.loud}`])) });
  });
});

describe("Bodyguards", () => {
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
