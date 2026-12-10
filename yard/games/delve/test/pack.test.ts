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
/** sim.ts `CFG`: the meadow's foes on four blocks take 1.3 of their health (fellFoeHp), the caves' and the Old Country's on five and six 1.25 (wideFoeHp). */
const SIM_SIZE: Readonly<Record<Place, number>> = { fell: 1.3, salt: 1.25, hall: 1.25 };
/** sim.ts `foeScale`: the meadow's hits on four blocks, 1.25 as hard. */
const SIM_FELL_HIT = 1.25;
/**
 * 2026-12-10, T3 round 4 (synthesis 16.1 item 7; content/foes.ts FELL_SIZE): the meadow's foes on the real module. Every
 * one but the boss at its place's health, the Great Tor at 0.95; the wolves' bite as it is, the Tor 1.25 as hard, the
 * rest 1.15. (T5 r3's were 1.3 health and 1.2 hits, the Tor whole at 1.5.) 2026-12-10, T5 round 6 (LN65; the run's
 * results/T5/r6/p1/fixer.md): the Thaw at 0.9 of its health, sized on dev seeds and confirmed on unseen confirm seeds.
 */
const T3_R4_SIZE: Readonly<Record<"wolf" | "stone" | "noonman" | "bear" | "thaw" | "tor", { readonly hp: number; readonly hit: number }>> = {
  wolf: { hp: 1, hit: 1 }, stone: { hp: 1, hit: 1.15 }, noonman: { hp: 1, hit: 1.15 }, bear: { hp: 1, hit: 1.15 }, thaw: { hp: 0.9, hit: 1.15 }, tor: { hp: 0.95, hit: 1.25 },
};
/** sim.ts `FOES`: each meadow foe's first hitting move, its name and its hit at draft-1's size. */
const SIM_FELL_HITS: Readonly<Record<keyof typeof T3_R4_SIZE, readonly [string, number]>> = {
  wolf: ["Bite", 6], stone: ["Crush", 11], noonman: ["Strike", 7], bear: ["Maul", 12], thaw: ["Crush", 16], tor: ["Slam", 14],
};
/** 2.11: what the dark woke. The King, his folk, his menders and the lamp-eaters are not. */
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

  it("each foe at the simulation's health, sized for its place's course as decided, and the meadow's as T3 round 4 sized them", () => {
    for (const k of FOE_KEYS) {
      const place = SIM_FIGHTS.find(([, foes]) => foes.split(" ").includes(k))?.[0];
      if (place === undefined) throw new Error(`${k} is in no fight`);
      const own = (T3_R4_SIZE as Partial<Record<FoeKey, { readonly hp: number }>>)[k]?.hp ?? 1;
      // The place's size and the foe's own multiply first, as foes.ts and round 4's probe did: the Tor is 123, not 124.
      expect([k, game.content.enemies[foeId(k)]!.hp]).toEqual([k, Math.round(SIM_HP[k] * (SIM_SIZE[place] * own))]);
    }
  });

  it("the meadow's foes strike as T3 round 4 sized them: the wolves' bite as it is, the Tor 1.25 as hard, the rest 1.15", () => {
    for (const [k, [move, n]] of Object.entries(SIM_FELL_HITS) as [keyof typeof T3_R4_SIZE, readonly [string, number]][]) {
      const action = game.content.enemies[foeId(k)]!.pattern.actions.find((a) => a.name === move)!;
      const attack = action.effect.find((op) => op.op === "attack");
      expect([k, move, attack !== undefined && "amount" in attack ? attack.amount : null]).toEqual([k, move, Math.round(n * SIM_FELL_HIT * T3_R4_SIZE[k].hit)]);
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

// T4 round 3 (synthesis 16.1 item 1; story section 12, "The foes, kind for kind"; LN48, LN50): the pack's names are
// this world's, and its keys keep the last story's words (LN12). Written out here, so a name that drifts fails.
const STORY_FOES: Readonly<Record<FoeKey, string>> = {
  wolf: "Starving Wolf", stone: "Risen Stone", noonman: "Digger", bear: "Woken Bear", thaw: "The Thaw", tor: "The Great Tor",
  eel: "Lake Eel", shell: "Coiled Shell-Beast", crawler: "Crawler", watch: "Stair Watch", serpent: "Lake Serpent", maren: "The Mason",
  household: "King's Folk", tender: "Mender", tender2: "Mender", hungry: "Lamp-eater", stowe: "The King",
};
const STORY_FIGHTS: readonly string[] = [
  "Wolves at the Door", "Walking Rocks", "Under the Floor", "Bear in the Hill", "Three Wolves", "The Ice Cave", "The Great Tor",
  "Out of the Lake", "The Shell-Beast", "Crawlers", "Watch on the Shelf", "Shell and Eel", "The Thing in the Lake", "The Mason",
  "His Folk", "A Mender at the Wall", "Lamp-eaters", "The Menders' Yard", "The Shield-bearer", "The King",
];
/** Words of the last story the owner's send-back dropped (story section 11, "Dropped"; the names table of synthesis "What round 3 changed"). */
const DROPPED = /\b(Fell|Salt|Noon|Stowe|Household|Cage-Tender|Heat-Hungry|Noonman|Maren|Sea Serpent|Road-Crawler|morning|glare|slate|salt-iron|Pail|Daylight|splinter|sun|Hanging House|Kept Rooms|Bread Store)\b/i;

/** Every string of the pack's own content a player reads: names, moves, leads, the kit, the statuses, the noise's rules and tells. */
function packWords(): readonly (readonly [string, string])[] {
  const c = game.content;
  const noise = game.rules.mechanics.risk!;
  const tellOf = (ev: string, n: number) => noise.tell?.({ by: "noise", ev, n } as never, {} as never) ?? null;
  return [
    ...Object.values(c.cards).map((d) => [d.id, d.name] as const),
    ...Object.values(c.enemies).flatMap((e) => [[e.id, e.name] as const, ...e.pattern.actions.map((a) => [`${e.id}.${a.id}`, a.name] as const)]),
    ...Object.values(c.cases).flatMap((k) => [[k.id, k.name] as const, [`${k.id}.scene`, k.scene.name] as const]),
    ...Object.values(c.leads).flatMap((l) => [[l.id, l.title] as const, [`${l.id}.text`, l.text ?? ""] as const]),
    ...Object.values(c.flags).flatMap((f) => [[f.id, f.name ?? ""] as const, [`${f.id}.meaning`, f.meaning] as const]),
    ...game.statuses!.map((st) => [String(st.id), `${st.name} ${st.note ?? ""}`] as const),
    ...c.acts.map((a) => [`act ${a.act}`, a.name] as const),
    ...noise.rules.map((r) => [r.id, r.text] as const),
    ...(["marked", "told", "arrived", "neverCame"] as const).flatMap((ev) => [1, 2].map((n) => [`noise.${ev}.${n}`, tellOf(ev, n) ?? ""] as const)),
  ];
}

describe("the pack's names (T4 round 3: the new world's)", () => {
  it("each foe and each fight has the story's name", () => {
    expect(Object.fromEntries(FOE_KEYS.map((k) => [k, game.content.enemies[foeId(k)]!.name]))).toEqual(STORY_FOES);
    expect(FIGHTS.map((f) => game.content.cases[fightId(f.n)]!.name)).toEqual(STORY_FIGHTS);
  });

  it("the fight that names a keeper's thing gives it: the Menders' Yard the menders' bucket, the Shield-bearer the shield", () => {
    const gives = (name: string) => FIGHTS.find((f) => f.name === name)?.gives;
    expect([gives("The Menders' Yard"), gives("The Shield-bearer")]).toEqual(["dew", "warmth"]);
  });

  /** The strings that carry a dropped word. */
  const dropped = (words: readonly (readonly [string, string])[]) => words.filter(([, text]) => DROPPED.test(text));

  it("no string of the pack a player reads carries a word the story dropped", () => {
    const words = packWords();
    expect(words.length).toBeGreaterThan(100);
    expect(dropped(words)).toEqual([]);
  });

  it("break: a pack that kept the last story's King, his move and his hall, caught by the dropped-words test", () => {
    const planted = [...packWords(), ["delve_stowe", "Aldous Stowe"], ["delve_stowe.stowe_2", "Stand in the Glare"], ["act 3", "The Noon Hall"]] as const;
    expect(dropped(planted).map(([id]) => id)).toEqual(["delve_stowe", "delve_stowe.stowe_2", "act 3"]);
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
    expect(game.content.acts.map((a) => a.name)).toEqual(["The Long Meadow", "The King's Stair", "The Old Country"]);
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
      // Drive Home is a move from T3 round 4, so Temper names four edges (synthesis 16.1 item 2).
      const edges = "Pick, Mattock, Sledge or Chisel";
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
