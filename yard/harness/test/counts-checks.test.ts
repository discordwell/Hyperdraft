// The checks of counts and of a core mechanic's share (BRIEF 5.33; rows LN172, LN174, LN177; harness unit HV-b), on the
// watch fixture (plants/content/counts-base.ts: the scaffold's pack with a count, heat, that six cards raise and that
// every foe loses as each turn starts). The fixture passes all three; each plant fails its own check and no other.

import { describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import explained from "../checks/content/counts-explained.check.ts";
import twice from "../checks/content/count-twice.check.ts";
import share from "../checks/content/core-share.check.ts";
import idle from "../plants/content/count-idle.plant.ts";
import twicePlant from "../plants/content/count-twice.plant.ts";
import thin from "../plants/content/share-thin.plant.ts";
import { contradictions } from "../checks/content/counts-explained.check.ts";
import { HEAT, heatGame, stokers, watchCount, withWatch } from "../plants/content/counts-base.ts";
import { growing } from "../plants/fights/wait-base.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
// The fixture has no trophies: its plan sets the trophy floor apart, with its reason, as a game may.
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {}, shareFloors: { heat: { relics: 0, because: "the fixture has no trophies" } } }, root: "/nowhere", stamp: STAMP, workers: 0, plant: null };
const codes = (v: { readonly faults?: readonly { readonly code: string }[] }) => [...new Set((v.faults ?? []).map((f) => f.code))].sort();
const fixture = (): Game => heatGame(scaffold as unknown as Game);

