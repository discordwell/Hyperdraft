// What Pelagic is heard by: for every event of the engine and of the fall (mechanics/types.ts `FALL_EV`), the sound it
// makes, or that it makes none. This file says which; chain.ts says how a run of them is heard; patches.ts draws them.
//
// Two kinds of sound. A one-off is itself every time. A ladder is a small pitched sound with ten rungs: the first event
// of a chain plays the lowest, and each event after it, of whatever kind, the next one up, so a card that sets off nine
// others is heard as a scale and not as a rattle.
//
// Both tables are typed over the engine's own names: an event added there fails the typecheck here until it has a sound
// or a silence. Only the contract is read (types.ts), never the pack.

import type { GameEvent } from "../../../packages/core/src/index.ts";
import type { Beat, BedAt, PageKind } from "../../../packages/shell/src/game.ts";
import type { Colour, FallEv, ToldOf, Was } from "../mechanics/types.ts";
import { COLOURS, FALL } from "../mechanics/types.ts";
import { HEAVY } from "../client/blow.ts";
import type { BedId, Voice } from "./beds.ts";
import { VOICE_IDS, isHunted } from "./beds.ts";

export const RUNGS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
export type Rung = (typeof RUNGS)[number];

export const LADDERS = ["draw", "join.small", "join.mid", "join.big", "sounds", "eat", "gulp", "grow", "drop", "sink", "hit", "pump", "mana", "sting", "hurt"] as const;
export type Ladder = (typeof LADDERS)[number];

export const ONES = [
  // Her turn
  "turn.start", "turn.hunt", "card.play", "lay", "unlay", "leave", "rise", "room", "eat.big", "vent.small", "vent.big", "hit.heavy", "stung", "dazzle",
  "look", "act", "stones", "arm", "aside", "grown", "spend",
  "ink.small", "ink.mid", "ink.big", "cloud.flash", "cloud.ghost", "cloud.scald", "cloud.plain",
  // What a card does, on its way and where it lands (client/works.ts)
  "works.dart", "works.arm", "works.jet", "works.boil", "works.quake", "works.ink", "works.snap", "works.slap", "works.hiss",
  // The round
  "block", "strike.goes", "strike.light", "strike.mid", "strike.heavy", "blow.light", "blow.heavy", "guard.holds", "guard.heavy", "guard.dies", "maren.light", "maren.heavy", "blow.deep", "heal",
  // The hunt
  "hunt.winds", "hunt.comes", "hunt.eats", "hunt.grows", "kin.comes", "stage.circles", "stage.hunts", "stage.frenzy", "second", "flee",
  // A hunter's own rule: its quiet turn, one of its shoal gone, its ring drawn in, its tail, and it has had enough
  "hunt.rests", "hunt.fewer", "hunt.ring", "hunt.tail", "hunt.away",
  // A boss's, each of which turns its fight but the last two: his sword breaks, he cannot stop bleeding, her lamp goes out; her jaws shut on one, his arm brings him one
  "boss.sword", "boss.mad", "boss.dark", "boss.jaws", "boss.meal",
  // Mother Holdfast's: an arm of hers takes hold and stays, and she lets go of one to close all of them
  "boss.holds", "boss.closes",
  // The Bottom's: they smell what lies there, its arms draw back, a strike goes into the mud, and it goes up to breathe
  "hunt.smells", "hunt.arms", "hunt.mud", "hunt.air",
  // One that has had enough for this turn: off in its own ink
  "hunt.jets",
  // The run
  "fight.start", "fight.won", "run.won", "run.lost", "shuffle", "card.gain", "card.through", "card.better", "card.home", "card.gone", "catch.in", "catch.out", "won.out", "keepsake", "day", "act.down",
  "ui.full",
] as const;
export type One = (typeof ONES)[number];

/** An end (client/ends.ts): the blow that fells a hunter, the way its body goes, or Maren's, and what lies down at last, hard or softly. */
export const ENDS = ["end.blow", "end.over", "end.slack", "end.apart", "end.folds", "end.sleeps", "end.up", "end.dims", "end.catches", "end.ploughs", "end.hers", "end.lands", "end.settles"] as const;
export type EndSound = (typeof ENDS)[number];

/** A boss comes into its hunt (client/looms.ts `loomsHeard`): the hush while the light goes, its shape as it passes, and each in its own way. */
export const LOOMS = ["boss.hush", "boss.nears", "boss.darts", "boss.cruises", "boss.lamp", "boss.unfolds", "boss.jets", "boss.rolls", "boss.flashes", "boss.sails", "boss.kindles"] as const;
export type LoomSound = (typeof LOOMS)[number];

