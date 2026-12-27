// The kit that is laid into a build to play it there (src/kit.ts, kit-mend.ts, kit-record.ts, kit-runner.ts, kit-play.ts).

import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, posix } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Game, GameState, HubOffer, LegalAction, MapRules, Mechanic, RunState, Sim } from "@yard/core";
import { addEnemy, cardId, cloneState, legalAction, newRun, observe, seed, step } from "@yard/core";
import type { Bot, Decision } from "../src/index.ts";
import { RUN_DEFAULTS, makeBot, newStats, parseFlags, playMeasuredRun, publicModel, splitFlags } from "../src/index.ts";
import { RunRecord } from "../src/kit-record.ts";
import type { RunPart } from "../src/kit-record.ts";
import type { Ask, PlayedRow, Start } from "../src/kit-play.ts";
import { playerOf } from "../src/kit-play.ts";
import { WorkersDied, nameOf, playAll } from "../src/kit-runner.ts";
import { KIT } from "../src/kit.ts";
import { MENDS, mendBuild } from "../src/kit-mend.ts";
import { testDir } from "../../tmp/src/test.ts";
import { ownLock } from "./own-lock.ts";
import { game as stubMap } from "../../../games/stub-map/content/index.ts";

ownLock();

const SRC = join(import.meta.dirname, "../src");
const codeOf = (f: string): string => readFileSync(join(SRC, f), "utf8").replace(/^import type [^;]*;$/gm, "").replace(/^\s*(\/\/|\*|\/\*).*$/gm, "");