describe("the checks of counts on the watch fixture", () => {
  it("pass a count six cards raise and every turn's start shows, and its share of the pool", async () => {
    const g = fixture();
    for (const c of [explained, twice, share]) {
      const v = await c.run(g, ctx);
      expect(codes(v), `${c.id}: ${v.evidence}`).toEqual([]);
      expect(v.state).toBe("pass");
    }
    const v = await explained.run(g, ctx);
    expect(v.evidence).toMatch(/heat \(watch\.heat\): stood in \d+ fights/);
    expect(v.evidence).toMatch(/takes a foe's health as the next turn starts/);
  }, 120_000);

  it("content.counts-explained fails a tally the turn raises and nothing reads, and nothing else does", async () => {
    const m = await idle.make(scaffold as unknown as Game, ctx);
    expect(codes(await explained.run(m.game, m.ctx))).toEqual(["content.count-shows-nothing"]);
    expect((await explained.run(m.game, m.ctx)).faults![0]!.message).toMatch(/^tally \(watch\.tally\): it stood in \d+ fights of 24 runs and showed what it does in 0/);
    expect((await twice.run(m.game, m.ctx)).state).toBe("pass");
  }, 120_000);

  // Found by the HV check (2026-12-12): a count only cards raise and nothing spends is played by the measuring player only
  // when it has nothing better, so it stood in fewer fights than the runs read and was listed "seldom met", and passed,
  // having shown what it does in none of them. The more useless the count, the more surely it escaped.
  it("content.counts-explained fails a count six cards raise that nothing spends, however seldom it is met", async () => {
    const coin = watchCount("coin", "Cards add coin; it counts what you have put by.", { raisedBy: ["card"], loweredBy: [], does: [] });
    // On the foe that grows each turn (wait-base.ts), whose runs are short: coin stood in fewer fights than the runs read.
    const g = growing(withWatch(scaffold as unknown as Game, [HEAT, coin], ["heat"], [...stokers("heat"), ...stokers("coin")]));
    const v = await explained.run(g, ctx);
    expect(v.evidence).toMatch(/coin \(watch\.coin\): stood in (\d|1\d|2[0-3]) fights,/);
    expect(codes(v)).toEqual(["content.count-shows-nothing"]);
    expect(v.faults![0]!.path).toBe("mechanic watch.coin");
    expect(v.faults![0]!.message).toMatch(/showed what it does in 0/);
    expect((await twice.run(g, ctx)).state).toBe("pass");
  }, 120_000);

  it("content.count-twice fails two counts that stand in for each other, together, each named with the other", async () => {
    const m = await twicePlant.make(scaffold as unknown as Game, ctx);
    const v = await twice.run(m.game, m.ctx);
    expect(codes(v)).toEqual(["content.count-twice"]);
    expect(v.faults).toHaveLength(1);
    expect(v.faults![0]!.message).toMatch(/heat \(watch\.heat\) does the job of glow \(watch\.glow\).*each gives back what taking the other away takes/);
    expect((await explained.run(m.game, m.ctx)).state).toBe("pass");
  }, 120_000);

  it("content.core-share fails a core mechanic one card makes, and names the floor", async () => {
    const m = await thin.make(scaffold as unknown as Game, ctx);
    const v = await share.run(m.game, m.ctx);
    expect(codes(v)).toEqual(["content.share-thin"]);
    expect(v.faults![0]!.message).toMatch(/heat: 1 of \d+ card kinds make or pay it .*under 5 cards and 6\.7%/);
    expect(v.faults![0]!.message).not.toMatch(/unread/);
  }, 120_000);

  // The second game's Cairns stood on none of the share probe's turn starts, and their count's `set` only throws Cairns
  // down, so no probe could pay them: the cairn read 5 of 106 makers and 0 payers, and its readers (Drive Home, Behind
  // the Stones, Landslide...) paid it once a Cairn stood (the review of ask delve A3-share-laid). The share is still
  // failed, and says its payers are unread. Here ember stands on no probe and its `set` only lowers it; glow stands on
  // none either, but its `set` raises it, so its payers are read (none pays it).
  it("content.core-share says a count's payers are unread where it stood on no probe and its set builds none", async () => {
    const ember = watchCount("ember", "Embers are banked; a card reads them.", { raisedBy: ["card"], loweredBy: [], does: [] }, "ember");
    const banked = { ...ember, set: ((es, s, n) => ember.set(es, s, Math.min(n, Number(ember.read(es, s))))) as typeof ember.set };
    const glow = watchCount("glow", "Glow is kept; a card reads it.", { raisedBy: ["card"], loweredBy: [], does: [] }, "glow");
    const g = withWatch(scaffold as unknown as Game, [HEAT, banked, glow], ["heat"], stokers("heat"));
    // Their trophy floor is not set apart: the fixture has none, so each fails it, and only ember's trophies are unread.
    const v = await share.run(g, ctx);
    expect(codes(v)).toEqual(["content.share-relics", "content.share-thin"]);
    const of = (code: string, m: string) => v.faults!.find((f) => f.code === code && f.path === `mechanic ${m}`)!.message;
    for (const code of ["content.share-thin", "content.share-relics"]) {
      expect(of(code, "ember")).toMatch(/Its payers are unread, not none: watch\.ember stood on no card's or trophy's probe \(none held it and its count's set builds none\)/);
      expect(of(code, "glow")).not.toMatch(/unread/);
    }
    expect(v.evidence).toMatch(/ember \(watch\.ember\): [^;]*; wide [^;]*; trophies [^;]*; its payers unread: watch\.ember stood on no card's/);
    expect(v.evidence).not.toMatch(/glow \(watch\.glow\): [^;]*; wide [^;]*; trophies [^;]*; its payers unread/);
  }, 120_000);

  it("holds a count's sentence against play: a source or a move it claims that play never shows contradicts it", () => {
    const seen = { key: "m.x", name: "x", on: "fight" as const, says: "x", mechanic: null, stood: 10, most: 3, raised: { card: 10, turn: 0, cards: {} }, lowered: { card: 0, turn: 0 }, tried: 30, moved: 10, standIns: {}, moves: [{ move: "hurts" as const, when: "turn-start" as const, on: "a foe", steps: 20, fights: 10 }] };
    expect(contradictions({ ...seen, claims: { raisedBy: ["card"], loweredBy: [], does: [{ move: "hurts", when: "turn-start" }] } })).toEqual([]);
    const wrong = contradictions({ ...seen, claims: { raisedBy: ["turn"], loweredBy: [], does: [{ move: "out", when: "turn-end" }] } });
    expect(wrong).toHaveLength(4);
    expect(wrong.join(" ")).toMatch(/the turn raises it, and no turn did/);
    expect(wrong.join(" ")).toMatch(/a card raised it in 10 fights, and its sentence does not say so/);
    expect(wrong.join(" ")).toMatch(/takes a foe out at the turn's end, and taken away on 30 steps it never did/);
    expect(wrong.join(" ")).toMatch(/play shows it takes a foe's health as the next turn starts in 10 fights, and its sentence does not say so/);
  });
});

// The third game's LN175 ("Hype is understood as built") waited for a check of a game's Hype; the general check of counts
// reads every count a fight shows, Hype among them, and could not be named, holding no game's rows (the HV check,
// 2026-12-12: `yard note --bind LN175 --held "check:content.counts-explained"` was refused). It holds them now.
describe("a game's own row on a count it shows", () => {
  it("is held by content.counts-explained, and the ledger reads it", async () => {
    const { join } = await import("node:path");
    const { readFileSync } = await import("node:fs");
    const { loadRegistry, openHarness } = await import("../checks/registry.ts");
    const { ledgerCheck, DESIGN_READINGS } = await import("../ledger/check.ts");
    const { readGraph } = await import("../cmd/ledger.ts");
    const { parseRows } = await import("../ledger/schema.ts");
    const HARNESS = join(import.meta.dirname, "..");
    const raw = JSON.parse(readFileSync(join(HARNESS, "ledger", "rows.json"), "utf8")) as { id: string; holder: unknown }[];
    const bound = raw.map((r) => (r.id === "LN175" ? { ...r, holder: { kind: "check", id: "content.counts-explained" } } : r));
    const h = await openHarness(HARNESS);
    const registry = await loadRegistry({ dir: HARNESS, rows: parseRows(bound).rows, targets: h.targets });
    expect(registry.checks.get("content.counts-explained")?.rows).toContain("LN175");
    const report = ledgerCheck({ raw: bound, targets: h.targets, limits: h.limits, registry, exists: () => true, graph: await readGraph(HARNESS), sources: null, readings: DESIGN_READINGS });
    expect(report.fails.filter((x) => x.startsWith("LN175"))).toEqual([]);
  });
});
