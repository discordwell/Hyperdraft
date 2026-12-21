// The forks' runner (players/forks.ts, record.ts, decks.ts, measures.ts) and the job that runs it (bible/forks.json's
// `job`; T4 unit forks, 2026-12-19). The forks file is read as T5 reads it; every fork has its population and measure,
// and every arm its chunk; the populations are built without playing; every arm's sets apply to the tunings the pack
// states, and a path that does not exist is refused. A turn's end is read on planted states of the fixture's small game
// (test/helpers/fixture.ts); the last block plays the pack through the forks' own seats.

import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { cardId, contentAt, legalActions, step } from "../../../packages/core/src/index.ts";
import { makeBot } from "../../../packages/sim/src/index.ts";
import { parseSpec } from "../../../harness/cmd/job.ts";
import { forksJob } from "../../../harness/jobs/T5.job.ts";
import { BASIC, FIGHTS, NAMED, STARTER } from "../content/keys.ts";
import { cardOf, idOf } from "../mechanics/fall/data.ts";
import { FALL_TUNING } from "../mechanics/fall/tuning.ts";
import { join as joinFloor } from "../mechanics/fall/floor.ts";
import { fallEndTurn } from "../mechanics/fall/payload.ts";
import { fallOf } from "../mechanics/state.ts";
import type { FallPayload, PelagicTuning } from "../mechanics/types.ts";
import { parsePayload } from "../mechanics/types.ts";
import { LOOK_COUNTS, ROUTES, SHAPES, SHAPE_DECKS, STARTER_SPELLS, deckKeys, lookDeck, routeDecks } from "../players/decks.ts";
import type { Unit } from "../players/forks.ts";
import { ACT1_FIGHTS, FORKS_FILE, POPULATIONS, ROUTES_FIGHTS, Seats, applySets, armGame, dealt, gather, liftTableFor, loadPack, missingCards, neverStrikingGame, playUnit, readForks, seedsAt, woundsWithNoStrike } from "../players/forks.ts";
import { MEASURED, lateOf, measuresOf } from "../players/measures.ts";
import type { FightRecord, RunRecord } from "../players/record.ts";
import { differs, fightStart, neverStrikes, noInk, playFight, playRun, quietOf } from "../players/record.ts";
import { edit, flat, read } from "./helpers/fight.ts";
import { HUNT, deal, game as fixture } from "./helpers/fixture.ts";

const raw = JSON.parse(readFileSync(FORKS_FILE, "utf8")) as { forks: unknown[]; job: Record<string, unknown> };
const forks = readForks(raw);
const SEEDS = seedsAt("dev", 0, 60);

describe("the forks file", () => {
  it("is read as the probes stage reads it, and every fork has a population and a measure, and each of them a fork", () => {
    expect(() => forksJob(raw, "bible/forks.json")).not.toThrow();
    const ids = forks.map((f) => f.id).sort();
    expect(Object.keys(POPULATIONS).sort()).toEqual(ids);
    expect([...MEASURED].sort()).toEqual(ids);
  });

  it("names each arm once, with sets, and builds the first arm of each fork as the pack stands", () => {
    for (const f of forks) {
      expect(new Set(f.arms.map((a) => a.name)).size, f.id).toBe(f.arms.length);
      expect(f.arms[0]!.sets, f.id).toEqual({});
    }
  });
});

