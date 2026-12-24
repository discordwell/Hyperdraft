// The meanings under a thing's words are of what its words say. The jar that takes a foe's Shell off explained hers: "What
// is left of your Shell stays on from turn to turn" (a player, 2026-12-23).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { jarCards } from "../../content/potions.ts";
import client from "../index.tsx";
import { useMeanings } from "../pages/meaning.tsx";

const Means = (props: { readonly of: string }) => useMeanings(props.of)?.node ?? null;
const said = (of: string): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: { game: client } as unknown as Store<GameShape> }, createElement(Means, { of })));

it("a foe's Shell is not explained as hers", () => {
  const jar = /"([^"]*Shell off a foe[^"]*)"/.exec(JSON.stringify(jarCards))![1]!;
  expect(said(jar)).toContain("Cracked");
  expect(said(jar)).not.toContain("your Shell");
  expect(said("Every foe wears 6 Shell at the start of your next fight.")).toBe("");
});

it("hers is, beside a foe's as well", () => {
  expect(said("Gain 4 Shell.")).toContain("your Shell");
  expect(said("Take all the Shell off a foe. Gain 4 Shell.")).toContain("your Shell");
});

it("a card that begins with the game's own name says what that is", () => {
  // The shell leaves a game's title out of the words it explains, and this one is a rule's name: "Moult." explained nothing (2026-12-24).
  expect(said("Moult.")).toContain("Shed all your Shell");
});
