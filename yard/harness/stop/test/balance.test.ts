// The balance read (BRIEF 5.23, 5.24; harness/stop/balance.ts) on a scratch game: runs of the scaffold's pack, drawn by
// the client template and recorded as the shell records a person's run. Each is replayed and read: where it ended, what
// it took and never took, the card that did its damage and its share, the foes' moves hidden when its turns ended, the
// reference player on the same start, and a record of an older build said so, with what the record says, never read.
// The stop page draws it under "Your play", and its ids in the maintainer's part.

import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Manifest } from "../../../packages/core/node/manifest.ts";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import type { Observation } from "../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../packages/shell/src/engine.ts";
import { loadShellClient } from "../../../packages/shell/node/load.ts";
import { RunRecord } from "../../../packages/shell/src/session/record.ts";
import { type BalanceRead, type RunRead, balanceGlance, balanceParts, balanceText, readBalance, strongestOf, walkStep } from "../balance.ts";
import { renderStopPage } from "../page.ts";
import { writeStopPage } from "../write.ts";
import { main as balanceMain } from "../../cmd/balance.ts";
import { HARNESS, runAtStop } from "./fixture.ts";
import { testDir } from "../../../packages/tmp/src/test.ts";

/** The stub (the scaffold's pack, drawn by the template), or the same with a Blindfold in its starter. */
const manifestOf = (pack: "plain" | "blind"): Manifest => (pack === "plain" ? readManifest("stub") : { ...readManifest("stub"), pack: { module: "yard/harness/stop/test/balance-pack.ts", export: "game" } });

/**
 * A run of the scratch game, played by a fixed hand through its engine and recorded as the shell records a person's:
 * in a fight it lays a Blindfold first, then plays cards at the first foe, then ends the turn; between fights it takes a
 * card when `take`, else skips.
 */
async function record(m: Manifest, o: { readonly seed: number; readonly startedAt: string; readonly take: boolean; readonly n: number }): Promise<string> {
  const client = await loadShellClient(m);
  const e = client.engine;
  const setup = { seed: o.seed, difficulty: "hard" as const, variant: null };
  let state = e.newRun(setup, e.profiles.fresh);
  let t = 0;
  const rec = RunRecord.start({ id: client.id, engine: e }, { runId: `r-balance-${String(o.n).padStart(6, "0")}`, playerId: "p-balance-test", commit: null, startedAt: o.startedAt, setup, client: { speed: "normal", input: "mouse", width: 1440, height: 900, dpr: 1 } }, state, e.profiles.fresh, () => (t += 700));
  let ended: "won" | "lost" | null = null;
  for (let i = 0; i < 3000 && ended === null; i++) {
    const obs = e.observe(state) as Observation;
    const keys = e.legal(obs).map((l) => l.key as string);
    if (keys.length === 0) break;
    const hand = obs.screen.view === "encounter" ? obs.screen.hand : [];
    const blindfold = hand.find((h) => h.name.includes("Blindfold"));
    const key =
      (blindfold === undefined ? undefined : keys.find((k) => k === `play:${blindfold.uid}`)) ??
      keys.find((k) => k.startsWith("play:")) ??
      keys.find((k) => k.startsWith("endTurn:")) ??
      (o.take ? keys.find((k) => k.startsWith("takeCard:")) : undefined) ??
      keys.find((k) => k === "skipCard") ??
      keys[0]!;
    const s = e.step(state, key as ActionKey);
    if (!s.ok) throw new Error(s.reason);
    rec.commit(key as ActionKey, s.state, false);
    ended = e.ended(s.log);
    state = s.state;
  }
  rec.finish(state, ended ?? "abandoned", null);
  return rec.allLines().map((l) => `${JSON.stringify(l)}\n`).join("");
}

const shown = (f: string): string => f.split("/").slice(-1)[0]!;