describe("the job", () => {
  const job = raw.job;
  const spec = parseSpec(forksJob(raw, "bible/forks.json").job, "forks.json");

  it("parses as a job spec, one chunk an arm, each on the job's dev seeds from the pool's first", () => {
    // A fork the job lacks a tool for (F12, the shop's lean, until the trunk's shop shelves land; LN2068a) has no chunk:
    // its arms would play the same game, and the job names it refused instead.
    const lacked = forks.filter((f) => (spec.lacks ?? []).some((l) => l.part.startsWith(`F${forks.indexOf(f) + 1} ${f.id}:`)));
    expect(lacked.map((f) => f.id)).toEqual(["shop-lean"]);
    const arms = forks.filter((f) => !lacked.includes(f)).flatMap((f) => f.arms.map((a) => `${f.id}-${a.name}`));
    expect(spec.chunks.map((c) => c.id)).toEqual(arms);
    expect(spec.arms).toBe(arms.length);
    for (const c of spec.chunks) expect([c.from, c.to]).toEqual([0, job["seeds"]]);
  });

  it("runs this command for each chunk: its fork and arm, the dev pool, and the job's placeholders", () => {
    for (const c of spec.chunks) {
      const cmd = c.cmd!;
      const at = (flag: string) => cmd[cmd.indexOf(flag) + 1];
      expect(cmd.slice(0, 2)).toEqual(["node", "games/pelagic/players/forks.ts"]);
      const fork = forks.find((f) => f.id === at("--fork"));
      expect(fork?.arms.some((a) => a.name === at("--arm"))).toBe(true);
      expect(`${at("--fork")}-${at("--arm")}`).toBe(c.id);
      expect([at("--pool"), at("--from"), at("--to"), at("--workers"), at("--out")]).toEqual(["dev", "{from}", "{to}", "{workers}", "{out}"]);
    }
  });
});

describe("the arms apply", () => {
  it("each arm's sets change exactly their paths on the tunings the pack states", () => {
    // The fixture deals by F15's first-built draw (helpers/fixture.ts FIXTURE_DRAW); the pack states its own.
    const t = fixture.content.tuning as PelagicTuning;
    const stated: Game = { ...fixture, content: { ...fixture.content, tuning: { ...t, mech: { ...t.mech, fall: FALL_TUNING } } as PelagicTuning } };
    for (const f of forks)
      for (const a of f.arms) {
        const g = armGame(f, a, stated);
        for (const [path, value] of Object.entries(a.sets)) {
          expect(contentAt(g.content, path), `${f.id} ${a.name} ${path}`).toEqual(value);
          expect(contentAt(stated.content, path), `${f.id} ${a.name} ${path}`).not.toEqual(value);
        }
      }
  });

  it("refuses a path that does not exist, and a list given a scalar", () => {
    expect(() => applySets(fixture, { "tuning.mech.fall.noSuchSwitch": 1 }, "planted")).toThrow(/tuning\.mech\.fall\.noSuchSwitch does not exist/);
    expect(() => applySets(fixture, { "tuning.mech.fall.lean.reward": 3 }, "planted")).toThrow(/cannot take 3/);
  });
});

describe("the populations", () => {
  const unitsOf = (fork: string, seeds = SEEDS): Unit[] => POPULATIONS[fork]!.units(seeds);
  const runs = (us: readonly Unit[]) => us.filter((u): u is Extract<Unit, { kind: "run" }> => u.kind === "run");

  it("are built the same way twice, from the forks' own decks and the pack's fights", () => {
    const keys = FIGHTS.map((f) => f.key);
    for (const f of forks) {
      const us = unitsOf(f.id);
      expect(us.length, f.id).toBeGreaterThan(0);
      expect(unitsOf(f.id)).toEqual(us);
      for (const u of us) if (u.kind !== "run") expect(keys, `${f.id}: ${u.fight}`).toContain(u.fight);
      for (const u of us) if (u.kind === "dummy") expect(Object.keys(routeDecks(u.route)), `${f.id}: ${u.deck}`).toContain(u.deck);
    }
  });

  it("play every arm's base runs on every seed, by the reference player", () => {
    for (const f of forks) {
      const base = runs(unitsOf(f.id)).filter((u) => u.tag === "run");
      expect(base.map((u) => u.seed), f.id).toEqual(SEEDS.map((s) => s.seed));
      expect(new Set(base.map((u) => u.player)), f.id).toEqual(new Set(["reference"]));
    }
  });

  it("read the routes decks on the pool's first 48 seeds alone, so a job cut into chunks reads each fight once", () => {
    for (const f of ["eel", "vent-pay", "ink-line"]) {
      const late = POPULATIONS[f]!.units(seedsAt("dev", 40, 60)).filter((u) => u.kind === "dummy");
      expect(new Set(late.map((u) => u.seed)), f).toEqual(new Set(seedsAt("dev", 40, 48).map((s) => s.seed)));
      for (const u of late) expect(ROUTES_FIGHTS).toContain(u.fight);
    }
  });

  it("give each fork the players and fights its measure reads", () => {
    const shadowed = (f: string) => new Set(runs(unitsOf(f)).flatMap((u) => u.shadows));
    expect(shadowed("foe")).toEqual(new Set(["greedy"]));
    expect(shadowed("bold")).toEqual(new Set(["never-strikes"]));
    expect(shadowed("bite-price")).toEqual(new Set(["never-strikes"]));
    expect(shadowed("keeps-place")).toEqual(new Set(["without"]));
    expect(runs(unitsOf("ink-bill")).filter((u) => u.player === "no-ink").length).toBe(SEEDS.length);
    expect(new Set(runs(unitsOf("colours")).map((u) => u.shape))).toEqual(new Set([null, "splash", "mono"]));
    const looks = unitsOf("stacking").filter((u): u is Extract<Unit, { kind: "fight" }> => u.kind === "fight");
    expect(looks.length).toBe(SEEDS.length * LOOK_COUNTS.length);
    for (const u of looks) expect(ACT1_FIGHTS).toContain(u.fight);
  });
});

