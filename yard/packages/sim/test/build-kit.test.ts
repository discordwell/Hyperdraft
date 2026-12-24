// The kit that goes into a build (src/kit.ts), and not the pieces a run carries to its last boss (kit.test.ts). Held
// here: each file imports only what is sure to be in the build; laying the kit writes over nothing; a run read into a row
// says what the sim's own harness says of it; and the workers' list outlives a run that fails, dies or never ends.

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Action, Game, GameState, HubOffer, LegalAction, MapRules, Mechanic, Observation, RunState, Sim } from "@yard/core";
import { actionKey, addEnemy, cardId, cloneState, legalAction, newRun, observe, seed, step } from "@yard/core";
import type { Bot, Decision } from "../src/index.ts";
import { RUN_DEFAULTS, makeBot, newStats, parseFlags, playMeasuredRun, publicModel, splitFlags } from "../src/index.ts";
import { RunRecord } from "../src/kit-record.ts";
import type { RunPart } from "../src/kit-record.ts";
import type { Ask, PlayedRow, Start } from "../src/kit-play.ts";
import { playerOf } from "../src/kit-play.ts";
import { signedFlags } from "../src/signed-table.ts";
import { CannotPlay, WorkersDied, nameOf, playAll } from "../src/kit-runner.ts";
import { KIT, kitHash, layKit } from "../src/kit.ts";
import { MENDS, mendBuild, withClock, withClockAtRoot, withLasting, withRestKeys, withLossAtRoot, withActs, withLossUnder, withWonWorth } from "../src/kit-mend.ts";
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

  it("and the mends take from the engine only names that every build has, but for one they look for first", () => {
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
      "trials.ts": ["LAST_STOP", "UNKNOWN_STOP", "bossCase", "caseAt", "caseDef", "createLog", "finishEndedEncounters", "kindPools", "leadDef", "mapView", "routeCase", "seed", "startEncounter", "step", "topTier"],
      "honest-sample.ts": ["hash32", "kindPools", "mapRulesOf", "mapView", "publicSample", "rngKeys", "seed", "shuffled"],
    };
    for (const f of [...KIT, ...MENDS.slice(1)]) {
      const code = readFileSync(join(SRC, f), "utf8").replace(/^\s*(\/\/|\*|\/\*).*$/gm, "");
      const named = [...code.matchAll(/^import \{([^}]*)\} from "@yard\/core";/gm)].flatMap((m) => m[1]!.split(",").map((n) => n.trim()));
      // A kit file reads its own optional names off the module and looks first; a mend's are in the search's inner loop.
      const read = (KIT as readonly string[]).includes(f) ? [] : [...code.replace(/\bcore as (?:\{|Partial<).*$/gm, "").matchAll(/(?<!typeof )\bcore\.(\w+)/g)].map((m) => m[1]!);
      expect([f, [...named, ...read].filter((n) => !sure.includes(n) && !only[f]?.includes(n))]).toEqual([f, []]);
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
  const now = { model: readFileSync(join(SRC, "model.ts"), "utf8"), eval: readFileSync(join(SRC, "eval.ts"), "utf8"), search: readFileSync(join(SRC, "turn-search.ts"), "utf8"), bots: readFileSync(join(SRC, "bots.ts"), "utf8") };
  // This tree's files as they stood while a state the run lives in could be worth less than a death.
  const cheapDeath = {
    eval: now.eval.replace(/^import \{ aboveTheLoss \}.*\n/m, "").replace("aboveTheLoss(v + lastingValue(es) - timeCost(ctx.clock, es), w.loss);", "v + lastingValue(es) - timeCost(ctx.clock, es);"),
    bots: now.bots
      .replace(/^import \{ (evaluate|lossUnder) \}.*\n/gm, "")
      .replace(/    const params = lossUnder.*\n/, "")
      .replace("sample, params, counter)", "sample, this.params, counter)")
      .replace("const { ahead } = params;", "const { ahead } = this.params;")
      .replace("result, params, ahead", "result, this.params, ahead")
      .replace("lossUnder(this.params, (w) => evaluate(es, w))", "this.params"),
  };
  // Its eval.ts as it stood while an open fight was held under a win with the open fight's own worth.
  const openWorth = cheapDeath.eval.replace("import { lastingValue, wonWorth }", "import { lastingValue }").replace("mechValue, missPaidExtra", "mechValue, mechWonValue, missPaidExtra").replace("+ wonWorth(es) +", "+ (mechWonValue(es) ?? mechValue(es)) +");
  // And that and turn-search.ts before a long fight paid for its time.
  const untimed = {
    eval: openWorth
      .replace(/^import .*"\.\/clock\.ts";\n/gm, "")
      .replace("; readonly clock?: Clock };", " };")
      .replace(" - timeCost(ctx.clock, es);", ";")
      .replace(/  v \+= cameAnyway.*\n/, "")
      .replace(/  const dogged = .*\n/, "")
      .replace("underTheWin(v - dogged, ", "underTheWin(v, ")
      .replace(" - paid - dogged);", " - paid);"),
    search: now.search.replace(/^import \{ clocked \}.*\n/m, "").replace("clocked(rootContext(game, root, params, counter), simIn(game, root))", "rootContext(game, root, params, counter)"),
  };
  // And its files before a fight's lasting changes to the deck were priced and keyed.
  const unpriced = {
    model: now.model.replace(/^import \{ deckKey \}.*\n/m, "").replace(" + deckKey(es, true);", ";"),
    eval: untimed.eval
      .replace(/^import \{ lastingValue \}.*\n/m, "")
      .replace(/^export function evaluate\(.*\n(?:  .*\n)*\}\n/m, "")
      .replace("function fightValue(es: EncSim, w: EvalWeights, ctx: LeafContext)", "export function evaluate(es: EncSim, w: EvalWeights = EVAL_WEIGHTS, ctx: LeafContext = NO_CONTEXT)"),
  };
  // And model.ts before the keys held the rest of a position: a hosted build of the morning of 2026-12-22 has this text.
  const before = unpriced.model
    .replace('import { restKey } from "./rest-key.ts";\n', "")
    .replace("return k + restKey(es);", "return k;")
    .replace("return k + restKey(es, true);", "return k;")
    .replace("|${JSON.stringify((es.run as { mech?: unknown }).mech) ?? \"\"}`;", "`;");
  const code = (text: string): string[] => text.split("\n").filter((l) => !/^\s*(import |\/\*\*|\*|\/\/|$)/.test(l)).sort();
  const text = (made: ReturnType<typeof withRestKeys>): string => {
    if ("why" in made) throw new Error(made.why);
    return made.text;
  };

  it("puts the rest of a position in both keys and in a won fight's, once, and refuses a search it does not know", () => {
    expect(before).not.toContain("restKey");
    expect(unpriced.model).not.toContain("deckKey");
    for (const old of [before, unpriced.model]) {
      const made = text(withRestKeys(old));
      expect(code(made)).toEqual(code(now.model));
      expect(withRestKeys(made)).toEqual({ text: made });
    }
    expect(withRestKeys(now.model)).toEqual({ text: now.model });
    expect(withRestKeys(before.replace("export function outcomeKey", "export function endKey"))).toEqual({ why: "its outcomeKey is not written as the mend expects" });
    expect(withRestKeys(unpriced.model.replace("return `won|", "return `ended|"))).toEqual({ why: "its outcomeKey of a won fight is not written as the mend expects" });
  });

  it("has every leaf charge for what the fight does to the deck, once, and refuses an evaluate it does not know", () => {
    expect(unpriced.eval).not.toMatch(/lastingValue|fightValue/);
    const made = text(withLasting(unpriced.eval));
    expect(code(made)).toEqual(code(untimed.eval));
    expect(withLasting(made)).toEqual({ text: made });
    expect(withLasting(openWorth)).toEqual({ text: openWorth });
    expect(withLasting(unpriced.eval.replace("export function evaluate(", "export function worth("))).toEqual({ why: "its evaluate is not written as the mend expects" });
  });

  it("has a long fight pay for its time, from its search's root to every leaf, once, and refuses a leaf or a root it does not know", () => {
    expect([...code(untimed.eval), ...code(untimed.search)].join("\n")).not.toMatch(/\bclock|Clock\b|timeCost|cameAnyway|dogged/);
    for (const [mend, old, is] of [[withClock, untimed.eval, openWorth], [withClockAtRoot, untimed.search, now.search]] as const) {
      const made = text(mend(old));
      expect(code(made)).toEqual(code(is));
      expect(mend(made)).toEqual({ text: made });
      expect(mend(is)).toEqual({ text: is });
    }
    // A build from before a run could be hounded has nothing of it to mend.
    const older = untimed.eval.replace(" - (hounded(es) ? HOUNDED : 0)", "").replace(" - paid);", ");");
    expect(text(withClock(older))).toContain("return underTheWin(v, ");
    for (const was of ["readonly dues: ", "v + lastingValue(es)", "  return underTheWin(v, "]) expect(withClock(untimed.eval.replace(was, "x"))).toEqual({ why: "its leaf is not written as the mend expects" });
    expect(withClockAtRoot(untimed.search.replace("ctx ?? rootContext(", "ctx ?? known("))).toEqual({ why: "its searchTurn is not written as the mend expects" });
    expect(withClockAtRoot(untimed.search.replaceAll("payloadsOf", "spendOf"))).toEqual({ why: "its engine ends a turn another way" });
  });

  it("holds an open fight under what a win would hold, once, and leaves a leaf from before that as it is", () => {
    expect(openWorth).not.toContain("wonWorth(es)");
    expect(code(withWonWorth(openWorth))).toEqual(code(cheapDeath.eval));
    for (const same of [now.eval, "another build's\n"]) expect(withWonWorth(same)).toBe(same);
  });

  it("keeps a death worth less than any state the run lives in, once, at the leaf and where a turn's search begins, and leaves a player written otherwise as it is", () => {
    expect(cheapDeath.eval + cheapDeath.bots).not.toMatch(/aboveTheLoss|lossUnder/);
    for (const [mend, old, is] of [[withLossUnder, cheapDeath.eval, now.eval], [withLossAtRoot, cheapDeath.bots, now.bots]] as const) {
      const made = text(mend(old));
      expect(code(made)).toEqual(code(is));
      expect(mend(made)).toEqual({ text: made });
      expect(mend(is)).toEqual({ text: is });
    }
    // One the clock does not fit pays for no time.
    expect(text(withLossUnder(text(withLasting(unpriced.eval))))).toContain("aboveTheLoss(v + lastingValue(es), w.loss);");
    expect(withLossUnder(unpriced.eval)).toEqual({ why: "its leaf is not written as the mend expects" });
    expect(withLossAtRoot(cheapDeath.bots.replace("takeChoice(es, this.params", "takeOne(es, this.params"))).toEqual({ why: "its turn player is not written as the mend expects" });
  });

  it("has the acts of a game that lists no ways of playing a card searched beside its plays, once", () => {
    const moves = readFileSync(join(SRC, "moves.ts"), "utf8");
    const alone = moves.replace('return [...plays, ...mechActs(es, "rest")].map(', "return plays.map(");
    expect(alone).not.toBe(moves);
    for (const text of [alone, moves]) expect(withActs(text)).toBe(moves);
    expect(withActs("a build's from before\n")).toBe("a build's from before\n");
  });

  it("brings files that import only what comes with them or what every build has", () => {
    // Else the build it is laid in cannot be played at all (2026-12-22: rest-key.ts took a word from moves.ts, new that day).
    const everyBuild = ["bot.ts", "bots.ts", "eval.ts", "harness.ts", "lookahead.ts", "model.ts", "policy.ts", "run-policy.ts", "turn-search.ts"];
    for (const f of MENDS.filter((m) => m !== "kit-mend.ts")) {
      const from = [...readFileSync(join(SRC, f), "utf8").matchAll(/ from "\.\/([^"]+)"/g)].map((m) => m[1]!);
      expect(from.filter((x) => !(MENDS as readonly string[]).includes(x) && !everyBuild.includes(x)), f).toEqual([]);
    }
  });

  it("is made in the build's copy whole or not at all, and made again by a newer checkout", () => {
    const yard = testDir("yard-mend-");
    const src = join(yard, "packages/sim/src");
    mkdirSync(src, { recursive: true });
    writeFileSync(join(src, "model.ts"), before);
    writeFileSync(join(src, "turn-search.ts"), untimed.search);
    writeFileSync(join(src, "bots.ts"), "another player\n");
    writeFileSync(join(src, "moves.ts"), "another list of moves\n");
    writeFileSync(join(src, "eval.ts"), "another build's\n");
    writeFileSync(join(src, "rest-key.ts"), "an older checkout's\n");
    writeFileSync(join(src, "own-table.ts"), "the build's own\n");
    expect(() => mendBuild(yard)).toThrow("(packages/sim/src/eval.ts): its evaluate is not written as the mend expects");
    expect(readFileSync(join(src, "model.ts"), "utf8")).toBe(before);
    writeFileSync(join(src, "eval.ts"), unpriced.eval);
    // A search the clock does not fit is mended of the rest all the same, and its turns' ends stay as they were.
    const other = untimed.search.replace("ctx ?? rootContext(", "ctx ?? known(");
    writeFileSync(join(src, "turn-search.ts"), other);
    expect(mendBuild(yard)).toEqual({ clock: false });
    expect(readFileSync(join(src, "turn-search.ts"), "utf8")).toBe(other);
    expect(readFileSync(join(src, "eval.ts"), "utf8")).toBe(text(withLossUnder(withWonWorth(text(withLasting(unpriced.eval))))));
    expect(readFileSync(join(src, "bots.ts"), "utf8")).toBe("another player\n");
    expect(readFileSync(join(src, "model.ts"), "utf8")).toContain("restKey(es, true)");
    writeFileSync(join(src, "turn-search.ts"), untimed.search);
    writeFileSync(join(src, "bots.ts"), cheapDeath.bots);
    expect(mendBuild(yard)).toEqual({ clock: true });
    expect(mendBuild(yard)).toEqual({ clock: true });
    expect(readdirSync(src).sort()).toEqual(["bots.ts", "clock.ts", "deck-change.ts", "eval.ts", "fingerprint.ts", "health-left.ts", "honest-sample.ts", "lasting.ts", "loss.ts", "model.ts", "moves.ts", "own-table.ts", "rest-key.ts", "trials.ts", "turn-search.ts"]);
    for (const f of ["rest-key.ts", "deck-change.ts", "fingerprint.ts", "health-left.ts", "lasting.ts", "clock.ts", "loss.ts"]) expect(readFileSync(join(src, f), "utf8")).toBe(readFileSync(join(SRC, f), "utf8"));
    expect(readFileSync(join(src, "own-table.ts"), "utf8")).toBe("the build's own\n");
    expect(readFileSync(join(src, "model.ts"), "utf8")).toContain("restKey(es, true)");
    expect(readFileSync(join(src, "eval.ts"), "utf8")).toContain("aboveTheLoss(v + lastingValue(es) - timeCost(ctx.clock, es), w.loss)");
    expect(readFileSync(join(src, "bots.ts"), "utf8")).toContain("lossUnder(");
    expect(readFileSync(join(src, "eval.ts"), "utf8")).toContain("+ wonWorth(es) +");
    expect(readFileSync(join(src, "turn-search.ts"), "utf8")).toContain("clocked(");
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
      // What the health went to adds up to what the fight cost, and the run holds at its last fight the cards it had by then.
      expect(row.fights.map((f) => f.hpIn - f.health!.hits - f.health!.pastBlock + f.health!.healed)).toEqual(row.fights.map((f) => f.hpOut));
      expect(row.fights.every((f) => f.held!.deck.length > 0 && f.held!.gold >= 0)).toBe(true);
      expect(row.fights.map((f) => f.held!.relics.length)).toEqual(row.fights.map((f) => f.held!.relics.length).sort((x, y) => x - y));
    }
    expect(seen.size).toBeGreaterThan(0);
  });

  it("names a card with a plus for each tier it was raised", () => {
    // 2026-12-23: a row put one plus on a better card however far it was raised, so Delve!'s decks at tiers 2 to 4 all read alike.
    const start = newRun(stubMap, { seed: seed(1), difficulty: "hard" });
    const [once, twice] = Object.values(start.run.deck);
    const deck = { ...start.run.deck, [once!.uid]: { ...once!, tier: 1 }, [twice!.uid]: { ...twice!, tier: 2 } };
    const row = played(stubMap, { ...start, run: { ...start.run, deck } }, greedy(stubMap));
    expect(row.fights[0]!.held!.deck.slice(0, 2)).toEqual([`${once!.card}+`, `${twice!.card}++`]);
  });

  it("says how a turn was ended where it was not the plain way, with the foes' health before and after", () => {
    const start = newRun(stubMap, { seed: seed(1), difficulty: "hard" });
    const bot = greedy(stubMap);
    const rec = new RunRecord(stubMap, start);
    let s = start;
    while (s.screen.screen !== "encounter") {
      const obs = observe(stubMap, s);
      const { action } = legalAction(stubMap, s, bot.decide(obs, publicModel(stubMap, s)).key)!;
      const r = step(stubMap, s, action, { events: true });
      if (!r.ok) throw new Error("refused");
      rec.step(s, obs, action, r.state, r.events);
      s = r.state;
    }
    const fight = s.screen;
    const health = (screen: typeof fight): number => screen.enc.enemies.reduce((n, e) => n + e.hp, 0);
    const hurt: GameState = { ...s, screen: { ...fight, enc: { ...fight.enc, enemies: fight.enc.enemies.map((e) => ({ ...e, hp: e.hp - 1 })) } } };
    const end = (payload: string, after: GameState): void => rec.step(s, observe(stubMap, s), { t: "endTurn", payload }, after, []);
    end("1,2", hurt);
    end("1,2:wo", hurt);
    end(":wo", { ...s, screen: { screen: "over", result: "won" } as unknown as GameState["screen"] });
    const n = health(fight);
    expect(rec.finish(s).fights.at(-1)!.ends).toEqual([
      { turn: 1, how: "wo", foes: n, left: n - fight.enc.enemies.length, of: fight.enc.enemies.reduce((m, e) => m + e.maxHp, 0) },
      { turn: 1, how: "wo", foes: n, left: 0, of: fight.enc.enemies.reduce((m, e) => m + e.maxHp, 0) },
    ]);
  });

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

  it("says of each visit to a shop which relics it had, which could be paid, and which were bought", () => {
    const start = newRun(stubMap, { seed: seed(3), difficulty: "regular" });
    const rec = new RunRecord(stubMap, start);
    const buy = (relic: string): Action => ({ t: "buyRelic", relic }) as Action;
    const leave = { t: "leaveFence" } as Action;
    const at = (sold: readonly string[], can: readonly string[]): Observation => {
      const relics = ["bell", "coin", "crown"].map((relic) => ({ relic, name: relic, text: "", price: 150, sold: sold.includes(relic) }));
      return { ...observe(stubMap, start), screen: { view: "fence", cards: [], relics }, legal: [...can.map(buy), leave].map((action) => ({ key: actionKey(action), action })) } as unknown as Observation;
    };
    rec.step(start, at([], ["bell", "coin"]), buy("coin"), start, []);
    rec.step(start, at(["coin"], ["bell"]), leave, start, []);
    rec.step(start, observe(stubMap, start), leave, start, []);
    rec.step(start, at(["coin"], []), leave, start, []);
    expect(rec.finish(start).shelf).toEqual([
      { act: 1, offered: ["bell", "coin", "crown"], could: ["bell", "coin"], took: ["coin"] },
      { act: 1, offered: ["bell", "crown"], could: [], took: [] },
    ]);
  });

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
    const answered = (act: string) => played(game, newRun(game, { seed: seed(3), difficulty: "regular" }), greedy(game), (_s, legal, d) => legal.find((l) => l.key === `mech:gift:${act}`)?.key ?? d.key).gifts;
    const seen = { act: 1, offered: ["gift:purse"], names: ["A Purse"] };
    expect(answered("walk")).toEqual([{ ...seen, took: [] }]);
    expect(answered("purse")).toEqual([{ ...seen, took: ["gift:purse"] }]);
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

  it("a build that cannot make the player ends it at once, and says so", async () => {
    const t = Date.now();
    await expect(playAll({ yard: kit, kit, ask: ask("none"), starts: starts(5), workers: 2, limitMs: 60_000, onRow: () => {}, onBad: () => {} })).rejects.toThrow(CannotPlay);
    expect(Date.now() - t).toBeLessThan(30_000);
    expect(existsSync(kit)).toBe(true);
    await expect(playAll({ yard: kit, kit, ask: ask("broken"), starts: starts(5), workers: 2, limitMs: 60_000, onRow: () => {}, onBad: () => {} })).rejects.toThrow(CannotPlay);
  });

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

  it("ends when its time is up: the rows so far stand, the runs under way are given up and not called bad, and no other starts", async () => {
    const rows: number[] = [];
    const bad: number[] = [];
    const end = await playAll({ yard: kit, kit, ask: ask("some"), starts: seeds(5, 4, 4, 6, 7), workers: 2, limitMs: 60_000, forMs: 4000, onRow: (r) => void rows.push(r.seed), onBad: (s) => void bad.push(s.seed) });
    expect([end, rows, bad]).toEqual([{ givenUp: seeds(4, 4) }, [5], []]);
  });
});