describe("the balance read of a scratch game", () => {
  const dir = testDir("yard-balance-");
  const blindDir = testDir("yard-balance-blind-");
  let read: BalanceRead;
  afterAll(() => [dir, blindDir].forEach((d) => rmSync(d, { recursive: true, force: true })));
  beforeAll(async () => {
    const m = manifestOf("plain");
    writeFileSync(join(dir, "r-balance-000001.jsonl"), await record(m, { seed: 11, startedAt: "2026-12-10T10:00:00.000Z", take: false, n: 1 }));
    writeFileSync(join(dir, "r-balance-000002.jsonl"), await record(m, { seed: 12, startedAt: "2026-12-10T11:00:00.000Z", take: true, n: 2 }));
    // A record of an older build: its content's hash is not this build's.
    const old = readFileSync(join(dir, "r-balance-000001.jsonl"), "utf8").replace(/"contentHash":"[0-9a-f]+"/, '"contentHash":"0000000000000000"').replaceAll("r-balance-000001", "r-balance-000003").replace('"startedAt":"2026-12-10T10:00:00.000Z"', '"startedAt":"2026-12-09T10:00:00.000Z"');
    writeFileSync(join(dir, "r-balance-000003.jsonl"), old);
    read = (await readBalance({ manifest: m, folders: [dir], shown, commit: null }))!;
  }, 300_000);

  it("reads each run the build replays, newest first, and where it ended", () => {
    expect(read.runs.map((r) => r.run)).toEqual(["r-balance-000002", "r-balance-000001"]);
    for (const r of read.runs) {
      expect(["won", "lost", "abandoned"]).toContain(r.reach.result);
      expect(r.fights.length).toBeGreaterThan(0);
      expect(r.reach.fight).toBe(r.fights[r.fights.length - 1]!.name);
      expect(r.reach.won).toBe(r.fights.filter((f) => f.result === "won").length);
    }
  });

  it("says a record of an older build is not read, with what the record says of itself, and guesses nothing", () => {
    expect(read.refused).toHaveLength(1);
    const x = read.refused[0]!;
    expect(x.run).toBe("r-balance-000003");
    expect(x.reason).toContain("content hash is 0000000000000000");
    expect(x.says).toMatch(/^its record says it was (won|lost|abandoned) after \d+ actions$/);
    expect(balanceText(read)).toContain(`A run of an older build, which this build cannot replay, is not read: ${x.says}.`);
  });

  // The HP check: the session gives the owner what `yard balance` prints, in its words (the yard skill's row), and it
  // printed each run's id and build, the targets' ids and the folders read. Those are the maintainer's: `--ids`.
  it("prints the owner's words from the command, and the runs' ids and the folders only with --ids", async () => {
    const said = async (extra: readonly string[]): Promise<string> => {
      const out: string[] = [];
      const log = console.log;
      console.log = (...a: unknown[]) => void out.push(a.join(" "));
      try {
        expect(await balanceMain(["--game", "stub", "--from", dir, "--no-reference", ...extra])).toBe(0);
      } finally {
        console.log = log;
      }
      return out.join("\n");
    };
    const owner = await said([]);
    expect(owner).toContain("How far each run got");
    expect(owner).not.toMatch(/r-balance-\d+/);
    expect(owner).not.toContain(dir);
    expect(owner).not.toMatch(/\((fights|hard)\.[a-z-]+\)/);
    expect(owner).not.toContain("†");
    const maintainer = await said(["--ids"]);
    expect(maintainer).toMatch(/r-balance-000002/);
    expect(maintainer).toContain("Read from:");
  }, 300_000);

  it("credits a run that took no card with all its damage dealt by Strike", () => {
    const skipped = read.runs.find((r) => r.run === "r-balance-000001")!;
    expect(skipped.damage.map((d) => d.source)).toEqual(["Scaffold Strike"]);
    expect(skipped.picks.every((p) => p.taken === 0)).toBe(true);
    expect(skipped.choices.find((c) => c.what === "skip the card")?.taken).toBeGreaterThan(0);
  });

  it("names what a run took and the line of play that did most of the damage, with its share", () => {
    const took = read.runs.find((r) => r.run === "r-balance-000002")!;
    expect(took.picks.filter((p) => p.taken > 0).length).toBeGreaterThan(0);
    const text = balanceParts(read, { ids: false }).flatMap((p) => p.lines).join("\n");
    expect(text).toMatch(/Cards you took most: Scaffold \w+ \(in one of two runs\)/);
    expect(text).toMatch(/^Scaffold \w+ dealt \d+% of all your damage, and \d+% in run \d\./m);
  });

  // BRIEF 5.78: the build's own test players each play from each run's own start (the shipped expert, the measuring
  // player, the ladder's search), and his runs are set beside the strongest of them, named.
  it("plays the build's test players from each run's own start, and compares with the strongest, named", () => {
    expect(read.players.map((p) => p.name)).toEqual(["the shipped expert", "the measuring player", "the search"]);
    expect(read.tried).toBe(2);
    for (const r of read.runs) {
      expect("reach" in r.reference).toBe(true);
      expect(r.players.map((p) => p.player)).toEqual(read.players.map((p) => p.name));
    }
    expect(read.reference).toBe(strongestOf(read.players)!.name);
    const text = balanceParts(read, { ids: false }).find((p) => p.title === "Against the strongest test player, on your own starts")!;
    expect(text.lines[0]).toMatch(new RegExp(`^On the starts of your two runs, the strongest test player \\(${read.reference}\\) won (none|one|two);`));
    expect(text.lines[1]).toMatch(/^On the same starts, /);
  });

  it("counts the turns ended with a foe's move hidden, and says when nothing lifted one", async () => {
    const m = manifestOf("blind");
    writeFileSync(join(blindDir, "r-balance-000004.jsonl"), await record(m, { seed: 21, startedAt: "2026-12-10T12:00:00.000Z", take: false, n: 4 }));
    const b = (await readBalance({ manifest: m, folders: [blindDir], shown, commit: null, reference: false }))!;
    const fights = b.runs[0]!.fights;
    expect(fights.reduce((a, f) => a + f.blind, 0)).toBeGreaterThan(0);
    expect(fights.reduce((a, f) => a + f.lifted, 0)).toBe(0);
    const hidden = balanceParts(b, { ids: false }).find((p) => p.title === "Moves hidden from you")!;
    expect(hidden.lines[0]).toMatch(/^A foe's move was hidden when you ended \d+% of your turns/);
    expect(hidden.lines[1]).toBe("You never brought a hidden move into view.");
    // The plain game hides nothing.
    const plain = balanceParts(read, { ids: false }).find((p) => p.title === "Moves hidden from you")!;
    expect(plain.lines).toEqual(["Every foe's move was shown each time you ended your turn."]);
  }, 300_000);

  it("draws it on the stop page under Your play, its ids only in the maintainer's part", async () => {
    const f = runAtStop(2);
    try {
      const { file } = await writeStopPage({ dir: f.dir, n: 2, now: "2026-12-10T13:00:00.000Z", harness: HARNESS, manifest: manifestOf("plain"), runs: [dir] });
      const html = readFileSync(file, "utf8");
      const part = (id: string) => html.slice(html.indexOf(`<section id="${id}">`), html.indexOf("</section>", html.indexOf(`<section id="${id}">`)));
      // The first screen shows; the rest is folded behind it.
      expect(part("your-play")).toMatch(/^<section id="your-play"><h2>Your play<\/h2><p>Two runs on Hard: /);
      expect(part("your-play")).toContain("<details><summary>The rest, run by run</summary><h3>How far each run got</h3>");
      expect(part("your-play")).toContain("<h3>Where your damage came from</h3>");
      expect(part("your-play")).toMatch(/<p>The strongest test player \((the shipped expert|the measuring player|the search)\) won \w+ of your two starts; /);
      expect(part("your-play")).toContain("<h3>Against the strongest test player, on your own starts</h3>");
      expect(part("maintainer")).toMatch(/The strongest test player: [^<]+ \(--bot /);
      expect(part("your-play")).not.toContain("r-balance-");
      expect(part("your-play")).not.toContain("hard.beatable");
      expect(part("maintainer")).toContain("r-balance-000002");
      expect(html.indexOf('<section id="maintainer">')).toBeGreaterThan(html.indexOf('<section id="spoilers">'));
    } finally {
      f.remove();
    }
  }, 300_000);
});

describe("the strongest test player (BRIEF 5.78)", () => {
  // A person's runs were once set beside the ladder's search, where the shipped expert won far more from the same starts:
  // the reading compared the person with a weak player and did not say which. Here the players tried are given (the
  // command never gives them): random play first, the search after it, and the search again with its flags reordered.
  const dir = testDir("yard-balance-strongest-");
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  const players = [
    { name: "random play", flags: ["--bot", "random"] },
    { name: "the search", flags: ["--bot", "t2", "--policy", "prior"] },
    { name: "the search again", flags: ["--policy", "prior", "--bot", "t2"] },
  ];
  let read: BalanceRead;
  beforeAll(async () => {
    const m = manifestOf("plain");
    writeFileSync(join(dir, "r-balance-000007.jsonl"), await record(m, { seed: 11, startedAt: "2026-12-10T10:00:00.000Z", take: false, n: 7 }));
    writeFileSync(join(dir, "r-balance-000008.jsonl"), await record(m, { seed: 12, startedAt: "2026-12-10T11:00:00.000Z", take: true, n: 8 }));
    read = (await readBalance({ manifest: m, folders: [dir], shown, commit: null, players }))!;
  }, 300_000);

  it("compares his runs with the later-listed player where it won more of his starts, and names it", () => {
    const [random, search] = read.players;
    expect(search!.won).toBeGreaterThan(random!.won);
    expect(read.reference).toBe("the search");
    for (const r of read.runs) expect(r.reference).toEqual(r.players.find((p) => p.player === "the search")!.line);
    const part = balanceParts(read, { ids: false }).find((p) => p.title === "Against the strongest test player, on your own starts")!;
    expect(part.lines[0]).toMatch(/^On the starts of your two runs, the strongest test player \(the search\) won (one|two);/);
    for (const l of part.lines.slice(2)) expect(l).toMatch(/^Run \d: you .+; the search (won|lost|stopped)/);
    expect(balanceText(read, { ids: false })).not.toContain("reference");
  });

  it("holds the other players' results, and says them, so no number is read as another player's", () => {
    const random = read.players.find((p) => p.name === "random play")!;
    expect(random).toMatchObject({ flags: "--bot random", starts: 2 });
    for (const r of read.runs) expect(r.players.map((p) => p.player)).toEqual(["random play", "the search"]);
    const part = balanceParts(read, { ids: false }).find((p) => p.title === "Against the strongest test player, on your own starts")!;
    const won = random.won === 0 ? "none" : random.won === 1 ? "one" : "two";
    expect(part.lines[1]).toBe(`On the same starts, random play won ${won}.`);
    const search = read.players.find((p) => p.name === "the search")!;
    expect(balanceGlance(read)[1]).toBe(`The strongest test player (the search) won ${search.won === 1 ? "one" : "two"} of your two starts; random play won ${won}.`);
    expect(balanceParts(read, { ids: true }).flatMap((p) => p.lines).join("\n")).toContain("(random play: --bot random)");
  });

  it("plays two players that make the same bot once, as the first listed", () => {
    expect(read.players.map((p) => p.name)).toEqual(["random play", "the search"]);
  });

  it("past the newest starts tried, plays the strongest alone and says so", async () => {
    const b = (await readBalance({ manifest: manifestOf("plain"), folders: [dir], shown, commit: null, players: players.slice(0, 2), starts: 1 }))!;
    expect(b.tried).toBe(1);
    expect(b.runs.map((r) => r.players.map((p) => p.player))).toEqual([["random play", "the search"], [b.reference]]);
    expect(b.players.every((p) => p.starts === 1)).toBe(true);
    const part = balanceParts(b, { ids: false }).find((p) => p.title === "Against the strongest test player, on your own starts")!;
    expect(part.lines[1]).toMatch(/^The other test players played only your most recent start: there the search won one; random play won none\.$/);
    expect(balanceGlance(b)[1]).toBe("The strongest test player (the search) won your most recent start; random play won none.");
  }, 300_000);
});

describe("a run this build cannot replay", () => {
  // A run recorded on the committed head's stub, read by a tree whose stub is another pack (the Blindfold's): this build
  // refuses it, and it is read on the build that wrote it, a scratch copy of that commit, removed after.
  const dir = testDir("yard-balance-onbuild-");
  const scratch = testDir("yard-balance-copies-");
  afterAll(() => [dir, scratch].forEach((d) => rmSync(d, { recursive: true, force: true })));
  it("is read on the build that wrote it, and said so to the maintainer", async () => {
    const head = spawnSync("git", ["rev-parse", "--short=8", "HEAD"], { cwd: import.meta.dirname, encoding: "utf8" }).stdout.trim();
    const text = (await record(manifestOf("plain"), { seed: 31, startedAt: "2026-12-10T14:00:00.000Z", take: false, n: 5 })).replace('"commit":null', `"commit":"${head}"`);
    writeFileSync(join(dir, "r-balance-000005.jsonl"), text);
    const b = (await readBalance({ manifest: manifestOf("blind"), folders: [dir], shown, commit: null, reference: false, scratch }))!;
    expect(b.refused).toEqual([]);
    expect(b.runs.map((r) => [r.run, r.readOn])).toEqual([["r-balance-000005", head]]);
    expect(b.runs[0]!.damage.map((d) => d.source)).toEqual(["Scaffold Strike"]);
    expect(balanceText(b)).toContain(`(r-balance-000005, read on its own build ${head})`);
    expect(readdirSync(scratch)).toEqual([]);
  }, 300_000);

  it("is said so, with what its record says, when no build of it can be made", async () => {
    const text = (await record(manifestOf("plain"), { seed: 32, startedAt: "2026-12-10T15:00:00.000Z", take: false, n: 6 })).replace('"commit":null', '"commit":"0123456789ab"');
    writeFileSync(join(dir, "r-balance-000006.jsonl"), text);
    const b = (await readBalance({ manifest: manifestOf("blind"), folders: [dir], shown, commit: null, reference: false, scratch }))!;
    const x = b.refused.find((r) => r.run === "r-balance-000006")!;
    expect(x.reason).toMatch(/; on its own build: its build's commit 0123456789ab cannot be found in this repository$/);
    expect(x.says).toMatch(/^its record says it was (won|lost|abandoned) after \d+ actions$/);
  }, 300_000);
});

describe("damage credited by the log", () => {
  const before = { run: { deck: { 7: { card: "drive" }, 8: { card: "pick" } } } } as never;
  const game = { content: { cards: { drive: { name: "Drive Home" }, pick: { name: "Pick" } }, relics: {} } } as never;
  it("credits a module's hit to the card its event is about, else the card its words name, else what came before", () => {
    const got = new Map<string, number>();
    const log = [
      {
        block: "endTurn",
        children: [
          { e: "mech", by: "course", ev: "fired", n: 1, told: "Block 1: Pick fires." },
          { e: "hp", unit: { unit: "enemy", uid: 1 }, delta: -4, after: 10, cause: "damage" },
          { e: "mech", by: "course", ev: "fired", n: 2, about: { card: 7 } },
          { e: "hp", unit: { unit: "enemy", uid: 1 }, delta: -9, after: 1, cause: "damage" },
          { e: "mech", by: "course", ev: "mended", n: 3, told: "A wall mends 3." },
          { e: "hp", unit: { unit: "enemy", uid: 1 }, delta: -1, after: 0, cause: "damage" },
        ],
      },
    ];
    const r = walkStep(game, before, log, ["Drive Home", "Pick"], (s, n) => got.set(s, (got.get(s) ?? 0) + n));
    expect([...got]).toEqual([
      ["Pick", 4],
      ["Drive Home", 10],
    ]);
    expect(r.endsTurn).toBe(true);
  });

  it("credits what a module's act in the turn does to the act by its name, and a card its event names to the card", () => {
    const got = new Map<string, number>();
    const hit = (delta: number) => ({ e: "hp", unit: { unit: "enemy", uid: 1 }, delta, after: 10, cause: "damage" });
    const log = [{ block: "play", label: "send the dog", children: [hit(-3), { e: "mech", by: "course", ev: "bit", n: 1, about: { card: 7 } }, hit(-2)] }];
    const on = (s: string, n: number): void => void got.set(s, (got.get(s) ?? 0) + n);
    walkStep(game, before, log, ["Drive Home", "Pick"], on, true);
    expect([...got]).toEqual([
      ["send the dog", 3],
      ["Drive Home", 2],
    ]);
  });

  it("credits a loss whose event names its card to that card, before what came before it or a status's tick", () => {
    const got = new Map<string, number>();
    const log = [
      {
        block: "endTurn",
        children: [
          { e: "mech", by: "course", ev: "fired", n: 1, told: "Block 1: Pick fires." },
          { e: "hp", unit: { unit: "enemy", uid: 1 }, delta: -3, after: 10, cause: "bleeding", by: { src: "card", card: 7, attack: false } },
          { e: "hp", unit: { unit: "enemy", uid: 1 }, delta: -2, after: 8, cause: "bleeding" },
        ],
      },
    ];
    walkStep(game, before, log, ["Drive Home", "Pick"], (s, n) => got.set(s, (got.get(s) ?? 0) + n));
    expect([...got]).toEqual([
      ["Drive Home", 3],
      ["Bleeding", 2],
    ]);
  });
});

describe("damage a module's event names by share", () => {
  // Only-skating's play round, 2026-12-14 (ask T5-strength-credit): a line's landing deals damage at the turn's end
  // that no card's play holds, and every card read 0% of it. The landing's event names the cards behind it by share
  // (core MechAbout.shares), and the damage after it in its step is theirs by share, as the strength measure reads it
  // (discover strength.ts creditNamedLoss).
  const before = { run: { deck: { 7: { card: "drive" }, 8: { card: "pick" } } } } as never;
  const game = { content: { cards: { drive: { name: "Drive Home" }, pick: { name: "Pick" } }, relics: {} } } as never;
  it("credits the damage after the event to its cards by share, until a card is played", () => {
    const got = new Map<string, number>();
    const log = [
      { block: "play", children: [{ e: "cardMoved", card: 8, from: "hand", to: "resolving" }, { e: "hp", unit: { unit: "enemy", uid: 1 }, delta: -2, after: 20, cause: "damage" }] },
      {
        block: "endTurn",
        children: [
          { e: "mech", by: "line", ev: "landed", n: 1, about: { shares: [{ card: 7, share: 3 }, { card: 8, share: 1 }] } },
          { e: "hp", unit: { unit: "enemy", uid: 1 }, delta: -8, after: 12, cause: "damage" },
          { e: "hp", unit: { unit: "enemy", uid: 2 }, delta: -4, after: 6, cause: "damage" },
        ],
      },
      { block: "play", children: [{ e: "cardMoved", card: 8, from: "hand", to: "resolving" }, { e: "hp", unit: { unit: "enemy", uid: 1 }, delta: -1, after: 11, cause: "damage" }] },
    ];
    const r = walkStep(game, before, log, ["Drive Home", "Pick"], (s, n) => got.set(s, (got.get(s) ?? 0) + n));
    expect([...got]).toEqual([
      ["Pick", 2 + 3 + 1],
      ["Drive Home", 9],
    ]);
    expect([...r.sources].sort()).toEqual(["Drive Home", "Pick"]);
  });
});

describe("the words for a lifted move", () => {
  const run = (lifts: RunRead["lifts"]): RunRead => ({ run: "r", file: "f", startedAt: null, build: null, difficulty: "hard", variant: null, seed: 1, reach: { result: "lost", act: 1, fight: "X", won: 0 }, fights: [{ name: "X", tier: "normal", act: 1, result: "lost", turns: 4, maxHp: 50, hpIn: 50, hpOut: 0, firstFoeTurn: 5, ends: 10, blind: 6, lifted: lifts.steps }], picks: [], choices: [], damage: [], lifts, reference: { why: "not played" }, players: [], readOn: null });
  const words = (r: RunRead): string => balanceParts({ game: "g", title: "G", runs: [r], refused: [], reference: null, players: [], tried: 0, unmade: [], departures: [], folders: [] }, { ids: false }).find((p) => p.title === "Moves hidden from you")!.lines[1]!;
  it("names a card tied to the lifts where no foe fell, never one in every turn", () => {
    expect(words(run({ steps: 4, fell: 1, ends: 10, cards: [{ name: "Lantern", lifts: 3, ends: 3 }, { name: "Strike", lifts: 3, ends: 10 }] }))).toBe("A hidden move came into view 4 times: 1 of them as a foe fell, and 3 of the others while Lantern was in play (it was in play at 30% of all your turn ends).");
    expect(words(run({ steps: 3, fell: 3, ends: 10, cards: [] }))).toBe("A hidden move came into view 3 times: each time as a foe fell.");
  });
});
