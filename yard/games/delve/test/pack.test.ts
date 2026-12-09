// The probe pack's own test (T4 unit pack; it replaces the scaffold's): what the pack holds, and whole runs played in
// the text game through its own path: the screen as text, the actions as a person types them (a listed number, or a
// row typed as its key), and what happened, until the run is over: one run on each difficulty. The soak
// (game.soak.test.ts) plays whole runs by the sim's players.

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../packages/core/src/index.ts";
import { cardTextAt, newRun, observe, seed, step, topTier, unusedParts } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { scaffoldIn } from "../../../harness/scaffold/mark.ts";
import * as pack from "../content/index.ts";
import { PREFIX, game } from "../content/index.ts";
import { FIGHTS, fightId } from "../content/fights.ts";
import type { FoeKey } from "../content/foes.ts";
import { FOE_KEYS, foeId } from "../content/foes.ts";
import { KIT, PIECES } from "../content/kit.ts";
import { isNight } from "../mechanics/course/data.ts";
import { forgeMenu } from "../mechanics/course/forge.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { courseText } from "../mechanics/course/words.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { KINDS, STARTER, kindId } from "../mechanics/course/kinds.ts";
import type { CourseCaseData, NoiseCaseData, Place } from "../mechanics/types.ts";
import { TIER_NAMES } from "../mechanics/types.ts";

/** A small seeded generator: the same seed types the same commands. */
function typist(n: number): () => number {
  let a = n >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * What the typist types on a fight's turn: the row the searching player (the sim's t2) would lay, typed as its key,
 * `endTurn:<row>`, which the text game takes though its list shows only the short rows. A row of the typist's own
 * choosing loses the first fight before the board is ever seen.
 */
function rowTyped(state: GameState, player: Bot): string {
  return player.decide(observe(game, state), publicModel(game, state)).key;
}

type TextRun = { readonly result: string; readonly commands: number; readonly screens: ReadonlySet<string>; readonly fights: number };

/** One run in the text game, typed by a seeded player: the searching player's row on a fight's turn, otherwise a listed action by number. */
function playInText(runSeed: number, difficulty: Difficulty): TextRun {
  let state = newRun(game, { seed: seed(runSeed), difficulty });
  const pick = typist(runSeed);
  const player = makeBot(game, { bot: "t2" });
  player.reset();
  let commands = 0;
  let fights = state.screen.screen === "encounter" ? 1 : 0;
  const screens = new Set<string>();
  while (state.screen.screen !== "over") {
    if (commands > 20_000) throw new Error(`seed ${runSeed}: no end after ${commands} commands`);
    const obs = observe(game, state);
    expect(renderObservation(obs).length).toBeGreaterThan(0);
    screens.add(state.screen.screen);
    const named = actionNames(obs);
    expect(named.length).toBeGreaterThan(0);
    const typed = state.screen.screen === "encounter" && state.screen.enc.pending === null ? rowTyped(state, player) : String(1 + Math.floor(pick() * named.length));
    const parsed = parseCommand(typed, named, obs);
    if (!parsed.ok) throw new Error(`seed ${runSeed}: ${typed}: ${parsed.error}`);
    const r = step(game, state, parsed.legal.action, { events: true });
    if (!r.ok) throw new Error(`seed ${runSeed}: rejected ${parsed.legal.key}: ${r.rejected.reason}`);
    narrate(r.events, obs, observe(game, r.state));
    if (state.screen.screen !== "encounter" && r.state.screen.screen === "encounter") fights++;
    state = r.state;
    commands++;
  }
  return { result: state.screen.result, commands, screens, fights };
}

