// Delve's cue table (DESIGN 7.6; L47): for every event kind of the engine, the sounds it plays, a silence chosen, or
// "picked" where the code below picks one sound by the event's values. Then the two hooks the shell reads through the
// client's `audio` member (packages/shell/src/game.ts `AudioTable`): a sound for each beat, and a bed for each page.
//
// The table is typed over the engine's own kinds and the course's and the noise's own events, so a kind or an event
// added there fails the typecheck here until it has a sound or a silence. Every sound is a patch in patches.ts, typed
// over `DelveSound`. This file is pure: the client imports it, and the report reads it through table.ts.

import type { GameEvent } from "../../../packages/core/src/index.ts";
import type { Beat, PageKind, Touch, Touched } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { RAVENOUS, RISE } from "../content/statuses.ts";
import { signIn, startsFire } from "../mechanics/course/forecast.ts";
import type { CourseEvent, FoeSign, NoiseEvent } from "../mechanics/types.ts";
import { COURSE, NOISE } from "../mechanics/types.ts";
import type { BedId } from "./beds.ts";
import type { MinersId } from "./miners.ts";

/** Every sound the game plays, each a synthesized patch (patches.ts). `ui.` sounds are on the interface's bus. */
export const SOUNDS = [
  // Cards
  "card.over", "card.lift", "card.home", "card.pass", "card.take", "card.laid", "card.draw", "card.discard", "card.shuffle", "card.gain", "card.remove", "card.spent",
  // The course: what the player lays and lifts, and what a Work does block by block
  "row.lay", "row.lift", "fire.wood", "fire.stone", "fire.metal",
  "course.built", "course.dug", "course.quiet", "course.loosed", "course.rang", "course.walled", "course.flat", "course.broke", "course.stood",
  "course.mended", "course.toppled", "course.cleared", "course.widened", "course.frost", "course.shied", "course.beside", "course.stoned", "course.nothing",
  "ore.pay",
  // What a card of hers is heard as before its blow, or with none (2026-12-24): her hand on a stone (One Last Job), and grease rubbed in (Elbow Grease)
  "pat.stone", "grease.rubs",
  // What a fight won gives, as it lands on the run bar
  "gold.lands", "ore.lands",
  // What stands in the rock after it (client/slabs.tsx)
  "slab.stands",
  // The noise
  "noise.heard", "noise.stirs", "noise.mark", "noise.tell",
  // Bodies
  "hit.foe", "hit.wren", "hit.guarded", "guard.up", "heal", "hero.breath.in", "hero.breath.out", "hero.lamp", "status.rise", "status.ravenous", "status.other",
  "foe.arrive", "foe.arrive.boss", "foe.climbs", "foe.lands", "foe.paw", "foe.boot", "foe.chalk", "foe.fall", "foe.flee",
  // A blow, blow by blow (2026-12-23), asked for by the client's own beats (client/blow-sounds.ts): what winds up, what it lands with, what it lands on
  "swing.pick", "swing.throw", "swing.light", "wind.snarl", "wind.arm", "wind.stone", "wind.shell", "wind.boss", "wind.breath",
  "hit.light", "hit.flung", "body.stone", "body.hide", "body.shell", "body.man", "blow.deep",
  "move.roll", "move.drag", "move.dig", "move.trickle", "move.pebble", "king.staff", "king.under",
  // The run
  "fight.start", "fight.won", "forge.raise", "keepsake.take", "keepsake.wake", "kit.take", "day.dawn", "act.deeper", "run.won", "run.lost",
  // The stall by the road (2026-12-23): what a hand does there
  "stall.lift", "stall.slot", "stall.coin", "stall.mill",
  // And what goes on there by itself (client/stall-life.tsx): a ware that swings, a gust in the cloth, the carter's dog
  "stall.sways", "stall.cloth", "dog.tag", "dog.tail",
  // The meadow over the shaft of a lost run, as its page comes up to the grass (client/climb.tsx)
  "climb.wind",
  // Going on (2026-12-23): her steps over the map, into a place and back to the map
  "walk.step", "page.in", "page.out",
  // A night at the bunk, asked for by its own beats (client/nights.ts)
  "night.bed", "night.lamp", "night.burn",
  // The night, far off, which nobody asks for (2026-12-23, as asked: "Every 8 to 15 s one far sound: owl, drip, stone")
  "far.owl", "far.drip", "far.stone", "far.knock",
  // What knocks behind the title's shut gate (2026-12-23)
  "gate.knock",
  // The interface
  "ui.full", "ui.no", "ui.purse", "ui.press", "ui.over", "ui.over.big",
] as const;
export type DelveSound = (typeof SOUNDS)[number];