describe("the decks", () => {
  it("hold only the pool's named cards, the starter's and the basics, and its keepsakes", () => {
    expect(missingCards(fixture, deckKeys())).toEqual([]);
    const named = new Set<string>([...Object.values(NAMED).flat(), ...STARTER, ...Object.values(BASIC)]);
    for (const k of deckKeys()) expect(named.has(k) || fixture.content.relics[idOf(k) as keyof Game["content"]["relics"]] !== undefined, k).toBe(true);
  });

  it("build each route's four decks on one base: the scaler alone, the partners alone, both", () => {
    for (const r of ROUTES) {
      const d = routeDecks(r);
      const base = d[`${r}-base`]!.cards;
      expect(base.length).toBe(STARTER.length);
      expect(d[`${r}-alone`]!.cards.slice(0, base.length)).toEqual(base);
      expect(d[`${r}-partners`]!.cards.slice(0, base.length)).toEqual(base);
      const whole = d[r]!.cards;
      expect([...whole].sort()).toEqual([...d[`${r}-alone`]!.cards, ...d[`${r}-partners`]!.cards.slice(base.length)].sort());
    }
  });

  it("keep the colour shapes at the starter's size: even is the starter, a splash two sources of its second colour, one colour one", () => {
    const colours = (keys: readonly string[]) => new Set(keys.flatMap((k) => cardOf(fixture, cardId(idOf(k)))?.source?.colours ?? []));
    for (const s of SHAPES) expect(SHAPE_DECKS[s].length, s).toBe(STARTER.length);
    expect(SHAPE_DECKS.even).toEqual(STARTER);
    expect(SHAPE_DECKS.splash.filter((k) => k === BASIC.glow).length).toBe(2);
    expect(colours(SHAPE_DECKS.mono)).toEqual(new Set(["drift"]));
    for (const k of SHAPE_DECKS.mono) {
      const pips = cardOf(fixture, cardId(idOf(k)))?.faces[0].cost.pips ?? {};
      expect(Object.keys(pips).filter((c) => (pips as Record<string, number>)[c]! > 0), k).not.toContain("glow");
    }
  });

  it("make the look decks differ by their looks alone, each look where a plain card of its cost and kind stood", () => {
    const costOf = (k: string) => JSON.stringify(cardOf(fixture, cardId(idOf(k)))?.faces[0].cost);
    const kindOf = (k: string) => cardOf(fixture, cardId(idOf(k)))?.kind;
    for (const arm of ["three", "whisk"] as const) {
      const [none, one, two] = LOOK_COUNTS.map((n) => lookDeck(n, arm).cards);
      for (const d of [none!, one!, two!]) expect(d.slice(0, STARTER.length - 1)).toEqual(STARTER.filter((k) => k !== "goatfish"));
      const tail = (d: readonly string[]) => d.slice(STARTER.length - 1);
      expect(tail(none!).some((k) => k === "goatfish" || k === "pick-through")).toBe(false);
      expect(tail(one!).filter((k) => k === "goatfish" || k === "pick-through").length).toBe(1);
      expect(tail(two!).filter((k) => k === "goatfish" || k === "pick-through").length).toBe(2);
      for (let i = 0; i < 2; i++) {
        expect(costOf(tail(none!)[i]!), `${arm} ${i}`).toBe(costOf(tail(two!)[i]!));
        expect(kindOf(tail(none!)[i]!), `${arm} ${i}`).toBe(kindOf(tail(two!)[i]!));
      }
    }
    expect(STARTER_SPELLS).not.toContain(BASIC.glow);
  });
});