/** What a long chain turns into (chain.ts): drops that climb for ever, a scale in one breath, and the water rising. */
export const GATHERS = ["spray.0", "spray.1", "spray.2", "spray.3", "spray.4", "run.1", "run.2", "run.3", "run.4", "wash.1", "wash.2", "wash.3", "wash.4", "wash.5"] as const;
export type Gather = (typeof GATHERS)[number];

/** Her own hand on the page (touch.ts says which is heard when): what it does to a thing, and the water a page moves as it turns. In the order a run asks for them, which is the order they are drawn in. */
export const HANDS = [
  "ui.over", "ui.sand", "ui.press", "ui.go", "ui.turn", "ui.open", "ui.close", "ui.start", "ui.whale", "ui.hollis", "ui.pack", "ui.slope", "ui.down", "ui.picture", "ui.lift", "ui.back",
  "ui.refused", "ui.undo", "ui.end", "ui.up", "ui.put", "ui.teeth",
] as const;
export type Hand = (typeof HANDS)[number];

/** The places she stops at, heard while she looks round and nothing is pressed (murmurs.ts says where and how often): what lives there, and the sea beyond. */
export const MURMURS = ["place.picks", "place.nips", "place.jaw", "place.bubbles", "place.hoop", "place.settles", "place.old", "place.whale"] as const;
export type Murmur = (typeof MURMURS)[number];

export type Cue = Ladder | One;
export type PelagicSound = `${Ladder}.${Rung}` | One | EndSound | LoomSound | Gather | Hand | Murmur;

export const rungOf = (l: Ladder, rung: Rung): PelagicSound => `${l}.${rung}`;
const rungs = (some: readonly Rung[]): PelagicSound[] => LADDERS.flatMap((l) => some.map((r) => rungOf(l, r)));
/** What a fight is made of: drawn right after the touches, so none of it is missing from a first turn. */
export const BLOWS = ["hunt.winds", "hunt.comes", "maren.light", "maren.heavy", "blow.deep", "guard.holds", "guard.heavy", "guard.dies", "strike.goes", "strike.light", "strike.mid", "strike.heavy", "blow.light", "blow.heavy"] as const satisfies readonly One[];
/** Every sound, what the first turns need first, and what is heard as a page with a boss on it opens: the shell draws the takes in this order, for some seconds after the first press. */
export const SOUNDS: readonly PelagicSound[] = [...new Set<PelagicSound>([...HANDS, ...BLOWS, "boss.hush", "boss.nears", ...rungs(RUNGS.slice(0, 3)), ...ONES, ...ENDS, ...LOOMS, ...rungs(RUNGS.slice(3)), ...GATHERS, ...MURMURS])];

const LADDER_SET: ReadonlySet<string> = new Set(LADDERS);
export const isLadder = (c: Cue): c is Ladder => LADDER_SET.has(c);

export type Bus = "effects" | "ui";
export const busOf = (id: PelagicSound): Bus => (id.startsWith("ui.") ? "ui" : "effects");

// ---- the fall's events -------------------------------------------------------------------------------------------------

type Mech = Extract<GameEvent, { readonly e: "mech" }>;

const own = (e: Mech): (Partial<ToldOf> & { readonly colour?: Colour }) | undefined => e.about?.own as (Partial<ToldOf> & { readonly colour?: Colour }) | undefined;

/** A body by its power and toughness together: a fry or a shelf fish, a grown fish, one of the great ones. */
const bodyOf = (w: Was): "small" | "mid" | "big" => (w.power + w.toughness <= 4 ? "small" : w.power + w.toughness <= 9 ? "mid" : "big");

/** A join by the body that joined (`own.was`); told without one, a card's own body is a grown fish and what a line made is small. */
function joined(e: Mech): Ladder {
  const o = own(e);
  return `join.${o?.was !== undefined ? bodyOf(o.was) : o?.cause?.by === "card" ? "mid" : "small"}`;
}

/** One card's cloud by the colour it gave (`own.colour`). */
const CLOUD: Readonly<Record<Colour, One>> = { glow: "cloud.flash", drift: "cloud.ghost", heat: "cloud.scald" };
function cloud(e: Mech): One {
  const c = own(e)?.colour;
  return c !== undefined && COLOURS.includes(c) ? CLOUD[c] : "cloud.plain";
}

