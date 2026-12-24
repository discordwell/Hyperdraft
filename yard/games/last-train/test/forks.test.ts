// The forks' runner (players/forks.ts, record.ts, decks.ts) and the job that runs it (bible/forks.json's `job`). The
// forks file is read as T5 reads it; every fork has its population and every arm its chunk; the populations and the
// four numbers' own reads are built without playing; every arm's sets apply to the contract's content (the cards of
// mechanics/train/cards.ts and both tunings over the scaffold's chassis), and a path that does not exist is refused.
// The last block plays the pack through the recorder with the forks' own players.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { ActionKey, Game, GameEvent, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { cloneState, contentAt, indexById, legalAction, observe, step } from "../../../packages/core/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { publicModel } from "../../../packages/sim/src/index.ts";
import { parseSpec } from "../../../packages/sim/src/forks-file.ts";
import { forksJob } from "../../../packages/sim/src/forks-file.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { BERTH_CARRIAGES, CARD_KEYS, FIGHTS, FIGHT_KEYS } from "../content/keys.ts";
import type { CardKey } from "../content/keys.ts";
import { RELICS } from "../content/relics.ts";
import { CARD_DEFS, KINDS } from "../mechanics/train/cards.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import { ASH_TUNING } from "../mechanics/ash/tuning.ts";
import { ACT_DECKS, DECKS, DECK_NAMES, GUARDS, Highballer, PAYBACK, PAYBACK_CARDS, TrainOnly, pairOf } from "../players/decks.ts";
import type { DeckName } from "../players/decks.ts";
import type { Unit } from "../players/forks.ts";
import { FORKS_FILE, FOUR_SEEDS, PAYBACK_FIGHTS, POPULATIONS, ROUTES_FIGHTS, Seats, applySets, armGame, fightSeed, fourUnits, liftTableFor, loadPack, playUnit, readForks } from "../players/forks.ts";
import { fightStart, idleWins, readStep, trainOf } from "../players/record.ts";
import { parsePayload } from "../mechanics/train/payload.ts";
import { TRAIN } from "../mechanics/types.ts";
import { testDir } from "../../../packages/tmp/src/test.ts";

const raw = JSON.parse(readFileSync(FORKS_FILE, "utf8")) as { forks: unknown[]; job: Record<string, unknown> };
const forks = readForks(raw);
const SEEDS = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
const noFiller = (): readonly CardKey[] => [];

/** The content the contract states: the scaffold's chassis with the train's cards, its fittings and both modules' tunings, as the pack states them. */
const contract: Game = {
  ...scaffold,
  content: {
    ...scaffold.content,
    cards: Object.fromEntries(CARD_DEFS.map((d) => [d.id, d])) as unknown as Game["content"]["cards"],
    relics: indexById(RELICS),
    tuning: { ...scaffold.content.tuning, mech: { train: TRAIN_TUNING, ash: ASH_TUNING } } as Game["content"]["tuning"],
  },
};

describe("the forks file", () => {
  it("is read as the probes stage reads it, and every fork has a population and every population a fork", () => {
    expect(() => forksJob(raw, "bible/forks.json")).not.toThrow();
    expect(forks.map((f) => f.id).sort()).toEqual(Object.keys(POPULATIONS).sort());
  });

  it("names each arm once, with sets", () => {
    for (const f of forks) expect(new Set(f.arms.map((a) => a.name)).size).toBe(f.arms.length);
  });
});

describe("the job", () => {
  const job = raw.job;
  const spec = parseSpec(forksJob(raw, "bible/forks.json").job, "forks.json");

  it("parses as a job spec, one chunk an arm, each on 40 dev seeds", () => {
    const arms = forks.flatMap((f) => f.arms.map((a) => `${f.id}-${a.name}`));
    expect(spec.chunks.map((c) => c.id)).toEqual(arms);
    expect(spec.arms).toBe(arms.length);
    expect(job["seeds"]).toBe(40);
    for (const c of spec.chunks) expect([c.from, c.to]).toEqual([0, 40]);
  });

  it("runs this command for each chunk: its fork and arm, the dev pool, and the job's placeholders", () => {
    for (const c of spec.chunks) {
      const cmd = c.cmd!;
      const at = (flag: string) => cmd[cmd.indexOf(flag) + 1];
      expect(cmd.slice(0, 2)).toEqual(["node", "games/last-train/players/forks.ts"]);
      const fork = forks.find((f) => f.id === at("--fork"));
      expect(fork?.arms.some((a) => a.name === at("--arm"))).toBe(true);
      expect(`${at("--fork")}-${at("--arm")}`).toBe(c.id);
      expect([at("--pool"), at("--from"), at("--to"), at("--workers"), at("--out")]).toEqual(["dev", "{from}", "{to}", "{workers}", "{out}"]);
    }
  });
});

