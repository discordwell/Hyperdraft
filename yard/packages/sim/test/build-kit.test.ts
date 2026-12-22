// The kit that goes into a build (src/kit.ts), and not the pieces a run carries to its last boss (kit.test.ts). Held
// here: each file imports only what is sure to be in the build; laying the kit writes over nothing; a run read into a row
// says what the sim's own harness says of it; and the workers' list outlives a run that fails, dies or never ends.

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Game, GameState, LegalAction, MapRules, Mechanic, RunState, Sim } from "@yard/core";
import { legalAction, newRun, observe, seed, step } from "@yard/core";
import type { Bot, Decision } from "../src/index.ts";
import { RUN_DEFAULTS, makeBot, newStats, parseFlags, playMeasuredRun, publicModel, splitFlags } from "../src/index.ts";
import { RunRecord } from "../src/kit-record.ts";
import type { RunPart } from "../src/kit-record.ts";
import type { PlayedRow, Start } from "../src/kit-play.ts";
import { CannotPlay, playAll } from "../src/kit-runner.ts";
import { KIT, kitHash, layKit } from "../src/kit.ts";
import { MENDS, mendBuild, withRestKeys } from "../src/kit-mend.ts";
import { testDir } from "../../tmp/src/test.ts";
import { ownLock } from "./own-lock.ts";
import { game as stubMap } from "../../../games/stub-map/content/index.ts";

ownLock();

const SRC = join(import.meta.dirname, "../src");

describe("the kit's files", () => {
  it("import other kit files, the build's own sim by ../src/, the engine by its name, and node: nothing else is sure to be there", () => {
    for (const f of KIT) {
      const code = readFileSync(join(SRC, f), "utf8").replace(/^import type [^;]*;$/gm, "").replace(/^\s*(\/\/|\*|\/\*).*$/gm, "");
      const from = [...code.matchAll(/^(?:import\b[^;"]*|export [*{][^;"]* from )"([^"]+)"/gm), ...code.matchAll(/\bimport\("([^"]+)"\)/g)].map((m) => m[1]!);
      const stray = from.filter((x) => !(x === "@yard/core" || x.startsWith("node:") || /^\.\.\/src\/[\w-]+\.ts$/.test(x) || (KIT as readonly string[]).includes(x.replace("./", ""))));
      expect([f, stray]).toEqual([f, []]);
    }
  });

  it("go into a folder of their own, once, whoever lays them; another kit goes beside it, and the build's files stay as they were", () => {
    const yard = testDir("yard-kit-");
    const src = join(yard, "packages/sim/src");
    mkdirSync(src, { recursive: true });
    writeFileSync(join(src, "habits.ts"), "the build's own\n");
    const at = layKit(yard);
    expect(readdirSync(at).sort()).toEqual([...KIT].sort());
    expect(layKit(yard)).toBe(at);
    const other = join(yard, "other");
    mkdirSync(other);
    for (const f of [...KIT, ...MENDS]) writeFileSync(join(other, f), "");
    expect(kitHash(other)).not.toBe(kitHash());
    expect(layKit(yard, other)).not.toBe(at);
    expect(readdirSync(join(yard, "packages/sim")).length).toBe(3);
    expect(readFileSync(join(src, "habits.ts"), "utf8")).toBe("the build's own\n");
  });
});

describe("the mend of a build's search", () => {
  const now = readFileSync(join(SRC, "model.ts"), "utf8");
  // This tree's model.ts as it stood before the keys were mended: the hosted builds of 2026-12-22 have this text.
  const before = now
    .replace('import { restKey } from "./rest-key.ts";\n', "")
    .replace("return k + restKey(es);", "return k;")
    .replace("return k + restKey(es, true);", "return k;")
    .replace("|${JSON.stringify((es.run as { mech?: unknown }).mech) ?? \"\"}`;", "`;");

  it("puts the rest of a position in both keys and in a won fight's, once, and refuses a search it does not know", () => {
    expect(before).not.toContain("restKey");
    const made = withRestKeys(before);
    if ("why" in made) throw new Error(made.why);
    const code = (text: string): string[] => text.split("\n").filter((l) => !l.startsWith("import ")).sort();
    expect(code(made.text)).toEqual(code(now));
    expect(withRestKeys(made.text)).toEqual({ text: made.text });
    expect(withRestKeys(before.replace("export function outcomeKey", "export function endKey"))).toEqual({ why: "its outcomeKey is not written as the mend expects" });
  });

  it("is made in the build's copy whole, and made again by a newer checkout", () => {
    const yard = testDir("yard-mend-");
    const src = join(yard, "packages/sim/src");
    mkdirSync(src, { recursive: true });
    writeFileSync(join(src, "model.ts"), before);
    writeFileSync(join(src, "rest-key.ts"), "an older checkout's\n");
    mendBuild(yard);
    mendBuild(yard);
    expect(readdirSync(src).sort()).toEqual(["model.ts", "rest-key.ts"]);
    expect(readFileSync(join(src, "rest-key.ts"), "utf8")).toBe(readFileSync(join(SRC, "rest-key.ts"), "utf8"));
    expect(readFileSync(join(src, "model.ts"), "utf8")).toContain("restKey(es, true)");
  });
});