/** The sounds the page times itself, by a beat of their own: the noise as it runs, and who it wakes (client/heard.ts); Wren near death, as she is seen to breathe (client/skin/hurt.ts); and what knocks on the title (client/skin/quiet.ts); what lives at the stall (client/stall-life.tsx); the wind over a lost run (client/climb.tsx); and the Foreman's chalk (client/skin/stage.ts). */
export const TIMED = ["gate.knock", "stall.sways", "stall.cloth", "dog.tag", "dog.tail", "climb.wind", "hero.breath.in", "hero.breath.out", "hero.lamp", "noise.heard", "noise.stirs", "noise.mark", "foe.climbs", "foe.lands", "foe.chalk"] as const satisfies readonly DelveSound[];

export type Bus = "effects" | "ui";
export const busOf = (id: DelveSound): Bus => (id.startsWith("ui.") ? "ui" : "effects");

export type CueOf = readonly DelveSound[] | "silent" | "picked";

/**
 * The cue of every engine event kind. A list is what the kind always plays; "picked" is `soundOf` below; "silent" is a
 * choice, with its reason beside it.
 */
export const CUES: { readonly [K in GameEvent["e"]]: CueOf } = {
  cardMoved: "picked",
  shuffled: ["card.shuffle"],
  cardGained: ["card.gain"],
  // Asked for by its beat: a card taken out is torn (client/beats.tsx), one given to the bunk's fire burns (client/nights.ts).
  cardRemoved: "silent",
  // The forge raises a card a tier: the one card upgrade the game has.
  cardUpgraded: ["forge.raise"],
  handFull: ["ui.full"],
  hit: "picked",
  hp: "picked",
  block: "picked",
  status: "picked",
  mech: "picked",
  arrived: "picked",
  defeated: "picked",
  // Nobody of this game gets up again.
  stoodUp: "silent",
  keptOut: "silent",
  moved: "silent",
  favor: "silent",
  answered: "silent",
  encounterStarted: ["fight.start"],
  encounterEnded: "picked",
  runEnded: "picked",
  gold: ["ore.pay"],
  relic: ["keepsake.take"],
  triggered: ["keepsake.wake"],
  piece: ["kit.take"],
  // A morning is heard where it is seen to come, after a night at the bunk (client/nights.ts). Any other stop left is heard
  // as its page goes, and a fight that a day opens on as the fight.
  day: "silent",
  // Heard as the act's first page comes (client/beats.tsx, at its day).
  actStarted: "silent",
  // The act's closing picture plays over its bed, and the next act's start is heard.
  actEnded: "silent",
  // The ending's own bed plays.
  ending: "silent",
  // Each arrival of a wave is heard as it comes.
  waveIn: "silent",
  // Shown every turn on every foe; the light that makes one hesitate is heard (course.shied).
  intent: "silent",
  // The turn's draws are heard.
  turnStarted: "silent",
  // A story flag: nothing a player sees happen.
  flag: "silent",
  // The course has no energy (a card's cost is its width), no drink and no spending limit.
  energy: "silent",
  drunk: "silent",
  spendLimit: "silent",
  // The first game's case and lead board: a map run of this game emits none of them.
  paired: "silent",
  marked: "silent",
  spent: "silent",
  countsTwice: "silent",
  sleepsOn: "silent",
  pinned: "silent",
  pinPaid: "silent",
  hunch: "silent",
  floor: "silent",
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
  pieceRefused: "silent",
  leadArrived: "silent",
  leadGone: "silent",
  relicWorn: "silent",
  told: "silent",
};