describe("the arms apply", () => {
  it("each arm's sets change exactly their paths on the contract's content", () => {
    for (const f of forks)
      for (const a of f.arms) {
        const g = armGame(f, a, contract);
        for (const [path, value] of Object.entries(a.sets)) {
          expect(contentAt(g.content, path), `${f.id} ${a.name} ${path}`).toEqual(value);
          expect(contentAt(contract.content, path), `${f.id} ${a.name} ${path}`).not.toEqual(value);
        }
      }
  });

  it("refuses a path that does not exist, and a record given a scalar", () => {
    expect(() => applySets(contract, { "tuning.mech.train.noSuchSwitch": 1 }, "planted")).toThrow(/tuning\.mech\.train\.noSuchSwitch does not exist/);
    expect(() => applySets(contract, { "tuning.mech.train": 1 }, "planted")).toThrow(/cannot take 1/);
  });

  it("lets a card's act number become a word, as the hopper's every-Cinder arm does", () => {
    const g = applySets(contract, { "cards.ash_hopper.mech.train.coupled.0.0.n": "all" }, "hopper");
    expect(contentAt(g.content, "cards.ash_hopper.mech.train.coupled.0.0.n")).toBe("all");
  });
});

describe("the populations", () => {
  const unitsOf = (fork: string, arm: string): Unit[] => POPULATIONS[fork]!.units(arm, SEEDS, noFiller);

  it("are built the same way twice, with the forks' own decks, fights and players", () => {
    for (const f of forks)
      for (const a of f.arms) {
        const us = unitsOf(f.id, a.name);
        expect(us.length, `${f.id} ${a.name}`).toBeGreaterThan(0);
        expect(unitsOf(f.id, a.name)).toEqual(us);
        for (const u of us) {
          if (u.kind === "fight" || u.kind === "dummy") {
            expect(DECK_NAMES).toContain(u.deck);
            expect(FIGHT_KEYS).toContain(u.fight);
          }
        }
      }
  });

  it("differ by arm where an arm has no sets", () => {
    for (const f of forks)
      for (const a of f.arms.filter((x) => Object.keys(x.sets).length === 0 && x !== f.arms[0]))
        expect(unitsOf(f.id, a.name), `${f.id} ${a.name}`).not.toEqual(unitsOf(f.id, f.arms[0]!.name));
  });

  it("read the routes measure's fights: every hard fight and boss", () => {
    expect(ROUTES_FIGHTS.map((k) => FIGHTS[k].tier).every((t) => t !== "normal")).toBe(true);
    expect(ROUTES_FIGHTS.length).toBe(FIGHT_KEYS.filter((k) => FIGHTS[k].tier !== "normal").length);
  });

  it("give the town fork the train-only player on the Act 2 deck and the reference player on the Act 2 decks", () => {
    const us = unitsOf("town", "none").filter((u): u is Extract<Unit, { kind: "fight" }> => u.kind === "fight");
    expect(new Set(us.filter((u) => u.player === "train-only").map((u) => u.deck))).toEqual(new Set(["act2"]));
    expect(new Set(us.filter((u) => u.player === "reference").map((u) => u.deck))).toEqual(new Set(ACT_DECKS(2)));
    expect(us.every((u) => u.fight === "a2_town")).toBe(true);
  });
});

describe("LN280's four numbers' own reads", () => {
  const us = fourUnits(SEEDS);

  it("couple and play every example card on the chunk's first seeds, paired by seed", () => {
    const pb = us.filter((u): u is Extract<Unit, { kind: "payback" }> => u.kind === "payback");
    expect(new Set(pb.map((u) => u.seed))).toEqual(new Set(SEEDS.slice(0, FOUR_SEEDS)));
    for (const card of PAYBACK_CARDS) for (const seed of SEEDS.slice(0, FOUR_SEEDS)) expect(pb.filter((u) => u.card === card && u.seed === seed).map((u) => u.arm).sort()).toEqual(["couple", "play"]);
    expect(pb.every((u) => PAYBACK_FIGHTS.includes(u.fight))).toBe(true);
  });

  it("play each act's hard fights and boss on every carriage and on half", () => {
    const sp = us.filter((u): u is Extract<Unit, { kind: "fight" }> => u.kind === "fight");
    for (const act of [1, 2, 3] as const) {
      const hard = FIGHT_KEYS.filter((k) => FIGHTS[k].act === act && FIGHTS[k].tier !== "normal");
      const full = sp.filter((u) => u.tag === "spread-full" && FIGHTS[u.fight].act === act);
      const half = sp.filter((u) => u.tag === "spread-half" && FIGHTS[u.fight].act === act);
      expect(new Set(full.map((u) => u.fight))).toEqual(new Set(hard));
      expect(half).toHaveLength(full.length);
      expect(half[0]!.flatcars).toBe(Math.floor(full[0]!.flatcars / 2));
    }
  });
});

