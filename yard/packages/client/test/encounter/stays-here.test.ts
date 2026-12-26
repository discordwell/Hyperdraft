// What the discard pile says of a card played once a turn: with the draw pile empty and only such cards here, a card that
// says it draws draws nothing, and nothing on the page said why (2026-12-23).

import { beforeAll, describe, expect, it } from "vitest";
import type { CardView } from "@yard/core";
import { noir } from "@yard/content-noir";
import { staysHere } from "../../src/encounter/Piles.tsx";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { shown } from "../shared/stands.ts";
import { assets, render } from "./helpers.ts";

beforeAll(assets);

const lying = (...cards: readonly (readonly [string, boolean])[]) => staysHere(noir.content, cards.map(([card, upgraded]) => ({ card, upgraded })) as unknown as readonly CardView[]);

describe("the discard pile's words", () => {
  it("say that a card played once a turn stays, while one lies there", () => expect(lying(["duck", false], ["case_file", true])).toMatch(/Once a turn stays here until your turn ends/));

  it("are on the page, over the pile", () => {
    const state = firstTurnState(noir, "night_court", { cards: Array<string>(12).fill("case_file") });
    if (state.screen.screen !== "encounter") throw new Error("no fight");
    const { piles } = state.screen.enc;
    for (const c of Object.values(state.run.deck)) (c as { tier: number }).tier = 1;
    expect(render(shown(structuredClone(state)).store)).not.toContain("Once a turn stays here");
    piles.discard.push(piles.unseen.pop()!);
    expect(render(shown(state).store)).toContain("Once a turn stays here");
  });
});