/** The course's own events. A null is heard through another event: the snap's hit, the blast's, the fight's end, the narration. */
const COURSE_SOUND: { readonly [K in CourseEvent]: DelveSound | null } = {
  built: "course.built",
  dug: "course.dug",
  quiet: "course.quiet",
  rang: "course.rang",
  passedOn: null,
  behind: null,
  loosed: "course.loosed",
  packed: "course.quiet",
  burnt: null,
  putBack: "course.mended",
  bridged: null,
  // Heard as the hit it is.
  turnsOn: null,
  gone: null,
  // Heard as the foe goes.
  dropped: null,
  rolled: null,
  rolledOff: null,
  walled: "course.walled",
  flat: "course.flat",
  broke: "course.broke",
  stood: "course.stood",
  mended: "course.mended",
  robbed: "course.walled",
  wallHits: null,
  toppled: "course.toppled",
  downed: "course.toppled",
  cleared: "course.cleared",
  widened: "course.widened",
  shied: "course.shied",
  beside: "course.beside",
  stoned: "course.stoned",
  // A fire, and what a card does after this Work, is heard by the tier it fired at: `fireSound`.
  fired: null,
  acted: null,
  nothing: "course.nothing",
  alone: "course.nothing",
  unfired: null,
  snapped: null,
  paid: "ore.pay",
  // Heard as the pick comes down and as its ore lands, which its page knows (client/won.tsx `dugOnSounds`).
  dugOn: null,
  // A3 r1's pool's events (mechanics/types.ts COURSE_EVENTS), met at the merge of the trunk into A3's lane (2026-12-14):
  // the pool was written with no sound table to fill, and the table with no pool. Each is silent until a sound is
  // chosen for it; the card that causes it is still heard as it fires (`fireSound`).
  statused: null,
  ticked: null,
  stripped: null,
  kept: null,
  honed: null,
  toolsMarked: null,
  froze: null,
  wentOut: null,
  sanded: null,
  drilled: null,
  stayed: null,
  gapped: null,
  rebuilt: null,
  thrown: "course.toppled",
  seamed: null,
  thawed: null,
  drew: null,
  spent: null,
  short: null,
  healed: null,
  revealed: null,
  // A4 r3 (LN468): a Lamp Niche lighting the walls beside it is heard as the niche fires (`fireSound`).
  lamped: null,
  again: null,
  hushed: null,
  raised: null,
  returned: null,
  // A foe that lies down as a wall is heard as one built, and one that gets up as a wall that breaks.
  landed: "course.built",
  rose: "course.broke",
  // 2026-12-24: a Counting Stones that sends its block once more is heard as a stone set upright, and a foe a Swinging Gate
  // sends back as one that shies. A card that gives Guard in place of its fire is heard by that Guard.
  counted: "course.stood",
  hunkered: null,
  // 2026-12-24: a card laid on a heap is heard as a stone set on it, and a tool on the Anvil as the forge.
  heaped: "course.stood",
  reworked: "forge.raise",
  sentBack: "course.shied",
  // The events that are dug: a swing, and what comes of it, is heard as it is seen (client/dig-times.ts `swingSounds`).
  swung: null,
  stirred: null,
  woke: null,
  fell: null,
  climbed: "course.nothing",
  barred: null,
  // By its kind: `SIGN_SOUND`.
  sign: null,
};

/** What a foe does to something of hers (types.ts `FoeSign`), by its kind, where no other event of the act is heard. */
const SIGN_SOUND: { readonly [K in FoeSign["kind"]]?: DelveSound } = { frost: "course.frost" };

/** The noise's own events. Who it woke is heard as the arrival itself (`arrived`), and a mark passed once its last ring is there (client/heard.ts `noiseBeats`). */
const NOISE_SOUND: { readonly [K in NoiseEvent]: DelveSound | null } = {
  marked: null,
  arrived: null,
  neverCame: null,
  forward: null,
  bone: "noise.stirs",
  below: null,
  waits: "noise.tell",
};

/** A block fires in its card's material: wood (tier 0) knocks, stone (the starter's tier) clacks, metal rings. */
export const fireSound = (tier: number): DelveSound => (tier <= 0 ? "fire.wood" : tier === 1 ? "fire.stone" : "fire.metal");

const isBoss = (def: string): boolean => game.content.enemies[def as keyof typeof game.content.enemies]?.role === "boss";

