// What a thing says of itself where it is pointed at. All met by players, December 2026.

import { createElement } from "react";
import { expect, it } from "vitest";
import type { Observation } from "../../../../packages/core/src/index.ts";
import { jarCards } from "../../content/potions.ts";
import { engine } from "../engine.tsx";
import { DRAWN, MOVES } from "../glyphs.tsx";
import { cardFace, underRelics } from "../pack.tsx";
import { useMeanings } from "../pages/meaning.tsx";
import { encounterOf } from "../table.tsx";
import { Tags, tagRows } from "../tags.tsx";
import { withoutThem } from "../without.ts";
import { fight, inStore, openStore } from "./page.tsx";

// With the Wallfish's Tongue the deck's Plate said "Gain 0 Shell" and nothing said why (23).
it("a card of hers names the relic that changes it, and has what is printed on it", () => {
  const plate = cardFace("plate")!, { face, printed, by } = underRelics(plate, ["wedge", "rasp"]);
  expect([printed, by.length, underRelics(plate, ["wedge"]).by]).toEqual([plate.text, 1, []]);
  expect(face.text).not.toBe(plate.text);
});

// With fourteen relics she read "10 hits" and could not tell whose doing it was (24).
it("a card pointed at in a fight says what it would say without each of the relics that change it, as it then does", async () => {
  const cards = "four crusher plate cut brace", texts = (relics: readonly string[]) => new Map(encounterOf(engine.observe(fight("a1_watchman", { cards, relics })))!.hand.map((c) => [c.card as string, c.text]));
  const RELICS = ["trap", "sledge", "stone"], o = engine.observe(fight("a1_watchman", { cards, relics: RELICS })) as Observation, all = await withoutThem(o, async () => {}), now = texts(RELICS), bare = texts(["stone"]);
  const changed = encounterOf(o)!.hand.filter((c) => all!.has(c.uid as number));
  expect(changed.map((c) => c.card as string).sort()).toEqual([...now.keys()].filter((card) => now.get(card) !== bare.get(card)).sort());
  expect(changed.length).toBeGreaterThan(1);
  const plain = (text: string): string => text.replaceAll("\u00a0", " ").replace(/ Costs \d\.$/, "");
  for (const c of changed) expect(plain(all!.get(c.uid as number)!.says)).toBe(plain(bare.get(c.card as string)!));
});

const Means = (props: { readonly of: string }) => useMeanings(props.of)?.node ?? null;
// The jar that takes a foe's Shell off explained hers (23); "Moult." explained nothing (24).
it("the meanings under a thing's words are of what they say: a foe's Shell is not hers", () => {
  const said = (of: string): string => inStore(openStore(), createElement(Means, { of })), jar = /"([^"]*Shell off a foe[^"]*)"/.exec(JSON.stringify(jarCards))![1]!;
  expect([jar, "Gain 4 Shell.", `${jar} Gain 4 Shell.`].map((of) => said(of).includes("your Shell"))).toEqual([false, true, true]);
  expect(said("Moult.")).not.toBe("");
});

// It opened the whole of the rules over the fight: the shell takes a thing's page from `data-thing` (23).
it("a press on the tag of a card in play says what the card does, and leads to no page", () => {
  for (const phone of [true, false]) {
    const row = inStore(openStore(), createElement(Tags, { rows: tagRows([{ uid: 1, id: "cuff", title: "A Slap in Passing", upgraded: false, text: "Deal 1 damage.", glyph: null } as never], 900, phone, (text, px) => text.length * px * 0.5), most: null, fired: null, phone, style: {} }));
    expect(row).toContain('data-tip-line="Deal 1 damage."');
    expect(row).not.toContain("data-thing");
  }
});

// The sign over Perkin Loy as he gets up to go was the card's "Gone once played": two signs had one name, and the last one read was drawn (28).
it("no move of a foe has the name of another sign", () => {
  expect(Object.keys(MOVES).filter((name) => name in DRAWN)).toEqual([]);
});
