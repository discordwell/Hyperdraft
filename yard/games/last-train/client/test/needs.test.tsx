// The sign on an offered card for what it works with (needs.tsx): where it stands, lit or dark, what it says, and that no
// card stands anywhere else with one. Which card is on which side: test/needs.test.ts.

import { describe, expect, it } from "vitest";
import type { LtState, Shape } from "../shape.tsx";
import type { CardKey } from "../../content/keys.ts";
import { card } from "../../content/keys.ts";
import type { NeedSign } from "../../mechanics/train/needs.ts";
import { needWords } from "../needs.tsx";
import { sentencesIn, wordsIn } from "./signs.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { attr, drawnAt, frameOf, tagsWith } from "./page-at.tsx";

const SIZES = [["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const;

type Named = { card: unknown };
/** What of a run at the two pages this file changes. */
type Draft = { readonly run: { deck: Record<number, Named & { uid: number; tier: number }>; nextCardUid: number }; readonly screen: { readonly queue?: readonly { options: (Named | { offer: Named })[] }[]; readonly stock?: { cards: (Named | { offer: Named })[] } } };
/** The frame with a deck of these cards and a Headbutt, and these offered in place of its own. */
function offering(id: "reward" | "shop", offered: readonly CardKey[], held: readonly CardKey[]): LtState {
  const s = structuredClone(frameOf(id).save!);
  const { run, screen } = s.inner as unknown as Draft;
  const first = Object.values(run.deck)[0]!;
  run.deck = Object.fromEntries((["headbutt", ...held] as const).map((k, i) => [i + 1, { ...first, uid: i + 1, card: card(k), tier: 0 }]));
  run.nextCardUid = held.length + 2;
  const lies = screen.stock?.cards ?? screen.queue![0]!.options;
  offered.forEach((k, i) => (("offer" in lies[i]! ? lies[i]!.offer : lies[i]!).card = card(k)));
  lies.splice(offered.length);
  return s;
}
/** The signs a page draws: what for, lit or not, and what each says. */
function signs(id: "reward" | "shop", form: "desk" | "phone", size: { readonly w: number; readonly h: number }, save: LtState): readonly string[] {
  const { markup } = drawnAt(id, size, form, form === "phone" ? "touch" : "mouse", (store: Store<Shape>) => (store.loadFixture(save), store.settleNow()));
  return tagsWith(markup, { "data-need": null }).map((t) => `${attr(t, "data-need")} ${attr(t, "data-lit")}: ${attr(t, "data-tip")}. ${attr(t, "data-tip-line")}`);
}

describe("an offered card's sign", () => {
  it.each(SIZES)("is lit where her deck has the other side and dark where it has not, after a fight and in the shop: %s", (form, size) => {
    // Mabel, who brings a cow each fight, rides with her in the shop's run.
    for (const [id, bring] of [["reward", "Cowhand and Stock Pen"], ["shop", "Cowhand, Stock Pen and Mabel"]] as const)
      expect(signs(id, form, size, offering(id, ["stampede", "steam_hammer", "full_freight"], ["cowhand", "stock_pen"])), id).toEqual([`cows yes: Cows. ${bring} bring them.`, "heat no: Heat. Nothing in your deck generates any."]);
  });

  // Regression (a player's look, 2026-12-24): the shop's cards rose 18 px under the mouse, so one that went to the middle of a
  // sign, 32 px high, ended below it, and what opened was the price and not the sign's sentence. A card's bold words are
  // about 20 px high and were lost at the 10 px of a reward too: a quarter of a sign holds both.
  it("is still under a mouse that went to it when the card has risen", () => {
    for (const id of ["reward", "shop"] as const) {
      const save = offering(id, ["stampede", "steam_hammer", "full_freight"], ["cowhand"]);
      const { markup } = drawnAt(id, { w: 1728, h: 934 }, "desk", "mouse", (store: Store<Shape>) => (store.loadFixture(save), store.settleNow()));
      const px = (tag: string, name: string): number => Math.abs(Number(new RegExp(`${name}:(-?[\\d.]+)px`).exec(attr(tag, "style") ?? "")?.[1]));
      const high = tagsWith(markup, { "data-need": null }).map((t) => px(t, "height"));
      const rises = tagsWith(markup, { "data-forward": null }).map((t) => px(t, "--rises"));
      expect([high.length, rises.length >= 3], id).toEqual([2, true]);
      expect(Math.max(...rises), id).toBeLessThan(Math.min(...high) / 4);
    }
  });

  it("leaves a finger's tap to the card and is read by a hold", () => {
    const save = offering("reward", ["stampede", "steam_hammer", "full_freight"], ["cowhand"]);
    const { markup } = drawnAt("reward", { w: 844, h: 390 }, "phone", "touch", (store: Store<Shape>) => (store.loadFixture(save), store.settleNow()));
    expect(tagsWith(markup, { "data-need": null }).map((t) => attr(t, "data-tip-acts"))).toEqual(["true", "true"]);
  });

  it("is on no card of her deck, and none in her hand", () => {
    for (const id of ["fight-deck", "fight-played"]) expect(tagsWith(drawnAt(id, { w: 1728, h: 934 }, "desk").markup, { "data-need": null }), id).toEqual([]);
  });

  it("says it in at most two sentences and 26 words, however many cards there are", () => {
    const many = ["Shake the Grate", "Handful of Coal", "The Devil's Own Coal", "Coal Shovel", "Hot Box", "Bellows"];
    const all: readonly NeedSign[] = (["heat", "cows", "draws", "flags"] as const).flatMap((need): NeedSign[] => [
      { need, lit: true, makes: many, uses: many.slice(1) },
      { need, lit: true, makes: many, uses: many },
      { need, lit: true, makes: [], uses: many },
      { need, lit: false, lacks: "makes" },
      { need, lit: false, lacks: "uses" },
      { need, lit: false, lacks: "spends" },
    ]);
    for (const { line } of all.map(needWords)) expect([sentencesIn(line) <= 2, wordsIn(line) <= 26], line).toEqual([true, true]);
    expect(needWords({ need: "heat", lit: true, makes: ["Coal Shovel"], uses: ["Steam Hammer", "Meltdown", "Slow Roast"] }).line).toBe("Coal Shovel generates it. Steam Hammer, Meltdown and Slow Roast use it.");
    expect(needWords({ need: "draws", lit: true, makes: ["Milk Run"], uses: ["Milk Run"] }).line).toBe("Milk Run draws and uses them.");
    expect(needWords(all[2]!).line).toBe("Shake the Grate, Handful of Coal, The Devil's Own Coal and 3 more use it.");
  });
});