describe("the players", () => {
  it("leave the never-striking player no card that wounds a foe with no strike, and every other card", () => {
    // Mana in the pool, so every card of the hand is paid for and only the mask can refuse one.
    const dealt = (g: Game) =>
      edit(g, deal(g, HUNT.alone, ["nip", "jet", "spout", "curl-up", "source-heat", "source-heat", "source-heat"]), (es) => {
        fallOf(es)!.mana = { glow: 0, drift: 0, heat: 6, any: 0 };
      });
    const playable = (g: Game): Set<string> => {
      const s = dealt(g);
      return new Set(legalActions(g, s).flatMap((l) => (l.action.t === "play" && s.run.deck[l.action.card] !== undefined ? [s.run.deck[l.action.card]!.card as string] : [])));
    };
    const plain = playable(fixture);
    const never = playable(neverStrikingGame(fixture));
    for (const k of ["nip", "jet", "spout"]) {
      expect(woundsWithNoStrike(cardOf(fixture, cardId(idOf(k)))!), k).toBe(true);
      expect(plain.has(idOf(k)), k).toBe(true);
      expect(never.has(idOf(k)), k).toBe(false);
    }
    expect(woundsWithNoStrike(cardOf(fixture, cardId(idOf("curl-up")))!)).toBe(false);
    expect(never.has(idOf("curl-up"))).toBe(true);
    expect(never.has(idOf("source-heat"))).toBe(true);
  });

  it("change only what their rule names: strikes made waits and no Bite; the ink struck", () => {
    const p = parsePayload("1:s,2:g>h,3:e,4:s;ink;bite;spend:7") as FallPayload;
    expect(neverStrikes(p)).toEqual({ ...p, orders: [{ follower: 1, kind: "w" }, { follower: 2, kind: "g", guards: "h" }, { follower: 3, kind: "e" }, { follower: 4, kind: "w" }], bite: false });
    expect(noInk(p)).toEqual({ ...p, ink: false });
  });
});

describe("the threads", () => {
  it("are dealt the units in turn, and the records come back in the units' order", () => {
    const units = Array.from({ length: 11 }, (_, i) => i);
    const parts = dealt(units, 4);
    expect(parts).toEqual([[0, 4, 8], [1, 5, 9], [2, 6, 10], [3, 7]]);
    expect(gather(parts, units.length)).toEqual(units);
  });
});

describe("the selective drafter's table", () => {
  it("is found beside the job's chunks in the run folder, or not at all", () => {
    const runsDir = mkdtempSync(join(tmpdir(), "forks-"));
    const out = join(runsDir, "pelagic", "jobs", "T5", "r1", "p0", "x.json.out.1.tmp");
    expect(liftTableFor(out, undefined)).toBeNull();
    mkdirSync(join(runsDir, "pelagic", "lab"), { recursive: true });
    writeFileSync(join(runsDir, "pelagic", "lab", "lift.json"), "{}");
    expect(liftTableFor(out, undefined)).toBe(join(runsDir, "pelagic", "lab", "lift.json"));
    expect(liftTableFor(join(runsDir, "elsewhere.json"), undefined)).toBeNull();
    expect(() => liftTableFor(undefined, join(runsDir, "none.json"))).toThrow(/does not exist/);
  });
});

// ---- a turn's end, read on the fixture's small game -----------------------------------------------------------------------

/** The hunter alone, and one ready Rockfish on her floor that joined before this turn (it could strike). */
function oneReady(): { readonly g: Game; readonly s: GameState } {
  const g = fixture;
  const s = edit(g, deal(g, HUNT.alone, [BASIC.drift, BASIC.drift, BASIC.drift, "rockfish", "rockfish", "rockfish", "rockfish"]), (es) => {
    const f = fallOf(es)!;
    const x = joinFloor(es, f, idOf("rockfish"), null, 0);
    if (x !== null) x.isNew = false;
  });
  return { g, s };
}