describe("a player's name", () => {
  it("says all that is laid on it, a file by what it holds: with other numbers in it, it is another player", () => {
    const dir = testDir("yard-kit-name-");
    const [one, two, copy] = ["one", "two", "copy"].map((f) => join(dir, f)) as [string, string, string];
    writeFileSync(one, "1");
    writeFileSync(two, "2");
    writeFileSync(copy, "1");
    const by = (routeNumbers: string): string => nameOf({ player: "strongest", laid: { habits: "bold", route: "priced", routeNumbers, draft: "none" } });
    expect(by(one)).toMatch(/^strongest --habits bold --route priced --route-numbers [0-9a-f]{8} --draft none$/);
    expect(by(two)).not.toBe(by(one));
    expect(by(copy)).toBe(by(one));
    expect(nameOf({ player: " strongest  --omit jab", laid: {} })).toBe("strongest --omit jab");
  });
});

describe("a build that refuses the table in its own game's folder", () => {
  it("is handed the same table with the game's name in it, and its own file stays as it was", () => {
    const yard = testDir("yard-signed-");
    const folder = join(yard, "games/mine");
    mkdirSync(join(folder, "players"), { recursive: true });
    const own = join(folder, "players/run-policy.json");
    const text = JSON.stringify({ version: 1, weights: { rest: 2 } });
    writeFileSync(own, text);
    const mine = { id: "mine", name: "Mine" };
    const flags = ["--bot", "p4", "--policy", "games/mine/players/run-policy.json", "--probes", "1"];
    const signed = signedFlags(flags, yard, folder, mine)!;
    expect(signed.filter((_f, i) => i !== 3)).toEqual(flags.filter((_f, i) => i !== 3));
    expect(JSON.parse(readFileSync(signed[3]!, "utf8"))).toEqual({ version: 1, weights: { rest: 2 }, fitted: { game: "mine", name: "Mine" } });
    expect(readFileSync(own, "utf8")).toBe(text);
    // Another game's table, one that names its game, and no table at all are none of this file's business.
    expect(signedFlags(flags, yard, join(yard, "games/other"), mine)).toBeNull();
    expect(signedFlags(["--bot", "p4"], yard, folder, mine)).toBeNull();
    writeFileSync(own, JSON.stringify({ version: 1, weights: {}, fitted: { game: "other", name: "Other" } }));
    expect(signedFlags(flags, yard, folder, mine)).toBeNull();
  });

  it("has its strongest player all the same: every game here that keeps a table of its own", async () => {
    const games = join(import.meta.dirname, "../../../games");
    const own = readdirSync(games).filter((id) => existsSync(join(games, id, "players/run-policy.json")));
    expect(own.length).toBeGreaterThan(0);
    for (const id of own) {
      const { pack } = JSON.parse(readFileSync(join(games, id, "game.json"), "utf8")) as { pack: Ask["pack"] };
      const p = await playerOf({ game: id, pack, player: "strongest", laid: {} });
      expect(p.plays, id).toContain("--bot");
      expect(p.plays, id).not.toContain("yard-table-");
    }
  });
});