/** The sound an engine event plays, or null for none. */
export function soundOf(e: GameEvent): DelveSound | null {
  const cue = CUES[e.e];
  if (cue === "silent") return null;
  if (cue !== "picked") return cue[0] ?? null;
  switch (e.e) {
    case "cardMoved":
      if (e.to === "hand" && e.from !== "hand") return "card.draw";
      if (e.to === "exhausted") return "card.spent";
      if (e.to === "discard" && e.from === "hand") return "card.discard";
      return null;
    case "hit": {
      const through = e.amount - (e.taken ?? 0) - e.absorbed;
      if (e.amount > 0 && through <= 0) return "hit.guarded";
      return e.target.unit === "player" ? "hit.wren" : "hit.foe";
    }
    case "hp":
      return e.cause === "heal" && e.delta > 0 ? "heal" : null;
    case "block":
      return e.delta > 0 ? "guard.up" : null;
    case "status":
      return e.delta > 0 ? statusSound(e.status) : null;
    case "mech":
      const sign = signIn(e);
      if (sign !== null) return SIGN_SOUND[sign.kind] ?? null;
      if (e.by === COURSE) return startsFire(e.ev) && e.ev !== "hunkered" ? fireSound(e.n) : (COURSE_SOUND[e.ev as CourseEvent] ?? null);
      if (e.by === NOISE) return NOISE_SOUND[e.ev as NoiseEvent] ?? null;
      return null;
    case "arrived":
      // Any other is heard by how it comes, which its beat says: it walks in (`arrive`), gets up, or runs in out of its hollow.
      return isBoss(e.def) ? "foe.arrive.boss" : null;
    case "defeated":
      return e.how === "fled" ? "foe.flee" : "foe.fall";
    case "encounterEnded":
      // A lost fight ends the run, and the run's end is heard.
      return e.result === "victory" ? "fight.won" : null;
    case "runEnded":
      return e.result === "won" ? "run.won" : "run.lost";
    default:
      return null;
  }
}

/** A status put on: Rise and Ravenous each have their own; any other is a plain stamp. */
function statusSound(status: string): DelveSound {
  if (status === RISE) return "status.rise";
  if (status === RAVENOUS) return "status.ravenous";
  return "status.other";
}

// ---- the shell's hooks -------------------------------------------------------------------------------------------

/** Where the client draws a card (client/shape.tsx `ZONE`): a block of the course is `block:<n>`. */
const onBlock = (zone: string): boolean => zone.startsWith("block:");

/**
 * The sound of a beat (the shell's `AudioTable.sound`). A beat carries less than its event: a `hold` does not say
 * whether a block fired, a seam was dug or a spike rang, so those moments are heard only through `soundOf` once the
 * shell hands a sound its cue (ask G5-shell-audio-shape).
 */
export function beatSound(b: Beat): DelveSound | null {
  switch (b.beat) {
    case "hit":
      return b.blocked ? "hit.guarded" : b.who === "hero" ? "hit.wren" : "hit.foe";
    case "guard":
      return "guard.up";
    case "heal":
      return "heal";
    case "status":
      if (b.delta <= 0) return null;
      // The client's own stamps: a foe turned to stone, a foe shying from a light (client/beats.tsx).
      if (b.glyph === "stone") return "course.stoned";
      if (b.glyph === "lit") return "course.shied";
      return statusSound(b.glyph);
    case "arrive":
      // Who comes in is heard by who it is, which a beat does not say (client/blow-sounds.ts `arrivesAs`).
      return null;
    case "defeat":
      return b.how === "flee" ? "foe.flee" : "foe.fall";
    case "card":
      if (b.from === "hand" && onBlock(b.to)) return "row.lay";
      if (onBlock(b.from) && b.to === "hand") return "row.lift";
      if (b.to === "beside") return "course.beside";
      if (b.to === "hand") return "card.draw";
      if (b.to === "exhausted") return "card.spent";
      if (b.to === "discard") return "card.discard";
      return null;
    default:
      return null;
  }
}

/** Where the run stands, as a bed needs it: its act (null before a run) and whether the fight is a boss's. */
export type BedAt = { readonly act: number | null; readonly boss: boolean; /** The fight is one of the harder ones. */ readonly hard?: boolean; /** The run stands at an event, whose page is a service's as the stall's is. */ readonly event?: boolean };

const ACT_BED: Readonly<Record<number, BedId>> = { 1: "meadow", 2: "stair", 3: "old-country" };

/**
 * The bed a page plays: home on the title, a new run, a rest and at a stall (2026-12-23, as asked: "The stall has the
 * harp"); the boss's bed in a boss's fight; the ending's on the ending; and every other page of a run its act's place.
 */
export function bedFor(page: PageKind, at: BedAt): BedId {
  if (page === "title" || page === "newRun" || page === "rest" || (page === "service" && at.event !== true)) return "home";
  if (page === "ending") return "ending";
  if (page === "fight" && at.boss) return "boss";
  return (at.act === null ? undefined : ACT_BED[at.act]) ?? "home";
}

/** Whose hammers are heard under a page (miners.ts): far ones in a fight, nearer in a harder one, none under a boss's drums. */
export function minersFor(page: PageKind, at: BedAt): MinersId | null {
  if (page !== "fight" || at.boss) return null;
  return at.hard === true ? "miners.near" : "miners.far";
}

