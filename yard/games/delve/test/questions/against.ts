// The proofs of what works against her in a fight, and of the run between the fights (wiki/questions.ts), each by its
// question's id: the answer played through the game's real `step`, and the contrast with it (helpers/proof.ts).
//
// The fights are the pack's: its cards, its tuning, its statuses, both its modules, and its foes with their own rules. A
// foe is held to one of its moves where a proof says which; one of the proofs' own (helpers/asked-fight.ts) makes one move
// for ever. A number is read from the pack, or measured in another fight.

import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { expect } from "vitest";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import type { ActNo, Difficulty, GameState, Json, MapStop, Profile } from "../../../../packages/core/src/index.ts";
import { DEALS_OFFERED, LAST_STOP, NEW_PROFILE, actionKey, bossCase, cloneState, contentHash, createLog, dealTable, drawnBossesOf, endDay, legalAction, legalActions, makeMap, newRun, observe, profileAfterRun, relicId, rollFenceStock, seed, step } from "../../../../packages/core/src/index.ts";
import { loadClientWith } from "../../../../packages/shell/node/load.ts";
import { act3FightId } from "../../content/act3/fights.ts";
import { KING, MINERS_PICK, stepOf } from "../../content/act3/foes.ts";
import type { DigKey } from "../../content/digs.ts";
import { DIGS } from "../../content/digs.ts";
import { EVENTS, betOf, givesOf } from "../../content/events.ts";
import type { FoeKey } from "../../content/foes.ts";
import { foeId } from "../../content/foes.ts";
import { game as pack } from "../../content/index.ts";
import { CRACKS, RAVENOUS, RISE, UNDERMINED } from "../../content/statuses.ts";
import { SHOCK } from "../../mechanics/course/foes/eel.ts";
import { TIMES, blastOf } from "../../mechanics/course/foes/toad.ts";
import { canTake, choicePayload, eventHere } from "../../mechanics/course/events.ts";
import { KEEP } from "../../mechanics/course/keepsakes.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { STARTER, kindId } from "../../mechanics/course/kinds.ts";
import { NOISE_TUNING, noiseTuning } from "../../mechanics/noise/tuning.ts";
import type { CourseFoeData, CourseRun, NoiseRun } from "../../mechanics/types.ts";
import { COURSE, NOISE } from "../../mechanics/types.ts";
import type { Card, Fight, Foe, Own, Packs, Setup } from "../helpers/asked-fight.ts";
import { IDLE, fight, lost, packFoe } from "../helpers/asked-fight.ts";
import { atDigs, digStep } from "../helpers/dig-site.ts";
import type { Proofs } from "../helpers/proof.ts";

// ---- a fight -----------------------------------------------------------------------------------------------------------

/** A fight for the rest of whose foes nothing is asked: she has health for all of it, and nobody sleeps by the seam. */
const LONG = { hp: 900, alone: true } as const;

/** The blow of a foe's move on Regular, by the move's name. */
function blowOf(key: FoeKey, move: string): { readonly n: number; readonly times: number } {
  const op = packFoe(key).pattern.actions.find((a) => a.name === move)!.effect.find((x) => x.op === "attack");
  if (op?.op !== "attack") throw new Error(`${key}'s ${move} strikes nobody`);
  return { n: op.amount as number, times: op.times as number };
}
const snapOf = (key: FoeKey): number => (packFoe(key).mech![COURSE] as CourseFoeData).snaps!;
/** The health a wall stands with once built, by its level. */
const wallHealth = (tier: number): number => fight([["wall", tier]], LONG).work("wall@1").on(1)!.health;

// ---- the run between the fights ----------------------------------------------------------------------------------------

export const keysOf = (s: GameState): string[] => legalActions(pack, s).map((l) => actionKey(l.action));
export function take(s: GameState, key: string): GameState {
  const l = legalAction(pack, s, key);
  if (l === null) throw new Error(`${key} is not legal here: ${keysOf(s).join(", ")}`);
  const r = step(pack, s, l.action);
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
}
const deckOf = (s: GameState) => Object.values(s.run.deck);
const course = (s: GameState): CourseRun => s.run.mech![COURSE] as unknown as CourseRun;
const deckWith = (cards: readonly Card[]) => cards.map((c) => (typeof c === "string" ? ([c, 1] as const) : c)).map(([k, tier]) => ({ card: kindId(k), upgraded: tier > 1, tier }));

/** A run with this deck on the map of an act, on the board, `at` the stop it has just left. */
export function onMap(act: ActNo, at: (stops: readonly MapStop[]) => MapStop | undefined, o: { readonly deck?: readonly Card[]; readonly n?: number } = {}): GameState | null {
  const s = cloneState(newRun(pack, { seed: seed(o.n ?? 5), difficulty: "regular", ...(o.deck === undefined ? {} : { deck: deckWith(o.deck) }) }));
  s.screen = { screen: "board" };
  s.run.act = act;
  const map = makeMap(pack, s.run, act), stop = at(map.stops);
  if (stop === undefined) return null;
  map.at = stop.id;
  s.run.map = map;
  s.run.day = stop.row + 1;
  return s;
}
const playedOn = (s: GameState, difficulty: Difficulty): GameState => ({ ...s, run: { ...s.run, difficulty } });
const quiet = (s: GameState) => ({ game: pack, state: s, log: createLog(false) });

/** A run at a stall of Act 1, its shelves as the run rolls them. */
function atStall(deck: readonly Card[], gold: number, removals = 0): GameState {
  const s = cloneState(newRun(pack, { seed: seed(1), difficulty: "regular", deck: deckWith(deck) }));
  s.run.gold = gold;
  s.run.fenceVisits = 1;
  s.run.removals = removals;
  s.screen = { screen: "fence", stock: rollFenceStock(pack, s.run) } as GameState["screen"];
  return s;
}
/** A run come to this event in this act, with this deck and as much gold and health as it is given. */
export function atEvent(id: string, act: ActNo, o: { readonly deck?: readonly Card[]; readonly gold?: number; readonly hp?: number } = {}): GameState {
  for (let n = 1; n <= 400; n++) {
    const s = onMap(act, (stops) => stops.find((x) => x.kind === "bench" && x.row > 0), { n, ...(o.deck === undefined ? {} : { deck: o.deck }) });
    if (s === null) continue;
    s.run.gold = o.gold ?? 500;
    s.run.hp = o.hp ?? s.run.hp;
    if (eventHere(pack, s.run, s.run.mech![COURSE]!)?.def.id === id) return s;
  }
  throw new Error(`no run of 400 comes to ${id} in act ${act}`);
}
export const optionOf = (event: string, label: string): string => {
  const def = EVENTS.find((e) => e.id === event)!;
  return `mech:${COURSE}:${choicePayload(def, def.choices.findIndex((c) => c.label === label))}`;
};

// ---- the page's own steps ----------------------------------------------------------------------------------------------

/** What the proofs read of a run as the page holds it (packages/shell/src/session/session.ts), whose types need the DOM's. */
type PageRun = {
  legal(): readonly { readonly key: string; readonly action: { readonly t: string } }[];
  act(key: string): { readonly ok: boolean };
  undo(): boolean;
  undoDepth(): number;
  /** The fight the run was lost in, which "Why did I lose?" is asked about; null while it goes on. */
  lostFight(): unknown;
  obs(): unknown;
};
type Sessions = {
  readonly Session: {
    newRun(game: object, setup: object, init: object): PageRun;
    resume(game: object, saved: unknown, init: object): PageRun;
    fixture(game: object, state: object, profile: unknown): PageRun;
  };
};
type Saves = { readonly memoryStore: () => object; readonly readSlot: (store: object, expect: object) => { readonly kind: string; readonly envelope?: unknown } };

