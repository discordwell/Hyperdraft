// The page a new game answers in its own way (harness/run/own.ts): the starter's is open in every row, and a row counts as
// answered once the game has written in it.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ownOf, worldOf } from "../run/own.ts";

const page = readFileSync(new URL("../starter/own.md", import.meta.url), "utf8");

describe("a game's own answers", () => {
  it("are all open in the starter's page", () => {
    const o = ownOf(page);
    expect([o.tension, o.only, o.leaves]).toEqual([null, null, null]);
    expect(worldOf(page)).toBeNull();
    expect(o.open).toHaveLength(o.rows);
    expect(o.rows).toBeGreaterThan(6);
  });

  it("are read from what the game writes: its tension, and the last cell of a row", () => {
    const o = ownOf(page.replace(/(a player would say:\*\*\n)/, "$1\nEvery gun I grow is one more thing they can shoot off.\n").replace("| a Rest, 30% | |", "| a Rest, 30% | she heals as she eats what she beat |"));
    expect(o.tension).toBe("Every gun I grow is one more thing they can shoot off.");
    const two = ownOf("**What only this game does:** its boss is the house,\nand it counts in teeth.\n\n**What it leaves to others:**\n\nA row of three cards.\n");
    expect([two.only, two.leaves]).toEqual(["its boss is the house, and it counts in teeth.", "A row of three cards."]);
    expect(o.open).toHaveLength(o.rows - 1);
    expect(o.open).not.toContain("How you get it back");
  });

  it("are read from a table that has dropped the starter's column", () => {
    const o = ownOf("| | Here |\n|---|---|\n| What greed does | it wakes what sleeps |\n| How you get it back | |\n");
    expect([o.rows, o.open]).toEqual([2, ["How you get it back"]]);
  });
});