/** One of hers that a foe killed breaks, where one that sinks for any other reason goes down quietly. */
const sank = (e: Mech): Cue => (own(e)?.was?.side === "mine" && own(e)?.cause?.by === "foe" ? "guard.dies" : "sink");

/** What Maren loses. The engine's `hit` on her tells it, as it lands. */
const wounded = (n: number): One => (n >= HEAVY ? "maren.heavy" : "maren.light");

/** The sound of each of the fall's events, or "silent", a choice with its reason beside it. */
const FALL_CUES: { readonly [K in FallEv]: Cue | "silent" | ((e: Mech) => Cue) } = {
  join: joined,
  sink: sank,
  leave: "leave",
  room: "room",
  eat: (e) => (e.n >= 4 ? "eat.big" : "eat"),
  gulp: "gulp",
  grow: "grow",
  pump: "pump",
  drop: "drop",
  vent: (e) => (e.n >= 3 ? "vent.big" : "vent.small"),
  paid: "gulp",
  hit: (e) => (e.n >= 6 ? "hit.heavy" : "hit"),
  hurt: "hurt",
  sting: "sting",
  stung: "stung",
  dazzle: "dazzle",
  mana: "mana",
  lay: "lay",
  unlay: "unlay",
  look: "look",
  act: "act",
  ink: (e) => (e.n >= 4 ? "ink.big" : e.n >= 2 ? "ink.mid" : "ink.small"),
  cloud,
  stones: "stones",
  arm: "arm",
  signs: "stones",
  aside: "aside",
  grown: "grown",
  sounds: "sounds",
  spend: "spend",
  block: "block",
  // Each of hers is heard by its place in the row, a tone above the one before it (client/blow.ts `heardLanding`).
  strike: "silent",
  blow: (e) => (e.n >= 6 ? "blow.heavy" : "blow.light"),
  // A guard that dies of it is heard as it sinks.
  guard: (e) => (e.n >= HEAVY ? "guard.heavy" : "guard.holds"),
  // Regression (2026-12-23): it tells the blow the engine's `hit` has told, a quarter of a second after it, and each blow on Maren was heard twice.
  reaches: "silent",
  rise: "rise",
  "hunt-eats": "hunt.eats",
  // It does nothing, and that is what is heard.
  "no-eats": "silent",
  "hunt-grows": "hunt.grows",
  // A kin that waits does nothing, every round it waits.
  stays: "silent",
  // A hunter on its quiet turn goes down, or round, and that is heard: nothing else is.
  rests: "hunt.rests",
  // The crack of the tail is heard as it comes down (OF_BEATS), once for all it stuns.
  stuns: "silent",
  fewer: "hunt.fewer",
  away: "hunt.away",
  ring: "hunt.ring",
  crowds: "hunt.smells",
  smells: "hunt.smells",
  arms: "hunt.arms",
  lamps: "hunt.arms",
  "arm-stays": "hunt.arms",
  // It lets go of a bubble.
  breath: "hunt.rests",
  // Heard as it goes into the mouth of its own.
  cannibal: "hunt.eats",
  fattens: "hunt.grows",
  // It stirs up mud and comes back with nothing.
  unfound: "hunt.mud",
  air: "hunt.air",
  feeds: "hunt.eats",
  curls: "hunt.rests",
  hushes: "hunt.rests",
  slimes: "hunt.mud",
  jets: "hunt.jets",
  wakes: "stage.hunts",
  swallowed: "hunt.eats",
  bitten: "hurt",
  sword: "boss.sword",
  mouth: "boss.jaws",
  "light-out": "boss.dark",
  meal: "boss.meal",
  // The card itself is heard as it goes.
  steals: "boss.jaws",
  drops: "boss.mad",
  // One of the four goes down, and the others are the worse for it.
  "part-fell": "boss.mad",
  broods: "hunt.grows",
  blinds: "dazzle",
  "second-lamp": "boss.mad",
  splits: "boss.mad",
  // The one it lets go is heard as it joins.
  frees: "silent",
  stage: (e) => (e.n >= 3 ? "stage.frenzy" : e.n === 2 ? "stage.hunts" : "stage.circles"),
  arrives: "kin.comes",
  second: "second",
  flee: "flee",
  deed: "silent",
  // One that is another creature now swells into it.
  becomes: "grow",
  fused: "grow",
  borrows: "pump",
  swallows: "gulp",
  // The card's own move is heard.
  back: "silent",
  given: "pump",
  // Between two hunts it is heard as it is seen to come back (client/homing.tsx), so the engine's own `hp` tells none.
  heals: "heal",
  // Nothing lands, and nothing more comes of it.
  missed: "silent",
  most: "silent",
  // Blood in the water is heard as the wound that sheds it, and one of the pack that finds none strikes nobody.
  blood: "silent",
  circles: "silent",
  mad: "boss.mad",
  bare: "boss.mad",
  dry: "boss.mad",
  covers: "ink.small",
  clears: "silent",
  clasp: "boss.holds",
  "lets-go": "boss.closes",
  // Her own arm goes: it is her health.
  gives: "maren.light",
  // The follower's side of it is heard as it grows; this is the hunter's.
  trades: "hunt.fewer",
};

