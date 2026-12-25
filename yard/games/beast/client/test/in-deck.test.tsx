// The sign on a card that is offered (as asked, 2026-12-24; client/in-deck.ts): what it counts, and how many cards of the
// deck give it. A card that counts reads alike in a deck that feeds it and in one that does not; a 0 is the warning.
// From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/in-deck.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { engine } from "../engine.tsx";
import { inDeck } from "../in-deck.ts";
import client from "../index.tsx";
import type { BeastState, Shape } from "../shape.tsx";
import { FRAME } from "../shape.tsx";
import { script } from "./scripted.ts";

const frames = script(null).frames;
const saved = (id: string): GameState => structuredClone(frames.find((f) => f.id === id)!.save) as GameState;
const SHOP = frames.find((f) => (f.save as GameState | undefined)?.screen.screen === "fence")!.id;

type Put = KindKey | readonly [KindKey, 1];
const cardOf = (p: Put) => (typeof p === "string" ? { card: kindId(p), tier: 0 } : { card: kindId(p[0]), tier: 1 });
/** A state with this deck and no other card. */
function holding(s: GameState, deck: readonly Put[]): GameState {
  const cards = s.run.deck as unknown as Record<number, object>, plain = Object.values(cards)[0]!;
  for (const uid of Object.keys(cards)) delete cards[Number(uid)];
  deck.forEach((p, i) => (cards[500 + i] = { ...plain, uid: 500 + i, ...cardOf(p) }));
  return s;
}
/** The reward page with these three cards on it, for this deck. */
function reward(options: readonly Put[], deck: readonly Put[]): BeastState {
  const s = holding(saved(FRAME.rewardRaised), deck);
  (s.screen as unknown as { queue: { options: object[] }[] }).queue[0]!.options = options.map(cardOf);
  return s as BeastState;
}
const signOf = (offered: Put, deck: readonly Put[]) => inDeck(engine.observe(reward([offered], deck)), cardOf(offered));

function page(s: GameState, w: number, h: number): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s as Shape["state"]);
  store.settleNow();
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}
/**
 * The signs on a page: what each counts, its number, and whether that is in the colour of less. The number leads, in a card.
 * Regression (2026-12-24): a loudspeaker with a 9 behind it, for nine loud cards of the deck, read as the card's own Loud 9.
 */
const signs = (markup: string): readonly string[] =>
  [...markup.matchAll(/data-in-deck="(\w+)" data-n="(\d+)"[^>]*><span data-count-card=""[^>]*>(<span.*?>)\2<\/span><\/span><span[^>]*><svg/g)].map(([, glyph, n, rest]) => `${glyph} ${n}${rest!.includes('data-by="less"') ? " less" : ""}`);

const DECK: readonly Put[] = ["surprise", "surprise", "put_up_bars", "duck", "night_terrors", "night_terrors", "cold_spot", "steel_bars"];
const SIZES = [["a desk", 1728, 934], ["a phone", 750, 340]] as const;

describe("the sign of an offered card", () => {
  it("says what the card counts, how many cards give it, and which", () => {
    // As asked, 2026-12-24, in these words.
    expect(signOf("contagious", DECK)?.line).toBe("It counts Chills. 3 of your cards give them: Night Terrors ×2, Cold Spot");
    expect(signOf("go_viral", DECK)).toEqual({ glyph: "hype", n: 0, line: "It counts Hype. None of your cards gives it." });
    expect(signOf("bargain_bin", [...DECK, "clear_shelves"])).toMatchObject({ glyph: "exhausted", n: 1 });
  });

  it.each(SIZES)("stands on a reward's cards and the Shop's, a 0 in the colour of less, on %s", (_, w, h) => {
    expect(signs(page(reward(["contagious", "go_viral", "peekaboo"], DECK), w, h))).toEqual(["creeped 3", "hype 0 less"]);
    const s = holding(saved(SHOP), DECK), stock = (s.screen as unknown as { stock: Record<string, { with?: object }[]> }).stock;
    for (const x of [...(stock["secondShelf"] ?? []), ...(stock["relics"] ?? [])]) if (x.with !== undefined) x.with = cardOf("go_viral");
    const on = signs(page(s, w, h));
    expect(on.length).toBeGreaterThan(0);
    expect(on).toContain("hype 0 less");
  });

  // Regression (2026-12-24): its words lay over the card's own picture and over the next card's.
  it("says its words clear of every card and trophy offered beside it, on a desk", () => {
    const offered = (s: GameState): readonly string[] => page(s, 1728, 934).split('data-tip-clear="offer"').slice(1);
    const three = offered(reward(["contagious", "go_viral", "wall_of_sound"], DECK));
    expect(three.map((x) => x.includes("data-in-deck"))).toEqual([true, true, true]);
    const wares = offered(holding(saved(SHOP), DECK)), trays = page(holding(saved(SHOP), DECK), 1728, 934).match(/data-tray="/g)!.length;
    expect(wares.length).toBeGreaterThan(trays);
    expect(wares.every((x) => /data-moved="(card|trophy)"/.test(x))).toBe(true);
    // A finger's words on a phone keep their places.
    for (const s of [reward(["contagious"], DECK), holding(saved(SHOP), DECK)]) expect(page(s, 750, 340)).not.toContain('data-tip-clear="offer"');
  });
});

