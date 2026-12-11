// `content.dud-census` (ledger LN79, LN81, LN85, LN86, LN88; harness unit HS-B): no card offered pays less than its
// place. It passes a sound census, a weak card that feeds the run, and a card whose pay changes sign between the
// players (listed, for the stage to explain); it fails its plants, a card that pays nothing and a card a rule deals
// first, each with the theory of why and a fix that keeps the card and the round; and it fails a result that is
// missing, of other content, or that left an offered card unread.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Ctx, Game, Verdict } from "../checks/types.ts";
import census from "../checks/content/dud-census.check.ts";
import dudCard from "../plants/content/dud-card.plant.ts";
import dealtFirst from "../plants/content/dealt-first-dud.plant.ts";
import { plantLab, soundCensus } from "../plants/content/census-base.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

const game = scaffold as unknown as Game;
const root = mkdtempSync(join(tmpdir(), "yard-census-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
// A planted context: the check reads the result where the plant wrote it and never makes one.
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 1, plant: "test" };
const codes = (v: Verdict) => (v.faults ?? []).map((f) => f.code).sort();
const first = async (): Promise<string> => (await import("../../packages/discover/src/index.ts")).rewardPool(game)[0]!;

describe("content.dud-census", () => {
  it("passes a sound census and prints the price of a place", async () => {
    const v = await census.run(game, plantLab(ctx, "sound", "census", await soundCensus(game, "stub")));
    expect(codes(v)).toEqual([]);
    expect(v.state).toBe("pass");
    expect(v.examined).toBe(3);
    expect(v.evidence).toMatch(/a place costs \+0\.50 \[\+0\.50, \+0\.50\] fights a run/);
  });

  it("fails an offered card that pays nothing for its place, with why and a fix that keeps it", async () => {
    const made = await dudCard.make(game, ctx);
    const v = await census.run(made.game, made.ctx);
    expect(codes(v)).toEqual(["content.dud-card"]);
    const f = v.faults![0]!;
    expect(f.path).toBe(await first());
    expect(f.message).toMatch(/takes a place and pays little or nothing for it: .* -0\.35 \[-0\.35, -0\.35\] fights a run against a card that is never played/);
    expect(f.message).toMatch(/Why, as measured: it is in the first hand in 25% of fights, about what an even deal gives \(25%\); it adds .* damage a turn up to turn 3/);
    expect(f.fix).toMatch(/Keep the card and the round: never drop it or redo the round for it/);
  });

  it("fails a card a rule deals first, naming the rule as the cause, and the rule", async () => {
    const made = await dealtFirst.make(game, ctx);
    const v = await census.run(made.game, made.ctx);
    expect(codes(v)).toEqual(["content.dud-card", "content.first-hand-rule"]);
    const dud = v.faults!.find((f) => f.code === "content.dud-card")!;
    expect(dud.message).toMatch(/a rule deals it into the first hand in 90% of fights where an even deal gives 25%; dealt as any other card it pays \+1\.00/);
    const rule = v.faults!.find((f) => f.code === "content.first-hand-rule")!;
    expect(rule.message).toMatch(/dealt first against dealt as any other card -1\.10 \[-1\.10, -1\.10\]/);
    expect(rule.fix).toMatch(/the rule names the cards it deals first and leaves .* out/);
    expect(dud.fix).toMatch(/retune .* from its cause \(LN85\): the first hand is what it costs: dealt as any other card it pays \+1\.00 .*, so the rule that deals it first leaves it out/);
  });

  it("passes a card weak in a fight that feeds the run (LN81): more raises by the act's end, its gold spent", async () => {
    const c = await first();
    const r = await soundCensus(game, "stub", (x) => (x === c ? { pay: -0.2, raises: 5 } : null));
    const v = await census.run(game, plantLab(ctx, "feeds", "census", r));
    expect(codes(v)).toEqual([]);
    expect(v.evidence).toMatch(/feeds the run \(LN81\): its pay -0\.20 .* at act 1's end \+3\.00/);
  });

  it("fails a card whose runs end the act with more raises but fewer fights won: the deck did not end the act stronger", async () => {
    const c = await first();
    const r = await soundCensus(game, "stub", (x) => (x === c ? { pay: -0.2, raises: 5, actFights: 3 } : null));
    const v = await census.run(game, plantLab(ctx, "raises-but-dies", "census", r));
    expect(codes(v)).toEqual(["content.dud-card"]);
  });

  it("passes a card that pays nothing in the starter and pays in its route's deck (LN79: a dud lowers every deck it is meant for)", async () => {
    const c = await first();
    const r = await soundCensus(game, "stub", (x) => (x === c ? { pay: -0.3, route: 1.2 } : null));
    const v = await census.run(game, plantLab(ctx, "partners", "census", r));
    expect(codes(v)).toEqual([]);
    expect(v.evidence).toMatch(/pays only beside its partners \(LN79\): -0\.30 .* in the starter, \+1\.20 .* in the deck of its route pair/);
  });

  // HS not-built 7 (the first game's census, 2026-12-11): three card-finding cards failed by hundredths in the bare
  // starter, where there is little to find, on a game with no routes measure. LN79: a dud lowers every deck it is meant for.
  it("passes a card that pays nothing in the bare starter and pays in the deck the census's table drafter grows", async () => {
    const c = await first();
    const r = await soundCensus(game, "stub", (x) => (x === c ? { pay: 0.05, grown: 1.1 } : null));
    const v = await census.run(game, plantLab(ctx, "grown", "census", r));
    expect(codes(v)).toEqual([]);
    expect(v.evidence).toMatch(/pays only in a grown deck \(LN79\): \+0\.05 .* in the bare starter, \+1\.10 .* in the deck the census's table drafter grows/);
  });

  it("fails a card that pays in neither the bare starter nor a grown deck, saying both", async () => {
    const c = await first();
    const r = await soundCensus(game, "stub", (x) => (x === c ? { pay: 0.05, grown: -0.4 } : null));
    const v = await census.run(game, plantLab(ctx, "grown-dud", "census", r));
    expect(codes(v)).toEqual(["content.dud-card"]);
    expect(v.faults![0]!.message).toMatch(/\+0\.05 .* fights a run against a card that is never played .*, and -0\.40 .* in the deck the census's table drafter grows through the run/);
  });

  it("passes a card whose score is flat but that wins more runs beyond the noise: runs won are what the owner reads", async () => {
    const c = await first();
    const base = await soundCensus(game, "stub");
    const arms = base.arms.map((a) => {
      if (a.arm.id !== `strongest:card:${c}`) return a;
      const dead = base.arms.find((x) => x.arm.id === "strongest:dead")!;
      // The dead card's scores, each run won.
      return { ...a, runs: dead.runs.map((r) => ({ ...r, result: "won" as const })) };
    });
    const v = await census.run(game, plantLab(ctx, "wins", "census", { ...base, arms }));
    expect(codes(v)).toEqual([]);
  });

  it("names cards that play the same in every run, score for score", async () => {
    const r = await soundCensus(game, "stub", (_x, _p, i) => (i < 2 ? { pay: 0.7 } : null));
    const v = await census.run(game, plantLab(ctx, "alike", "census", r));
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/play the same in every run, score for score: what sets them apart does nothing the runs see/);
  });

  it("lists a card whose pay changes sign between the players, for the stage to explain, and fails nothing for it", async () => {
    const c = await first();
    const r = await soundCensus(game, "stub", (x, p) => (x === c ? { pay: p === "strongest" ? 0.8 : -0.8 } : null));
    const v = await census.run(game, plantLab(ctx, "flips", "census", r));
    expect(v.state).toBe("pass");
    expect(v.entries).toEqual([{ path: c }]);
    expect(v.evidence).toMatch(/the stage explains before any number moves: .* pays \+0\.80 .* for strongest and -0\.80 .* for expert/);
  });

  it("fails a result that is missing, of other content, or that left an offered card unread", async () => {
    const missing = await census.run(game, { ...ctx, runs: join(root, "none") });
    expect(codes(missing)).toEqual(["content.no-census"]);
    const sound = await soundCensus(game, "stub");
    const stale = await census.run(game, plantLab(ctx, "stale", "census", { ...sound, contentHash: "other" }));
    expect(codes(stale)).toEqual(["content.stale-census"]);
    const unread = await census.run(game, plantLab(ctx, "unread", "census", { ...sound, cards: sound.cards.slice(1) }));
    expect(codes(unread)).toEqual(["content.census-unread"]);
  });
});

// Ledger LN90: a measure taken by a player who misses the plain play is not trusted until the play is mended.
describe("a measure by a player that is the cause", () => {
  it("leaves the census untrusted, held and never failed, and the census check lists it", async () => {
    const { plantCause } = await import("../plants/content/player-is-cause.plant.ts");
    const cause = (await import("../checks/content/player-cause.check.ts")).default;
    const made = await dudCard.make(game, ctx);
    plantCause(made.ctx);
    const v = await census.run(made.game, made.ctx);
    expect(v.state).toBe("untrusted");
    expect(codes(v)).toEqual(["content.dud-card"]);
    expect(v.evidence).toMatch(/untrusted: the measuring player is the cause \(a wider search beat the play made/);
    const listed = await cause.run(made.game, made.ctx);
    expect(listed.state).toBe("pass");
    expect(listed.entries).toEqual([{ path: "the starter on Hard, dev seeds 0 to 199" }]);
    // The mend the stage can make, named where every stage that reads it sees it (the HT check, 2026-12-11).
    expect(listed.evidence).toContain("widen its search: the narrowest beam `pnpm sim:cause --beam N` reads trusted goes in yard/games/stub/players/search.json");
  });

  // Regression (HS check, 2026-12-11): nothing made the reading at a stage, so the second game's census was acted on
  // though its player won no run of 200 (and a wider search beat 12.5% of its turns). A gate that reads the game makes it
  // when it is missing or of other content, and reads a fresh one as it stands.
  it("makes the reading at the gate when it is missing or stale, and never when it is fresh or planted", async () => {
    const { readOrMakeTrust, playerCausePath, stampReading } = await import("../checks/content/lab-result.ts");
    const { plantCause } = await import("../plants/content/player-is-cause.plant.ts");
    const { readFileSync, writeFileSync, rmSync: rm } = await import("node:fs");
    const { contentHash } = await import("../../packages/core/src/index.ts");
    const live: Ctx = { ...ctx, plant: null, root: mkdtempSync(join(tmpdir(), "yard-trust-")) };
    const other = mkdtempSync(join(tmpdir(), "yard-trust-"));
    const made: string[] = [];
    const make = async (c: Ctx) => {
      made.push(c.gameId);
      plantCause(c);
      const file = playerCausePath(c);
      writeFileSync(file, JSON.stringify({ ...JSON.parse(readFileSync(file, "utf8")), contentHash: contentHash(game.content) }));
      // As the gate's maker and T5's chunk do: stamped with the engine and the players it was read by.
      await stampReading(file, c.root, c.gameId);
    };
    try {
      expect((await readOrMakeTrust(live, game, make))?.verdict).toBe("player");
      expect(made).toEqual(["stub"]);
      expect((await readOrMakeTrust(live, game, make))?.verdict).toBe("player");
      expect(made).toEqual(["stub"]);
      const file = playerCausePath(live);
      writeFileSync(file, JSON.stringify({ ...JSON.parse(readFileSync(file, "utf8")), contentHash: "0000000000000000" }));
      expect((await readOrMakeTrust(live, game, make))?.stale).toBeUndefined();
      expect(made).toEqual(["stub", "stub"]);
      expect(await readOrMakeTrust({ ...live, plant: "test", root: other }, game, make)).toBeNull();
      expect(made).toEqual(["stub", "stub"]);
    } finally {
      rm(live.root, { recursive: true, force: true });
      rm(other, { recursive: true, force: true });
    }
  });

  // Regression (HS check, 2026-12-11): the reading was taken whatever content it was read on, so one kept after the game
  // changed held every measure untrusted (or trusted) for good. A reading stamped with other content is set aside.
  it("sets aside a reading of other content: the census is judged on its own, and the listing says the reading is stale", async () => {
    const { plantCause } = await import("../plants/content/player-is-cause.plant.ts");
    const { playerCausePath } = await import("../checks/content/lab-result.ts");
    const { readFileSync, writeFileSync } = await import("node:fs");
    const cause = (await import("../checks/content/player-cause.check.ts")).default;
    const made = await dudCard.make(game, ctx);
    plantCause(made.ctx);
    const file = playerCausePath(made.ctx);
    writeFileSync(file, JSON.stringify({ ...JSON.parse(readFileSync(file, "utf8")), contentHash: "0000000000000000" }));
    const v = await census.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect(codes(v)).toEqual(["content.dud-card"]);
    const listed = await cause.run(made.game, made.ctx);
    expect(listed.entries).toEqual([]);
    expect(listed.evidence).toMatch(/not read turn by turn .*: it was read on content 0000000000000000, and the game's is [0-9a-f]+: read it again/);
  });
});

// The HT check (2026-12-11): a result's players were stale only by the sim's code (playerHash), so a measure played by
// another measuring player (the ladder's flags changed: the census's player became the run search) read as the tree's.
describe("a census played by another measuring player", () => {
  it("is stale, naming the player it was played by and the one the tree measures with", async () => {
    const { readLab } = await import("../checks/content/lab-result.ts");
    const { engineHash } = await import("../../packages/discover/src/strength.ts");
    const { playerHash } = await import("../../packages/discover/src/census.ts");
    const { censusPlayers } = await import("../../packages/discover/bin/players.ts");
    const { mkdirSync, writeFileSync } = await import("node:fs");
    const { dirname, resolve } = await import("node:path");
    const YARD = resolve(import.meta.dirname, "../..");
    const runs = mkdtempSync(join(tmpdir(), "yard-measuring-"));
    try {
      const live: Ctx = { ...ctx, root: YARD, plant: null, runs };
      const r = await soundCensus(game, "stub");
      const gameDir = join(YARD, "games", "stub");
      const now = (await censusPlayers("stub"))[0]!;
      const put = (what: string): void => {
        const file = join(runs, "stub", "lab", "census.json");
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, JSON.stringify({ ...r, engineHash: engineHash(YARD, gameDir), playerHash: playerHash(YARD, gameDir), players: [{ name: "strongest", what, spec: { bot: "t2" } }, ...r.players.slice(1)] }));
      };
      put(now.what);
      expect((await readLab(game, live, "census", "LN79")).faults.map((f) => f.code)).not.toContain("content.stale-census");
      put("the ladder's search rung: the one-turn search on the prior run policy");
      const stale = (await readLab(game, live, "census", "LN79")).faults;
      expect(stale.map((f) => f.code)).toEqual(["content.stale-census"]);
      expect(stale[0]!.message).toBe(`the census measure was played by the ladder's search rung: the one-turn search on the prior run policy; the measuring player is ${now.what} now`);
    } finally {
      rmSync(runs, { recursive: true, force: true });
    }
  }, 120_000);
});
