// The probe pack's own test (T4 unit pack; it replaces the scaffold's): what the pack holds, and whole runs played in
// the text game through its own path: the screen as text, the actions as a person types them (a listed number, or a
// row typed as its key), and what happened, until the run is over: one run on each difficulty. The soak
// (game.soak.test.ts) plays whole runs by the sim's players.

import { describe, expect, it } from "vitest";
import type { CardDef, Difficulty, EventBlock, Game, GameEvent, GameState, LogEntry, RngKey } from "../../../packages/core/src/index.ts";
import { cardTextAt, cloneState, fightHeal, foundTier, legalAction, newRun, observe, rollCardOffer, seed, step, topTier, unusedParts } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { encounterState, makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { scaffoldIn } from "../../../harness/scaffold/mark.ts";
import { MOUNTAIN } from "../bible/story.ts";
import * as pack from "../content/index.ts";
import { PREFIX, game } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import type { FoeKey } from "../content/foes.ts";
import { FOE_KEYS, foeId } from "../content/foes.ts";
import { KIT, PIECES } from "../content/kit.ts";
import { OPENING, OPENING_DRAW, PARTNERS, SEEDS } from "../content/seeds.ts";
import { isNight } from "../mechanics/course/data.ts";
import { forgeMenu } from "../mechanics/course/forge.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { courseText, edgeNames } from "../mechanics/course/words.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { KINDS, STARTER, kindId } from "../mechanics/course/kinds.ts";
import { POOL } from "../content/pool/skeleton.ts";
import type { PoolKey } from "../content/pool/skeleton.ts";
import type { CourseCaseData, CourseCardData, CourseState, NoiseCaseData, Place, Road } from "../mechanics/types.ts";
import { COURSE, ROADS, TIER_NAMES } from "../mechanics/types.ts";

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
//
// A4 (2026-12-18, the acts rough): every act's foes and fights are now its own (content/act1/, act2/, act3/). The
// simulation's seventeen kinds keep their keys, names and health; the twenty fights keep their ids, places and tiers;
// seven fights changed their foes (10, 11, 12 and 15 come in two waves, 19 is the Shield-bearer and the Mender, 20 the King
// behind his rank), and each act's noise wakes its own kinds.
// Each change is said in its file. The table holds each fight's first wave.
const SIM_FIGHTS: readonly (readonly [Place, string])[] = [
  ["fell", "wolf wolf"], ["fell", "stone"], ["fell", "noonman noonman"], ["fell", "bear"], ["fell", "wolf wolf wolf"], ["fell", "thaw"], ["fell", "tor"],
  ["salt", "eel eel"], ["salt", "shell"], ["salt", "crawler crawler"], ["salt", "watch"], ["salt", "shell"], ["salt", "serpent"], ["salt", "maren"],
  ["hall", "household"], ["hall", "household tender"], ["hall", "hungry hungry"], ["hall", "household household tender"], ["hall", "bearer tender2"], ["hall", "hallminer hallminer stowe"],
];
const SIM_TIER: Readonly<Record<number, string>> = { 6: "elite", 7: "boss", 13: "elite", 14: "boss", 19: "elite", 20: "boss" };
/** The simulation's seventeen kinds. */
const SIM_KEYS = ["wolf", "stone", "noonman", "bear", "thaw", "tor", "eel", "shell", "crawler", "watch", "serpent", "maren", "household", "tender", "tender2", "hungry", "stowe"] as const;
type SimKey = (typeof SIM_KEYS)[number];
const SIM_HP: Readonly<Record<SimKey, number>> = {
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
const T3_R4_SIZE: Readonly<Record<"wolf" | "tor", { readonly hp: number; readonly hit: number }>> = {
  wolf: { hp: 1, hit: 1 }, tor: { hp: 0.95, hit: 1.25 },
};
/** sim.ts `FOES`: each meadow foe's first hitting move, its name and its hit at draft-1's size. */
const SIM_FELL_HITS: Readonly<Record<keyof typeof T3_R4_SIZE, readonly [string, number]>> = {
  wolf: ["Bite", 6], tor: ["Slam", 14],
};
/** 2.11: what the dark woke, every act's: the King, his folk and the Mason's crew are not. */
const NIGHT: readonly FoeKey[] = ["wolf", "tor", "stone", "bear", "thaw", "pebble", "ringstone", "dam", "adder", "badger", "gnawer", "eel", "shell", "crawler", "serpent", "climber"];
/** 6.2 as A4 writes it: what each act's noise wakes. The meadow a wolf; the caves an eel at the water and a crawler off the walls; the Old Country a stone hound, and the King's fight his own rank. */
const WAKES: Readonly<Record<Place, readonly FoeKey[]>> = { fell: ["wolf"], salt: ["eel", "crawler"], hall: ["hound", "hallminer"] };
/** The foes sized to the question each asks (2026-12-22), no longer the simulation's. Each one's own test holds its health. */
const RESIZED: readonly SimKey[] = ["stone", "bear", "noonman", "thaw", "eel", "shell", "crawler", "watch", "household", "tender", "tender2", "hungry", "serpent", "maren", "stowe"];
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

  it("each act's noise wakes its own kinds, and the night things are what the dark woke", () => {
    for (const c of Object.values(game.content.cases)) {
      const place = (c.mech!["course"] as unknown as CourseCaseData).place;
      expect(WAKES[place].map((k) => foeId(k)), c.id).toContain((c.mech!["noise"] as unknown as NoiseCaseData).sends);
    }
    expect(FOE_KEYS.filter((k) => isNight(game, foeId(k)))).toEqual(NIGHT);
  });

  it("each of the simulation's foes at its health, sized for its place's course as decided, and the meadow's as T3 round 4 sized them", () => {
    for (const k of SIM_KEYS.filter((x) => !RESIZED.includes(x))) {
      const place = SIM_FIGHTS.find(([, foes]) => foes.split(" ").includes(k))?.[0];
      if (place === undefined) throw new Error(`${k} is in no fight`);
      const own = (T3_R4_SIZE as Partial<Record<SimKey, { readonly hp: number }>>)[k]?.hp ?? 1;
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

  // A3 r1: the pool's widths are the decided pool's (content/pool/skeleton.ts), section 3's for the kinds it kept.
  it("a card's width is its cost on both faces, as section 3 and the decided pool give it", () => {
    for (const k of Object.keys(KINDS) as KindKey[]) {
      const def = game.content.cards[kindId(k)]!;
      if (def.type === "junk") throw new Error(`${k} is junk`);
      const width = WIDE[k] ?? (k in POOL ? POOL[k as PoolKey].width : 1);
      expect([k, def.base.cost, def.upgraded.cost]).toEqual([k, width, width]);
    }
  });

  it("no energy, roots-metal the top tier, a quarter of Wren's health healed between fights, and the kit's four pieces given", () => {
    const { economy, tuning } = game.content;
    expect(economy.energy).toBe(0);
    expect(unusedParts(game)).toEqual(expect.arrayContaining(["energy", "drunk", "spendLimit"]));
    expect(tuning.topTier).toBe(TIER_NAMES.length - 1);
    expect(economy.healAfterCase.regular).toBe(Math.round(economy.maxHp / 4));
    // 2026-12-23: on Hard every act gives back less, so what a room costs there is not whole again by the next door.
    expect(([1, 2, 3] as const).map((act) => fightHeal(game.content, act))).toEqual([6, 6, 6].map((hard) => ({ regular: 18, hard })));
    const given = Object.values(game.content.cases).flatMap((c) => c.onClose.flatMap((op) => (op.op === "setFlag" ? [op.flag] : [])));
    // A4: the horn is given on the King's Stair too, where the Horn-blower comes up it (content/act2/fights.ts).
    expect([...new Set(given)].sort()).toEqual(PIECES.map((p) => KIT[p]).sort());
  });
});

// T4 round 3 (synthesis 16.1 item 1; story section 12, "The foes, kind for kind"; LN48, LN50): the pack's names are
// this world's, and its keys keep the last story's words (LN12). Written out here, so a name that drifts fails.
// A4 (2026-12-18): each act's new kinds, and the probe pack's fights 2 and 3 named for the story's pieces they now are.
// ADDENDUM-18 (2026-12-20; LN671): the hill is the mountain the owner named, and Bear in the Hill is named for it.
const STORY_FOES: Readonly<Record<FoeKey, string>> = {
  wolf: "Starving Wolf", stone: "Risen Stone", noonman: "Digger", bear: "Woken Bear", thaw: "The Thaw", tor: "The Great Tor",
  pebble: "Fieldstone", ringstone: "Leaning Stone", dam: "Den Mother", delver: "Great Digger", adder: "The Adder", badger: "The Badger", gnawer: "Root Gnawer",
  eel: "Lake Eel", shell: "Coiled Shell-Beast", crawler: "Crawler", watch: "Stair Watch", serpent: "Lake Serpent", maren: "The Mason", toad: "The Gas Toad", geode: "The Geode",
  hod: "Hod-carrier", climber: "Ravine Climber", foreman: "Foreman",
  household: "King's Miner", tender: "Mender", tender2: "Mender", hungry: "Lamp-eater", stowe: "The King", kinghouse: "The King", kinggold: "The King",
  hound: "Stone Hound", toll: "Toll-taker", hornblower: "Horn-blower", thief: "Lamp-thief", bearer: "Shield-bearer", hallminer: "Hall Miner", delver2: "Great Digger",
};
// Regression (2026-12-23): a card and a foe were both called Standing Stone, side by side on three pages of the wiki.
it("no foe is called what a card or a keepsake is", () => {
  const held = new Set([...Object.values(game.content.cards), ...Object.values(game.content.relics)].map((d) => d.name));
  expect(Object.values(game.content.enemies).map((e) => e.name).filter((n) => held.has(n))).toEqual([]);
});
const STORY_FIGHTS: readonly string[] = [
  "Wolves at the Door", "An Old Tunnel", "The Burrow", `Bear in ${MOUNTAIN}`, "Three Wolves", "The Ice Cave", "The Great Tor",
  "Out of the Lake", "The Shell-Beast", "Crawlers", "Watch on the Shelf", "Shell and Eel", "The Thing in the Lake", "The Mason",
  "The Miners", "A Mender at the Wall", "Lamp-eaters", "The Menders' Yard", "The Shield-bearer", "The King",
];
/**
 * Words of the last story the owner's send-back dropped (story section 11, "Dropped"; the names table of synthesis "What
 * round 3 changed"). Salt is a card's word again since 2026-12-24 (Salt the Ice): what is strewn on ice, and no place.
 */
const DROPPED = /\b(Fell|Noon|Stowe|Household|Cage-Tender|Heat-Hungry|Noonman|Maren|Sea Serpent|Road-Crawler|morning|glare|slate|salt-iron|Pail|Daylight|splinter|sun|Hanging House|Kept Rooms|Bread Store)\b/i;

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
    ...(["marked", "told", "arrived", "neverCame", "waits"] as const).flatMap((ev) => [1, 2].map((n) => [`noise.${ev}.${n}`, tellOf(ev, n) ?? ""] as const)),
  ];
}

describe("the pack's names (T4 round 3: the new world's)", () => {
  it("each foe and each fight has the story's name", () => {
    expect(Object.fromEntries(FOE_KEYS.map((k) => [k, game.content.enemies[foeId(k)]!.name]))).toEqual(STORY_FOES);
    expect(STORY_FIGHTS.map((_, i) => game.content.cases[fightId(i + 1)]!.name)).toEqual(STORY_FIGHTS);
  });

  it("the fight that names a keeper's thing gives it: the Menders' Yard the menders' bucket, the Shield-bearer the shield", () => {
    const gives = (name: string) => Object.values(game.content.cases).find((c) => c.name === name)?.onClose.flatMap((op) => (op.op === "setFlag" ? [op.flag] : []));
    expect([gives("The Menders' Yard"), gives("The Shield-bearer")]).toEqual([[KIT.dew], [KIT.warmth]]);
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
    // What the plants add to what the pack itself carries (the test above holds that to none).
    const own = new Set(dropped(packWords()).map(([id]) => id));
    expect(dropped(planted).map(([id]) => id).filter((id) => !own.has(id))).toEqual(["delve_stowe", "delve_stowe.stowe_2", "act 3"]);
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

  it("holds the twenty kinds of section 3 and one junk card, every act's foes and fights, the probe pack's twenty among them, and the starter", () => {
    const cards = Object.values(game.content.cards);
    expect(cards.filter((c) => c.type !== "junk").map((c) => c.id).sort()).toEqual(Object.keys(KINDS).map((k) => kindId(k as keyof typeof KINDS)).sort());
    expect(cards.filter((c) => c.type === "junk")).toHaveLength(1);
    expect(Object.keys(game.content.enemies)).toHaveLength(FOE_KEYS.length);
    // A4 (2026-12-18): the simulation's seventeen and fifteen new; twenty fights an act in the meadow, fifteen in the
    // caves, twelve in the Old Country. 2026-12-23: two more middles in the meadow, and in the caves,
    // and one in the Old Country with a digger of its own. 2026-12-24: two more ways The King comes, in his walking house and in gold, each a foe of its own; the Adder and the Badger in the meadow, the Gas Toad and the Geode in the caves.
    expect(FOE_KEYS).toHaveLength(38);
    expect([1, 2, 3].map((act) => Object.values(game.content.cases).filter((c) => c.act === act).length)).toEqual([24, 19, 15]);
    for (let n = 1; n <= 20; n++) expect(game.content.cases[fightId(n)], `fight ${n}`).toBeDefined();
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
      // Drive Home is a move from T3 round 4 (synthesis 16.1 item 2); A3 r1's pool adds its own edges, so the list is the
      // game's (words.ts `edgeNames`).
      const edges = edgeNames(game);
      // Ask T7-width-opening (A1): the words open on what the card does and end on its width, said of a card wider than
      // one block (2026-12-23, as asked for shorter words). A3 r1 (the integrator): a
      // thing that counts as a Cairn says so by its own name's measure (words.ts `fieldText`).
      const wide = KINDS[k].width === 1 ? "" : ` Takes ${KINDS[k].width} blocks.`;
      for (let tier = 0; tier <= topTier(game); tier++) expect([k, tier, cardTextAt(tc, def, tier)]).toEqual([k, tier, `${courseText(KINDS[k].course, tier, t, edges, undefined, undefined, def.name)}${wide}`]);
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

  // Whole runs: a machine with other work on it needs minutes, and running out of time says nothing of the game (2026-12-22).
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

// T4 round 4 (T3 rounds 5 and 6 with LN92; synthesis 16.0 items 9 and 14, 16.2 promises 31, 33 and 34): the first
// morning's seeds as data, the two growing spikes offered again, and the whole-run reading that waits on T5.

/** What each road's scaler counts (types.ts `FeedKind` and `EDGES`): the Cairns, the drystone walls, the edges. */
const ROAD_COUNT: Readonly<Record<Road, string>> = { cairn: "cairn", mason: "wall", edge: "edges" };

/**
 * The rolls promise 33 reads on each difficulty: over a thousand, the count 16.0 item 14 names (LN92 (1) turned its
 * reading: both are offered).
 */
const OFFER_ROLLS = 1200;
const OFFER_TIERS = ["normal", "elite", "boss"] as const;

/**
 * Promise 33's offer, as a function of the game: how often each card is offered over `OFFER_ROLLS` reward rolls on a
 * difficulty, a third each at a fight's, an elite's and a boss's tier, on one run's state, as a fight's close rolls them.
 */
function offered(g: Game, difficulty: Difficulty): ReadonlyMap<string, number> {
  const run = cloneState(newRun(g, { seed: seed(33), difficulty })).run;
  const seen = new Map<string, number>();
  for (let i = 0; i < OFFER_ROLLS; i++)
    for (const o of rollCardOffer(g, run, `offer/promise33-${difficulty}-${i}` as RngKey, OFFER_TIERS[i % OFFER_TIERS.length]!)) seen.set(o.card, (seen.get(o.card) ?? 0) + 1);
  return seen;
}

/** The two growing spikes' offers on each difficulty, `[difficulty, card, times offered]`. */
const spikesOffered = (g: Game) =>
  (["regular", "hard"] as const).flatMap((d) => {
    const seen = offered(g, d);
    return (["lightroom", "lode"] as const).map((k) => [d, k, seen.get(kindId(k)) ?? 0] as const);
  });

/** A copy of the pack whose two growing spikes take the rarity no reward offers (core's `special`): round 6's rule. */
function withdrawn(g: Game): Game {
  const cards = { ...g.content.cards };
  for (const k of ["lightroom", "lode"] as const) cards[kindId(k)] = { ...cards[kindId(k)]!, rarity: "special" } as CardDef;
  return { ...g, content: { ...g.content, cards } };
}

const flatEvents = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flatEvents(x.children) : [x]));

/** One Work through the engine on the pack: `payload` is the row as the text game types it after `endTurn:`. */
function worked(s: GameState, payload: string): { readonly state: GameState; readonly events: readonly GameEvent[] } {
  const l = legalAction(game, s, `endTurn:${payload}`);
  if (l === null) throw new Error(`endTurn:${payload} is not legal`);
  const r = step(game, s, l.action, { events: true });
  if (!r.ok) throw new Error(r.rejected.reason);
  return { state: r.state, events: flatEvents(r.events as readonly EventBlock[]) };
}

describe("the roads' seeds and the growing spikes' offer (T4 round 4; T3 rounds 5 and 6, LN92)", () => {
  it("promise 31: the first morning's three seeds are a Drive Home, Ring Wall and Temper, in that order, one a road, each its road's scaler, at the starter's tier", () => {
    expect(SEEDS.map((sd) => [sd.road, sd.cards])).toEqual([["cairn", ["drive"]], ["mason", ["fold"]], ["edge", ["temper"]]]);
    expect([...SEEDS.map((sd) => sd.road)].sort()).toEqual([...ROADS].sort());
    for (const sd of SEEDS)
      for (const k of sd.cards) {
        const data = (game.content.cards[kindId(k)] as { readonly mech?: Readonly<Record<string, unknown>> }).mech?.[COURSE] as CourseCardData;
        // Its road is its archetype, and one of its operations reads the road's count.
        expect([sd.road, k, data.arch, data.ops.some((op) => "count" in op && op.count === ROAD_COUNT[sd.road])]).toEqual([sd.road, k, sd.road, true]);
      }
    // A seed is given at the starter's tier, as every card a run finds is (core `foundTier`).
    expect(foundTier(game)).toBe(game.content.tuning.starterTier);
  });

  // LN122 (2026-12-12, the maintainer): "The run opens on the first morning as the chassis's own first choice". A3 r2
  // (LN334, LN362): Keld lays out three of the six roads' scalers, drawn by the run's key.
  it("promise 31: the run opens on the first morning: Keld offers three of the six roads' scalers, drawn by the run, each with a card that feeds it, Wren takes one, and both its cards are in the deck at the first fight", () => {
    const shown = new Map<string, number>(OPENING.map((k) => [kindId(k), 0]));
    const pairs = new Set<string>();
    const RUNS = 60;
    for (let n = 0; n < RUNS; n++)
      for (const difficulty of ["regular", "hard"] as const) {
        const s = newRun(game, { seed: seed(31 + n), difficulty });
        if (s.screen.screen !== "reward" || s.screen.opening !== true) throw new Error("the run did not open on the first morning");
        const head = s.screen.queue[0]!;
        const options = head.choice === "card" ? head.options : [];
        const offered = options.map((o) => o.card);
        for (const o of options) pairs.add(`${o.card} ${o.partner!.card}`);
        // Three different cards of the list, in the list's order.
        expect(offered).toHaveLength(OPENING_DRAW);
        expect(new Set(offered).size).toBe(OPENING_DRAW);
        expect(offered).toEqual(OPENING.map(kindId).filter((c) => offered.includes(c)));
        if (difficulty === "hard") for (const c of offered) shown.set(c, (shown.get(c) ?? 0) + 1);
        if (n >= 3) continue;
        const card = offered[n % OPENING_DRAW]!;
        const l = legalAction(game, s, `takeCard:${card}`);
        if (l === null) throw new Error(`${card} cannot be taken`);
        const r = step(game, s, l.action);
        if (!r.ok) throw new Error(`${card} was not taken`);
        if (r.state.screen.screen !== "encounter") throw new Error(`the run did not go on to its first fight (${r.state.screen.screen})`);
        const enc = r.state.screen.enc;
        const pile = [...enc.piles.hand.map((h) => h.uid), ...enc.piles.window, ...enc.piles.unseen, ...enc.piles.discard];
        for (const got of [card, options[n % OPENING_DRAW]!.partner!.card]) {
          const held = pile.filter((uid) => r.state.run.deck[uid]!.card === got).map((uid) => r.state.run.deck[uid]!.tier);
          expect([got, difficulty, held]).toEqual([got, difficulty, [foundTier(game)]]);
        }
      }
    // Every scaler opens with each of its three partners in some run: eighteen mornings (2026-12-22).
    expect([...pairs].sort()).toEqual(OPENING.flatMap((k) => PARTNERS[k]!.map((p) => `${kindId(k)} ${kindId(p.card)}`)).sort());
    // Every scaler opens some runs, and none opens every run (LN334: no card a player counts on).
    for (const [c, k] of shown) expect([c, k > 0, k < RUNS]).toEqual([c, true, true]);
  });

  // 2026-12-22: a player lays what she has just chosen. Four of the six scalers were missing from about 60% of the run's
  // first hands, and both cards of a pair stood together in 10 to 26% of them.
  it("promise 20: the run's first fight deals the morning's pair first, then the shuffle's order, in a hand as large as any; a morning declined, and any later fight, deal as ever", () => {
    const deal = (s: GameState, key: string): { readonly hand: readonly number[]; readonly pair: readonly number[]; readonly order: readonly number[] } => {
      const r = step(game, s, legalAction(game, s, key)!.action, { events: true });
      if (!r.ok || r.state.screen.screen !== "encounter") throw new Error(`${key} opened no fight`);
      const shuffled = flatEvents(r.events as readonly EventBlock[]).find((e): e is Extract<GameEvent, { e: "shuffled" }> => e.e === "shuffled")!;
      const pair = Object.values(r.state.run.deck).filter((c) => s.run.deck[c.uid] === undefined).map((c) => c.uid);
      return { hand: r.state.screen.enc.piles.hand.map((h) => h.uid), pair, order: shuffled.order };
    };
    for (let n = 1; n <= 12; n++)
      for (const difficulty of ["regular", "hard"] as const) {
        const s = newRun(game, { seed: seed(n), difficulty });
        const head = s.screen.screen === "reward" ? s.screen.queue[0]! : null;
        if (head?.choice !== "card") throw new Error("the run did not open on the first morning");
        const size = deal(s, "skipCard").hand.length;
        for (const o of head.options) {
          const { hand, pair, order } = deal(s, `takeCard:${o.card}`);
          expect(pair).toHaveLength(2);
          expect(hand).toEqual([...pair, ...order.filter((u) => !pair.includes(u as never))].slice(0, size));
        }
        // A run that has fought before: its gained cards wait their turn in the shuffle, as they do in every later fight.
        const later = cloneState(s);
        later.run.lastEncounter = { case: fightId(1), result: "victory", way: null, turns: 3 };
        const moves = head.options.find((o) => o.card === kindId("burst") || o.card === kindId("featherplug"));
        if (moves === undefined) continue;
        const { hand, pair } = deal(later, `takeCard:${moves.card}`);
        expect(hand.slice(0, 2)).not.toEqual(pair);
      }
  });

  it(`promise 33: over ${OFFER_ROLLS} reward rolls on each difficulty, Light the Room and Struck Lode are each offered (LN92 (1), LN78, LN80)`, () => {
    for (const [d, k, n] of spikesOffered(game)) expect([d, k, n > 0]).toEqual([d, k, true]);
  });

  // Regression: round 6 of the mechanic withdrew both from the rewards; LN92 (1) puts them back as round 5 built them.
  it("break: a pack whose two growing spikes take the rarity no reward offers (round 6's rule), caught by promise 33's offer example", () => {
    const planted = spikesOffered(withdrawn(game));
    expect(planted.map(([d, k, n]) => [d, k, n])).toEqual([["regular", "lightroom", 0], ["regular", "lode", 0], ["hard", "lightroom", 0], ["hard", "lode", 0]]);
  });

  // Section 3's row, as round 5 built it (LN80: Struck Lode stays as it is): at each Work Lode +1, every foe takes 3 for
  // each point, one ore is shaken loose, and its ring is that ore falling. Laid on the Great Tor's course, then left to
  // fire on its own.
  it("promise 33: a deck that takes Struck Lode plays it as round 5 built it: at each Work its number rises by one, every foe takes 3 a point, one ore falls loose and rings", () => {
    let s = encounterState(game, { caseId: fightId(7), difficulty: "regular", soured: false, deck: (["lode", "brace", "brace", "brace", "brace", "brace"] as const).map((k) => ({ card: kindId(k), upgraded: true })), relics: [], flags: [], hp: 70 }, 7);
    if (s.screen.screen !== "encounter") throw new Error("fight 7 did not open");
    const lode = s.screen.enc.piles.hand.find((h) => s.run.deck[h.uid]!.card === kindId("lode"))!.uid;
    const seen: (readonly [number, number, number, readonly number[], number])[] = [];
    for (let w = 1; w <= 3; w++) {
      const r = worked(s, w === 1 ? `${lode}@0` : "");
      s = r.state;
      if (s.screen.screen !== "encounter") throw new Error(`the fight ended at Work ${w}`);
      const c = s.screen.enc.mech![COURSE] as unknown as CourseState;
      const own = c.built.find((b) => b.uid === lode)!;
      const onFoes = [...new Set(r.events.flatMap((e) => (e.e === "hit" && e.target.unit === "enemy" ? [e.amount] : [])))];
      const rang = r.events.filter((e) => e.e === "mech" && e.by === COURSE && e.ev === "rang").length;
      seen.push([w, own.n, c.loose, onFoes, rang]);
    }
    expect(seen).toEqual([1, 2, 3].map((w) => [w, w, w, [3 * w], 1]));
  });

  it.todo("promise 34: a road is built during the run: for each road, a deck that takes rewards other than copies of its own kind wins more Hard runs than its first-morning card with no reward taken (LN84), and no test fails a road because more copies of its own kind do not lift it (LN75). A whole-run reading and no unit test. T5 r8 read it on LN109's starter (the run's results/T5/r8/p1/fixer.md): it holds for the cairn road (0% alone, 81.5% with two Cairns) and the mason (0%, 80.0% with two walls), and not for the smith, which wins 97.5% with the forge alone and less with any card taken");
});