// 2026-12-22: 18 hosted builds could not be played at all, for a file of the kit took a name their sim or engine lacks.
describe("what is laid into a build", () => {
  it("imports only what comes with it or what every build has", () => {
    const everyBuild = ["bot.ts", "bots.ts", "eval.ts", "harness.ts", "lookahead.ts", "model.ts", "policy.ts", "run-policy.ts", "turn-search.ts"];
    const stray = (f: string, sure: (from: string) => boolean): string[] =>
      [...codeOf(f).matchAll(/^(?:import\b[^;"]*|export [*{][^;"]*? from )"([^"]+)"|\bimport\("([^"]+)"\)/gm)].map((m) => m[1] ?? m[2]!).filter((x) => !(x === "@yard/core" || x === "@yard/protocol" || x.startsWith("node:") || sure(x))).map((x) => `${f} ${x}`);
    // A kit file reaches the build's own sim by ../src/, one in a folder by ../../src/, and looks first; a mend lies in that sim's folder.
    expect(KIT.flatMap((f) => stray(f, (x) => new RegExp(`^${"\\.\\./".repeat(f.split("/").length)}src/[\\w-]+\\.ts$`).test(x) || (KIT as readonly string[]).includes(posix.join(posix.dirname(f), x))))).toEqual([]);
    expect(MENDS.slice(1).flatMap((f) => stray(f, (x) => [...MENDS, ...everyBuild].includes(x.replace("./", ""))))).toEqual([]);
  });

  it("takes from the engine only names that every build has, but for one it looks for first", () => {
    // Read off every hosted build and every kept one, 2026-12-22. A name to add: see that the oldest build played has it,
    // or read it off `import * as core` and test it before use. One a build lacks keeps the whole build from loading.
    const sure = ["SYMBOLS", "cloneState", "endTurnThroughEnemyTurn", "enemyDef", "legalAction", "loseHp", "observe", "progressSteps", "rollCardOffer", "startPlayerTurn"];
    const only: Readonly<Record<string, readonly string[]>> = {
      // The clock runs only in a build whose search reads its modules' payloads, and such a build has both of these.
      "clock.ts": ["mechValue", "payloadsOf"],
      // These are loaded only where a route is laid or a draft by trials. Six of 105 kept builds lack some of these: they play all but those.
      "route-chain.ts": ["LAST_STOP", "UNKNOWN_STOP", "actionKey", "caseDef", "kindPools", "leadDef", "mulBps"],
      "trial-draft.ts": ["LAST_STOP", "bossCase", "bossesOf", "createCard", "kindPools", "mapRulesOf", "seed"],
      "deck-trials.ts": ["createCard", "step"],
      "pace.ts": ["newRun", "seed", "step"],
      "becoming.ts": ["createCard", "seed"],
      "worth.ts": ["legalActions", "step"],
      "weigh-draft.ts": ["step"],
      "plan-draft.ts": ["seed"],
      // Loaded only where a player looks ahead. Every build hosted on 2026-12-25 has them; that is read off the build named on play-build.ts.
      "doors/core.ts": ["actionDef", "actionKey", "actionText", "blowsToCome", "cardUid", "caseDef", "clearLine", "createLog", "dealBeside", "effectiveAction", "encSim", "endTurn", "enemyUid", "finishEndedEncounters", "hash32", "intentHidden", "isLastAct", "legalActions", "mechFoeMove", "mechFoeTraits", "newRun", "opensWithOf", "passRowScenes", "payloadsOf", "redrawPiles", "rngKeys", "rollBelow", "seed", "settle", "shuffled", "step", "stepKey", "uncompared"],
      // Loaded by doors/core.ts alone.
      "saved.ts": ["caseDef", "isLastAct"],
      "trials.ts": ["LAST_STOP", "UNKNOWN_STOP", "bossCase", "caseAt", "caseDef", "createLog", "finishEndedEncounters", "kindPools", "leadDef", "mapView", "routeCase", "seed", "startEncounter", "step", "topTier"],
      "honest-sample.ts": ["hash32", "kindPools", "mapRulesOf", "mapView", "publicSample", "rngKeys", "seed", "shuffled"],
    };
    for (const f of [...KIT, ...MENDS.slice(1)]) {
      const code = codeOf(f);
      const named = [...code.matchAll(/^import \{([^}]*)\} from "@yard\/core";/gm)].flatMap((m) => m[1]!.split(",").map((n) => n.trim()));
      // A kit file reads its own optional names off the module and looks first; a mend's are in the search's inner loop.
      const read = (KIT as readonly string[]).includes(f) ? [] : [...code.replace(/\bcore as (?:\{|Partial<).*$/gm, "").matchAll(/(?<!typeof )\bcore\.(\w+)/g)].map((m) => m[1]!);
      expect([f, [...named, ...read].filter((n) => !sure.includes(n) && !only[f]?.includes(n))]).toEqual([f, []]);
    }
  });
});