// ---- between two hunts ---------------------------------------------------------------------------------------------------

/** What is heard as a thing is seen to get where it goes (client/homing.tsx), and by no event. */
export const HOMES = ["card.gain", "card.through", "card.better", "card.home", "card.gone", "catch.in", "catch.out", "won.out", "keepsake"] as const satisfies readonly One[];

// ---- the engine's events -------------------------------------------------------------------------------------------------

/** The sounds of each engine event kind; "picked" is `cueOf` below; "silent" is a choice. */
export const CUES: { readonly [K in GameEvent["e"]]: readonly [One] | "silent" | "picked" } = {
  cardMoved: "picked",
  shuffled: ["shuffle"],
  // What she gets, pays and betters between two hunts is heard as it is seen to get there (client/homing.tsx).
  cardGained: "silent",
  cardRemoved: "silent",
  cardUpgraded: "silent",
  handFull: ["ui.full"],
  hit: "picked",
  hp: "silent",
  mech: "picked",
  // The same sound as the fall's `arrives`: a kin told by both is heard once.
  arrived: ["kin.comes"],
  // Heard with the way in it is (client/beats.tsx): a boss's is its own.
  encounterStarted: "silent",
  encounterEnded: "picked",
  runEnded: "picked",
  gold: "silent",
  relic: "silent",
  turnStarted: ["turn.start"],
  day: ["day"],
  actStarted: ["act.down"],
  // A kin's death is heard as the fall's `sink`, the hunter's as the fight won.
  defeated: "silent",
  // The fall tells each keepsake's line itself (`sounds`).
  triggered: "silent",
  // Shown every turn on every foe: what it does is heard when it does it.
  intent: "silent",
  // The next act's start is heard.
  actEnded: "silent",
  ending: "silent",
  told: "silent",
  flag: "silent",
  // Nothing of this game's: no Block, status, energy, drink or kit of the chassis, and no lead board or case.
  block: "silent",
  status: "silent",
  energy: "silent",
  drunk: "silent",
  spendLimit: "silent",
  piece: "silent",
  pieceRefused: "silent",
  waveIn: "silent",
  paired: "silent",
  marked: "silent",
  spent: "silent",
  countsTwice: "silent",
  sleepsOn: "silent",
  pinned: "silent",
  pinPaid: "silent",
  hunch: "silent",
  floor: "silent",
  matched: "silent",
  late: "silent",
  placed: "silent",
  unplaced: "silent",
  symbolsLost: "silent",
  held: "silent",
  stepFilled: "silent",
  rewritten: "silent",
  beatOpened: "silent",
  stepWorked: "silent",
  meter: "silent",
  meterFull: "silent",
  leadArrived: "silent",
  leadGone: "silent",
  relicWorn: "silent",
  favor: "silent",
  answered: "silent",
  stoodUp: "silent",
  keptOut: "silent",
  moved: "silent",
};