describe("the decks", () => {
  it("hold only the pack's kinds", () => {
    for (const name of DECK_NAMES) for (const c of DECKS[name]) expect(CARD_KEYS, `${name}: ${c}`).toContain(c);
  });

  it("make the Rivet Gun twin of the Ash deck by its hoppers alone", () => {
    const ash = [...DECKS.ash];
    const twin = [...DECKS["ash-rivets"]];
    expect(twin).toHaveLength(ash.length);
    expect(ash.filter((c, i) => c !== twin[i])).toEqual(["ash_hopper", "ash_hopper"]);
    expect(twin.filter((c, i) => c !== ash[i])).toEqual(["rivet_gun", "rivet_gun"]);
  });

  it("give the stacking fork none, one and two copies of each draw card over the plain deck", () => {
    const count = (d: DeckName, c: CardKey) => DECKS[d].filter((x) => x === c).length;
    expect([count("plain", "salvage_crew"), count("crew-1", "salvage_crew"), count("crew-2", "salvage_crew")]).toEqual([0, 1, 2]);
    expect([count("plain", "mail_car"), count("mail-1", "mail_car"), count("mail-2", "mail_car")]).toEqual([0, 1, 2]);
    expect(count("crew-2-stop", "whistle_stop")).toBe(1);
  });

  it("stand a payback card's partners on Berths, never on its own carriage", () => {
    const berths = BERTH_CARRIAGES.map((n) => `berth_${n}`);
    for (const card of PAYBACK_CARDS) {
      const p = PAYBACK[card]!;
      for (const b of Object.keys(p.berths)) expect(berths).toContain(b);
      expect(Object.keys(p.berths).map((b) => Number(b.slice("berth_".length)))).not.toContain(p.slot);
    }
  });

  it("give the train-only player the cards that only guard", () => {
    for (const g of GUARDS) expect(KINDS[g as CardKey].attack).toBe(false);
    expect(GUARDS).toContain("brace");
    expect(GUARDS).toContain("armour_plate");
  });

  it("pair shuffles by the deck's size, never by the arm or the player", () => {
    expect(fightSeed(3, "a1_gate", "act2-armour")).toBe(fightSeed(3, "a1_gate", "act2-cowcatcher"));
    expect(pairOf("act2-armour")).toBe(pairOf("act2-cowcatcher"));
    expect(fightSeed(3, "a1_gate", "starter")).not.toBe(fightSeed(3, "a1_heelers", "starter"));
  });
});

describe("the selective drafter's table", () => {
  it("is found beside the job's chunks in the run folder, or not at all", () => {
    const runs = testDir("forks-");
    const out = join(runs, "last-train", "jobs", "T5", "r1", "p0", "x.json.out.1.tmp");
    expect(liftTableFor(out, undefined)).toBeNull();
    mkdirSync(join(runs, "last-train", "lab"), { recursive: true });
    writeFileSync(join(runs, "last-train", "lab", "lift.json"), "{}");
    expect(liftTableFor(out, undefined)).toBe(join(runs, "last-train", "lab", "lift.json"));
    expect(liftTableFor(join(runs, "elsewhere.json"), undefined)).toBeNull();
    expect(() => liftTableFor(undefined, join(runs, "none.json"))).toThrow(/does not exist/);
  });
});

describe("a step's log, read", () => {
  const said = (ev: string, n: number, card?: number): GameEvent => ({ e: "mech", by: TRAIN, ev, n, ...(card === undefined ? {} : { about: { card: card as never } }) });
  const hp = (delta: number): GameEvent => ({ e: "hp", unit: { unit: "enemy", uid: 1 as never }, delta, after: 10, cause: "damage" });
  const block = (kind: "enemyTurn" | "turnStart", children: LogEntry[]): LogEntry => ({ block: kind, label: "", children });

  it("credits the carriages with what the train says their activates took, and counts a carriage lost only in a foe's turn", () => {
    const r = readStep([hp(-6), said("fire", 4, 7), hp(-4), block("enemyTurn", [said("loose", 0, 7), said("hook", 0, 9), said("pull", 0, 11)]), block("turnStart", [said("loose", 0, 3), said("hook", 0, 5)])]);
    expect(r).toEqual({ dealt: 10, carDealt: 4, block: 0, lost: [7, 9, 11], hooked: [9, 5] });
  });

  // 2026-12-24: the Cow Tipper's, the Sawyers' and the Devil's went uncounted.
  it.each(["tip", "cut", "kick"])("counts a carriage a foe takes by a %s", (ev) => {
    expect(readStep([block("enemyTurn", [said(ev, 0, 7)]), block("turnStart", [said(ev, 0, 3)])]).lost).toEqual([7]);
  });
});

