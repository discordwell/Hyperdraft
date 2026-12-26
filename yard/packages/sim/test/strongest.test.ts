// The strongest player of each game, by players/strongest.json: a thing is laid on it only where a trial says that this
// very player won more by it.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { testDir } from "../../tmp/src/test.ts";
import { parseFlags } from "../src/cli.ts";
import { nameOf } from "../src/kit-runner.ts";
import { boldOf } from "../src/road.ts";
import { readRouteNumbers } from "../src/route-price.ts";
import type { Strongest, Tried } from "../src/strongest.ts";
import { draftTakenUp, flagsTakenUp, measuredAs, routeTakenUp, wholeOf, wonMore } from "../src/strongest.ts";

const YARD = join(import.meta.dirname, "../../..");
const read = (file: string): string => readFileSync(join(YARD, "packages/sim/players", file), "utf8");

/** A checkout that knows one game, "toy", and its strongest player. */
function yardOf(its: Pick<Strongest, "player" | "tried">): string {
  const yard = testDir("yard-strongest-");
  mkdirSync(join(yard, "packages/sim/players"), { recursive: true });
  writeFileSync(join(yard, "packages/sim/players/strongest.json"), JSON.stringify({ games: { toy: { build: "abc", wins: { won: 34, of: 60 }, ...its } } }));
  return yard;
}

// 23 December 2026, Delve!: a trial was written down on another name than the player's, and what it won was laid on nobody.
it("each game's trials are of the player it has now, and the numbers they were won by are kept", () => {
  for (const [id, s] of Object.entries((JSON.parse(read("strongest.json")) as { games: Record<string, Strongest> }).games)) {
    const [flags, tried] = [flagsTakenUp(YARD, id), s.tried ?? []];
    expect(() => parseFlags(["--game", "stub-map", ...flags])).not.toThrow();
    if (flags.length > 0) {
      expect(tried.some((t) => `${t.on} ${t.laid}` === `strongest ${s.flags}` && wonMore(t)), id).toBe(true);
      expect(tried.filter((t) => t.on === "strongest" && /^--(draft |route bold)/.test(t.laid) && wonMore(t)), id).toEqual([]);
    }
    const whole = wholeOf(YARD, id);
    // A trial can lay several things at once ("--ahead 4,4,600 --turned always buy relic:"), and one in another's place ("--draft plans" where it drafted by trials).
    const things = (laid: string): string[] => laid.split(/ (?=--)/);
    const without = (name: string, laid: string): string => things(name).filter((x) => !things(laid).some((y) => x.split(" ")[0] === y.split(" ")[0])).join(" ");
    const wonAs = (t: Tried, name: string): boolean => wonMore(t) && name !== t.on && things(t.laid).every((x) => things(name).includes(x)) && without(name, t.laid) === without(t.on, t.laid);
    if (whole !== null) expect(tried.some((t) => wonAs(t, nameOf(whole))), `${id}: the whole player never won more than itself with less, or with another in its place`).toBe(true);
    for (const t of tried) {
      if (t.numbers !== undefined) expect(readRouteNumbers(read(t.numbers)).game).toBe(id);
      else if (t.laid.startsWith("--route ") && boldOf(t.laid.slice("--route ".length)) === null) expect(wonMore(t), `${id}: ${t.laid} won, and its numbers are not kept`).toBe(false);
    }
  }
});

// 23 December 2026, Last Train: beside a person's run stood nobody, for by its bare name no player there ended a run.
it("a player set beside a person's run is played as it was measured on that game", () => {
  const yard = yardOf({ player: "strongest --bot t2" });
  expect(["strongest", "habits", "expert"].map((n) => measuredAs(yard, "toy", n))).toEqual(["strongest --bot t2", "habits --bot t2", "expert"]);
  expect(measuredAs(yard, "another", "strongest")).toBe("strongest");
});

it("a road or a draft is laid on the player that won more by it, on that game, and on no other nor by an unsure trial", () => {
  const won: Tried = { laid: "--draft trials", on: "strongest --bot t2", build: "abc", pairs: 60, own: 21, with: 34, points: 21.7, interval: [8.4, 34.9], p: 0.004 };
  const priced: Tried = { ...won, laid: "--route priced-rests", numbers: "route/toy.json" };
  const unsure = { points: 8, interval: [-5, 21] as const, p: 0.3 };
  const laid = (tried: readonly Tried[], { player = "strongest --bot t2", game = "toy", build = "abc" } = {}) => {
    const yard = yardOf({ player: "strongest", tried });
    return [draftTakenUp(yard, game, player), routeTakenUp(yard, game, { player, build })?.name ?? null];
  };
  expect(laid([won, priced])).toEqual(["trials", "priced-rests"]);
  // A draft goes for every build, until a later trial says otherwise; a road's prices for the one they were found on.
  expect(laid([won, priced], { build: "next" })).toEqual(["trials", null]);
  for (const nobody of [laid([won, priced], { player: "strongest" }), laid([won, priced], { game: "another" }), laid([won, { ...won, ...unsure }, { ...priced, ...unsure }])]) expect(nobody).toEqual([null, null]);
});