/** Where a checkout leaves the pictures out, the list of them that the page reads is empty: no step reads it. */
const noPictures = {
  name: "against-no-pictures",
  enforce: "pre" as const,
  resolveId: (id: string, from?: string): string | null => (from === undefined || !id.includes("art-runs/") || existsSync(resolve(dirname(from), id.split("?")[0]!)) ? null : "\0no-picture"),
  load: (id: string): string | null => (id === "\0no-picture" ? "export default {};" : null),
};
const SESSION = join(import.meta.dirname, "../../../../packages/shell/src/session");
const loadPage = () => loadClientWith<Sessions, Awaited<ReturnType<typeof loadClientWith>>["client"], Saves>(readManifest("delve"), join(SESSION, "session.ts"), join(SESSION, "save.ts"), [noPictures]);
let loaded: ReturnType<typeof loadPage> | undefined;
/** The page's engine and its saves; the client takes seconds to load, so every proof reads one load of it. */
export async function page() {
  const { client, other, also } = await (loaded ??= loadPage());
  // It keeps the fight a run was lost in as the page does: for a game that can look back at one (game.ts `lookback`).
  const own = { id: client.id, ns: client.ns, engine: client.engine, lookback: (client as { readonly lookback?: unknown }).lookback }, { fresh } = client.engine.profiles;
  return {
    /** A run begun on the page, its first choice taken: the first fight, with nothing laid. `first`: its first page, `took`: what undo had to take back once the card was taken. */
    begun(difficulty: Difficulty) {
      const store = also!.memoryStore();
      const run = other.Session.newRun(own, { seed: 3, difficulty, variant: null }, { mode: "run", store, profile: fresh });
      const first = run.obs();
      press(run, run.legal().find((l) => l.key.startsWith("takeCard:"))!.key);
      return { run, store, first, took: run.undoDepth() };
    },
    /** The run another page opens on what the browser kept. */
    opened(store: object): PageRun {
      const saved = also!.readSlot(store, { game: client.ns, schema: client.engine.schema, contentHash: (v: string | null) => client.engine.contentHash(v) });
      expect(saved.kind).toBe("ok");
      return other.Session.resume(own, saved.envelope, { store });
    },
    /** The page on a state between the fights. */
    at: (s: GameState): PageRun => other.Session.fixture(own, { inner: s, row: [] }, fresh),
  };
}
export function press(run: PageRun, key: string): void {
  if (!run.act(key).ok) throw new Error(`${key} was refused`);
}
/** Lays one more card, or lifts one where no more goes on; false where neither can be done. */
export function layOne(run: PageRun): boolean {
  const next = run.legal().find((l) => l.action.t === "lay") ?? run.legal().find((l) => l.action.t === "lift");
  if (next !== undefined) press(run, next.key);
  return next !== undefined;
}

// ---- the proofs --------------------------------------------------------------------------------------------------------

const HOWLS: Packs = { is: "wolf", only: ["Howl"], hp: 500 };

/** The Badger asleep at his first notch, by a seam that holds this much ore. */
function badgerAsleep(ore = 0): Fight {
  const f = fight(["pick", "gad", "hush", ["wedge", 4]], { ...LONG, foes: [{ is: "badger" }], tier: "boss", seam: { metal: 0, ore } });
  f.foes[0]!.hp = Math.floor(f.foes[0]!.maxHp * 0.7);
  f.work();
  expect(f.own(f.foes[0]!).asleep).toBeDefined();
  return f;
}