/** The reading of one end of the turn: the payload sent on `s`, stepped, read as LN2073 reads it. */
function readEnd(g: Game, s: GameState, payload: string): ReturnType<typeof quietOf> {
  const chosen = parsePayload(payload) as FallPayload;
  const key = `endTurn:${payload}`;
  const legal = legalActions(g, s).find((l) => l.key === key) ?? { action: { t: "endTurn" as const, payload } };
  const r = step(g, s, legal.action, { events: true });
  if (!r.ok) throw new Error(`${payload} was refused`);
  return quietOf(g, s, chosen, flat(r.events));
}

describe("a turn's end, read (LN2073: the share of quiet turns bitten)", () => {
  it("reads a Bite that holds Bold off as a quiet turn bitten, a wait as quiet, and a strike that wounds the hunter as neither", () => {
    const { g, s } = oneReady();
    expect(readEnd(g, s, "1:w")).toBe("quiet");
    expect(readEnd(g, s, "1:w;bite")).toBe("bitten");
    expect(readEnd(g, s, "1:s")).toBe("none");
    // A Bite on a turn whose strike already wounded the hunter held nothing off.
    expect(readEnd(g, s, "1:s;bite")).toBe("none");
  });

  it("reads orders as the game proposed them as the same, whether a wait is named or not, and others as different", () => {
    const { g, s } = oneReady();
    expect(fallOf(read(g, s))!.followers.length).toBe(1);
    const p = (x: string) => parsePayload(x) as FallPayload;
    const menu = fallEndTurn.menu(read(g, s))[0]!;
    expect(differs(g, s, p(menu))).toBe(false);
    const other = p(menu).orders.some((o) => o.kind === "s") ? "1:w" : "1:s";
    expect(differs(g, s, p(other))).toBe(true);
  });
});

// ---- the measures, on planted records ---------------------------------------------------------------------------------------

const fightRec = (o: Partial<FightRecord>): FightRecord => ({
  tag: "run", player: "reference", fight: "a1-shark", act: 1, tier: "elite", seed: 1, at: 0, won: true, capped: false, turns: 6, hpStart: 80, hpEnd: 70,
  inks: 0, given: 1, firstInkTurn: 0, bites: 0, quiet: 0, quietBitten: 0, bold: 0, nothingEarly: 0, shortOfSources: false, orderTurns: 0, ordersDiffer: 0,
  dealt: { total: 30, turnEnd: 24, hunt: 6, cards: {} }, keepsakes: [], ...o,
});
const runRec = (o: Partial<RunRecord>): RunRecord => ({ tag: "run", seed: 1, player: "reference", result: "lost", act: 1, fights: [], shadows: [], offers: [], deck: [], sources: { glow: 3, drift: 3, heat: 0 }, keepsakes: [], ...o });
const CTX = { late: [7, 9] as const, line: 2.5 };

describe("the measures, on planted records", () => {
  it("read the searching player's lead over the greedy one on the same fights, and the orders that differ", () => {
    const runs = [runRec({ fights: [fightRec({ at: 0, orderTurns: 4, ordersDiffer: 1 }), fightRec({ at: 1, won: false, hpEnd: 0 })], shadows: [fightRec({ tag: "greedy", at: 0, won: false, hpEnd: 0 }), fightRec({ tag: "greedy", at: 1, won: false, hpEnd: 0 })] })];
    const m = measuresOf("foe", { runs, fights: [], dummies: [] }, CTX).measure;
    expect(m["searching player's lead over the greedy one in fights"]).toBe(0.5);
    expect(m["share of turns whose orders differ from the proposed orders"]).toBe(0.25);
  });

  it("read the share of quiet turns bitten over every quiet turn, and nothing where none was quiet", () => {
    const runs = [runRec({ fights: [fightRec({ quiet: 4, quietBitten: 3 }), fightRec({ quiet: 4, quietBitten: 1, bold: 3 })] })];
    expect(measuresOf("bite-price", { runs, fights: [], dummies: [] }, CTX).measure["share of quiet turns the strong policy bites on"]).toBe(0.5);
    expect(measuresOf("bold", { runs: [runRec({ fights: [fightRec({})] })], fights: [], dummies: [] }, CTX).measure["share of quiet turns bitten"]).toBeNull();
  });

  it("read a route deck against its base over the late window, and the partners' ratio", () => {
    const d = (deck: string, late: number) => ({ tag: deck, deck, seed: 1, fight: "a1-shark", dealt: [1, 1, 1, 1, 1, 1, late, late, late], turns: 9 });
    const dummies = [d("gorge-base", 2), d("gorge", 6), d("gorge-partners", 4), d("gorge-alone", 3), d("shoal-base", 2), d("shoal-alone", 2), d("vent-base", 4), d("vent-alone", 2)];
    expect(lateOf(dummies, "gorge", CTX.late)).toBe(6);
    const m = measuresOf("eel", { runs: [], fights: [], dummies }, CTX).measure;
    expect(m["Gorge with its partners over the same partners without the Pelican Eel"]).toBe(1.5);
    expect(m["the Pelican Eel alone"]).toBe(1.5);
    expect(m["Shoal's scaler alone"]).toBe(1);
    expect(m["Vent's scaler alone"]).toBe(0.5);
  });
});