// The simulation's tables as the pack ports them (docs/yard/delve/mechanic/synthesis/sim.ts `FIGHTS`, `FOES`, `PLACES`
// and `CFG`; synthesis 2.11, 6.2 and section 3), written out here so a pack that drifts from them fails.
const SIM_FIGHTS: readonly (readonly [Place, string])[] = [
  ["fell", "wolf wolf"], ["fell", "stone"], ["fell", "noonman noonman"], ["fell", "bear"], ["fell", "wolf wolf wolf"], ["fell", "thaw"], ["fell", "tor"],
  ["salt", "eel eel"], ["salt", "shell"], ["salt", "crawler crawler crawler"], ["salt", "watch watch"], ["salt", "shell eel"], ["salt", "serpent"], ["salt", "maren"],
  ["hall", "household household household"], ["hall", "tender"], ["hall", "hungry hungry"], ["hall", "tender household household"], ["hall", "tender2 tender2"], ["hall", "stowe"],
];
const SIM_TIER: Readonly<Record<number, string>> = { 6: "elite", 7: "boss", 13: "elite", 14: "boss", 19: "elite", 20: "boss" };
const SIM_HP: Readonly<Record<FoeKey, number>> = {
  wolf: 12, stone: 28, noonman: 18, bear: 36, thaw: 60, tor: 100, eel: 40, shell: 80, crawler: 30, watch: 52, serpent: 180, maren: 300,
  household: 75, tender: 200, tender2: 230, hungry: 110, stowe: 600,
};
/** sim.ts `CFG`: the Fell's foes on four blocks take 1.3 of their health (fellFoeHp), the Salt's and the Hall's on five and six 1.25 (wideFoeHp). */
const SIM_SIZE: Readonly<Record<Place, number>> = { fell: 1.3, salt: 1.25, hall: 1.25 };
/** T5 r3 (LN32 (1)): the Fell's foes but its boss take 1.3 of their health on the real module (content/foes.ts FELL_SIZE). */
const T5_R3_HP: Partial<Readonly<Record<FoeKey, number>>> = { wolf: 1.3, stone: 1.3, noonman: 1.3, bear: 1.3, thaw: 1.3 };
/** 2.11: what the dark woke. Stowe's people, his tenders and the heat-hungry are not. */
const NIGHT: readonly FoeKey[] = ["wolf", "stone", "bear", "thaw", "tor", "eel", "shell", "crawler", "serpent"];
/** 6.2: what each place's noise sends. */
const SENDS: Readonly<Record<Place, FoeKey>> = { fell: "wolf", salt: "eel", hall: "household" };
/** Section 3: a card's width; every kind not named is one block wide. */
const WIDE: Partial<Readonly<Record<KindKey, number>>> = { mattock: 2, sledge: 3 };

describe("the probe pack ports the simulation", () => {
  const mech = <T,>(n: number, id: string): T => (game.content.cases[fightId(n)] as unknown as { mech: Record<string, T> }).mech[id]!;

  it("each of the twenty fights in its place, with its foes and its tier", () => {
    SIM_FIGHTS.forEach(([place, foes], i) => {
      const n = i + 1;
      const c = game.content.cases[fightId(n)]!;
      expect([n, mech<CourseCaseData>(n, "course").place, c.enemies.map((e) => e.enemy), c.tier]).toEqual([n, place, foes.split(" ").map((k) => foeId(k as FoeKey)), SIM_TIER[n] ?? "normal"]);
    });
  });

  it("each place's noise sends its kind, and the night things are what the dark woke", () => {
    SIM_FIGHTS.forEach(([place], i) => expect([i + 1, mech<NoiseCaseData>(i + 1, "noise").sends]).toEqual([i + 1, foeId(SENDS[place])]));
    expect(FOE_KEYS.filter((k) => isNight(game, foeId(k)))).toEqual(NIGHT);
  });

  it("each foe at the simulation's health, sized for its place's course as decided, and the Fell's as T5 r3 sized them", () => {
    for (const k of FOE_KEYS) {
      const place = SIM_FIGHTS.find(([, foes]) => foes.split(" ").includes(k))?.[0];
      if (place === undefined) throw new Error(`${k} is in no fight`);
      expect([k, game.content.enemies[foeId(k)]!.hp]).toEqual([k, Math.round(SIM_HP[k] * SIM_SIZE[place] * (T5_R3_HP[k] ?? 1))]);
    }
  });

  it("a card's width is its cost on both faces, as section 3 gives it", () => {
    for (const k of Object.keys(KINDS) as KindKey[]) {
      const def = game.content.cards[kindId(k)]!;
      if (def.type === "junk") throw new Error(`${k} is junk`);
      expect([k, def.base.cost, def.upgraded.cost]).toEqual([k, WIDE[k] ?? 1, WIDE[k] ?? 1]);
    }
  });

  it("no energy, roots-metal the top tier, a quarter of Wren's health healed between fights, and the kit's four pieces given", () => {
    const { economy, tuning } = game.content;
    expect(economy.energy).toBe(0);
    expect(unusedParts(game)).toEqual(expect.arrayContaining(["energy", "drunk", "spendLimit"]));
    expect(tuning.topTier).toBe(TIER_NAMES.length - 1);
    expect(economy.healAfterCase.regular).toBe(Math.round(economy.maxHp / 4));
    const given = Object.values(game.content.cases).flatMap((c) => c.onClose.flatMap((op) => (op.op === "setFlag" ? [op.flag] : [])));
    expect([...given].sort()).toEqual(PIECES.map((p) => KIT[p]).sort());
  });
});