export const PROOFS: Proofs = {
  "snap-wall-where": {
    says: "yes",
    shows: "a wall laid left of the Pick stops the wolf's snap, one laid right of it does not; one that stands stops it on either side; the Den Mother snaps past both",
    play: () => {
      const deck: Card[] = ["wall", "pick"], one = (is: Packs) => ({ ...LONG, foes: [is] });
      expect([lost("wall@1 pick@2", deck, one(HOWLS)), lost("pick@1 wall@2", deck, one(HOWLS)), lost("pick@1", deck, one(HOWLS))]).toEqual([0, snapOf("wolf"), snapOf("wolf")]);
      const stood = (is: Packs, wall: string, pick: string) => fight(deck, one(is)).work(wall).costs(pick);
      expect([stood(HOWLS, "wall@4", "pick@1"), stood(HOWLS, "wall@1", "pick@4")]).toEqual([0, 0]);
      const den: Packs = { is: "dam", only: ["Snarl"], hp: 500 };
      expect([lost("wall@1 pick@2", deck, one(den)), stood(den, "wall@4", "pick@1")]).toEqual([snapOf("dam"), snapOf("dam")]);
    },
  },
  "bear-old-noise": {
    says: "no",
    shows: "the Woken Bear strikes once in a quiet turn, two and three times in turns that dig one and two ore, and once again after them, with the noise still on the count; the turn it roars it strikes nobody, however loud",
    play: () => {
      const blow = blowOf("bear", "Swipe").n;
      const f = fight(["pick", "pick"], { ...LONG, foes: [{ is: "bear", only: ["Swipe"], hp: 500 }], seam: { metal: 2, ore: 1 } });
      expect([f.costs(), f.costs("pick@4"), f.events("dug")]).toEqual([blow, 2 * blow, [1]]);
      const heard = f.noise.heard;
      expect([heard, f.costs(), f.noise.heard]).toEqual([1, blow, heard]);
      const two = fight(["pick"], { ...LONG, foes: [{ is: "bear", only: ["Swipe"], hp: 500 }] });
      expect([two.costs("pick@4"), two.events("dug"), two.costs()]).toEqual([3 * blow, [2], blow]);
      expect(lost("pick@4", ["pick"], { ...LONG, foes: [{ is: "bear", only: ["Roar"], hp: 500 }] })).toBe(0);
    },
  },
  "digger-past-a-wall": {
    says: "no",
    shows: "with a wall on the last block the Digger still digs one ore; felled in the Work it digs none, and from a seam dug out it digs none; the ore it took is paid with the fight it falls in",
    play: () => {
      const deck: Card[] = ["wall", ["mattock", 3], ["pick", 4]], digger: Setup = { ...LONG, foes: [{ is: "noonman", hp: 20 }, IDLE] };
      const { ore } = fight(deck, digger).course.seam;
      const walled = fight(deck, digger).work("wall@4");
      expect([walled.course.seam.ore, walled.own(walled.foe("noonman")).n]).toEqual([ore - 1, 1]);
      const felled = fight(deck, digger).work("pick@1");
      expect([felled.line.includes("noonman"), felled.course.seam.ore]).toEqual([false, ore]);
      const empty = fight(deck, digger).work("mattock@3");
      expect([empty.course.seam.ore, empty.course.dug, empty.own(empty.foe("noonman")).n ?? 0]).toEqual([0, ore, 0]);
      const won = fight(deck, { ...LONG, foes: [{ is: "noonman", hp: 20 }] }).work("wall@1").work("pick@2");
      expect([won.won, Object.values(won.ore)]).toEqual([true, [1]]);
    },
  },
  "great-digger-blow": {
    says: "fact",
    shows: "on the turn it comes up, a wall on another block takes nothing of its blow and the wall on the cracked block is thrown down, the blow all hers; with a Brace laid she loses nothing",
    play: () => {
      const deck: Card[] = [["wall", 4], ["wall", 4], ["brace", 4]], up = blowOf("delver", "Break Ground").n;
      const second = (row: string) => {
        const f = fight(deck, { ...LONG, foes: [{ is: "delver", hp: 500 }] }).work("wall@2 wall2@4");
        const cracked = f.own(f.foes[0]!).at! + 1, before = f.on(4)!.health;
        const cost = f.costs(row);
        return { cost, cracked, there: f.on(cracked), other: f.on(4)!.health - before, threw: f.signs("throws").length };
      };
      const none = second(""), brace = second("brace@1");
      expect([none.cost, none.cracked, none.there, none.threw, none.other >= 0]).toEqual([up, 2, null, 1, true]);
      expect([brace.cost, brace.there, brace.threw]).toEqual([0, null, 1]);
    },
  },
  "tor-past-walls": {
    says: "fact",
    shows: "Hail costs her all of it behind a wall that stands untouched; Batter takes twice its number off a wall, where Slam takes its own number once; a Brace meets both",
    play: () => {
      const only = (move: string): Setup => ({ ...LONG, foes: [{ is: "tor", only: [move], hp: 900 }] }), deck: Card[] = [["wall", 4], ["brace", 4]], health = wallHealth(4);
      const behind = (move: string) => {
        const f = fight(deck, only(move));
        return { cost: f.costs("wall@1"), off: health - f.on(1)!.health };
      };
      const hail = blowOf("tor", "Hail");
      expect(behind("Hail")).toEqual({ cost: hail.n * hail.times, off: 0 });
      expect(behind("Batter")).toEqual({ cost: 0, off: 2 * blowOf("tor", "Batter").n });
      expect(behind("Slam")).toEqual({ cost: 0, off: blowOf("tor", "Slam").n });
      expect(["Hail", "Batter"].map((m) => lost("brace@1", deck, only(m)))).toEqual([0, 0]);
      // Behind a wall it breaks, the rest of a Batter gets through.
      const small = wallHealth(2);
      expect([small > blowOf("tor", "Batter").n, lost("wall@1", [["wall", 2]], only("Batter"))]).toEqual([true, blowOf("tor", "Batter").n - Math.floor(small / 2)]);
    },
  },
  "adder-past-walls": {
    says: "fact",
    shows: "behind a wall its first Bite costs her one bite and the wall the other three; a Brace before the wall meets that bite; with the neck felled in the same Work it costs her nothing",
    play: () => {
      const bite = blowOf("adder", "Bite").n, health = wallHealth(4), deck: Card[] = [["wall", 4], ["brace", 4], ["chisel", 4]];
      const turn = (row: string, hp = 900) => {
        const f = fight(deck, { ...LONG, foes: [{ is: "adder", only: ["Bite"], hp }], tier: "boss" });
        return { cost: f.costs(row), off: health - f.on(1)!.health };
      };
      expect(turn("wall@1")).toEqual({ cost: bite, off: 3 * bite });
      expect(turn("wall@1 brace@2").cost).toBe(0);
      // Ten health in all lies in it as 1, 2, 2 and 5, and a Chisel on the last block fells the neck.
      expect(turn("wall@1 chisel@4", 10)).toEqual({ cost: 0, off: 3 * bite });
    },
  },
  "adder-overkill": {
    says: "no",
    shows: "a hit harder than the tail's piece takes that piece alone; a Mattock strikes both pieces over it with its whole hit; a card that hits every foe strikes every piece",
    play: () => {
      const adder: Setup = { ...LONG, foes: [{ is: "adder" }], tier: "boss" };
      const after = (deck: readonly Card[], row: string) => {
        const f = fight(deck, adder), was = [...f.own(f.foes[0]!).pieces!];
        f.work(row);
        return { was, off: was.map((n, i) => n - f.own(f.foes[0]!).pieces![i]!), hurt: f.hurt() };
      };
      const hit = fight([["pick", 4]], LONG).work("pick@1").hurt(), one = after([["pick", 4]], "pick@1");
      expect(hit).toBeGreaterThan(one.was[0]!);
      expect([one.off, one.hurt]).toEqual([[one.was[0], 0, 0, 0], one.was[0]]);
      const wide = fight(["mattock"], LONG).work("mattock@2").hurt();
      expect(after(["mattock"], "mattock@2").off).toEqual([0, wide, wide, 0]);
      const every = fight(["sledge"], LONG).work("sledge@1").hurt(), all = after(["sledge"], "sledge@1");
      expect(all.off).toEqual(all.was.map((n) => Math.min(n, every)));
    },
  },
  "badger-cracks": {
    says: "no",
    shows: "asleep at his first notch he is given Cracks and loses health to them and sleeps on; a Pick's hit wakes him and so does the noise said, dug as ore, and he strikes that turn",
    play: () => {
      const quietly = badgerAsleep().costs();
      const f = badgerAsleep(), was = f.foes[0]!.hp, heals = f.own(f.foes[0]!).asleep!.heals;
      expect([f.costs("wedge@1"), f.costs()]).toEqual([quietly, 0]);
      expect([f.own(f.foes[0]!).asleep === undefined, f.stacks(CRACKS) > heals, f.foes[0]!.hp < was]).toEqual([false, true, true]);
      for (const [row, ore] of [["pick@1", 0], ["gad@1", noiseTuning(pack).mark]] as const) {
        const woken = badgerAsleep(ore);
        expect([row, woken.costs(row) > 0, woken.own(woken.foes[0]!).asleep]).toEqual([row, true, undefined]);
      }
    },
  },
  "badger-dig": {
    says: "yes",
    shows: "an ore short of the noise said, dug while he sleeps, he sleeps on; one more in the next Work wakes him, and with a Hush in that Work he sleeps on; the whole of it at once wakes him",
    play: () => {
      const { mark } = noiseTuning(pack);
      const sleeps = (ore: number, ...rows: readonly string[]) => {
        const f = badgerAsleep(ore);
        for (const row of rows) f.work(row);
        return [f.course.dug, f.own(f.foes[0]!).asleep !== undefined];
      };
      expect([sleeps(mark - 1, "gad@1"), sleeps(mark, "gad@1")]).toEqual([[mark - 1, true], [mark, false]]);
      // A Pick digs less than that, and the rest in the next Work.
      const once = sleeps(mark, "pick@4");
      expect([once, sleeps(mark, "pick@4", "pick@4"), sleeps(mark, "pick@4", "hush@1 pick@4")]).toEqual([[expect.any(Number), true], [mark, false], [mark, true]]);
    },
  },
  "eel-walls": {
    says: "yes",
    shows: "beside a Pick on block 2, a Cairn or a wall that stands on block 1 makes the Shock two blocks long; with an empty block between them it is one",
    play: () => {
      const shocks = (o: { hard?: true }, before: string, row: string) => {
        const f = fight(["pick", "cairn", ["wall", 4]], { ...LONG, ...o, foes: [{ is: "eel", only: ["Shock"], hp: 900 }] }).work(before);
        f.foes[0]!.statuses[RISE] = 0;
        f.work(row);
        return f.signs("stretch")[0]?.n;
      };
      expect([shocks({}, "", "pick@2"), shocks({}, "cairn@1", "pick@2"), shocks({}, "wall@1", "pick@2"), shocks({}, "cairn@1", "pick@3"), shocks({}, "wall@1 cairn@2", "pick@3")]).toEqual([1, 2, 2, 1, 3].map((n) => n * SHOCK[0]));
      expect(shocks({ hard: true }, "cairn@1", "pick@2")).toBe(2 * SHOCK[1]);
      // And the Shock is what she loses.
      expect(fight(["pick", "cairn"], { ...LONG, foes: [{ is: "eel", only: ["Shock"], hp: 900 }] }).work("cairn@1").costs("pick@2")).toBe(2 * SHOCK[0]);
    },
  },
  "crawler-dig": {
    says: "yes",
    shows: "with the Crawler over the last block a Pick there digs and does not hurt it; on an empty seam the same Pick hits it, and one block further left it does not",
    play: () => {
      const under = (row: string, ore: number) => {
        const f = fight(["pick"], { ...LONG, foes: [{ is: "crawler", hp: 500 }], seam: { metal: 2, ore } });
        expect(f.own(f.foes[0]!).at).toBe(3);
        f.work(row);
        return [f.course.dug, f.hurt()];
      };
      const hit = fight(["pick"], LONG).work("pick@1").hurt();
      expect([under("pick@4", 4), under("pick@4", 0), under("pick@3", 0)]).toEqual([[2, 0], [0, hit], [0, 0]]);
    },
  },
  "watch-lamp-light": {
    says: "yes",
    shows: "in the caves, with the Stair Watch in the room, one light is lit, the night thing beside him is not Ravenous and Lamp in the Eyes counts one; with him felled, or never there, none",
    play: () => {
      const night: Own = { hit: 2, night: true, hp: 900 };
      const at = (front: Foe) => fight(["ineyes", ["pick", 4]], { ...LONG, place: "salt", foes: [front, night] });
      const his = at({ is: "watch", hp: 900 }), none = at({ hp: 900 });
      expect([his.course.lights, his.stacks(RAVENOUS, 1), none.course.lights]).toEqual([1, 0, 0]);
      expect(none.stacks(RAVENOUS, 1)).toBeGreaterThan(0);
      expect([his.work("ineyes@1").hurt() > 0, none.work("ineyes@1").hurt()]).toEqual([true, 0]);
      const felled = at({ is: "watch", hp: 5 }).work("pick@1");
      expect([felled.line.includes("watch"), felled.course.lights, felled.stacks(RAVENOUS) > 0]).toEqual([false, 0, true]);
    },
  },
  "climber-counts": {
    says: "fact",
    shows: "unhit, or given Cracks alone, the Ravine Climber grabs her past a wall; hit by a Pick, or by a Rocking Stone that stood there before, it Scratches",
    play: () => {
      const climber: Setup = { ...LONG, foes: [{ is: "climber", hp: 900 }] }, deck: Card[] = ["pick", "wedge", "foot", ["wall", 4]];
      const second = (stands: string, row: string) => {
        const f = fight(deck, climber).work(stands);
        return f.costs(row);
      };
      const grab = blowOf("climber", "Grab").n, scratch = blowOf("climber", "Scratch").n;
      expect([second("wall@1", ""), second("wall@1", "wedge@2"), second("wall@1", "pick@2")]).toEqual([grab, grab, 0]);
      expect([lost("", deck, climber), lost("pick@1", deck, climber), second("foot@1", "")]).toEqual([grab, scratch, scratch]);
    },
  },
  "foreman-standing": {
    says: "no",
    shows: "on a call of three, three cards laid are right and cost one blow; with two Cairns standing one card more is two short, three blows, and three cards more are right again",
    play: () => {
      const deck: Card[] = ["cairn", "cairn", "chisel", "chisel", "chisel"], drive: Setup = { ...LONG, place: "salt", foes: [{ is: "foreman", only: ["Drive"], hp: 5000 }] };
      const first = fight(deck, drive);
      expect([first.own(first.foes[0]!).n, first.work("cairn@1 cairn2@2 chisel@3").struck]).toEqual([3, 1]);
      const then = (row: string) => {
        const f = fight(deck, drive).work("cairn@1 cairn2@2");
        expect([f.own(f.foes[0]!).n, f.on(1)?.name, f.on(2)?.name]).toEqual([3, "Cairn", "Cairn"]);
        return f.work(row).struck;
      };
      expect([then("chisel@3"), then("chisel@3 chisel2@4 chisel3@5")]).toEqual([3, 1]);
    },
  },
  "maren-off-the-end": {
    says: "no",
    shows: "a wall on the last block is pushed off by the Mason and lies in the discard pile, still in the deck; drawn and laid again it stands with its first health",
    play: () => {
      const mason: Setup = { ...LONG, place: "salt", foes: [{ is: "maren", hp: 9000 }] };
      const big = fight(["wall", ...Array.from({ length: 13 }, (): Card => "brace")], mason).work("wall@5");
      expect([big.on(5), big.discard.includes("wall"), Object.keys(big.s.run.deck).length]).toEqual([null, true, 14]);
      const f = fight([["wall", 2], "brace"], mason);
      f.work("wall@4");
      const grown = f.still().work().on(5)!.health;
      expect(f.work().on(5)).toBeNull();
      expect(f.hand).toContain("wall");
      const again = f.still().work("wall@3").on(3)!.health;
      expect([again, grown > 0]).toEqual([wallHealth(2), true]);
    },
  },
  "toad-left-alone": {
    says: "fact",
    shows: "left alone on both difficulties: its breath costs more each turn, and nothing while a wall stands, but on Hard as much as with none; on the turn after the gas has the fifth block, turn five and on Hard turn three, all of it goes off by itself, wall or no wall, for the number in the answer, three times that from the toad, and the air is clear",
    play: () => {
      for (const hard of [false, true]) {
        const meets = (deck: readonly Card[]) => fight(deck, { ...LONG, place: "salt", foes: [{ is: "toad" }], tier: "boss", ...(hard ? { hard: true as const } : {}) });
        const gas = (f: Fight) => (f.own(f.foes[0]!).gas ?? []).length;
        const bare = meets(["brace"]), len = bare.course.blocks.length, breaths: number[] = [];
        bare.work();
        while (gas(bare) < len) {
          expect(bare.next()).toBe("Breathe Out");
          breaths.push(bare.costs());
        }
        expect(bare.s.screen.screen === "encounter" && bare.s.screen.enc.turn, "the turn it goes off").toBe(hard ? 3 : 5);
        expect([...breaths].sort((a, b) => a - b), "harder each turn").toEqual(breaths);
        expect(new Set(breaths).size).toBe(breaths.length);
        const walled = meets([["wall", 4]]);
        walled.work("wall@1");
        expect([walled.next(), walled.costs()], "a wall stops its breath, but not on Hard").toEqual(["Breathe Out", hard ? breaths[0] : 0]);
        const late = meets([["wall", 4]]);
        while (gas(late) < len) late.work();
        for (const [f, row] of [[bare, ""], [late, "wall@1"]] as const) {
          const was = f.hurt();
          expect([f.costs(row), f.hurt() - was, f.signs("blows").length]).toEqual([blastOf(hard, len), TIMES * blastOf(hard, len), 1]);
          expect(gas(f)).toBeLessThan(2);
        }
      }
    },
  },
  "miner-cairn": {
    says: "yes",
    shows: "a Cairn left of the King's Miner's pick makes it strike a level harder, on both difficulties, and one right of it does nothing; lifted as far as the row can, it stops at the most",
    play: () => {
      ([[{}, 0], [{ hard: true }, 1]] as const).forEach(([o, on]) => {
        const deck: Card[] = ["cairn", "cairn", "shim", "swing"], miner: Setup = { ...LONG, ...o, place: "salt", foes: [{ is: "household", hp: 5000 }] };
        const f = fight(deck, miner), at = f.own(f.foes[0]!).at! + 1;
        expect(at).toBe(4);
        const from = MINERS_PICK.from[on], tier = MINERS_PICK.tier[on], most = MINERS_PICK.most[on];
        expect([lost("", deck, miner), lost("cairn@1", deck, miner), lost("cairn@5", deck, miner), lost("cairn@1 cairn2@2", deck, miner)]).toEqual([from, from + tier, from, Math.min(most, from + 2 * tier)]);
        expect(lost("cairn@1 cairn2@2 swing@3", deck, miner)).toBe(most);
      });
    },
  },
  "mender-cracks": {
    says: "no",
    shows: "a foe with Cracks, Rise and Guard is felled beside a Mender: he gets it up in his turn at full health with none of them, where the same foe left standing keeps its Cracks",
    play: () => {
      const deck: Card[] = [["wedge", 2], ["pick", 4], ["pick", 4]], room: Setup = { ...LONG, place: "hall", foes: [{ hp: 36 }, { is: "tender", hp: 900 }] };
      const f = fight(deck, room).work("wedge@1");
      expect([f.stacks(CRACKS) > 0, f.stacks(RISE) > 0, f.foes[0]!.hp < 36]).toEqual([true, true, true]);
      const stands = structuredClone(f.s);
      f.foes[0]!.block = 3;
      f.work("pick@1 pick2@2");
      expect([f.signs("raises").length, f.foes[0]!.hp, f.stacks(CRACKS), f.stacks(RISE), f.foes[0]!.block]).toEqual([1, 36, 0, 0, 0]);
      f.s = stands;
      expect(f.work().stacks(CRACKS)).toBeGreaterThan(0);
    },
  },
  "toll-for-good": {
    says: "no",
    shows: "the Toll-taker takes the best card left in the hand; felled, it is in the hand on the next turn; and with the fight won while he holds one, the deck is whole",
    play: () => {
      const deck: Card[] = [["wall", 3], ["pick", 4], "brace"];
      const f = fight(deck, { ...LONG, place: "hall", foes: [{ is: "toll", hp: 30 }, IDLE] }).work("pick@1");
      expect([f.own(f.foe("toll")).holds, f.hand.includes("wall")]).toEqual([[f.uid("wall")], false]);
      f.work("pick@1");
      expect([f.line.includes("toll"), f.hand.includes("wall")]).toEqual([false, true]);
      const last = fight(deck, { ...LONG, place: "hall", foes: [{ is: "toll", hp: 30 }] }).work("pick@1");
      expect(last.own(last.foe("toll")).holds).toHaveLength(1);
      last.work("pick@1");
      expect([last.won, deckOf(last.s).map((c) => `${c.card}@${c.tier}`).sort()]).toEqual([true, ["delve_brace@1", "delve_pick@4", "delve_wall@3"]]);
    },
  },
  "king-staff": {
    says: "fact",
    shows: `with nothing on the broken block the blow costs all of it, behind a wall elsewhere and behind more Guard than it is; a Cairn there holds off ${KING.held}, a small wall its health and a tall one all of it`,
    play: () => {
      const deck: Card[] = ["cairn", ["wall", 2], ["wall", 4], ["brace", 4], ["brace", 4]];
      const second = (row: string, deep = 3) => {
        const f = fight(deck, { ...LONG, room: act3FightId(20) }).work();
        const king = f.own(f.foe("stowe")), at = king.at! + 1;
        // As in a long fight: he has set his staff three times more.
        king.own = { ...king.own, deep };
        for (const e of f.foes) if (e.enemy !== "delve_stowe") e.intent = null;
        return f.costs(row.replace("staff", String(at)));
      };
      const all = second("");
      expect(all - second("", 0)).toBe(3 * KING.deeper[0]);
      const [small, tall] = [wallHealth(2), wallHealth(4)];
      expect([KING.held < small, small < all, all < tall]).toEqual([true, true, true]);
      expect(fight(deck, { ...LONG, foes: [{ hit: all }] }).costs("brace@1 brace2@2"), "the Guard would take a plain blow").toBe(0);
      expect([second("brace@1 brace2@2"), second("wall2@1"), second("cairn@staff"), second("wall@staff"), second("wall2@staff")]).toEqual([all, all, all - KING.held, all - small, 0]);
    },
  },
  "laid-on-a-stone": {
    says: "yes",
    shows: "with the Hod-carrier's stones on every block: a Pick laid on one hits him as it does with no stone there, Strip the Seam digs the seam out, a Digging Cairn digs and stands; a Chisel hits nobody, and a wall and a Cairn do not stand",
    play: () => {
      const deck: Card[] = ["pick", "gad", "claimcairn", "chisel", "wall", "cairn"], room: Setup = { ...LONG, place: "salt", foes: [{ is: "hod", hp: 900 }], seam: { metal: 0, ore: 6 }, alone: true };
      const on = (row: string, stones = true) => {
        const f = fight(deck, room);
        f.work();
        expect(Object.keys(f.state.stones ?? {}).length).toBe(f.course.blocks.length);
        if (!stones) f.state.stones = {};
        const was = f.still().hurt();
        f.work(row);
        return { hurt: f.hurt() - was, dug: f.course.dug, stands: f.on(1) !== null };
      };
      expect(on("pick@1").hurt).toBeGreaterThan(0);
      expect(on("pick@1")).toEqual(on("pick@1", false));
      expect(on("gad@1")).toEqual({ hurt: 0, dug: 6, stands: false });
      const cairn = on("claimcairn@1");
      expect([cairn.dug > 0, cairn.stands]).toEqual([true, true]);
      const spent = { hurt: 0, dug: 0, stands: false };
      expect([on("chisel@1"), on("wall@1"), on("cairn@1")]).toEqual([spent, spent, spent]);
      expect([on("chisel@1", false).hurt > 0, on("wall@1", false).stands, on("cairn@1", false).stands]).toEqual([true, true, true]);
    },
  },
  "house-wall-breaks": {
    says: "no",
    shows: "a wall under a foot with just the health the foot strikes for breaks and the house walks on; with 1 more it stands and the house falls over; a smaller one lets the rest through to her",
    play: () => {
      const n = stepOf(false, 0), grows = fight([["wall", 4]], LONG).work("wall@1").work().on(1)!.health - wallHealth(4);
      /** The turn it first steps, with a wall under its left foot that has this much health once the Work is done, or none. */
      const under = (health: number | null) => {
        const f = fight([["wall", 4]], { ...LONG, room: act3FightId(308) }).work("wall@6");
        const { at, next } = f.own(f.foes[0]!), wall = f.state.built[0]!;
        expect([f.next(), next! - at!]).toEqual(["Step", 2]);
        if (health === null) f.state.built.splice(0, 1);
        else Object.assign(wall, { at, health: health - grows });
        return { cost: f.costs(), over: f.signs("falls").length, stands: f.on(at! + 1) !== null };
      };
      expect(under(null)).toEqual({ cost: 2 * n, over: 0, stands: false });
      expect(under(n)).toEqual({ cost: n, over: 0, stands: false });
      expect(under(n + 1)).toEqual({ cost: n, over: 1, stands: true });
      expect(under(n - 5)).toEqual({ cost: n + 5, over: 0, stands: false });
    },
  },
  "house-kicks": {
    says: "fact",
    shows: "a wall under one foot: the other foot's block is kicked in its next turn; a wall under both: the left foot's; a wall there with more health than the kick's takes all of it and the house does not fall over again, a smaller one lets the rest through to her",
    play: () => {
      const n = stepOf(false, 1), grows = fight([["wall", 4]], LONG).work("wall@1").work().on(1)!.health - wallHealth(4);
      /** The turn it lies in: the block it kicks, as a foot's, what that costs her, and whether it falls over again. `wall` is the health of a wall there once the Work is done. */
      const kicked = (held: "left" | "right" | "both", wall: number | null = null) => {
        const f = fight([["wall", 4], ["wall", 4]], { ...LONG, room: act3FightId(308) }).work("wall@5 wall2@6"), { at, next } = f.own(f.foes[0]!), [one, two] = f.state.built, free = held === "left" ? next! : at!;
        Object.assign(one!, { at: held === "right" ? next : at, health: 500 });
        if (held === "both") Object.assign(two!, { at: next, health: 500 });
        else f.state.built.splice(1, 1);
        f.work();
        expect([f.signs("falls").length, f.next()]).toEqual([1, "Kick"]);
        if (held === "both") f.state.built.splice(0, 2);
        if (wall !== null) f.state.built.push({ ...two!, at: free, health: wall - grows });
        const cost = f.costs();
        return { foot: f.signs("kicks").map((s) => ("block" in s.on ? (s.on.block === at ? "left" : s.on.block === next ? "right" : null) : null)), cost, again: f.signs("falls").length };
      };
      expect(kicked("left")).toEqual({ foot: ["right"], cost: n, again: 0 });
      expect(kicked("right")).toEqual({ foot: ["left"], cost: n, again: 0 });
      expect(kicked("both")).toEqual({ foot: ["left"], cost: n, again: 0 });
      expect(kicked("left", n + 1)).toEqual({ foot: ["right"], cost: 0, again: 0 });
      expect(kicked("left", n - 5)).toEqual({ foot: ["right"], cost: 5, again: 0 });
    },
  },
  "same-boss": {
    says: "no",
    shows: "one player's runs one after another: each of an act's bosses comes once before any comes again, act by act, and the last act's are all the King",
    play: () => {
      pack.content.acts.forEach((a) => {
        const n = drawnBossesOf(a).length;
        expect(n).toBeGreaterThan(1);
        for (let player = 1; player <= 5; player++) {
          let profile: Profile = NEW_PROFILE;
          const met = Array.from({ length: 2 * n }, (_, k) => {
            const s = cloneState(newRun(pack, { seed: seed(100 * player + k), difficulty: "regular", profile })), boss = bossCase(pack, { ...s.run, act: a.act });
            s.run.closed.push(boss);
            profile = profileAfterRun(profile, s, pack);
            return boss as string;
          });
          expect(new Set(met.slice(0, n)).size).toBe(n);
          expect(met.slice(n), "and round again in the same order").toEqual(met.slice(0, n));
        }
      });
      const last = drawnBossesOf(pack.content.acts.at(-1)!).map((b) => pack.content.cases[b.fallback]!.enemies.map((e) => pack.content.enemies[e.enemy]!).find((e) => e.role === "boss")!.name);
      expect(new Set(last)).toEqual(new Set(["The King"]));
    },
  },
  "move-gone": {
    says: "fact",
    shows: "the one foe of a meadow fight shows its move; a dig wakes a wolf, who steps in front of it, and from the next turn the wolf's move shows and the other's is hidden; a Lampstone shows both",
    play: () => {
      const f = fight([["mattock", 2], "lamp"], { foes: [{ hit: 1 }], hp: 900 });
      expect(f.next(0)).toBe("Move");
      f.work("mattock@3");
      expect([f.line, f.next(0) !== null, f.next(1)]).toEqual([["wolf", "asked_0"], true, null]);
      f.work("lamp@1");
      expect([f.next(0) !== null, f.next(1)]).toEqual([true, "Move"]);
    },
  },
  "woken-bigger": {
    says: "fact",
    shows: "the same dig in three fights: with the act's count one short of a step the wolf comes as in the first, with it a size bigger, with two steps two; and a fight's noise is on the count once it is won",
    play: () => {
      const { actStep, unit, hpPerLevel, hitPerLevel, ore, cell } = NOISE_TUNING;
      const woken = (heard: number) => {
        const f = fight([["pick", 3]], { hp: 900, run: { [NOISE]: { act: 1, count: heard * unit } } }).work("pick@4");
        expect(f.line[0]).toBe("wolf");
        return [f.foes[0]!.maxHp, f.stacks(RISE)];
      };
      const own = packFoe("wolf").hp, size = (n: number) => [Math.round((own * (10_000 + n * hpPerLevel)) / 10_000), n * hitPerLevel];
      expect([woken(0), woken(actStep - 1), woken(actStep), woken(2 * actStep)]).toEqual([size(0), size(0), size(1), size(2)]);
      // What a fight heard goes on the count as it is won, and one noise for the fight itself.
      const won = fight(["pick", ["pick", 4]], { foes: [{ hp: 20 }], hp: 900 }).work("pick@4").work("pick2@1");
      expect([won.won, won.ore[2]]).toEqual([true, 2]);
      expect((won.s.run.mech![NOISE] as unknown as NoiseRun).count).toBe(2 * ore + cell);
    },
  },
  "second-one-wakes": {
    says: "no",
    shows: "a deep seam dug for five Works wakes one foe, and with an Echo Stone more than one; the ore dug after it woke is on the act's count; a Fieldstone woken at an Event stands in the next fight from its first turn, and a dig past the mark there wakes nobody, where the same dig without it wakes a wolf; the noise is still on the act's count when the fight is won",
    play: () => {
      const woken = (relics: readonly string[], digs: number) => {
        const f = fight(["mattock", ["sledge", 4]], { hp: 9000, seam: { metal: 2, ore: 90 }, relics });
        for (let i = 0; i < digs; i++) f.work("mattock@3");
        const { line } = f;
        for (const e of f.foes) e.hp = 1;
        expect(f.work("sledge@1").won).toBe(true);
        return { line, count: (f.s.run.mech![NOISE] as unknown as NoiseRun).count };
      };
      const [once, often] = [woken([], 1), woken([], 5)];
      expect([once.line, often.line]).toEqual([["wolf", "asked_0"], ["wolf", "asked_0"]]);
      expect(often.count).toBeGreaterThan(once.count);
      expect(woken(["echostone"], 5).line.length).toBeGreaterThan(2);
      const next = { kind: foeId("pebble") as string, level: 1 }, deck: Card[] = [["mattock", 4], ["sledge", 4]];
      const open = (run: object) => fight(deck, { hp: 900, foes: [{ hp: 900 }], run: { [NOISE]: { act: 1, count: 0, ...run } as unknown as Json } });
      const two = open({ next }), one = open({});
      expect([two.line, one.line]).toEqual([["pebble", "asked_0"], ["asked_0"]]);
      expect([two.work("mattock@3").events("dug"), one.work("mattock@3").events("dug")]).toEqual([[4], [4]]);
      expect([two.noise.marks, two.line, one.line]).toEqual([1, ["pebble", "asked_0"], ["wolf", "asked_0"]]);
      for (const e of two.foes) e.hp = 1;
      expect(two.work("sledge@1").won).toBe(true);
      expect((two.s.run.mech![NOISE] as unknown as NoiseRun).count).toBe(4 * NOISE_TUNING.ore + NOISE_TUNING.cell);
      // An Event's own wakes him there: the page of the Lampstone Seam, dug past the sleeper.
      const sent = atDigs("seam", 1, 12).flatMap((s) => {
        for (let i = 0; i < 12; i++) {
          const swing = legalActions(pack, s).find((l) => l.action.t === "mech" && /:b\d+$/.test(l.action.payload));
          if (swing?.action.t !== "mech") return [];
          s = digStep(s, swing.action.payload).state;
          const waits = (s.run.mech![NOISE] as unknown as NoiseRun).next;
          if (waits !== undefined) return [waits.kind];
        }
        return [];
      });
      expect(new Set(sent)).toEqual(new Set([next.kind]));
    },
  },
  "undo-how-far": {
    says: "fact",
    shows: "on the page: cards laid go back one by one, eight of them too; past a Work that is pressed Hard goes back no further and Regular to the run's first page; a fight won goes back on Regular, and an act's boss beaten does not",
    play: async () => {
      const at = await page();
      for (const difficulty of ["regular", "hard"] as const) {
        const { run, first, took } = at.begun(difficulty), before = run.obs(), hard = difficulty === "hard";
        expect(took > 0, difficulty).toBe(!hard);
        for (let i = 0; i < 8; i++) expect(layOne(run)).toBe(true);
        expect(run.undoDepth(), difficulty).toBe(took + 8);
        for (let i = 0; i < 8; i++) expect(run.undo()).toBe(true);
        expect(run.obs()).toEqual(before);
        layOne(run);
        press(run, "work");
        const after = run.obs();
        expect(run.undoDepth() > 0, difficulty).toBe(!hard);
        while (run.undo());
        expect(run.obs(), difficulty).toEqual(hard ? after : first);
      }
      /** How far a run goes back once the fight at this stop is won with one Pick. */
      const beaten = (kind: "boss" | "fight"): number => {
        let s = onMap(1, (stops) => stops.find((x) => x.row === (kind === "boss" ? 5 : 2)), { deck: Array.from({ length: 6 }, () => "pick" as const) })!;
        endDay(quiet(s));
        s = take(s, keysOf(s).find((k) => k.startsWith("travel:"))!);
        if (s.screen.screen !== "encounter") throw new Error("no fight here");
        for (const e of s.screen.enc.enemies) Object.assign(e, { hp: 1, block: 0 });
        const run = at.at(s);
        for (let i = 0; i < 9 && run.legal().some((l) => l.action.t === "work"); i++) {
          layOne(run);
          press(run, "work");
        }
        return run.undoDepth();
      };
      expect([beaten("boss"), beaten("fight") > 0]).toEqual([0, true]);
    },
  },
  "undo-bought": {
    says: "yes",
    shows: "on the page, on Regular and on Hard: at a stall a keepsake bought, a card bought and a card traded for go back, all as it stood; once she has set out they stand on Hard, and on Regular go back still; a swing at an Event that tells what lay in a block stands on Hard and goes back on Regular",
    play: async () => {
      const at = await page();
      for (const difficulty of ["regular", "hard"] as const) {
        const stall = atStall([...STARTER, "wedge", "hone", "sledge", "drive", "temper", "fold"], 900);
        // On its act's map, so that leaving it leads there and setting out is a step of its own.
        const map = makeMap(pack, stall.run, 1), stop = map.stops.find((x) => x.row === 2)!;
        map.at = stop.id;
        const s = playedOn({ ...stall, run: { ...stall.run, map, day: stop.row + 1 } }, difficulty);
        for (const kind of ["buyRelic", "buyCard", "tradeCard"]) {
          const run = at.at(s), before = run.obs();
          const go = (start: string): void => {
            const key = run.legal().find((l) => l.key.startsWith(start));
            if (key === undefined) throw new Error(`the stall offers no ${start}: ${run.legal().map((l) => l.key).join(" ")}`);
            press(run, key.key);
          };
          go(`${kind}:`);
          expect(run.obs(), kind).not.toEqual(before);
          expect([kind, run.undo(), run.undoDepth()]).toEqual([kind, true, 0]);
          expect(run.obs(), kind).toEqual(before);
          go(`${kind}:`);
          go("leaveFence");
          expect(run.undoDepth(), kind).toBe(2);
          go("travel:");
          expect([kind, difficulty, run.undoDepth() > 0]).toEqual([kind, difficulty, difficulty === "regular"]);
        }
      }
      const swung = (difficulty: Difficulty): number[] =>
        (Object.keys(DIGS) as DigKey[]).flatMap((key) => ([1, 2, 3] as const).flatMap((act) => atDigs(key, act, 4))).map((s) => {
          const run = at.at(playedOn(s, difficulty)), swing = run.legal().find((l) => /:b\d+$/.test(l.key));
          if (swing === undefined) return 1;
          press(run, swing.key);
          return run.undoDepth();
        });
      expect([new Set(swung("hard")), new Set(swung("regular"))]).toEqual([new Set([0, 1]), new Set([1])]);
    },
  },
  "crusher-twice": {
    says: "no",
    shows: "at a stall with gold for three, one card goes to the crusher and then none can; at the next stall it takes one again, dearer by the step",
    play: () => {
      const { base, step: more } = pack.content.economy.removal, deck: Card[] = [...STARTER];
      const crushes = (s: GameState) => keysOf(s).filter((k) => k.startsWith("removeCard:"));
      const first = atStall(deck, 3 * base + 3 * more);
      expect(crushes(first).length).toBeGreaterThan(1);
      const after = take(first, crushes(first)[0]!);
      expect([after.run.gold, deckOf(after).length, crushes(after)]).toEqual([first.run.gold - base, deck.length - 1, []]);
      expect(after.screen.screen).toBe("fence");
      const next = atStall(deck, 900, after.run.removals);
      expect(take(next, crushes(next)[0]!).run.gold).toBe(900 - base - more);
    },
  },
  "close-mid-fight": {
    says: "no",
    shows: "on the page: a run closed on the second turn of its first fight with cards laid, opened by another page on what the browser kept, stands at the same moment, its undo too",
    play: async () => {
      const at = await page();
      const { run, store } = at.begun("regular");
      layOne(run);
      press(run, "work");
      expect([layOne(run), layOne(run)]).toEqual([true, true]);
      const again = at.opened(store);
      expect(again.obs()).toEqual(run.obs());
      expect((again.obs() as { inner: { screen: { view: string; turn: number } } }).inner.screen).toMatchObject({ view: "encounter", turn: 2 });
      const depth = run.undoDepth();
      expect(depth).toBeGreaterThanOrEqual(2);
      expect([again.undoDepth(), again.undo(), run.undo()]).toEqual([depth, true, true]);
      expect(again.obs()).toEqual(run.obs());
    },
  },
  "next-act": {
    says: "fact",
    shows: "the boss of Act 1 beaten with ore, gold, a keepsake, a raised card and a loud act behind her, and a wolf waiting with him: Act 2 starts with all she carried, the count at nothing and nobody waiting",
    play: () => {
      let s = onMap(1, (stops) => stops.find((x) => x.row === 5), { deck: [...STARTER.slice(0, 5), ["pick", 2]] })!;
      s.run.mech = { ...s.run.mech, [COURSE]: { ore: { 2: 7 } }, [NOISE]: { act: 1, count: 300, waits: { kind: foeId("wolf"), level: 3 } } };
      s.run.relics.push(relicId("delve_vest"));
      endDay(quiet(s));
      s = take(s, keysOf(s).find((k) => k.startsWith("travel:"))!);
      if (s.screen.screen !== "encounter") throw new Error("no boss's fight");
      const { enc } = s.screen;
      expect([s.run.map!.stops.find((x) => x.id === s.run.map!.at)!.kind, (enc.mech![NOISE] as unknown as { told: unknown[] }).told.length]).toEqual([LAST_STOP, 1]);
      for (const e of enc.enemies) Object.assign(e, { hp: 1, block: 0 });
      const hits = enc.piles.hand.find((h) => ["delve_pick", "delve_chisel"].includes(s.run.deck[h.uid]!.card))!;
      const gold = s.run.gold, cards = deckOf(s).map((c) => `${c.card}@${c.tier}`);
      s = take(s, `endTurn:${hits.uid}@0`);
      const paid = s.run.gold - gold;
      expect([paid > 0, s.screen.screen, s.run.act]).toEqual([true, "reward", 1]);
      for (let i = 0; i < 6 && s.run.act === 1; i++) s = take(s, keysOf(s).find((k) => /^(skip|leave)/.test(k)) ?? `none of ${keysOf(s).join(" ")}`);
      const noise = s.run.mech![NOISE] as unknown as NoiseRun;
      expect([s.run.act, course(s).ore[2], s.run.gold, s.run.relics, deckOf(s).map((c) => `${c.card}@${c.tier}`)]).toEqual([2, 7, gold + paid, ["delve_vest"], cards]);
      // Act 2's first fight reads the count of its own act alone, and nobody is told there.
      const then = fight(["pick"], { room: pack.content.acts[1]!.coldOpens[0]!, run: { [NOISE]: noise as unknown as Json } });
      const fresh = fight(["pick"], { room: pack.content.acts[1]!.coldOpens[0]! });
      expect([then.noise.carried, then.noise.told, then.noise.next]).toEqual([0, [], fresh.noise.next]);
      const boss = fight(["pick"], { room: bossCase(pack, s.run), run: { [NOISE]: noise as unknown as Json } });
      expect(boss.noise.told).toEqual([]);
    },
  },
  "event-dies": {
    says: "no",
    shows: "at every health she can have, no choice of any Event she can take costs, or may cost, all of it; at An Old Camp with 5 health she can't sleep, where something may bite for 6, and can carry the pan for 4; a well's bite, a den's and a falling stone at 2 health leave her 1",
    play: () => {
      const { run } = newRun(pack, { seed: seed(1), difficulty: "regular" }), r: Json = { ore: { 2: 99, 3: 99, 4: 99 } };
      const worst = (gets: readonly { readonly k: string; readonly n?: number }[]) => gets.reduce((n, x) => n + (x.k === "hp" ? Math.max(0, -x.n!) : 0), 0);
      let costly = 0;
      for (let hp = 1; hp <= run.maxHp; hp++)
        for (const c of EVENTS.flatMap((e) => e.choices)) {
          const costs = worst(c.pays) + Math.max(...(betOf(c)?.map((o) => worst(o.gets)) ?? [worst(givesOf(c))]));
          if (costs === 0 || !canTake(pack, { ...run, hp, gold: 999 }, r, c)) continue;
          costly++;
          expect(hp - costs, `${c.label} at ${hp} health`).toBeGreaterThan(0);
        }
      expect(costly).toBeGreaterThan(0);
      const camp = atEvent("camp", 2, { hp: 5 });
      expect(legalAction(pack, camp, optionOf("camp", "Sleep a while"))).toBeNull();
      expect(take(camp, optionOf("camp", "Carry the pan up to the stall")).run.hp).toBe(1);
      // The dug ones, at 2 health: every one is dug until something has taken health, or nothing more can be reached.
      let bitten = 0;
      for (const [key, act] of [["well", 1], ["chalk", 2], ["sky", 3]] as const)
        for (let s of atDigs(key, act, 4)) {
          s.run.hp = 2;
          for (let i = 0; i < 20 && s.run.hp === 2; i++) {
            const swing = legalActions(pack, s).find((l) => l.action.t === "mech" && /:b\d+$/.test(l.action.payload));
            const out = legalActions(pack, s).find((l) => l.action.t === "mech" && l.action.payload.endsWith(":out"));
            const a = (swing ?? out)?.action;
            if (a?.t !== "mech") break;
            s = digStep(s, a.payload).state;
            expect([s.screen.screen === "over", s.run.hp >= 1]).toEqual([false, true]);
            if (swing === undefined) break;
          }
          if (s.run.hp === 1) bitten++;
        }
      expect(bitten).toBeGreaterThan(3);
    },
  },
  "tinker-takes": {
    says: "fact",
    shows: "four found cards of two levels and two rarities beside raised starters: the choice names the second best, by level and then rarity, takes that one and gives a rare keepsake; one found card alone goes itself, and with none there is no swap",
    play: () => {
      const swap = optionOf("tinker", "Swap him a card"), raised = STARTER.map((k): Card => [k, 3]);
      const at = (found: readonly Card[]) => atEvent("tinker", 1, { deck: [...raised, ...found] });
      const taken = (found: readonly Card[]) => {
        const s = at(found), after = take(s, swap);
        const offer = observe(pack, s).screen, menu = "hub" in offer ? offer.hub?.find((h) => h.key === swap) : undefined;
        const gone = deckOf(s).filter((c) => !deckOf(after).some((x) => x.uid === c.uid));
        expect([gone.length, after.run.relics.map((x) => pack.content.relics[x]!.rarity)]).toEqual([1, ["rare"]]);
        expect(menu!.price).toBe(`your level ${gone[0]!.tier} ${pack.content.cards[gone[0]!.card]!.name}`);
        return (gone[0]!.card as string).replace("delve_", "");
      };
      const rarity = (k: KindKey) => pack.content.cards[kindId(k)]!.rarity;
      expect([rarity("wedge"), rarity("hone"), rarity("cairn"), rarity("fold")]).toEqual(["common", "common", "uncommon", "rare"]);
      expect([taken([["wedge", 2], "fold", "cairn"]), taken(["fold", "wedge", "cairn"]), taken([["wedge", 2], ["fold", 2], "cairn"]), taken(["wedge"])]).toEqual(["fold", "cairn", "wedge", "wedge"]);
      expect(legalAction(pack, at([]), swap)).toBeNull();
    },
  },
  "wedgebag-later": {
    says: "yes",
    shows: "with a Bag of Wedges and a Loose Floorboard, the foe of a second group, the wolf the noise wakes and the watch the Foreman calls each stand with their Cracks and Undermined; without them, with neither",
    play: () => {
      const has = (f: Fight, key: string) => {
        const i = f.line.indexOf(key);
        if (i < 0) throw new Error(`no ${key} came in: ${f.line.join(", ")}`);
        return [f.stacks(CRACKS, i), f.stacks(UNDERMINED, i)];
      };
      const came = (relics: readonly string[]) => {
        const wave = fight([["pick", 4], ["pick", 4]], { ...LONG, foes: [{ hp: 10 }], wave: { foes: [{ hp: 500 }] }, relics }).work("pick@1");
        const woken = fight([["pick", 3]], { hp: 900, foes: [{ hp: 900 }], relics }).work("pick@4");
        const called = fight(["brace"], { ...LONG, place: "salt", foes: [{ is: "foreman", only: ["Bellow"], hp: 900 }], relics }).work();
        return [has(wave, "asked_1"), has(woken, "wolf"), has(called, "watch")];
      };
      const cracks = came(["wedgebag"]).map(([n]) => n), sapped = came(["coldchisel"]).map(([, n]) => n);
      expect(cracks).toEqual([KEEP.wedgebag.cracks, KEEP.wedgebag.cracks, KEEP.wedgebag.cracks]);
      expect(sapped.every((n) => n! > 0)).toBe(true);
      expect(came([])).toEqual([[0, 0], [0, 0], [0, 0]]);
    },
  },
  "keepsake-noise": {
    says: "yes",
    shows: "turns with nothing laid: with the Ever-Lit Stone the noise grows by one each and the wolf wakes on the turn the answer says, without it nobody ever does",
    play: () => {
      const wakes = NOISE_TUNING.wakesAt[0]! * NOISE_TUNING.mark;
      const waits = (relics: readonly string[]) => {
        const f = fight(["wall"], { foes: [{ hp: 900 }], hp: 900, relics });
        return Array.from({ length: 5 }, () => {
          f.work();
          return [f.noise.marks * f.noise.of + f.noise.heard, f.line.includes("wolf")];
        });
      };
      expect(waits(["everlit"])).toEqual([1, 2, 3, 4, 5].map((n) => [n * KEEP.everlit.rings, n * KEEP.everlit.rings >= wakes]));
      expect(waits([])).toEqual(Array.from({ length: 5 }, () => [0, false]));
    },
  },
  "hard-loss": {
    says: "yes",
    shows: "runs lost in turn: on Hard in Act 1 and Act 2 and on Regular in Act 3 lay out nothing, on Hard in Act 3 one more each, up to three; one run won on Hard lays out three at once",
    play: () => {
      const table = dealTable(pack)!;
      let profile: Profile = NEW_PROFILE;
      const ends = (result: "won" | "lost", act: ActNo, difficulty: Difficulty): number => {
        const s = cloneState(newRun(pack, { seed: seed(1), difficulty, profile }));
        s.run.act = act;
        s.screen = { screen: "over", result } as GameState["screen"];
        profile = profileAfterRun(profile, s, pack);
        return table.offered(profile).length;
      };
      expect(table.offered(profile)).toEqual([]);
      expect([ends("lost", 1, "hard"), ends("lost", 2, "hard"), ends("lost", 3, "regular"), ends("won", 3, "regular")]).toEqual([0, 0, 0, 0]);
      expect([ends("lost", 3, "hard"), ends("lost", 3, "hard"), ends("lost", 3, "hard"), ends("lost", 3, "hard")]).toEqual([1, 2, DEALS_OFFERED, DEALS_OFFERED]);
      profile = NEW_PROFILE;
      expect(ends("won", 3, "hard")).toBe(DEALS_OFFERED);
    },
  },
};