describe("a list of cards to take or to leave", () => {
  const ask = async (player: string): Promise<string> => {
    const { pack } = JSON.parse(readFileSync(join(import.meta.dirname, "../../../games/delve/game.json"), "utf8")) as { pack: Ask["pack"] };
    return (await playerOf({ game: "delve", pack, player, laid: {} })).plays;
  };

  it("is refused when the build knows none of its names, since it would play the player unforced", async () => {
    await expect(ask("strongest --prefer wall --prefer turf")).rejects.toThrow(/--prefer: this build has no card or relic named wall, turf\. Its cards are named like delve_/);
    await expect(ask("strongest --prefer delve_wall --omit lamp")).rejects.toThrow(/--omit: this build has no card or relic named lamp/);
  });

  it("takes one of the run's opening offers though its lists leave out every one of them", async () => {
    // 2026-12-22: Delve!'s players held to one kind walked past the first morning in 107 runs of 264.
    const { pack } = JSON.parse(readFileSync(join(import.meta.dirname, "../../../games/delve/game.json"), "utf8")) as { pack: Ask["pack"] };
    const { OPENING } = await import("../../../games/delve/content/seeds.ts");
    const omit = OPENING.map((k) => `--omit delve_${k}`).join(" ");
    const p = await playerOf({ game: "delve", pack, player: `--skill greedy ${omit}`, laid: {} });
    for (const seed of [2000003, 2000010]) {
      const { cards } = await p.play({ seed, difficulty: "hard", salt: 0 });
      expect(cards[0]!.took).not.toBeNull();
      expect(cards.slice(1).filter((c) => c.took !== null && omit.includes(`--omit ${c.took}`))).toEqual([]);
    }
  });

  it("takes one of them where its cards are drawn at random too, and still draws the rest", async () => {
    // 2026-12-22: the roll that takes a card or none came out alike on every seed there, so no drawn run took one.
    const { pack } = JSON.parse(readFileSync(join(import.meta.dirname, "../../../games/delve/game.json"), "utf8")) as { pack: Ask["pack"] };
    const played = async (draft: string) => {
      const p = await playerOf({ game: "delve", pack, player: "--skill greedy", laid: { draft } });
      return Promise.all([2000003, 2000010, 2000011].map(async (seed) => (await p.play({ seed, difficulty: "hard", salt: 0 })).cards));
    };
    const drawn = await played("random:0.5");
    expect(drawn.map((cards) => cards[0]!.took)).not.toContain(null);
    const rest = drawn.flatMap((cards) => cards.slice(1).map((c) => c.took !== null));
    expect([rest.includes(true), rest.includes(false)]).toEqual([true, true]);
    expect((await played("none")).flat().filter((c) => c.from !== "shop" && c.took !== null)).toEqual([]);
  });

  it("is played when some of its names are of a newer build", async () => {
    expect(await ask("strongest --prefer delve_wall --prefer delve_not_yet")).toContain("--prefer delve_wall");
  });
});
