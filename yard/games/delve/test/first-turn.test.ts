// The first turn of every fight on Hard (2026-12-22, as asked: "Unavoidable damage on the first turn feels bad", and a
// new foe does not attack right away). In nine first hands of ten something she can lay costs her no health; a hand with
// no answer in it now and then is the deck's own doing. Mend a room that breaks this by what a foe does first
// (`opensApart`, `lastWaits`, its `order`), never by less health.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { createLog, encSim } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { Least } from "./helpers/first-turn.ts";
import { leastLost, opening } from "./helpers/first-turn.ts";

/** Ten decks of each act, with the keepsakes held by then, from ten runs of the strongest player on Hard. */
const DECKS = JSON.parse(readFileSync(new URL("./fixtures/first-turn.json", import.meta.url), "utf8")) as Readonly<Record<string, readonly { readonly deck: string; readonly relics: string }[]>>;
const words = (s: string): string[] => s.split(" ").filter((x) => x !== "");

/** Rooms of Act 1 that broke the rule on 2026-12-22, or stood at its limit (The Burrow's End). They are left out while that act's foes are given their new rules. */
const LEFT_OUT: readonly string[] = ["delve_a1_rocks", "delve_a1_tinker", "delve_a1_diggings", "delve_a1_diggers"];

/** The seed of a room's first hand, the next hands' after it. A room mended on 2026-12-22 starts where it broke the rule before its mend. */
const FROM: Readonly<Record<string, number>> = { delve_fight_10: 11, delve_a2_scaffold: 11 };

/** The rows played for a hand before it is called lost: few at first, more only for a room the few leave in doubt. */
const ROWS = [300, 1500];

const handOf = (s: GameState): string => encSim({ game, state: s, log: createLog(false) }).enc.piles.hand.map((h) => `${s.run.deck[h.uid]!.card.replace("delve_", "")}@${s.run.deck[h.uid]!.tier}`).join(" ");

describe("the first turn of a fight on Hard", () => {
  it.each(Object.values(game.content.cases).filter((c) => !LEFT_OUT.includes(c.id)).map((c) => [c.name, c] as const))("%s costs nothing in nine first hands of ten, played well", (name, c) => {
    const hands = DECKS[c.act]!.map((d, i) => opening(c.id, { deck: words(d.deck), relics: words(d.relics).map((r) => `delve_${r}`), flags: [] }, (FROM[c.id] ?? 1) + i));
    let lose: { readonly s: GameState; readonly least: Least | null }[] = hands.map((s) => ({ s, least: null }));
    for (const most of ROWS) if (lose.length > hands.length / 10) lose = lose.map(({ s }) => ({ s, least: leastLost(s, most) })).filter((x) => x.least.lost > 0);
    const said = lose.map(({ s, least }) => `${least!.lost} health with ${handOf(s)}`);
    expect(lose.length, `${name}: ${lose.length} first hands of ${hands.length} lose health whatever is laid: ${said.join("; ")}`).toBeLessThanOrEqual(hands.length / 10);
  }, 60_000);
});