describe("on the pack", async () => {
  const pack = await loadPack();
  const start = (o: { readonly berths?: Parameters<typeof fightStart>[1]["berths"]; readonly deck?: readonly CardKey[]; readonly fight?: string } = {}): GameState =>
    fightStart(pack, { caseId: (o.fight ?? "a2_town") as never, deck: (o.deck ?? [...DECKS.act2]).map((c) => ({ card: c as never, tier: 0 })), hp: 80, maxHp: 80, flatcars: 5, ...(o.berths ? { berths: o.berths } : {}), seed: 9 });

  it("starts a Berth's card coupled on its carriage, as the run's train names it", () => {
    const s = start({ berths: { berth_2: "steam_hammer" } });
    const t = trainOf(s)!;
    expect(s.run.deck[t.cars["2"] as never]?.card).toBe("steam_hammer");
  });

  it("reads a fight the plain ends win, and one they lose", () => {
    const s = start({ fight: "a1_heelers", deck: [...DECKS.starter, "rivet_gun", "rivet_gun"], berths: { berth_1: "rivet_gun", berth_2: "rivet_gun" } });
    expect(idleWins(pack, s)).toBe(false);
    const nearly = cloneState(s);
    if (nearly.screen.screen !== "encounter") throw new Error("not a fight");
    for (const e of nearly.screen.enc.enemies) e.hp = 1;
    expect(idleWins(pack, nearly)).toBe(true);
  });

  it("gives the train-only player a guard to play or an end that lays only attacks, and never a highball", () => {
    let s = start();
    const bot = new TrainOnly(pack);
    for (let i = 0; i < 12 && s.screen.screen === "encounter"; i++) {
      const d = bot.decide(observe(pack, s), publicModel(pack, s));
      const a = legalAction(pack, s, d.key)!.action;
      if (a.t === "play") expect(GUARDS).toContain(s.run.deck[a.card]!.card as string);
      if (a.t === "endTurn" && s.screen.enc.pending === null) {
        const w = parsePayload(a.payload)!;
        expect(w.lever).toBe("end");
        for (const l of w.lays) expect(KINDS[s.run.deck[l.card as never]!.card as CardKey].attack).toBe(true);
      }
      const r = step(pack, s, a);
      if (!r.ok) throw new Error(`refused: ${d.key}`);
      s = r.state;
    }
  });

  it("keeps the pool's seed on a hand's reads in the routes measure's shape, so a hand's fights are read together", () => {
    const seats = new Seats(pack, null);
    const hand: CardKey[] = ["rivet_gun", "mail_car", "cowcatcher"];
    const reads = ROUTES_FIGHTS.slice(0, 2).map((f) => playUnit(seats, { kind: "dummy", tag: "hand", deck: "starter", hand, player: "train-only", fight: f, seed: 5 }));
    expect(reads.map((r) => (r as { seed: number }).seed)).toEqual([5, 5]);
  });

  // T5 r1 fixer: made to highball only with what the reference player left, it highballed on no turn of a traced Ash fight.
  it("gives up the highball player's play that would leave too little for the highball, and highballs instead", () => {
    const s = start({ berths: { berth_1: "rivet_gun" } });
    // Spend down to the highball's energy first, so the next play leaves too little for it.
    let low = s;
    while (low.screen.screen === "encounter" && low.screen.enc.player.energy > TRAIN_TUNING.highball) {
      const play = observe(pack, low).legal.find((l) => l.action.t === "play")!;
      low = (step(pack, low, play.action) as { state: GameState }).state;
    }
    const next = observe(pack, low).legal.find((l) => l.action.t === "play");
    expect(next, "a card to play with the highball's energy left").toBeDefined();
    const inner: Bot = { name: "plays", reset: () => {}, decide: () => ({ key: next!.key, steps: 0, search: null }) };
    const d = new Highballer(pack, inner).decide(observe(pack, low), publicModel(pack, low));
    expect(parsePayload(d.key.slice("endTurn:".length))?.lever).toBe("highball");
  });

  it("makes the highball player's end a highball where the energy pays for it", () => {
    const s = start();
    const inner: Bot = { name: "plain", reset: () => {}, decide: () => ({ key: "endTurn:" as ActionKey, steps: 0, search: null }) };
    const d = new Highballer(pack, inner).decide(observe(pack, s), publicModel(pack, s));
    expect(parsePayload(d.key.slice("endTurn:".length))?.lever).toBe("highball");
  });
});