describe("the probe pack", () => {
  it("is delve's own: named delve-probe, every key of its tables delve's, with no scaffold mark left", () => {
    expect(game.content.name).toBe("delve-probe");
    expect("scaffold" in pack).toBe(false);
    expect(scaffoldIn(game)).toEqual({ named: false, keys: [] });
    const c = game.content;
    for (const table of [c.cards, c.enemies, c.cases, c.leads, c.flags]) for (const key of Object.keys(table)) expect(key.startsWith(PREFIX)).toBe(true);
  });

  it("holds the twenty kinds of section 3 and one junk card, the simulation's seventeen foes and twenty fights, and the starter", () => {
    const cards = Object.values(game.content.cards);
    expect(cards.filter((c) => c.type !== "junk").map((c) => c.id).sort()).toEqual(Object.keys(KINDS).map((k) => kindId(k as keyof typeof KINDS)).sort());
    expect(cards.filter((c) => c.type === "junk")).toHaveLength(1);
    expect(Object.keys(game.content.enemies)).toHaveLength(FOE_KEYS.length);
    expect(FOE_KEYS).toHaveLength(17);
    expect(Object.keys(game.content.cases)).toHaveLength(FIGHTS.length);
    expect(FIGHTS.map((f) => f.n)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(game.content.starterDeck).toEqual(STARTER.map(kindId));
    expect(game.content.acts.map((a) => a.name)).toEqual(["The Fell", "The Salt", "The Noon Hall"]);
  });

  // Regression (T4 r2's gate, mechanic.contract's card-words): the course's words for its cards were never on the
  // module, so every screen read each card's face, which carries no operation, and showed the twenty kinds with no
  // words at any tier.
  it("every card the course lays has its course words at every tier, bare to roots-metal, as every screen reads them", () => {
    const tc = { game, combat: null };
    const t = courseTuning(game);
    for (const k of Object.keys(KINDS) as KindKey[]) {
      const def = game.content.cards[kindId(k)]!;
      // Temper's words name the game's edges by their cards' names (T5 r4 looker-screen S31): the rest is courseText.
      const edges = "Pick, Mattock, Sledge, Chisel or Drive Home";
      for (let tier = 0; tier <= topTier(game); tier++) expect([k, tier, cardTextAt(tc, def, tier)]).toEqual([k, tier, `Width ${KINDS[k].width}. ${courseText(KINDS[k].course, tier, t, edges)}`]);
    }
  });

  // LN3 (the owner): no rule completes a typed list by playing matching cards, so no case of the pack has a step.
  it("LN3: no fight of the pack has a step for cards to fill", () => {
    for (const c of Object.values(game.content.cases)) expect([c.id, c.beats]).toEqual([c.id, []]);
  });

  // Regression (T4 r2 verifier, break H6): the forge raises only a card the course lays, never the Hard deck's Rubble.
  it("promise 23: the forge never offers to raise Rubble, the junk a Hard run carries", () => {
    const r = newRun(game, { seed: seed(2), difficulty: "hard" }).run;
    const rubble = Object.values(r.deck).filter((c) => c.card === `${PREFIX}rubble`).map((c) => `raise:${c.uid}`);
    expect(rubble.length).toBeGreaterThan(0);
    const offered = forgeMenu(game, r, { ore: { 4: 99 } }).map((o) => o.payload);
    expect(offered.length).toBeGreaterThan(0);
    expect(offered.filter((p) => rubble.includes(p))).toEqual([]);
  });

  it("plays whole runs in the text game to their end, on both difficulties, past the first fight to its reward and the board", () => {
    const screens = new Set<string>();
    for (const difficulty of ["regular", "hard"] as const) {
      const run = playInText(2, difficulty);
      expect(["won", "lost"]).toContain(run.result);
      expect(run.fights).toBeGreaterThan(1);
      for (const x of run.screens) screens.add(x);
    }
    expect([...screens].sort()).toEqual(expect.arrayContaining(["board", "encounter", "reward"]));
  });
});