/** Plays a run to its end and reads it into a row's part; `pick` may answer in the player's place. */
function played(game: Game, start: GameState, bot: Bot, pick: (s: GameState, legal: readonly LegalAction[], d: Decision) => string = (_s, _l, d) => d.key): RunPart {
  const rec = new RunRecord(game, start);
  bot.reset();
  let s = start;
  while (s.screen.screen !== "over") {
    const obs = observe(game, s);
    const legal = legalAction(game, s, pick(s, obs.legal, bot.decide(obs, publicModel(game, s))))!;
    const r = step(game, s, legal.action, { events: true });
    if (!r.ok) throw new Error("refused");
    rec.step(s, obs, legal.action, r.state, r.events);
    s = r.state;
  }
  return rec.finish(s);
}

const greedy = (game: Game): Bot => makeBot(game, parseFlags(splitFlags("--game stub-map --bot greedy")).spec);

describe("a run read into a row", () => {
  it("ends where the sim's harness says it ends, with its fights and the health each left", () => {
    const seen = new Set<string>();
    for (const n of [1, 2, 3, 4, 5, 6]) {
      const row = played(stubMap, newRun(stubMap, { seed: seed(n), difficulty: "hard" }), greedy(stubMap));
      const sim = playMeasuredRun(stubMap, n, greedy(stubMap), newStats(), { ...RUN_DEFAULTS, difficulty: "hard" });
      expect([row.result, row.act, row.day, row.fights.map((f) => f.hpOut)]).toEqual([sim.result, sim.act, sim.day, sim.fightHp]);
      seen.add(row.result);
      const last = row.fights.at(-1)!;
      expect(row.end).toEqual(row.result === "lost" ? { case: last.case, name: last.name, tier: last.tier, hpIn: last.hpIn, maxHp: last.maxHp } : null);
      expect(row.fights.every((f) => f.won === f.hpOut > 0 && f.turns >= 1 && f.hpIn <= f.maxHp)).toBe(true);
    }
    expect(seen.size).toBeGreaterThan(0);
  });

  it("says each offer of cards and what was taken, each rest, and each choice between a hard fight and another way", () => {
    const map = stubMap.content.map!;
    const rules: MapRules = { ...map, kinds: { ...map.kinds, rest: { ...map.kinds["rest"]!, weight: 6, does: { does: "either", of: ["rest", "study"] } } } };
    const game: Game = { ...stubMap, content: { ...stubMap.content, map: rules } };
    const took: (string | null)[] = [];
    const rests: string[] = [];
    let forks = 0;
    const parts = [1, 2, 3, 4, 5, 6, 7, 8].map((n) =>
      played(game, newRun(game, { seed: seed(n), difficulty: "regular" }), greedy(game), (s, legal, d) => {
        const a = legal.find((l) => l.key === d.key)!.action;
        if (s.screen.screen === "reward" && (a.t === "takeCard" || a.t === "skipCard")) took.push(a.t === "takeCard" ? a.card : null);
        if (a.t === "offDuty") rests.push(a.what);
        const kinds = legal.flatMap((l) => (l.action.t === "travel" ? [s.run.map!.stops.find((x) => l.action.t === "travel" && x.id === l.action.stop)!.kind] : []));
        if (kinds.includes("elite") && kinds.some((k) => k !== "elite")) forks++;
        return d.key;
      }),
    );
    const cards = parts.flatMap((p) => p.cards).filter((c) => c.from === "reward");
    expect(took.length).toBeGreaterThan(5);
    expect(cards.map((c) => c.took)).toEqual(took);
    expect(cards.every((c) => c.took === null || c.offered.includes(c.took))).toBe(true);
    const either = parts.flatMap((p) => p.rests).filter((r) => r.open.length > 1);
    expect(rests.length).toBeGreaterThan(0);
    expect(either.map((r) => r.chose)).toEqual(rests);
    expect(either.every((r) => r.open.includes("rest") && r.open.includes("study"))).toBe(true);
    const all = parts.flatMap((p) => p.forks);
    expect(forks).toBeGreaterThan(0);
    expect(all.length).toBe(forks);
    expect(all.every((f) => f.open.includes("elite") && f.open.length > 1 && f.hard === (f.took === "elite"))).toBe(true);
  });

  it("says a gift once with what was taken of it, though it stands on two screens running", () => {
    const gift = {
      id: "gift",
      role: "risk",
      secondWay: false,
      writes: ["gift"],
      tuning: {},
      rules: [{ id: "gift.offer", text: "Before the first way on a gift is offered: 30 gold." }],
      check: () => [],
      hooks: {},
      run: { init: () => 0, close: (_es: unknown, _s: unknown, r: number) => r },
      hub: {
        menu: (_g: Game, _run: RunState, r: number | null) => (r === 0 ? [{ payload: "purse", name: "A Purse", price: "1 health" }] : []),
        apply: (sim: Sim) => {
          sim.state.run.gold += 30;
          return 1;
        },
        leave: {},
      },
    } as unknown as Mechanic;
    const game = { ...stubMap, rules: { ...stubMap.rules, mechanics: { ...stubMap.rules.mechanics, risk: gift } } } as Game;
    // Left before the first fight; after it seen beside the fight's cards, and taken on the board that follows them.
    const at: string[] = [];
    const part = played(game, newRun(game, { seed: seed(3), difficulty: "regular" }), greedy(game), (s, legal, d) => {
      const it = legal.find((l) => l.action.t === "mech");
      if (it === undefined) return d.key;
      at.push(s.screen.screen);
      return at.length === 3 ? it.key : d.key;
    });
    expect(at).toEqual(["board", "reward", "board"]);
    const seen = { act: 1, offered: ["gift:purse"], names: ["A Purse"] };
    expect(part.gifts).toEqual([{ ...seen, took: [] }, { ...seen, took: ["gift:purse"] }]);
  });
});