/** The cue of an event by its own values, or null for none. Never throws: an event not in the tables is not heard. */
export function cueOf(e: GameEvent): Cue | null {
  const c = CUES[e.e];
  if (c === undefined || c === "silent") return null;
  if (c !== "picked") return c[0];
  switch (e.e) {
    case "mech": {
      const f = e.by === FALL && Object.hasOwn(FALL_CUES, e.ev) ? FALL_CUES[e.ev as FallEv] : "silent";
      return f === "silent" ? null : typeof f === "function" ? f(e) : f;
    }
    case "cardMoved":
      // Where a card goes after its play is told by the fall: a join, a lay, an arm.
      if (e.to === "hand" && (e.from === "unseen" || e.from === "window" || e.from === "discard")) return "draw";
      return e.from === "hand" && e.to === "resolving" ? "card.play" : null;
    case "hit": {
      // A foe's hits are the fall's to tell (`hit`, `strike`, `blow`), and a guard's (`guard`); this is Maren's own.
      if (e.target.unit !== "player") return null;
      const n = e.amount - (e.taken ?? 0) - e.absorbed;
      return n <= 0 ? null : wounded(n);
    }
    case "encounterEnded":
      // A lost fight ends the run, which is heard.
      return e.result === "victory" ? "fight.won" : null;
    case "runEnded":
      return e.result === "won" ? "run.won" : "run.lost";
    default:
      return null;
  }
}

/** The moments no event tells (a strike as it draws back and comes is asked for with its beat: client/blow.ts): her turn is over as the hunt sets out, and a tail comes over before it hits. */
const OF_BEATS: Readonly<Record<string, One>> = { hunt: "turn.hunt", rake: "hunt.tail" };
export const cueOfBeat = (b: Beat): One | null => (b.beat === "own" && Object.hasOwn(OF_BEATS, b.move) ? OF_BEATS[b.move]! : null);

// ---- the beds ------------------------------------------------------------------------------------------------------------

const DEPTH = { 1: { calm: "blue", lost: "blue-lost", fight: "blue-fight", boss: "broadbill" }, 2: { calm: "sparks", lost: "sparks-lost", fight: "sparks-fight", boss: "glim" }, 3: { calm: "bottom", lost: "bottom-lost", fight: "bottom-fight", boss: "carmine" } } as const satisfies Record<number, Record<"calm" | "lost" | "fight" | "boss", BedId>>;

/** The beds of the bosses who share a depth with its first, by the enemy's key. */
const OTHER: Readonly<Record<string, BedId>> = { hunter_boss_1b: "gloves", hunter_boss_2b: "holdfast" };

/** Where a page stands, beside its kind: which of the services it is, and how the run ended (client/audio.ts `bedAt`). */
export type Place = "shop" | "unknown" | "won" | "lost";
/** What the client reads of the run for its music (the shell's `BedAt`, and more). */
export type Where = BedAt & {
  readonly place?: Place;
  /** In a hunt, the hunter's stage: it circles, it hunts, it frenzies. */
  readonly stage?: 1 | 2 | 3;
  /** END TURN as the turn stands would take her last arm. */
  readonly dies?: boolean;
};

/**
 * The music of a page, by which she would know with closed eyes where she is: the depth's own water on its slope and
 * after a hunt, and in a hunt a tenser one or a boss's own; the title, the cleaners, the den and an Unknown each their
 * own piece; and of a run's end the depth's tune once, alone, or the light. Before a run, the title's.
 */
export function bedFor(page: PageKind, at: Where): BedId {
  const d = DEPTH[at.act === 2 || at.act === 3 ? at.act : 1];
  switch (page) {
    case "title":
    case "newRun":
      return "title";
    case "fight":
      return at.boss ? (OTHER[at.who ?? ""] ?? d.boss) : d.fight;
    case "service":
      return at.place === "shop" || at.place === "unknown" ? at.place : d.calm;
    case "rest":
      return "den";
    case "ending":
      return at.place === "won" ? "won" : d.lost;
    case "run":
    case "reward":
      return d.calm;
  }
}

const voiceOf = (id: BedId, voices: readonly Voice[]): readonly BedId[] => (isHunted(id) ? voices.map((v) => `${id}-${v}` as const) : []);

/** All a page plays together: its piece, and in a hunt a voice more as the hunter hunts, one as it frenzies, and one while the turn as it stands would take her last arm. */
export const bedsFor = (page: PageKind, at: Where): readonly [BedId, ...BedId[]] => {
  const id = bedFor(page, at);
  const stage = at.stage ?? 1;
  return [id, ...voiceOf(id, [...(stage > 1 ? (["hunts"] as const) : []), ...(stage > 2 ? (["frenzies"] as const) : []), ...(at.dies === true ? (["dies"] as const) : [])])];
};

/** What will be wanted next, to have ready: on the slope the depth's hunt, in a hunt all its voices. */
export const bedsNext = (page: PageKind, at: Where): readonly BedId[] => (page === "fight" ? voiceOf(bedFor(page, at), VOICE_IDS) : page === "run" ? [bedFor("fight", { act: at.act, boss: false })] : []);