// 2026-12-22: every hosted build's own search dropped plays as seen that were not, so each is mended as it is laid.
/** The commit before the search's keys were put right, where this copy of the tree has it. */
const THAT_MORNING = "d44889fc65^";
/** And the one before a death a turn on was priced later than a death now, for the file that looks one turn on. */
const BOTH_DEATHS_ALIKE = "c1d257baf4^";
it.skipIf(spawnSync("git", ["cat-file", "-e", `${THAT_MORNING}:yard`], { cwd: SRC }).status !== 0)("a build of that morning is mended whole, twice the same, and one that is written otherwise is refused and left as it was", () => {
  const src = join(testDir("yard-mend-"), "packages/sim/src");
  mkdirSync(src, { recursive: true });
  const all = (): Record<string, string> => Object.fromEntries(readdirSync(src).map((f) => [f, readFileSync(join(src, f), "utf8")]));
  for (const f of ["model.ts", "eval.ts", "bots.ts", "turn-search.ts"]) writeFileSync(join(src, f), execFileSync("git", ["show", `${THAT_MORNING}:yard/packages/sim/src/${f}`], { cwd: SRC, encoding: "utf8" }));
  writeFileSync(join(src, "next-turn.ts"), execFileSync("git", ["show", `${BOTH_DEATHS_ALIKE}:yard/packages/sim/src/next-turn.ts`], { cwd: SRC, encoding: "utf8" }));
  const yard = join(src, "../../..");
  const its = all();
  writeFileSync(join(src, "eval.ts"), "another build's\n");
  expect(() => mendBuild(yard)).toThrow("(packages/sim/src/eval.ts)");
  expect(all()).toEqual({ ...its, "eval.ts": "another build's\n" });
  writeFileSync(join(src, "eval.ts"), its["eval.ts"]!);
  expect(mendBuild(yard)).toEqual({ clock: true });
  const mended = all();
  for (const [f, call] of [["model.ts", "restKey(es, true)"], ["eval.ts", "aboveTheLoss("], ["eval.ts", "timeCost("], ["turn-search.ts", "clocked("], ["next-turn.ts", "const sooner"]] as const) expect([f, its[f]!.includes(call), mended[f]!.includes(call)]).toEqual([f, false, true]);
  mendBuild(yard);
  expect(all()).toEqual(mended);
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
  // The promise of a row: it is the run that was played, with the fights and the health the sim's own books give it.
  it("ends where the sim's harness says it ends, with its fights and the health each left", () => {
    for (const n of [1, 2, 3, 4]) {
      const row = played(stubMap, newRun(stubMap, { seed: seed(n), difficulty: "hard" }), greedy(stubMap));
      const sim = playMeasuredRun(stubMap, n, greedy(stubMap), newStats(), { ...RUN_DEFAULTS, difficulty: "hard" });
      expect([row.result, row.act, row.day, row.fights.map((f) => f.hpOut)]).toEqual([sim.result, sim.act, sim.day, sim.fightHp]);
      expect(row.end?.case).toBe(row.result === "lost" ? row.fights.at(-1)!.case : undefined);
      // What the health went to adds up to what the fight cost.
      expect(row.fights.map((f) => f.hpIn - f.health!.hits - f.health!.pastBlock + f.health!.healed)).toEqual(row.fights.map((f) => f.hpOut));
    }
  });

  // 2026-12-23: a row put one plus on a better card however far it was raised, so Delve!'s decks at tiers 2 to 4 all read alike.
  it("names a card with a plus for each tier it was raised", () => {
    const start = newRun(stubMap, { seed: seed(1), difficulty: "hard" });
    const [once, twice] = Object.values(start.run.deck);
    const deck = { ...start.run.deck, [once!.uid]: { ...once!, tier: 1 }, [twice!.uid]: { ...twice!, tier: 2 } };
    const row = played(stubMap, { ...start, run: { ...start.run, deck } }, greedy(stubMap));
    expect(row.fights[0]!.held!.deck.slice(0, 2)).toEqual([`${once!.card}+`, `${twice!.card}++`]);
  });

  // 2026-12-22: a run that stood still was told as one cut off, and the player as weak; one that guards for ever is no such run.
  it("says of a run cut off in a fight whether its player stood still where it could have done more", () => {
    // To its first fight as listed, and there it ends every turn: what the row says of it, on the stub with these hooks and starter cards.
    const idle = (cards: readonly string[], hooks: Mechanic["hooks"] = {}, feller = false): boolean | undefined => {
      const { defining } = stubMap.rules.mechanics;
      const game = {
        ...stubMap,
        rules: { ...stubMap.rules, mechanics: { ...stubMap.rules.mechanics, defining: { ...defining, hooks: { ...defining.hooks, ...hooks }, ...(feller ? { foeFell: bigger } : {}) } } },
        content: { ...stubMap.content, starterDeck: stubMap.content.starterDeck.map((_c, i) => cardId(cards[i % cards.length]!)) },
      } as Game;
      const start = cloneState(newRun(game, { seed: seed(1), difficulty: "hard" }));
      start.run.hp = 10_000;
      const rec = new RunRecord(game, start);
      let s: GameState = start;
      while (s.screen.screen !== "encounter" || s.screen.enc.turn < 14) {
        const obs = observe(game, s);
        const { action } = legalAction(game, s, (obs.legal.find((l) => l.key === "endTurn:") ?? obs.legal[0]!).key)!;
        const r = step(game, s, action, { events: true });
        if (!r.ok) throw new Error("refused");
        rec.step(s, obs, action, r.state, r.events);
        s = r.state;
      }
      const row = rec.finish(s);
      expect(row.result).toBe("capped");
      return row.idle;
    };
    /** Whoever falls is followed by one with far more health. */
    const bigger: Mechanic["foeFell"] = (es, _s, e) => void addEnemy(es, e.enemy, { origin: `again${es.enc.arrived.length}` as never, cast: null, ownStep: null, from: null, hp: e.maxHp + 100 });
    const each = (change: (e: { hp: number; maxHp: number }) => void): Mechanic["hooks"] => ({ turnStart: (es) => es.enc.enemies.forEach(change) });
    const heals = each((e) => void ((e.maxHp += 2), (e.hp += 2)));
    const [hits, guards] = [["scaffold_strike"], ["scaffold_guard"]];
    expect(idle(hits)).toBe(true);
    expect(idle(guards)).toBe(false);
    // A foe who heals as the turn starts is no foe a guard has hurt, and hides no hit; nor is one who burns down by himself.
    expect(idle(guards, heals)).toBe(false);
    expect(idle(hits, heals)).toBe(true);
    expect(idle(guards, each((e) => void ((e.maxHp = 900), (e.hp = Math.max(1, (e.hp < 200 ? 900 : e.hp) - 3)))))).toBe(false);
    // A foe one hit from his fall, whose fall brings a bigger one: felling him is a hit left undone.
    expect(idle(hits, each((e) => void (e.hp = 1)), true)).toBe(true);
    expect(played(stubMap, newRun(stubMap, { seed: seed(1), difficulty: "hard" }), greedy(stubMap))).not.toHaveProperty("idle");
  });

  // 2026-12-22: what was offered and taken is what the readings of cards are made of.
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
    expect([took.length > 5, rests.length > 0, forks > 0]).toEqual([true, true, true]);
    expect(cards.map((c) => c.took)).toEqual(took);
    expect(cards.every((c) => c.took === null || c.offered.includes(c.took))).toBe(true);
    expect(parts.flatMap((p) => p.rests).filter((r) => r.open.length > 1).map((r) => r.chose)).toEqual(rests);
    const all = parts.flatMap((p) => p.forks);
    expect(all).toHaveLength(forks);
    expect(all.every((f) => f.open.includes("elite") && f.hard === (f.took === "elite"))).toBe(true);
  });

  /** The stub's map with a module that offers `offers` before the first way on; taking one ends the offer. */
  const giving = (offers: readonly HubOffer[]): Game => {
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
        menu: (_g: Game, _run: RunState, r: number | null) => (r === 0 ? offers : []),
        apply: (sim: Sim, _r: number | null, payload: string) => {
          if (payload === "purse") sim.state.run.gold += 30;
          return 1;
        },
        leave: {},
      },
    } as unknown as Mechanic;
    return { ...stubMap, rules: { ...stubMap.rules, mechanics: { ...stubMap.rules.mechanics, risk: gift } } } as Game;
  };
  const PURSE = { payload: "purse", name: "A Purse", price: "1 health" };

  // 2026-12-22: a gift that stood on two screens was counted twice, and one walked past was in no row.
  it("says a gift once with what was taken of it, though it stands on two screens running", () => {
    const game = giving([PURSE]);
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

  it("says an offer the player walked away from as one of which nothing was taken", () => {
    const game = giving([{ ...PURSE, gives: "30 gold." }, { payload: "walk", name: "Walk on", price: "nothing" }]);
    const part = played(game, newRun(game, { seed: seed(3), difficulty: "regular" }), greedy(game), (_s, legal, d) => legal.find((l) => l.key === "mech:gift:walk")?.key ?? d.key);
    expect(part.gifts).toEqual([{ act: 1, offered: ["gift:purse"], names: ["A Purse"], took: [] }]);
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

  /** A kit whose worker plays nothing: what it does with a run is told by the run's seed, and how it loads by the player's name. */
  const kit = testDir("yard-kit-fake-");
  writeFileSync(
    join(kit, "kit-worker.ts"),
    `import { appendFileSync, readFileSync } from "node:fs";
process.on("disconnect", () => process.exit(0));
process.on("message", (m: any) => {
  if (m.t === "ask" && m.ask.player === "broken") process.exit(1);
  if (m.t === "ask" && m.ask.player.startsWith("killed")) {
    // "killed 2 3": the second and the third process to load are killed before they have.
    const file = import.meta.dirname + "/" + m.ask.player;
    appendFileSync(file, "x");
    if (m.ask.player === "killed" || m.ask.player.split(" ").includes(String(readFileSync(file, "utf8").length))) process.kill(process.pid, "SIGKILL");
  }
  if (m.t === "ask") return void process.send!(m.ask.player === "none" ? { t: "cannot", why: "it has no such player" } : { t: "ready", plays: "x" });
  if (m.start.seed === 2) return void process.send!({ t: "bad", id: m.id, why: "it threw" });
  if (m.start.seed === 3) { console.error("out of memory"); process.exit(7); }
  if (m.start.seed === 4) return;
  setTimeout(() => process.send!({ t: "row", id: m.id, row: { seed: m.start.seed } }), 5);
});
`,
  );
  const ask = (player: string) => ({ game: "x", pack: { module: "x", export: "x" }, player, laid: {} });
  const seeds = (...xs: number[]): Start[] => xs.map((seed) => ({ seed, difficulty: "hard", salt: 0 }));
  const starts = (n: number): Start[] => seeds(...Array.from({ length: n }, (_, i) => i + 1));

  // No run plays for ever unseen, and one that breaks is told apart from one that is lost.
  it("one that throws, one whose process dies and one that never ends are each said with why, and every other run is played", async () => {
    const rows: number[] = [];
    const bad = new Map<number, string>();
    await playAll({ yard: kit, kit, ask: ask("some"), starts: starts(12), workers: 2, limitMs: 1500, onRow: (r: PlayedRow) => void rows.push(r.seed), onBad: (s, why) => void bad.set(s.seed, why) });
    expect(rows.sort((a, b) => a - b)).toEqual([1, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect([...bad.keys()].sort()).toEqual([2, 3, 4]);
    expect(bad.get(2)).toBe("it threw");
    expect(bad.get(3)).toMatch(/ended \(code 7\): out of memory/);
    expect(bad.get(4)).toMatch(/no end after/);
  });

  // 2026-12-22: a build was told as one that cannot be played because the machine had killed a process as it loaded.
  it("a worker killed while it loads is started again, and the build is not blamed; a machine that kills each one ends it", async () => {
    const rows: number[] = [];
    const bad: number[] = [];
    const o = { yard: kit, kit, workers: 1, limitMs: 60_000, onRow: (r: PlayedRow) => void rows.push(r.seed), onBad: (s: Start) => void bad.push(s.seed) };
    // The first process dies in the run of seed 3; the two after it before they have loaded.
    expect(await playAll({ ...o, ask: ask("killed 2 3"), starts: seeds(1, 3, 5, 6) })).toBe(null);
    expect([rows, bad]).toEqual([[1, 5, 6], [3]]);
    // Killed before any had loaded: no more the build's doing.
    rows.length = 0;
    expect(await playAll({ ...o, ask: ask("killed 1"), starts: seeds(1, 5) })).toBe(null);
    expect(rows).toEqual([1, 5]);
    await expect(playAll({ ...o, ask: ask("killed"), starts: seeds(1, 5) })).rejects.toThrow(WorkersDied);
  });

  // 2026-12-22: runs cut off by the clock were called broken.
  it("ends when its time is up: the rows so far stand, the runs under way are given up and not called bad, and no other starts", async () => {
    const rows: number[] = [];
    const bad: number[] = [];
    const end = await playAll({ yard: kit, kit, ask: ask("some"), starts: seeds(5, 4, 4, 6, 7), workers: 2, limitMs: 60_000, forMs: 2500, onRow: (r) => void rows.push(r.seed), onBad: (s) => void bad.push(s.seed) });
    expect([end, rows, bad]).toEqual([{ givenUp: seeds(4, 4) }, [5], []]);
  });
});

// 2026-12-22: two players that differed only in the numbers of a file bore one name, and their runs were counted as one's.
it("a player's name says all that is laid on it, a file by what it holds", () => {
  const dir = testDir("yard-kit-name-");
  const by = (file: string, holds: string): string => {
    writeFileSync(join(dir, file), holds);
    return nameOf({ player: " strongest  --omit jab", laid: { habits: "bold", route: "priced", routeNumbers: join(dir, file) } });
  };
  expect(by("one", "1")).toMatch(/^strongest --omit jab --habits bold --route priced --route-numbers [0-9a-f]{8}$/);
  expect([by("two", "2") === by("one", "1"), by("copy", "1") === by("one", "1")]).toEqual([false, true]);
});

const packOf = (game: string): Ask["pack"] => (JSON.parse(readFileSync(join(import.meta.dirname, `../../../games/${game}/game.json`), "utf8")) as { pack: Ask["pack"] }).pack;

// 2026-12-22: a build that keeps a table of its own in its game's folder refused its own strongest player.
it("a game with a table of its own has its strongest player", async () => {
  const p = await playerOf({ game: "delve", pack: packOf("delve"), player: "strongest", laid: {} });
  expect(existsSync(join(import.meta.dirname, "../../../games/delve/players/run-policy.json"))).toBe(true);
  expect(p.plays).toContain("--bot");
  expect(p.plays).not.toContain("yard-table-");
});

describe("a list of cards to take or to leave", () => {
  // 2026-12-22: a name the build does not know forced nothing, and the runs were told as forced ones.
  it("is refused when the build does not know its names", async () => {
    const ask = (player: string) => playerOf({ game: "delve", pack: packOf("delve"), player, laid: {} });
    await expect(ask("strongest --prefer wall --prefer turf")).rejects.toThrow(/no card or relic named wall, turf/);
    await expect(ask("strongest --prefer delve_wall --omit lamp")).rejects.toThrow(/no card or relic named lamp/);
  });

  // 2026-12-22: Delve!'s players held to one kind walked past the first morning in 107 runs of 264; and where cards were
  // drawn at random no run took one, for the roll came out alike on every seed.
  it("leaves the run one of its opening offers, told to leave every one of them or drawing at random", async () => {
    const { OPENING } = await import("../../../games/delve/content/seeds.ts");
    const omit = OPENING.map((k) => `--omit delve_${k}`).join(" ");
    const cardsOf = async (player: string, laid: Ask["laid"], seeds: readonly number[]) => {
      const p = await playerOf({ game: "delve", pack: packOf("delve"), player, laid });
      return Promise.all(seeds.map(async (seed) => (await p.play({ seed, difficulty: "hard", salt: 0 }, { fights: 4 })).cards));
    };
    for (const cards of await cardsOf(`--skill greedy ${omit}`, {}, [2000003, 2000010])) {
      expect(cards[0]!.took).not.toBeNull();
      expect(cards.slice(1).filter((c) => c.took !== null && omit.includes(`--omit ${c.took}`))).toEqual([]);
    }
    const drawn = await cardsOf("--skill greedy", { draft: "random:0.5" }, [2000003, 2000010, 2000011]);
    expect(drawn.map((cards) => cards[0]!.took)).not.toContain(null);
    expect(new Set(drawn.flatMap((cards) => cards.slice(1).map((c) => c.took !== null)))).toEqual(new Set([true, false]));
  });
});
