// The strongest player of each game, as players/strongest.json says it: a thing is taken up only where it was measured to
// win more, by the player and on the build it was measured on, and a route's numbers are that game's.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { testDir } from "../../tmp/src/test.ts";
import { parseFlags } from "../src/cli.ts";
import { boldOf } from "../src/road.ts";
import { readRouteNumbers } from "../src/route-price.ts";
import type { Strongest, Tried } from "../src/strongest.ts";
import { draftTakenUp, flagsTakenUp, measuredAs, routeTakenUp, strongestOf, wonMore } from "../src/strongest.ts";

const YARD = join(import.meta.dirname, "../../..");
const all = Object.entries((JSON.parse(readFileSync(join(YARD, "packages/sim/players/strongest.json"), "utf8")) as { games: Record<string, Strongest> }).games);

describe("the strongest players", () => {
  // Stays: Delve!: a trial was laid on nobody, 23 December 2026.
  it.each(all)("%s: takes up only what won more, laid on the very player it is laid on now", (id, s) => {
    expect(s.wins.won).toBeLessThanOrEqual(s.wins.of);
    const flags = flagsTakenUp(YARD, id);
    // The player with its flags is one that won a trial, however the trial shared them between the player and what was laid on it.
    if (flags.length > 0) expect(s.tried!.filter((t) => `${t.on} ${t.laid}` === `strongest ${s.flags}` && wonMore(t)), `${s.flags} was measured to win more`).not.toEqual([]);
    // Nor does the player whom these flags are laid on go by the bare name: a draft or a road written down on that is laid on nobody (Delve!'s, 2026-12-23).
    if (flags.length > 0) expect((s.tried ?? []).filter((t) => t.on === "strongest" && /^--(draft |route bold)/.test(t.laid) && wonMore(t))).toEqual([]);
    // The game may be hosted from a branch of its own and not be in this tree, so its flags are read for another.
    expect(() => parseFlags(["--game", "stub-map", ...flags])).not.toThrow();
    for (const t of s.tried ?? []) {
      if (t.numbers !== undefined) expect(readRouteNumbers(readFileSync(join(YARD, "packages/sim/players", t.numbers), "utf8"))).toMatchObject({ game: id, difficulty: "hard" });
      else if (t.laid.startsWith("--route ") && boldOf(t.laid.slice("--route ".length)) === null) expect(wonMore(t), `${t.laid} on ${t.build} won more: its numbers are kept, or nobody can play by it`).toBe(false);
    }
  });

  // Stays: Last Train: nobody stood beside a person's run, 23 December 2026.
  it("play a game as they were measured on it, where the bare name would not", () => {
    // Last Train, 2026-12-23: by the bare names neither ended a run, so no person's run there had anybody beside it.
    expect(["strongest", "habits", "expert", "--bot greedy"].map((n) => measuredAs(YARD, "last-train", n))).toEqual(["strongest --bot t2 --max-steps 5000", "habits --bot t2 --max-steps 5000", "expert", "--bot greedy"]);
    // Flags that are taken up are laid on by the command, once.
    expect(["only-skating", "delve", "no-such-game"].map((g) => measuredAs(YARD, g, "strongest"))).toEqual(["strongest", "strongest", "strongest"]);
  });

  it("drafts by trials on every build of a game where that very player won more by it, until a later trial says otherwise", () => {
    const yard = testDir("yard-strongest-");
    const won: Tried = { laid: "--draft trials", on: "strongest --bot t2", build: "abc", pairs: 60, own: 21, with: 34, points: 21.7, interval: [8.4, 34.9], p: 0.004 };
    const at = (tried: readonly Tried[], player = "strongest --bot t2", game = "toy") => {
      mkdirSync(join(yard, "packages/sim/players"), { recursive: true });
      writeFileSync(join(yard, "packages/sim/players/strongest.json"), JSON.stringify({ games: { toy: { player: "strongest", build: "abc", wins: { won: 34, of: 60 }, tried } } }));
      return draftTakenUp(yard, game, player);
    };
    const lost: Tried = { ...won, build: "next", with: 20, points: -1.7, interval: [-15, 11.6], p: 1 };
    expect(at([won])).toBe("trials");
    expect(at([lost, won])).toBe("trials");
    expect([at([won, lost]), at([lost]), at([won], "strongest"), at([won], "strongest --bot t2", "another"), at([{ ...won, laid: "--boss-c3 4,6,4" }])]).toEqual(Array(5).fill(null));
  });

  it("takes up nothing in a game nobody measured", () => {
    expect(strongestOf(YARD, "stub-map")).toBeNull();
    for (const yard of [YARD, join(YARD, "no-such")]) {
      expect(flagsTakenUp(yard, "stub-map")).toEqual([]);
      expect(routeTakenUp(yard, "stub-map", { player: "strongest", build: "abc" })).toBeNull();
      expect(draftTakenUp(yard, "stub-map", "strongest")).toBeNull();
    }
  });

  it("goes by the bold road on every build of a game where that very player won more by it, until a later trial says otherwise; a route priced on the build goes first", () => {
    const yard = testDir("yard-strongest-");
    const won: Tried = { laid: "--route bold", on: "strongest --bot t2", build: "abc", pairs: 30, own: 20, with: 28, points: 26.7, interval: [6.1, 47.2], p: 0.039 };
    const at = (tried: readonly Tried[], player = "strongest --bot t2") => {
      mkdirSync(join(yard, "packages/sim/players"), { recursive: true });
      writeFileSync(join(yard, "packages/sim/players/strongest.json"), JSON.stringify({ games: { toy: { player: "strongest", build: "abc", wins: { won: 28, of: 30 }, tried } } }));
      return routeTakenUp(yard, "toy", { player, build: "next" });
    };
    const lost: Tried = { ...won, build: "later", with: 21, points: 3.3, interval: [-15, 21.6], p: 1 };
    expect(at([won])).toEqual({ name: "bold" });
    expect(at([lost, { ...won, laid: "--route bold:0.5,0.4" }])).toEqual({ name: "bold:0.5,0.4" });
    expect(at([won, { ...won, laid: "--route priced-rests", build: "next", numbers: "route/toy.json" }])).toMatchObject({ name: "priced-rests" });
    expect([at([won, lost]), at([won], "strongest"), at([{ ...won, laid: "--ahead 4,4,600" }])]).toEqual([null, null, null]);
  });

  // Stays: a thing measured on one player and build is not laid on another, 22 December 2026.
  it("goes by a route on the build where that player won more by it, and on no other build, by no other player, by no unsure trial", () => {
    const yard = testDir("yard-strongest-");
    const won: Tried = { laid: "--route priced-rests", on: "strongest --bot t2", build: "abc", pairs: 40, own: 22, with: 32, points: 25, interval: [9.7, 40.3], p: 0.006, numbers: "route/toy.json" };
    const tried: Tried[] = [won, { ...won, build: "unsure", interval: [0.2, 35.5], p: 0.125 }, { ...won, build: "worse", points: -16.7, interval: [-27.3, -6.1] }, { ...won, build: "flags", laid: "--boss-c3 4,6,4" }];
    mkdirSync(join(yard, "packages/sim/players"), { recursive: true });
    writeFileSync(join(yard, "packages/sim/players/strongest.json"), JSON.stringify({ games: { toy: { player: "strongest", build: "abc", wins: { won: 32, of: 40 }, tried } } }));
    const at = (player: string, build: string, game = "toy") => routeTakenUp(yard, game, { player, build });
    expect(at("strongest --bot t2", "abc")).toEqual({ name: "priced-rests", numbers: join(yard, "packages/sim/players/route/toy.json") });
    expect([at("strongest", "abc"), at("strongest --bot t2", "abc", "another"), ...["next", "unsure", "worse", "flags"].map((b) => at("strongest --bot t2", b))]).toEqual(Array(6).fill(null));
    expect(flagsTakenUp(yard, "toy")).toEqual([]);
  });
});