/**
 * The beds the shell's table can say today: by the kind of page alone. A run's pages (its map, its fights, its rewards
 * and services) play their act's bed, or the boss's, which the table's shape cannot say until the shell hands a bed
 * the run's act (ask G5-shell-audio-shape): they are left out, not given one act's bed in every act.
 */
export const PAGE_BEDS: Readonly<Partial<Record<PageKind, BedId>>> = {
  title: bedFor("title", { act: null, boss: false }),
  newRun: bedFor("newRun", { act: null, boss: false }),
  rest: bedFor("rest", { act: null, boss: false }),
  ending: bedFor("ending", { act: null, boss: false }),
};

/**
 * The sound of one page turning into the next (2026-12-23, as asked: "every sound that is missing or late"): she steps into
 * the mine as a run starts, and into every place but a fight, which has its own (`fight.start`); the map comes back under
 * her. The ending's own sound is the run's.
 */
export function pageSound(from: PageKind, to: PageKind): DelveSound | null {
  if (to === "title" || to === "newRun" || to === "fight" || to === "ending" || from === "fight" || from === "title") return null;
  return to === "run" ? "page.out" : "page.in";
}

/** One far sound in so long, in ms. */
export const FAR_EVERY = [8000, 15000] as const;
/** What is heard far off, one after another, by act: the owl over the meadow, drips down the stair, stones in the hall. The title and the bunk stand on the meadow. */
const FAR: Readonly<Record<number, readonly DelveSound[]>> = {
  1: ["far.owl", "far.stone", "far.owl", "far.drip"],
  2: ["far.drip", "far.stone", "far.drip", "far.owl"],
  3: ["far.stone", "far.drip", "far.stone", "far.drip"],
};
/** Every so many far sounds on the map is one of the King's miners (2026-12-23, as asked: "On the map one knocks now and then"), so it never falls with another. */
const KNOCKS = 3;
/** The `n`th far sound of a page; null where none is heard: in a fight, where the King's miners are heard and then stop, at a stall, whose harp plays, and once a run has ended. An event is a service's page as a stall is. */
export function farSound(page: PageKind, at: BedAt, n: number): DelveSound | null {
  if (page === "fight" || (page === "service" && at.event !== true) || page === "ending") return null;
  if (page === "run" && n % KNOCKS === KNOCKS - 1) return "far.knock";
  const heard = FAR[page === "rest" ? 1 : at.act ?? 1]!;
  return heard[n % heard.length]!;
}

/** The presses that are heard by what they do: a card or a keepsake taken, bought or traded, a stop walked to, a Work. */
const HEARD = /^(takeCard|buy\w*|tradeCard|removeCard|travel|lay|lift|move)\b/;

/** A stop of the map: one that is open, by its way there, or one she may plan to. */
const STOP = /^(travel:|stop-|plot-)/;

/** What stands on a stall's cart and can be taken: a card by the zone it lies in, a keepsake by its action. */
const isWare = (on: Touched): boolean => (on.kind === "card" ? on.zone === "shop" : on.id.startsWith("buyRelic:"));

/**
 * The sound of the player's own hand on the page (the shell's `GameAudio.touch`; 2026-12-23, as asked: "every sound that is
 * missing or late"): a control pressed is a small stone pushed home, but for one whose press is heard by what it does. A
 * card of the hand is heard under the pointer, taken up, laid back in the hand and refused; one laid on a block is the
 * course's (`row.lay`). A ware the pointer comes to at a stall is lifted off its shelf (client/stall-moves.tsx). A foe, a
 * stop of the map or a block of her row that the pointer comes to ticks (2026-12-23, as asked), a `big` one a little lower.
 */
export function touchSound(what: Touch, on: Touched, big = on.id.startsWith("big:")): DelveSound | null {
  const card = on.kind === "card";
  switch (what) {
    // A button knocks as it goes down (client/blocks.ts), Work too (2026-12-23, as asked: "down 4 px on the press, with a knock").
    case "down":
      return !card && !HEARD.test(on.id) ? "ui.press" : null;
    case "press":
      return null;
    case "over":
      // A card a reward offers comes up under the pointer as one of the hand does; a ware of the stall knocks on its shelf.
      return isWare(on) ? "stall.lift" : card || /^takeCard\b/.test(on.id) ? "card.over" : on.kind !== "thing" && !STOP.test(on.id) ? null : big ? "ui.over.big" : "ui.over";
    case "lift":
      return card ? "card.lift" : null;
    case "back":
      return card ? "card.home" : null;
    // Stone says it; her purse does where a price is too high (client/audio.ts).
    case "refused":
      return "ui.no";
  }
}