describe("many runs", () => {
  // A lock folder of its own: these runs do not wait for the machine's slots, and their time is theirs alone.
  const lock = process.env["YARD_LOCK_DIR"];
  beforeAll(() => {
    process.env["YARD_LOCK_DIR"] = testDir("yard-kit-lock-");
  });
  afterAll(() => {
    if (lock === undefined) delete process.env["YARD_LOCK_DIR"];
    else process.env["YARD_LOCK_DIR"] = lock;
  });

  /** A kit whose worker plays nothing: what it does with a run is told by the run's seed. */
  const kit = testDir("yard-kit-fake-");
  writeFileSync(
    join(kit, "kit-worker.ts"),
    `process.on("disconnect", () => process.exit(0));
process.on("message", (m: any) => {
  if (m.t === "ask") return void process.send!(m.ask.player === "none" ? { t: "cannot", why: "it has no such player" } : { t: "ready", plays: "x" });
  if (m.start.seed === 2) return void process.send!({ t: "bad", id: m.id, why: "it threw" });
  if (m.start.seed === 3) { console.error("out of memory"); process.exit(7); }
  if (m.start.seed === 4) return;
  setTimeout(() => process.send!({ t: "row", id: m.id, row: { seed: m.start.seed } }), 5);
});
`,
  );
  const ask = (player: string) => ({ game: "x", pack: { module: "x", export: "x" }, player, laid: {} });
  const starts = (n: number): Start[] => Array.from({ length: n }, (_, i) => ({ seed: i + 1, difficulty: "hard", salt: 0 }));

  it("one that throws, one whose process dies and one that never ends are each said with why, and every other run is played", async () => {
    const rows: number[] = [];
    const bad = new Map<number, string>();
    await playAll({ yard: kit, kit, ask: ask("some"), starts: starts(12), workers: 2, limitMs: 1500, onRow: (r: PlayedRow) => void rows.push(r.seed), onBad: (s, why) => void bad.set(s.seed, why) });
    expect(rows.sort((a, b) => a - b)).toEqual([1, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect([...bad.keys()].sort()).toEqual([2, 3, 4]);
    expect(bad.get(2)).toBe("it threw");
    expect(bad.get(3)).toMatch(/ended \(code 7\): out of memory/);
    expect(bad.get(4)).toMatch(/no end after/);
  }, 60_000);

  it("a build that cannot make the player ends it at once, and says so", async () => {
    const t = Date.now();
    await expect(playAll({ yard: kit, kit, ask: ask("none"), starts: starts(5), workers: 2, limitMs: 60_000, onRow: () => {}, onBad: () => {} })).rejects.toThrow(CannotPlay);
    expect(Date.now() - t).toBeLessThan(30_000);
    expect(existsSync(kit)).toBe(true);
  }, 60_000);
});