// ---- on the fixture's game -------------------------------------------------------------------------------------------------

describe("on the fixture's game", () => {
  it("plays a fight to its end with the reference player, recording the first ink given and where its damage was dealt", () => {
    const seat = { game: fixture, bot: makeBot(fixture, { bot: "t2" }), name: "reference" };
    const start = fightStart(fixture, { fight: HUNT.pack, deck: STARTER, hp: 80, maxHp: 80, seed: 3 });
    const { record } = playFight(seat, start, { tag: "run", seed: 3 });
    expect(record.won || record.capped || record.hpEnd === 0).toBe(true);
    expect(record.given).toBe(1);
    expect(record.dealt.total).toBe(record.dealt.turnEnd + record.dealt.hunt + Object.values(record.dealt.cards).reduce((a, b) => a + b, 0));
    expect(record.turns).toBeGreaterThan(0);
  });

  it("plays a whole run, each fight played again by another player from the same start", () => {
    const greedy = { game: fixture, bot: makeBot(fixture, { bot: "greedy" }), name: "greedy" };
    const r = playRun(greedy, { difficulty: "hard", shadows: [{ kind: "seat", tag: "again", seat: { ...greedy, bot: makeBot(fixture, { bot: "greedy" }) } }] }, 7, { tag: "run" });
    expect(r.fights.length).toBeGreaterThan(0);
    expect(r.shadows.map((s) => s.at)).toEqual(r.fights.map((_, i) => i));
    // The same player from the same start plays the same fight.
    for (const s of r.shadows) expect(s.hpEnd, `fight ${s.at}`).toBe(r.fights[s.at]!.hpEnd);
  });
});

// ---- on the pack ---------------------------------------------------------------------------------------------------------

describe("on the pack", async () => {
  const pack = await loadPack();

  it("holds every deck's card and keepsake and every fight the populations name, and every arm applies to it", () => {
    expect(missingCards(pack, deckKeys())).toEqual([]);
    for (const f of FIGHTS) expect(pack.content.cases[idOf(f.key) as keyof Game["content"]["cases"]], f.key).toBeDefined();
    for (const f of forks) for (const a of f.arms) expect(() => armGame(f, a, pack), `${f.id} ${a.name}`).not.toThrow();
  });

  it("plays a deck from full health and a route deck in the routes measure's shape through the forks' own seats", () => {
    const seats = new Seats(pack, null);
    const s = SEEDS[0]!;
    const fight = playUnit(seats, { kind: "fight", tag: "looks-1", looks: 1, fight: ACT1_FIGHTS[0]!, seed: s.seed }) as FightRecord;
    expect(fight.turns).toBeGreaterThan(0);
    const dummy = playUnit(seats, { kind: "dummy", tag: "shoal", route: "shoal", deck: "shoal", fight: ROUTES_FIGHTS[0]!, seed: s.seed }) as { turns: number; dealt: readonly number[] };
    expect(dummy.turns).toBeGreaterThanOrEqual(CTX.late[1]);
  });
});
